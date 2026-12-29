const test = require("node:test");
const assert = require("node:assert/strict");
const D = require("../js/data.js");
const S = require("../js/scoring.js");
const { answersFor, PROFILES } = require("./helpers.js");

test("32 câu, 4 đáp án điểm 0..3 khác nhau, mỗi chiều 4 câu gồm 1 câu đảo", () => {
  assert.equal(D.QUESTIONS.length, 32);
  for (const q of D.QUESTIONS) {
    assert.deepEqual(q.options.map(o => o.v).sort(), [0, 1, 2, 3], q.text);
    assert.equal(new Set(q.options.map(o => o.t)).size, 4);
  }
  assert.equal(new Set(D.QUESTIONS.map(q => q.text)).size, 32);
  for (const d of D.DIMENSIONS) {
    const qs = D.QUESTIONS.filter(q => q.dim === d.key);
    assert.equal(qs.length, 4, d.key);
    assert.equal(qs.filter(q => q.r).length, 1, d.key);
  }
});

test("đáp án điểm cao nhất nằm đều ở 4 vị trí", () => {
  const pos = [0, 0, 0, 0];
  D.QUESTIONS.forEach(q => pos[[0, 1, 2, 3].find(i => S.itemScore(q, i) === 3)]++);
  assert.deepEqual(pos, [8, 8, 8, 8]);
});

test("mọi đáp án của mọi câu cộng đúng chiều, câu đảo lật đúng", () => {
  const base = D.QUESTIONS.map(() => 0);
  D.QUESTIONS.forEach((q, i) => {
    q.options.forEach((o, k) => {
      const want = q.r ? 3 - o.v : o.v;
      assert.equal(S.itemScore(q, k), want);
      const a = base.slice(); a[i] = k;
      const diff = S.dimensionScores(a)[q.dim] - S.dimensionScores(base)[q.dim];
      assert.equal(diff, want - S.itemScore(q, 0));
    });
  });
});

test("biên: thấp nhất 0, cao nhất 100", () => {
  const pick = target => D.QUESTIONS.map(q => [0, 1, 2, 3].find(i => S.itemScore(q, i) === target));
  assert.equal(S.score(pick(0)).overall, 0);
  assert.equal(S.score(pick(3)).overall, 100);
  assert.equal(S.score(pick(0)).archetype, "hotpot");
  assert.equal(S.score(pick(3)).archetype, "hotpot");
});

test("mức chia đúng ở ranh giới", () => {
  assert.deepEqual([0, 4, 5, 8, 9, 12].map(S.level), ["low", "low", "mid", "mid", "high", "high"]);
});

test("thiếu hoặc sai câu trả lời thì báo lỗi", () => {
  assert.throws(() => S.score([]));
  const a = D.QUESTIONS.map(() => 0); a[5] = null; assert.throws(() => S.score(a));
  a[5] = 4; assert.throws(() => S.score(a));
});

test("cả 6 kiểu đều đạt được", () => {
  for (const [id, dims] of Object.entries(PROFILES)) {
    const r = S.score(answersFor(dims));
    assert.deepEqual(r.dims, dims);
    assert.equal(r.archetype, id);
  }
});

test("kiểu phụ thuộc hình dạng, không phụ thuộc mức điểm", () => {
  const up = dims => Object.fromEntries(Object.entries(dims).map(([k, v]) => [k, v + 1]));
  for (const [id, dims] of Object.entries(PROFILES)) assert.equal(S.classify(up(dims)).id, id);
});

test("không gán kiểu theo thế mạnh mà người làm không có", () => {
  const s = { amb: 1, ini: 1, dis: 2, res: 2, gro: 2, ada: 2, pre: 5, sus: 5 };
  assert.equal(S.classify(s).id, "hotpot");
});

test("mỗi kiểu và mỗi chiều có đủ nội dung", () => {
  for (const a of Object.values(D.ARCHETYPES)) {
    for (const k of ["name", "oneLiner", "card", "summary", "motivation", "pressure", "ambition", "myth"]) assert.ok(a[k], a.name + " " + k);
    for (const k of ["patterns", "strengths", "blind", "tips"]) assert.ok(a[k].length >= 3, a.name + " " + k);
  }
  for (const d of D.DIMENSIONS) for (const k of ["low", "mid", "high", "tip"]) assert.ok(d[k]);
});
