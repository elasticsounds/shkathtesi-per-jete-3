// sl-guard.js — keeps the sign-language video on screen.
// The reader remembers where the video box was dragged to (localStorage "slVideoPosition") and puts it back there
// without checking that the spot still exists. After dragging it on a large window, the box opens off-screen on a
// smaller one and the sign-language button appears to do nothing. This drops a saved position that no longer fits.
(function () {
  'use strict';
  var KEY = 'slVideoPosition', BOX_W = 320, MARGIN = 80;
  function fits(p) {
    return p && typeof p.x === 'number' && typeof p.y === 'number' &&
      p.x >= 0 && p.y >= 0 && p.x <= window.innerWidth - Math.min(BOX_W, window.innerWidth) && p.y <= window.innerHeight - MARGIN;
  }
  function dropIfLost() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw === null) return false;
      var p = null;
      try { p = JSON.parse(raw); } catch (e) { p = null; }
      if (fits(p)) return false;
      localStorage.removeItem(KEY);
      return true;
    } catch (e) { return false; }
  }
  dropIfLost();   // runs before the reader starts, so it never sees a position that is off-screen

  // If the window is made smaller while the video is open, bring the box back into view.
  var timer = null;
  window.addEventListener('resize', function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var v = document.querySelector('video[src*="/video/"]'), box = v ? v.parentElement : null;
      if (!box) { dropIfLost(); return; }
      var r = box.getBoundingClientRect();
      if (r.left >= 0 && r.top >= 0 && r.right <= window.innerWidth && r.bottom <= window.innerHeight) return;
      dropIfLost();
      box.style.inset = 'auto 16px 80px auto';
    }, 200);
  });
})();
