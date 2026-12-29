/*
 * Luật chấm điểm (hàm thuần, không đụng DOM).
 * 1. Mỗi câu 0..3 điểm. Câu đảo chiều: 3 - điểm gốc.
 * 2. Mỗi chiều có 4 câu, điểm thô 0..12. Mức: 0-4 thấp, 5-8 vừa, 9-12 rõ.
 * 3. Hustle Score = tổng 32 câu / 96 * 100, làm tròn. Các chiều nặng như nhau.
 * 4. Kiểu chính được chọn theo HÌNH DẠNG hồ sơ, không theo điểm tổng:
 *    lấy điểm từng chiều trừ trung bình của chính người đó, rồi đo độ khớp với
 *    mẫu của 5 kiểu. Kiểu chỉ hợp lệ khi các chiều "nổi" của nó đạt trung bình >= 6/12.
 *    Không kiểu nào khớp >= MATCH_MIN thì là Nồi Lẩu (hồ sơ cân, chưa nghiêng rõ).
 */
(function (root) {
  "use strict";
  var data = typeof module !== "undefined" && module.exports ? require("./data.js") : root.HHData;

  var KEYS = data.DIMENSIONS.map(function (d) { return d.key; });
  var MATCH_MIN = 2.0;   // đơn vị: điểm thô
  var BLEND_GAP = 0.75;  // kiểu thứ hai sát hơn mức này thì báo "pha trộn"
  var SIGNATURE_MIN = 6;

  // Mỗi mẫu có tổng trọng số bằng 0 nên mức điểm cao hay thấp không làm lợi cho kiểu nào.
  var PATTERNS = {
    engine:    { w: { amb: 1, ini: 1, pre: -1, sus: -1 },                 sig: ["amb", "ini"] },
    builder:   { w: { dis: 1, res: 1, ada: -1, amb: -0.5, ini: -0.5 },    sig: ["dis", "res"] },
    chameleon: { w: { ada: 1, pre: 1, dis: -1, amb: -0.5, sus: -0.5 },    sig: ["ada", "pre"] },
    dreamer:   { w: { amb: 1, gro: 1, dis: -1, res: -1 },                 sig: ["amb", "gro"] },
    keeper:    { w: { sus: 1, pre: 1, amb: -1, ini: -1 },                 sig: ["sus", "pre"] }
  };

  function itemScore(question, choice) {
    var v = question.options[choice].v;
    return question.r ? 3 - v : v;
  }

  function dimensionScores(answers) {
    if (!isComplete(answers)) throw new Error("Cần đủ " + data.QUESTIONS.length + " câu trả lời hợp lệ");
    var s = {};
    KEYS.forEach(function (k) { s[k] = 0; });
    data.QUESTIONS.forEach(function (question, i) { s[question.dim] += itemScore(question, answers[i]); });
    return s;
  }

  function isComplete(answers) {
    if (!Array.isArray(answers) || answers.length !== data.QUESTIONS.length) return false;
    return data.QUESTIONS.every(function (question, i) {
      var a = answers[i];
      return Number.isInteger(a) && a >= 0 && a < question.options.length;
    });
  }

  function level(raw) { return raw <= 4 ? "low" : raw <= 8 ? "mid" : "high"; }

  function classify(s) {
    var mean = KEYS.reduce(function (t, k) { return t + s[k]; }, 0) / KEYS.length;
    var ranked = Object.keys(PATTERNS).map(function (id) {
      var p = PATTERNS[id], dot = 0, norm = 0;
      Object.keys(p.w).forEach(function (k) { dot += p.w[k] * (s[k] - mean); norm += p.w[k] * p.w[k]; });
      var sig = p.sig.reduce(function (t, k) { return t + s[k]; }, 0) / p.sig.length;
      return { id: id, match: dot / Math.sqrt(norm), eligible: sig >= SIGNATURE_MIN };
    }).filter(function (r) { return r.eligible && r.match >= MATCH_MIN; })
      .sort(function (a, b) { return b.match - a.match; });

    if (!ranked.length) return { id: "hotpot", second: null };
    var second = ranked[1] && ranked[0].match - ranked[1].match < BLEND_GAP ? ranked[1].id : null;
    return { id: ranked[0].id, second: second };
  }

  function score(answers) {
    var s = dimensionScores(answers);
    var total = KEYS.reduce(function (t, k) { return t + s[k]; }, 0);
    var type = classify(s);
    return {
      dims: s,
      total: total,
      overall: Math.round(total / (KEYS.length * 12) * 100),
      archetype: type.id,
      second: type.second,
      tensions: data.TENSIONS.filter(function (t) { return t.when(s); }).slice(0, 3)
    };
  }

  var api = { KEYS: KEYS, PATTERNS: PATTERNS, MATCH_MIN: MATCH_MIN, itemScore: itemScore, isComplete: isComplete,
              dimensionScores: dimensionScores, level: level, classify: classify, score: score };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.HHScore = api;
})(this);
