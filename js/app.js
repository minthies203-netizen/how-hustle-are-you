(function () {
  "use strict";
  var D = window.HHData, S = window.HHScore, ART = window.HHArt;
  var N = D.QUESTIONS.length;
  var STORE = "hh:v1";
  var app = document.getElementById("app");
  var state = load();
  var shownIndex = 0;

  // Chế độ xem nhúng của Claude không cho tải file trực tiếp, phải đi qua capability.
  var embedded = !!(window.claude && window.claude.use);
  var downloads = embedded ? window.claude.use("downloads").catch(function () { return null; }) : null;

  function fresh() { return { answers: new Array(N).fill(null), at: 0 }; }

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORE));
      if (saved && Array.isArray(saved.answers) && saved.answers.length === N) {
        saved.answers = saved.answers.map(function (a) { return Number.isInteger(a) && a >= 0 && a < 4 ? a : null; });
        saved.at = Math.min(Math.max(saved.at | 0, 0), N - 1);
        return saved;
      }
    } catch (e) { /* trình duyệt chặn lưu trữ: vẫn chạy, chỉ không nhớ */ }
    return fresh();
  }
  var canSave = true;
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); }
    catch (e) { canSave = false; }
  }

  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function answered() { return state.answers.filter(function (a) { return a !== null; }).length; }
  function firstGap() { var i = state.answers.indexOf(null); return i < 0 ? N - 1 : i; }
  function go(hash) { if (location.hash === "#" + hash) route(); else location.hash = hash; }
  function replace(hash) {
    try { history.replaceState(null, "", "#" + hash); route(); } catch (e) { location.hash = hash; }
  }

  /* ---------- Trang đầu ---------- */
  function home() {
    var done = S.isComplete(state.answers), n = answered();
    var actions;
    if (done) actions = '<a class="btn primary big" href="#ket-qua">Xem lại kết quả</a><button class="textbtn" data-act="reset">Làm lại từ đầu</button>';
    else if (n) actions = '<button class="btn primary big" data-act="resume">Làm tiếp (' + n + '/' + N + ')</button><button class="textbtn" data-act="reset">Làm lại từ đầu</button>';
    else actions = '<button class="btn primary big" data-act="start">BẮT ĐẦU TEST</button>';

    var wall = Object.keys(D.ARCHETYPES).map(function (id) {
      return '<figure title="' + esc(D.ARCHETYPES[id].name) + '">' + ART[id] + '</figure>';
    }).join("");

    app.innerHTML =
      '<section class="hero"><div>' +
        '<h1><span>How</span><span class="mark">Hustle</span><span>Are <em class="you">You?</em></span></h1>' +
        '<p class="lede">Bạn đang theo đuổi điều mình muốn, hay chỉ đang bận cho đỡ áy náy? 32 tình huống. Cười trước, nhột sau.</p>' +
        '<div class="row">' + actions + '</div>' +
        '<ul class="facts"><li>' + N + ' câu</li><li>Khoảng 6–8 phút</li><li>Không cần đăng nhập</li></ul>' +
        '<p class="fine">Đây là bài tự soi để hiểu mình, không phải trắc nghiệm tâm lý đã được chuẩn hoá và không dùng để chẩn đoán. Câu trả lời chỉ nằm trên máy bạn.</p>' +
      '</div><div class="wall" aria-hidden="true">' + wall + '<p class="hand">Sáu kiểu hustle. Không kiểu nào là “kiểu xịn”.</p></div></section>';
  }

  /* ---------- Quiz ---------- */
  function quiz(i, dir) {
    var q = D.QUESTIONS[i], chosen = state.answers[i], n = answered();
    state.at = i; save();
    var opts = q.options.map(function (o, k) {
      var on = chosen === k;
      return '<button type="button" class="ans" role="radio" aria-checked="' + on + '" tabindex="' + (on || (chosen === null && k === 0) ? 0 : -1) + '" data-pick="' + k + '">' +
        '<span class="key" aria-hidden="true">' + "ABCD"[k] + '</span><span>' + esc(o.t) + '</span></button>';
    }).join("");
    app.innerHTML =
      '<section class="quiz">' +
        '<div class="progress"><span><b>' + (i + 1) + '</b> / ' + N + '</span><span>Đã trả lời ' + n + '</span></div>' +
        '<div class="track" role="progressbar" aria-label="Tiến độ" aria-valuemin="0" aria-valuemax="' + N + '" aria-valuenow="' + n + '"><i style="width:' + (n / N * 100) + '%"></i></div>' +
        '<div class="qcard' + (dir < 0 ? " back" : "") + '">' +
          (q.note ? '<p class="note hand">' + esc(q.note) + '</p>' : '') +
          '<h2 id="qtext" tabindex="-1">' + esc(q.text) + '</h2>' +
          '<div class="answers" role="radiogroup" aria-labelledby="qtext">' + opts + '</div>' +
        '</div>' +
        '<div class="quiznav"><button class="btn" data-act="prev">← Quay lại</button>' +
          '<button class="btn primary" data-act="next"' + (chosen === null ? " disabled" : "") + '>' + (i === N - 1 ? "Xem kết quả" : "Câu tiếp →") + '</button></div>' +
        '<p class="saved fine">' + (canSave ? "Tiến độ tự lưu trên máy này." : "Trình duyệt đang chặn lưu: đừng tải lại trang giữa chừng.") + '</p>' +
      '</section>';
  }

  function pick(k) {
    var i = shownIndex;
    state.answers[i] = k; save();
    app.querySelectorAll(".ans").forEach(function (b, j) {
      b.setAttribute("aria-checked", j === k);
      b.tabIndex = j === k ? 0 : -1;
    });
    app.querySelector('[data-act="next"]').disabled = false;
    var n = answered(), bar = app.querySelector(".track");
    bar.setAttribute("aria-valuenow", n);
    bar.firstChild.style.width = (n / N * 100) + "%";
    app.querySelector(".progress span:last-child").textContent = "Đã trả lời " + n;
  }

  function next() {
    if (state.answers[shownIndex] === null) return;
    if (shownIndex < N - 1) go("cau-" + (shownIndex + 2));
    else if (S.isComplete(state.answers)) go("ket-qua");
    else go("cau-" + (firstGap() + 1));
  }

  /* ---------- Kết quả ---------- */
  function radar(dims) {
    var cx = 220, cy = 190, R = 128;
    function pt(i, r) { var a = -Math.PI / 2 + i * Math.PI / 4; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
    function poly(f) { return D.DIMENSIONS.map(function (d, i) { return pt(i, f(d)).map(function (v) { return v.toFixed(1); }).join(","); }).join(" "); }
    var grid = [4, 8, 12].map(function (v) { return '<polygon points="' + poly(function () { return R * v / 12; }) + '" fill="none" stroke="#c9c4ee" stroke-width="1"/>'; }).join("");
    var spokes = D.DIMENSIONS.map(function (d, i) { var p = pt(i, R); return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#c9c4ee"/>'; }).join("");
    var labels = D.DIMENSIONS.map(function (d, i) {
      var p = pt(i, R + 18), anchor = i === 0 || i === 4 ? "middle" : i < 4 ? "start" : "end";
      return '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 4).toFixed(1) + '" text-anchor="' + anchor + '">' + d.short + '</text>';
    }).join("");
    var dots = D.DIMENSIONS.map(function (d, i) {
      var p = pt(i, R * dims[d.key] / 12);
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5" fill="#3b3bf5" stroke="#fff" stroke-width="2"><title>' + d.name + ': ' + dims[d.key] + '/12</title></circle>';
    }).join("");
    return '<svg class="radar" viewBox="-30 0 500 380" role="img" aria-label="Hình dạng hustle trên tám chiều. Số liệu chi tiết ở ngay bên dưới.">' + grid + spokes +
      '<polygon points="' + poly(function (d) { return R * dims[d.key] / 12; }) + '" fill="rgba(59,59,245,.16)" stroke="#3b3bf5" stroke-width="2.5" stroke-linejoin="round"/>' + dots + labels + '</svg>';
  }

  var LEVEL = { low: "Đang mỏng", mid: "Lưng chừng", high: "Rõ nét" };

  function list(items) { return "<ul>" + items.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>"; }

  // Trích lại câu trả lời ít điểm nhất ở chiều thấp nhất làm "bằng chứng".
  function receipt(dimKey) {
    var worst = null;
    D.QUESTIONS.forEach(function (q, i) {
      if (q.dim !== dimKey) return;
      var v = S.itemScore(q, state.answers[i]);
      if (!worst || v < worst.v) worst = { v: v, q: q.text, a: q.options[state.answers[i]].t };
    });
    if (!worst || worst.v > 1) return "";
    return '<div class="receipt"><span class="fine">' + esc(worst.q) + '</span><q>' + esc(worst.a) + '</q></div>';
  }

  function scoreLine(total) {
    if (total >= 72) return "Bạn đang dùng được phần lớn “đồ nghề” để theo đuổi điều mình muốn.";
    if (total >= 40) return "Có chỗ đã chắc, có chỗ còn lỏng. Xem tám chiều bên dưới mới biết là chỗ nào.";
    return "Nhiều chiều đang mỏng ở thời điểm này. Đây là ảnh chụp một giai đoạn, không phải con người bạn.";
  }

  function result() {
    var r = S.score(state.answers), t = D.ARCHETYPES[r.archetype];
    var ordered = D.DIMENSIONS.slice().sort(function (a, b) { return r.dims[a.key] - r.dims[b.key]; });
    var lowest = ordered[0], second = ordered[1], highest = ordered[ordered.length - 1];

    var dims = D.DIMENSIONS.map(function (d) {
      var v = r.dims[d.key], lv = S.level(v), blocks = "";
      for (var i = 0; i < 12; i++) blocks += '<i' + (i < v ? ' class="on"' : '') + '></i>';
      return '<article class="dim"><div class="dimhead"><h3>' + esc(d.name) + '</h3><span>' + v + '/12</span></div>' +
        '<div class="blocks" aria-hidden="true">' + blocks + '</div><p><span class="chip">' + LEVEL[lv] + '</span>' + esc(d[lv]) + '</p></article>';
    }).join("");

    var blend = "";
    if (r.second) blend = '<p class="blend"><strong>Pha thêm chút ' + esc(D.ARCHETYPES[r.second].name) + '.</strong> Hai kiểu khớp với bạn sát nhau: ' + esc(D.ARCHETYPES[r.second].summary) + '</p>';
    else if (r.archetype === "hotpot") blend = '<p class="blend">' + (r.overall >= 72 ? "Ở bạn nhiều chiều cùng cao nên không chiều nào nổi hẳn lên." : r.overall < 40 ? "Nhiều chiều cùng đang thấp. Nếu dạo này bạn đuối, hãy đọc kết quả này như tình trạng hiện tại chứ đừng như tính cách." : "Các chiều của bạn chênh nhau theo một kiểu chưa khớp rõ với mẫu nào.") + '</p>';

    var tensions = r.tensions.length ? '<section class="sec"><h2>Mấy chỗ hơi chạm nọc</h2>' + r.tensions.map(function (x) {
      return '<div class="tension"><h3>' + esc(x.title) + '</h3><p>' + esc(x.text) + '</p></div>';
    }).join("") + '</section>' : "";

    var proof = receipt(lowest.key);
    var care = r.dims.sus <= 4 && r.dims.pre <= 4
      ? '<p class="care"><strong>Một điều nghiêm túc.</strong> Cả áp lực và sức bền của bạn đang thấp. Nếu mệt kéo dài nhiều tuần, ngủ không lại sức hoặc không còn thấy gì đáng làm, hãy nói với một người bạn tin, hoặc gặp chuyên gia tâm lý. Bài quiz này không đánh giá được chuyện đó.</p>' : "";

    app.innerHTML =
      '<section class="verdict" style="--type:' + t.color + '"><div class="art">' + ART[r.archetype] + '</div><div>' +
        '<p class="hand">Kiểu hustle của bạn</p><h1 tabindex="-1">' + esc(t.name) + '</h1><p class="one hand">' + esc(t.oneLiner) + '</p>' +
        '<div class="scorebox"><b>' + r.overall + '</b><span><strong>Hustle Score / 100.</strong> ' + scoreLine(r.overall) + ' Điểm cao không có nghĩa là người “xịn” hơn.</span></div>' +
      '</div></section>' + blend +
      '<div class="row sec"><a class="btn primary" href="#the">Lấy thẻ kết quả</a></div>' +
      '<section class="sec"><h2>Bạn là kiểu gì</h2><p>' + esc(t.summary) + '</p><p><strong>Động lực cốt lõi:</strong> ' + esc(t.motivation) + '</p></section>' +
      '<section class="sec"><h2>Hình dạng hustle</h2>' + radar(r.dims) + '<p>Nổi nhất: <strong>' + esc(highest.name) + '</strong>. Mỏng nhất: <strong>' + esc(lowest.name) + '</strong>.</p></section>' +
      '<section class="sec"><h2>Tám chiều</h2><div class="dims">' + dims + '</div>' + care + '</section>' +
      tensions +
      (proof ? '<section class="sec"><h2>Bằng chứng do chính bạn cung cấp</h2><p>Một câu trả lời kéo điểm ' + esc(lowest.name) + ' xuống:</p>' + proof + '</section>' : '') +
      '<section class="sec"><h2>Cách bạn vận hành</h2><div class="cols">' +
        '<div class="panel"><h3>Thói quen hành vi</h3>' + list(t.patterns) + '</div>' +
        '<div class="panel good"><h3>Điểm mạnh tự nhiên</h3>' + list(t.strengths) + '</div>' +
        '<div class="panel blind"><h3>Điểm mù</h3>' + list(t.blind) + '</div>' +
        '<div class="panel"><h3>Khi bị áp lực</h3><p>' + esc(t.pressure) + '</p><h3 style="margin-top:18px">Bạn và tham vọng</h3><p>' + esc(t.ambition) + '</p></div>' +
      '</div><div class="panel myth" style="margin-top:16px"><h3>Chỗ bạn hay hiểu lầm về mình</h3><p>' + esc(t.myth) + '</p></div></section>' +
      '<section class="sec"><h2>Làm gì tiếp</h2><ol class="plan">' +
        [lowest, second].map(function (d) { return '<li><span><strong>Cho ' + esc(d.short.toLowerCase()) + ':</strong> ' + esc(d.tip) + '</span></li>'; }).join("") +
        t.tips.map(function (x) { return '<li><span>' + esc(x) + '</span></li>'; }).join("") +
      '</ol></section>' +
      '<div class="row sec"><a class="btn primary" href="#the">Lấy thẻ kết quả</a><button class="btn" data-act="reset">Làm lại test</button></div>' +
      '<p class="fine sec">Kết quả dựa trên 32 câu tự trả lời tại một thời điểm, chưa được kiểm định đo lường. Hãy dùng nó để đặt câu hỏi cho mình. <a href="#cach-tinh">Xem cách chấm điểm.</a></p>';
  }

  /* ---------- Thẻ chia sẻ ---------- */
  function shareText(r) {
    return "Mình ra “" + D.ARCHETYPES[r.archetype].name + "”, Hustle Score " + r.overall + "/100. " + D.ARCHETYPES[r.archetype].oneLiner + " Còn bạn? How Hustle Are You?" +
      (embedded ? "" : " " + location.origin + location.pathname);
  }

  function card() {
    var r = S.score(state.answers), t = D.ARCHETYPES[r.archetype];
    var file = "how-hustle-" + r.archetype + ".png", blob = null;
    app.innerHTML =
      '<section class="share"><h1 tabindex="-1">Thẻ của bạn</h1>' +
      '<img id="cardimg" alt="Thẻ kết quả: ' + esc(t.name) + ', Hustle Score ' + r.overall + '. ' + esc(t.oneLiner) + ' ' + esc(t.card) + '" width="1080" height="1350">' +
      '<div class="row"><button class="btn primary" id="dl" disabled>Tải ảnh về</button><button class="btn" id="sh" hidden>Chia sẻ</button><button class="btn" id="cp">Chép lời khoe</button></div>' +
      '<p class="status" id="st" role="status">Đang in thẻ…</p>' +
      '<a href="#ket-qua">← Về bản phân tích đầy đủ</a></section>';

    var img = document.getElementById("cardimg"), dl = document.getElementById("dl"),
        sh = document.getElementById("sh"), st = document.getElementById("st");
    function say(m) { st.textContent = m; }

    document.getElementById("cp").onclick = function () {
      var text = shareText(r);
      var fail = function () { say("Không chép được. Bôi đen đoạn này để chép: " + text); };
      if (!navigator.clipboard) return fail();
      navigator.clipboard.writeText(text).then(function () { say("Đã chép. Dán vào đâu tuỳ bạn."); }, fail);
    };

    window.HHCard.render(r).then(function (canvas) {
      if (!img.isConnected) return;
      img.src = canvas.toDataURL("image/png");
      img.dataset.textBottom = Math.round(canvas.textBottom);
      canvas.toBlob(function (b) {
        if (!img.isConnected) return;
        if (!b) return say("Không tạo được file. Bạn có thể nhấn giữ vào ảnh để lưu.");
        blob = b; say("");
        dl.disabled = false;
        dl.onclick = function () { download(b, file, say); };
        if (!embedded && navigator.canShare) {
          var f = new File([b], file, { type: "image/png" });
          if (navigator.canShare({ files: [f] })) {
            sh.hidden = false;
            sh.onclick = function () {
              navigator.share({ files: [f], text: shareText(r) }).catch(function (e) {
                if (e.name !== "AbortError") say("Máy không chia sẻ được. Hãy tải ảnh về rồi đăng.");
              });
            };
          }
        }
      }, "image/png");
    }).catch(function () { say("Không vẽ được thẻ trên trình duyệt này. Bạn có thể chụp màn hình trang kết quả."); });
  }

  function download(blob, name, say) {
    if (!embedded) {
      var url = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      say("Đã gửi lệnh tải. Nếu không thấy file, nhấn giữ vào ảnh để lưu.");
      return;
    }
    downloads.then(function (d) {
      if (!d) return say("Bản xem này không cho tải file. Nhấn giữ (hoặc chuột phải) vào ảnh để lưu.");
      return d.save({ filename: name, data: blob }).then(function () { say("Đã lưu."); }, function (e) {
        say(e && e.code === "declined" ? "Đã huỷ lưu." : "Chưa lưu được. Nhấn giữ (hoặc chuột phải) vào ảnh để lưu.");
      });
    });
  }

  /* ---------- Cách tính ---------- */
  function method() {
    app.innerHTML =
      '<article class="doc"><h1 tabindex="-1">Chấm điểm kiểu gì?</h1>' +
      '<h2>Luật tính</h2><ul>' +
      '<li>32 câu chia đều cho 8 chiều, mỗi chiều 4 câu. Mỗi đáp án đáng 0 đến 3 điểm, nên mỗi chiều từ 0 đến 12.</li>' +
      '<li>Mỗi chiều có 1 câu đảo: câu mô tả hành vi ngược, điểm được lật lại (3 trừ điểm gốc) trước khi cộng.</li>' +
      '<li>Mức: 0–4 “Đang mỏng”, 5–8 “Lưng chừng”, 9–12 “Rõ nét”. Đây là ba khoảng chia đều để dễ đọc, không phải chuẩn so với người khác.</li>' +
      '<li>Hustle Score là tổng điểm quy về thang 100. Tám chiều nặng như nhau vì chưa có dữ liệu nào cho phép nói chiều nào quan trọng hơn.</li>' +
      '<li>Kiểu hustle được chọn theo hình dạng hồ sơ: chiều nào cao hay thấp so với trung bình của chính bạn. Điểm tổng cao không đưa bạn vào kiểu “tốt hơn”.</li>' +
      '<li>Một kiểu chỉ được gán khi hai chiều đặc trưng của nó đạt trung bình từ 6/12 và độ khớp đủ rõ. Nếu không, bạn là Nồi Lẩu Thập Cẩm. Hai kiểu khớp sát nhau thì trang kết quả nói rõ là pha trộn.</li></ul>' +
      '<h2>Ý tưởng tâm lý được mượn</h2><ul>' +
      '<li><strong>Tính tận tâm (Big Five) và “grit”</strong> (Duckworth): gợi ý cho phần Kỷ luật. Các phân tích gộp cho thấy grit trùng nhiều với tính tận tâm.</li>' +
      '<li><strong>Nhân cách chủ động</strong> (Bateman &amp; Crant, 1993): phần Chủ động.</li>' +
      '<li><strong>Tư duy phát triển</strong> (Dweck): phần Tư duy phát triển. Hiệu quả của các can thiệp theo hướng này trong nghiên cứu khá khiêm tốn.</li>' +
      '<li><strong>Khả năng thích ứng nghề nghiệp</strong> (Savickas) và <strong>lý thuyết ứng phó</strong> (Lazarus &amp; Folkman): phần Thích nghi, Áp lực, Phục hồi.</li>' +
      '<li><strong>Đam mê hài hoà và đam mê ám ảnh</strong> (Vallerand) cùng <strong>nghiên cứu về phục hồi ngoài giờ làm</strong> (Sonnentag &amp; Fritz): phần Hustle bền vững.</li>' +
      '<li><strong>Thuyết tự quyết</strong> (Deci &amp; Ryan): phân biệt muốn cho mình và muốn vì người khác nhìn.</li></ul>' +
      '<h2>Giới hạn</h2><p>Các ý tưởng trên chỉ là nguồn cảm hứng. Bộ câu hỏi này do chúng tôi tự viết, chưa qua kiểm định độ tin cậy hay độ giá trị, và không thay thế bất kỳ thang đo tâm lý hay tư vấn chuyên môn nào. Sáu kiểu hustle là cách kể chuyện cho dễ nhớ, không phải phân loại khoa học. Mỗi chiều chỉ có 4 câu, nên chênh 1–2 điểm không nói lên nhiều.</p>' +
      '<h2>Dữ liệu của bạn</h2><p>Câu trả lời được lưu trong trình duyệt trên máy bạn để làm tiếp nếu lỡ thoát. Trang không gửi chúng đi đâu. Bấm “Làm lại” là xoá.</p>' +
      '<div class="row sec"><a class="btn primary" href="#trang-chu">Về trang đầu</a></div></article>';
  }

  /* ---------- Điều hướng ---------- */
  function route() {
    var h = location.hash.slice(1);
    var m = /^cau-(\d+)$/.exec(h);
    var dir = 1;
    if (m) {
      var i = Math.min(Math.max(+m[1] - 1, 0), N - 1);
      if (i > firstGap()) return replace("cau-" + (firstGap() + 1)); // không nhảy cóc
      dir = i < shownIndex ? -1 : 1;
      shownIndex = i;
      quiz(i, dir);
      focus("#qtext");
    } else if (h === "ket-qua" || h === "the") {
      if (!S.isComplete(state.answers)) return replace(answered() ? "cau-" + (firstGap() + 1) : "trang-chu");
      if (h === "the") card(); else result();
      focus("h1");
    } else if (h === "cach-tinh") { method(); focus("h1"); }
    else home();
    window.scrollTo(0, 0);
  }
  function focus(sel) { var el = app.querySelector(sel); if (el) el.focus({ preventScroll: true }); }

  var confirmUntil = 0;
  app.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.pick !== undefined) return pick(+b.dataset.pick);
    var act = b.dataset.act;
    if (act === "start") go("cau-1");
    else if (act === "resume") go("cau-" + (firstGap() + 1));
    else if (act === "next") next();
    else if (act === "prev") go(shownIndex === 0 ? "trang-chu" : "cau-" + shownIndex);
    else if (act === "reset") {
      // Bấm hai lần để xoá, tránh mất bài vì lỡ tay.
      if (b.dataset.armed && Date.now() < confirmUntil) { state = fresh(); shownIndex = 0; save(); go("cau-1"); return; }
      b.dataset.armed = "1"; confirmUntil = Date.now() + 5000;
      var label = b.textContent;
      b.textContent = "Bấm lần nữa để xoá bài cũ";
      setTimeout(function () { if (b.isConnected) { b.textContent = label; delete b.dataset.armed; } }, 5000);
    }
  });

  document.addEventListener("keydown", function (e) {
    if (!/^#cau-/.test(location.hash) || e.ctrlKey || e.metaKey || e.altKey) return;
    var k = "1234".indexOf(e.key);
    if (k < 0) k = "abcd".indexOf(e.key.toLowerCase());
    if (k >= 0 && e.key.length === 1) { pick(k); app.querySelectorAll(".ans")[k].focus(); return; }
    var onAnswer = e.target.classList && e.target.classList.contains("ans");
    if (onAnswer && /^Arrow/.test(e.key)) {
      e.preventDefault();
      var cur = +e.target.dataset.pick, to = (cur + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : 3)) % 4;
      pick(to); app.querySelectorAll(".ans")[to].focus();
    } else if (e.key === "Enter" && (onAnswer || e.target.id === "qtext" || e.target === document.body)) {
      e.preventDefault();
      if (onAnswer && e.target.getAttribute("aria-checked") !== "true") pick(+e.target.dataset.pick);
      else next();
    }
  });

  // Không đổi hash khi bấm "tới nội dung chính", để phím tắt trong quiz vẫn chạy.
  document.querySelector(".skip").addEventListener("click", function (e) { e.preventDefault(); app.focus(); });
  window.addEventListener("hashchange", route);
  // Chỉ cảnh báo khi tiến độ không lưu được; lưu được thì rời trang không mất gì.
  window.addEventListener("beforeunload", function (e) {
    if (!canSave && answered()) { e.preventDefault(); e.returnValue = ""; }
  });
  route();
})();
