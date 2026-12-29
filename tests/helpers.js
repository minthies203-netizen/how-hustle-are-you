const D = require("../js/data.js");
const S = require("../js/scoring.js");

// Dựng bộ 32 câu trả lời cho ra đúng điểm thô mong muốn ở từng chiều.
function answersFor(dims) {
  const left = { ...dims }, seen = {};
  return D.QUESTIONS.map(q => {
    seen[q.dim] = (seen[q.dim] || 0) + 1;
    const v = Math.min(3, Math.ceil(left[q.dim] / (5 - seen[q.dim])));
    left[q.dim] -= v;
    return [0, 1, 2, 3].find(i => S.itemScore(q, i) === v);
  });
}

const P = (amb, ini, dis, res, gro, ada, pre, sus) => ({ amb, ini, dis, res, gro, ada, pre, sus });
const PROFILES = {
  engine: P(11, 11, 7, 7, 7, 7, 3, 2),
  builder: P(5, 5, 11, 10, 6, 3, 7, 7),
  chameleon: P(5, 7, 2, 7, 7, 11, 11, 5),
  dreamer: P(11, 7, 3, 3, 11, 7, 6, 6),
  keeper: P(3, 3, 7, 7, 6, 6, 11, 11),
  hotpot: P(7, 7, 7, 6, 7, 6, 7, 7)
};

module.exports = { answersFor, PROFILES };
