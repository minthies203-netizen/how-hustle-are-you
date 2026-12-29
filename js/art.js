/* Sáu nhân vật vẽ tay, một cho mỗi kiểu. SVG thuần để dùng được cả trên trang lẫn trên canvas. */
(function (root) {
  "use strict";
  var INK = "#191451";
  function wrap(body) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400">' +
      '<g stroke="' + INK + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">' + body + '</g></svg>';
  }
  function eyes(x1, x2, y) {
    return '<circle cx="' + x1 + '" cy="' + y + '" r="6" fill="' + INK + '" stroke="none"/><circle cx="' + x2 + '" cy="' + y + '" r="6" fill="' + INK + '" stroke="none"/>';
  }
  var ART = {
    engine: wrap('<path d="M46 118C20 118 8 134 6 150c18-6 26 2 40-8-4 14 4 22 14 24 0-12 8-20 18-24z" fill="#ffd84a"/>' +
      '<path d="M50 122C62 62 110 26 180 22c-4 68-38 118-100 132z" fill="#ff6a1f"/>' + eyes(112, 142, 76) +
      '<path d="M110 96q18 20 36-4z" fill="#fff"/><path d="M14 74h30M22 98h22" fill="none"/>'),
    builder: wrap('<rect x="40" y="76" width="120" height="100" rx="14" fill="#8d8df9"/>' +
      '<path d="M40 110h120M40 144h120M100 110v34M72 144v32M128 144v32" fill="none" stroke-width="3"/>' +
      '<path d="M48 76c0-62 104-62 104 0z" fill="#ffd84a"/><path d="M34 76h132M100 30v26" fill="none"/>' +
      '<rect x="62" y="84" width="76" height="34" rx="12" fill="#fff" stroke="none"/>' + eyes(84, 116, 96) + '<path d="M90 110h20" fill="none"/>'),
    chameleon: wrap('<path d="M40 128c0-50 34-80 76-80 40 0 66 28 66 62 0 24-18 38-46 38H76c-6 34-60 30-56-4 3-24 36-22 32-2-2 10-16 9-16 1" fill="#7fe0b5"/>' +
      '<circle cx="142" cy="90" r="24" fill="#fff"/>' + '<circle cx="148" cy="90" r="9" fill="' + INK + '" stroke="none"/>' +
      '<path d="M140 126q20 8 36-6M80 148v22h16M128 148v22h16" fill="none"/>' +
      '<circle cx="80" cy="88" r="9" fill="#ff7ac6"/><circle cx="94" cy="118" r="7" fill="#ffd84a"/>'),
    dreamer: wrap('<path d="M100 26c-36 0-60 26-60 58 0 22 12 34 22 46 6 8 8 14 8 20h60c0-6 2-12 8-20 10-12 22-24 22-46 0-32-24-58-60-58z" fill="#ffd84a"/>' +
      '<rect x="72" y="150" width="56" height="28" rx="8" fill="#ff7ac6"/>' + eyes(82, 118, 84) + '<path d="M80 104q20 22 40 0z" fill="#fff"/>' +
      '<path d="M100 4v8M30 34l10 8M170 34l-10 8M12 92h14M174 92h14" fill="none"/>'),
    keeper: wrap('<path d="M100 14c4 24 34 34 34 62a34 34 0 0 1-68 0c0-16 8-24 16-30 0 10 4 16 10 18-4-20 0-36 8-50z" fill="#ff6a1f"/>' +
      '<path d="M58 110h84v56a18 18 0 0 1-18 18H76a18 18 0 0 1-18-18z" fill="#ffd84a"/><path d="M142 124c30-4 30 40 0 36" fill="none"/>' +
      '<path d="M76 134q9 9 18 0M108 134q9 9 18 0M90 158q10 8 20 0" fill="none"/>' +
      '<circle cx="74" cy="154" r="6" fill="#ff7ac6" stroke="none"/><circle cx="128" cy="154" r="6" fill="#ff7ac6" stroke="none"/>'),
    hotpot: wrap('<path d="M70 58c-12-14 10-22 0-38M100 54c-12-14 10-22 0-40M130 58c-12-14 10-22 0-38" fill="none"/>' +
      '<circle cx="66" cy="90" r="20" fill="#ff7ac6"/><circle cx="104" cy="84" r="24" fill="#7fe0b5"/><circle cx="138" cy="92" r="18" fill="#ffd84a"/>' +
      '<path d="M28 96h144c0 52-30 84-72 84S28 148 28 96z" fill="#ff6a5e"/><path d="M28 110H12M172 110h16" fill="none"/>' +
      eyes(78, 122, 128) + '<path d="M84 148q16 14 32 0" fill="none"/>')
  };
  root.HHArt = ART;
})(this);
