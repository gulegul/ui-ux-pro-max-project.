/* Christmas hero: same effects as the rose hero. Blur+light "bloom" reveal of the photo, one shower of falling
   petals in the bouquet's own colours (red + cream) with gold sparkles, then it settles. Click/tap replays. */
(function () {
  'use strict';
  var host = document.getElementById('xmas'); if (!host) return;
  var cv = host.querySelector('.xmas-fx'), g = cv.getContext('2d');
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, dpr = 1, items = [], t0 = 0, raf = 0, visible = true, SHOW_S = 7;
  var params = new URLSearchParams(location.search), pin = params.has('t') ? parseFloat(params.get('t')) : null;
  var COLS = [['#b30f24', '#7d0716'], ['#d41a32', '#8e0a1a'], ['#9d0b1f', '#5e0510'], ['#f6ead0', '#d9c08a']];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function resize() {
    var r = host.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function seed() {
    items = []; var n = W < 500 ? 22 : 34, i;
    for (i = 0; i < n; i++) {
      var c = COLS[(Math.random() < .8) ? (Math.random() * 3) | 0 : 3];
      items.push({ k: 'p', x: rnd(.05, .95), delay: rnd(0, 1.6), dur: rnd(3.2, 5.2), s: rnd(9, 20), c: c,
        ph: rnd(0, 6.28), sw: rnd(.03, .08), rot: rnd(0, 6.28), rs: rnd(-3, 3) });
    }
    for (i = 0; i < 26; i++) items.push({ k: 's', x: rnd(.03, .95), y: rnd(.04, .92), delay: rnd(.6, 3.4), dur: rnd(.7, 1.4), s: rnd(5, 11) });
  }
  function petal(x, y, s, rot, c, a) {
    g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = a;
    var gr = g.createLinearGradient(0, -s, 0, s); gr.addColorStop(0, c[0]); gr.addColorStop(1, c[1]);
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, -s);
    g.bezierCurveTo(s * .9, -s * .5, s * .8, s * .7, 0, s); g.bezierCurveTo(-s * .8, s * .7, -s * .9, -s * .5, 0, -s);
    g.fill(); g.restore();
  }
  function spark(x, y, s, a) {
    g.save(); g.translate(x, y); g.globalAlpha = a; g.fillStyle = '#ffe9a8'; g.shadowColor = '#ffd36b'; g.shadowBlur = s * 1.6;
    g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * .12, -s * .12, s, 0); g.quadraticCurveTo(s * .12, s * .12, 0, s);
    g.quadraticCurveTo(-s * .12, s * .12, -s, 0); g.quadraticCurveTo(-s * .12, -s * .12, 0, -s); g.fill(); g.restore();
  }
  function draw(t) {
    g.clearRect(0, 0, W, H);
    for (var i = 0; i < items.length; i++) {
      var p = items[i], u = (t - p.delay) / p.dur;
      if (u <= 0 || u >= 1) continue;
      if (p.k === 'p') {
        var a = Math.min(1, u * 8) * Math.min(1, (1 - u) * 6);
        var x = p.x * W + Math.sin(u * 6 + p.ph) * W * p.sw, y = -20 + u * (H + 40);
        petal(x, y, p.s * (W < 500 ? .8 : 1), p.rot + u * p.rs * 3, p.c, a * .95);
      } else {
        var tw = Math.sin(u * Math.PI); spark(p.x * W, p.y * H, p.s * tw, tw * .95);
      }
    }
  }
  function frame(now) {
    raf = 0; var t = (now - t0) / 1000; draw(t);
    if (t < SHOW_S && visible && !document.hidden) raf = requestAnimationFrame(frame); else if (t >= SHOW_S) g.clearRect(0, 0, W, H);
  }
  function play() {
    host.classList.remove('is-in'); void host.offsetWidth; host.classList.add('is-in');
    if (reduced) return; seed(); t0 = performance.now(); if (!raf) raf = requestAnimationFrame(frame);
  }
  resize();
  if (window.ResizeObserver) new ResizeObserver(function () { resize(); }).observe(host);
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible && !raf && performance.now() - t0 < SHOW_S * 1000) raf = requestAnimationFrame(frame); }).observe(host);
  host.addEventListener('click', play);
  if (pin != null) { host.classList.add('is-in'); host.querySelector('.xmas-img').style.animationDuration = '0s'; host.querySelector('.xmas-img').style.animationDelay = '0s'; seed(); draw(pin); return; }
  var go = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(play); };
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
