/* Small .zip writer and reader for the flow exports, so nothing has to load from another site.
   Same calls the pages used before: new JSZip().file(path, data), generateAsync(), JSZip.loadAsync(file).
   figma-flow/plugin/ui.html carries the same code inline (a plugin window is one file): change both. */
(function () {
  'use strict';
  var T = new Uint32Array(256).map(function (_, n) { for (var k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
  function crc(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ c >>> 8; return (c ^ 0xFFFFFFFF) >>> 0; }
  function pipe(bytes, stream) { return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function (a) { return new Uint8Array(a); }); }
  function head(size, fill) { var a = new Uint8Array(size), v = new DataView(a.buffer), p = 0; fill(function (n) { v.setUint16(p, n, true); p += 2; }, function (n) { v.setUint32(p, n, true); p += 4; }); return a; }

  function Zip() { this.files = []; }
  Zip.prototype.file = function (path, data) {
    if (data === undefined) {   /* reading: one entry by name, or a list by pattern */
      if (path instanceof RegExp) return this.files.filter(function (f) { return !f.dir && path.test(f.name); });
      return this.files.filter(function (f) { return f.name === path; })[0] || null;
    }
    this.files.push({ name: path, data: data }); return this;
  };
  Zip.prototype.forEach = function (fn) { this.files.forEach(function (f) { fn(f.name, f); }); };
  Zip.prototype.generateAsync = function () {
    var parts = [], index = [], at = 0, n = this.files.length, d = new Date();
    var time = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, date = d.getFullYear() - 1980 << 9 | d.getMonth() + 1 << 5 | d.getDate();
    return this.files.reduce(function (p, f) {
      return p.then(function () { return f.data instanceof Blob ? f.data.arrayBuffer() : f.data; }).then(function (raw) {
        var body = typeof raw === 'string' ? new TextEncoder().encode(raw) : new Uint8Array(raw), name = new TextEncoder().encode(f.name), sum = crc(body);
        var squeeze = !/\.png$/i.test(f.name) && typeof CompressionStream !== 'undefined' ? pipe(body, new CompressionStream('deflate-raw')) : Promise.resolve(null);
        return squeeze.then(function (small) {
          var out = small && small.length < body.length ? small : body, how = out === body ? 0 : 8;
          function common(h, l) { h(20); h(0x0800); h(how); h(time); h(date); l(sum); l(out.length); l(body.length); h(name.length); h(0); }
          parts.push(head(30, function (h, l) { l(0x04034b50); common(h, l); }), name, out);
          index.push(head(46, function (h, l) { l(0x02014b50); h(20); common(h, l); h(0); h(0); h(0); l(0); l(at); }), name);
          at += 30 + name.length + out.length;
        });
      });
    }, Promise.resolve()).then(function () {
      var size = index.reduce(function (t, b) { return t + b.length; }, 0);
      return new Blob(parts.concat(index, [head(22, function (h, l) { l(0x06054b50); h(0); h(0); h(n); h(n); l(size); l(at); h(0); })]), { type: 'application/zip' });
    });
  };
  Zip.loadAsync = function (file) {
    return file.arrayBuffer().then(function (buf) {
      var b = new Uint8Array(buf), v = new DataView(buf), e = b.length - 22, z = new Zip();
      while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
      if (e < 0) throw new Error('this is not a complete .zip file');
      for (var i = 0, n = v.getUint16(e + 10, true), p = v.getUint32(e + 16, true); i < n; i++) {
        var how = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), at = v.getUint32(p + 42, true);
        var name = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl)), from = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true);
        z.files.push(entry(name, b.subarray(from, from + size), how));
        p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
      }
      return z;
    });
  };
  function entry(name, raw, how) {
    return { name: name, dir: /\/$/.test(name), async: function (type) {
      return (how === 8 ? pipe(raw, new DecompressionStream('deflate-raw')) : Promise.resolve(raw.slice())).then(function (b) { return type === 'string' ? new TextDecoder().decode(b) : b; });
    } };
  }
  window.JSZip = Zip;
})();
