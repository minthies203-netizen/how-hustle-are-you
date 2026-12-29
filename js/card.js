/* Vẽ thẻ kết quả 1080x1350 bằng canvas, không cần thư viện. */
(function (root) {
  "use strict";
  var W = 1080, H = 1350, INK = "#191451";
  var DISPLAY = '"Bricolage Grotesque", "Be Vietnam Pro", sans-serif';
  var BODY = '"Be Vietnam Pro", sans-serif';
  var HAND = '"Patrick Hand", "Be Vietnam Pro", cursive';

  function loadImage(src) {
    return new Promise(function (ok, fail) {
      var img = new Image();
      img.onload = function () { ok(img); };
      img.onerror = fail;
      img.src = src;
    });
  }

  function lines(ctx, text, maxWidth) {
    var out = [], line = "";
    text.split(" ").forEach(function (word) {
      var next = line ? line + " " + word : word;
      if (line && ctx.measureText(next).width > maxWidth) { out.push(line); line = word; }
      else line = next;
    });
    if (line) out.push(line);
    return out;
  }

  // Thu cỡ chữ cho tới khi vừa số dòng cho phép.
  function fit(ctx, text, weight, family, size, maxWidth, maxLines) {
    var out;
    do {
      ctx.font = weight + " " + size + "px " + family;
      out = lines(ctx, text, maxWidth);
      size -= 2;
    } while (out.length > maxLines && size > 20);
    return { lines: out, size: size + 2 };
  }

  function block(ctx, f, x, y, leading) {
    f.lines.forEach(function (l, i) { ctx.fillText(l, x, y + i * f.size * leading); });
    return y + f.lines.length * f.size * leading;
  }

  function box(ctx, x, y, w, h, r, fill) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  }

  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var sample = "Đầu Máy Quên Phanh ạảấầẩẫậ";
    var all = Promise.all(['800 60px "Bricolage Grotesque"', '500 30px "Be Vietnam Pro"', '700 30px "Be Vietnam Pro"', '40px "Patrick Hand"']
      .map(function (f) { return document.fonts.load(f, sample); }));
    var timeout = new Promise(function (ok) { setTimeout(ok, 2500); });
    return Promise.race([all, timeout]).catch(function () {});
  }

  function render(result) {
    var type = root.HHData.ARCHETYPES[result.archetype];
    var art = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(root.HHArt[result.archetype]);
    return Promise.all([loadImage(art), fontsReady()]).then(function (got) {
      var canvas = document.createElement("canvas");
      canvas.width = W; canvas.height = H;
      var ctx = canvas.getContext("2d");
      ctx.textBaseline = "alphabetic";

      ctx.fillStyle = type.color; ctx.fillRect(0, 0, W, H);
      box(ctx, 48, 48, W - 96, H - 96, 40, "#f3f0ff");

      ctx.fillStyle = INK;
      ctx.font = "800 46px " + DISPLAY; ctx.fillText("HOW HUSTLE ARE YOU?", 96, 134);
      ctx.font = "32px " + HAND; ctx.fillText("A fun test. A real reality check.", 96, 180);

      // Huy hiệu điểm
      ctx.save(); ctx.translate(900, 290); ctx.rotate(0.14);
      ctx.beginPath(); ctx.arc(0, 0, 104, 0, Math.PI * 2);
      ctx.fillStyle = "#ffd84a"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = INK; ctx.textAlign = "center";
      ctx.font = "800 90px " + DISPLAY; ctx.fillText(String(result.overall), 0, 20);
      ctx.font = "600 24px " + BODY; ctx.fillText("Hustle Score", 0, 60);
      ctx.restore();

      ctx.drawImage(got[0], 200, 205, 370, 370);

      ctx.fillStyle = INK;
      var name = fit(ctx, type.name, "800", DISPLAY, 104, 880, 2);
      var y = block(ctx, name, 96, 675, 1.08);

      var one = fit(ctx, type.oneLiner, "400", HAND, 52, 880, 2);
      ctx.fillStyle = INK;
      y = block(ctx, one, 96, y + 12, 1.2);

      var desc = fit(ctx, type.card, "500", BODY, 34, 880, 4);
      var end = block(ctx, desc, 96, y + 36, 1.5);
      canvas.textBottom = end - desc.size; // đường gốc của dòng cuối, để test bắt chữ đè lên nhãn

      // Ba chiều nổi nhất
      var top = root.HHData.DIMENSIONS.slice().sort(function (a, b) { return result.dims[b.key] - result.dims[a.key]; }).slice(0, 3);
      var x = 96;
      ctx.font = "700 28px " + BODY;
      top.forEach(function (d) {
        var label = d.short + " " + result.dims[d.key] + "/12";
        var w = ctx.measureText(label).width + 44;
        box(ctx, x, 1172, w, 64, 32, "#fff");
        ctx.fillStyle = INK; ctx.fillText(label, x + 22, 1214);
        x += w + 18;
      });
      return canvas;
    });
  }

  root.HHCard = { render: render, W: W, H: H };
})(this);
