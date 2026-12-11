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

  /* Continuous snowfall: soft round flakes in 3 depth layers (far = small, slow, faint; near = big, fast, blurred). */
  var flakes = [];
  function seedSnow() {
    flakes = []; var n = W < 500 ? 110 : 210;
    for (var i = 0; i < n; i++) { var z = Math.random();
      flakes.push({ x: Math.random(), y: Math.random(), z: z, r: 1.4 + z * z * 5.2, v: .035 + z * .09, ph: rnd(0, 6.28), sw: rnd(.01, .03) * (.5 + z), a: .5 + z * .5 }); }
  }
  var snowT = performance.now();
  function drawSnow(now) {
    var dt = Math.min(.05, (now - snowT) / 1000); snowT = now;
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i]; if (!reduced) { f.y += f.v * dt; f.ph += dt * (.6 + f.z); if (f.y > 1.03) { f.y = -.03; f.x = Math.random(); } }
      var x = (f.x + Math.sin(f.ph) * f.sw) * W, y = f.y * H, r = f.r * (W < 500 ? .8 : 1);
      var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,' + f.a + ')'); gr.addColorStop(.55, 'rgba(255,255,255,' + f.a * .55 + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
    }
  }

  /* Santa's sleigh: drawn with canvas paths (no image). Flies left -> right across the top of the card, then repeats. */
  var FLY_S = 8, GAP_S = 2, FIRST_S = 0.8, slPin = params.has('sl') ? parseFloat(params.get('sl')) : null, slT0 = performance.now(), trail = [];
  function ell(x, y, rx, ry, rot) { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 6.2832); g.fill(); }
  function line(x1, y1, x2, y2, w, c) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  function deer(x, y, ph, lead) {
    g.save(); g.translate(x, y);
    for (var i = 0; i < 4; i++) { var lx = [-.85, -.5, .5, .85][i], sw = Math.sin(ph + (i % 2 ? 0 : 3.1) + i * .4) * .75;
      line(lx, .35, lx + sw, 1.25 - Math.abs(sw) * .25, .17, '#5b3320'); }
    g.fillStyle = '#7a4a2b'; ell(0, 0, 1.3, .62); g.fillStyle = '#e9d3b0'; ell(.1, .28, .85, .28);
    g.fillStyle = '#7a4a2b'; g.beginPath(); g.moveTo(.85, -.25); g.lineTo(1.35, -1.05); g.lineTo(1.75, -.85); g.lineTo(1.2, .15); g.fill();
    ell(1.7, -1.0, .46, .3, -.35); g.fillStyle = '#5b3320'; ell(2.05, -.92, .22, .17, -.35);
    ell(1.45, -1.3, .12, .26, -.6);
    line(1.5, -1.25, 1.35, -2.0, .09, '#d8b17a'); line(1.38, -1.75, 1.8, -2.1, .07, '#d8b17a'); line(1.4, -1.55, 1.0, -1.9, .07, '#d8b17a');
    line(1.55, -1.2, 1.75, -1.9, .09, '#d8b17a'); line(1.7, -1.6, 2.1, -1.8, .07, '#d8b17a');
    g.fillStyle = '#7a4a2b'; ell(-1.3, -.15, .3, .17, -.5);
    g.fillStyle = '#d4202f'; g.shadowColor = '#ff3b3b'; g.shadowBlur = lead ? 14 : 0; ell(2.22, -.9, .15, .15); g.shadowBlur = 0;
    line(.7, -.35, .7, .45, .12, '#c8102e'); g.restore();
  }
  function santaSleigh(x, y, s, t, tilt) {
    g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s);
    var ph = t * 9;
    line(-.9, -.95, 5.6, -.7 + Math.sin(ph) * .04, .05, '#e8c261');
    deer(5.0, -.2 + Math.sin(ph + .6) * .12, ph + 1.2, true); deer(2.5, -.1 + Math.sin(ph) * .12, ph, false);
    g.fillStyle = '#6b4a2b'; ell(-3.1, -1.25, .85, .75);                                     // gift sack
    g.fillStyle = '#d3202f'; ell(-1.75, -1.15, .78, .9);                                    // Santa body
    g.fillStyle = '#f3c9a3'; ell(-1.7, -2.15, .42, .4);                                     // face
    g.fillStyle = '#fff'; ell(-1.55, -1.85, .42, .4); ell(-2.0, -2.1, .12, .2);              // beard
    g.fillStyle = '#d3202f'; g.beginPath(); g.moveTo(-2.15, -2.35); g.quadraticCurveTo(-1.9, -3.4, -2.75, -3.0); g.lineTo(-2.5, -2.55); g.lineTo(-1.35, -2.35); g.fill();
    g.fillStyle = '#fff'; ell(-1.75, -2.4, .62, .15); ell(-2.78, -3.0, .17, .17);            // hat trim + pom
    line(-1.2, -1.1, -.7, -.95, .22, '#d3202f');
    g.fillStyle = '#c8102e'; g.beginPath(); g.moveTo(-4.1, -1.2); g.quadraticCurveTo(-4.2, .7, -2.7, .75); g.lineTo(.3, .75);
    g.quadraticCurveTo(1.2, .7, 1.35, -.9); g.quadraticCurveTo(.4, -.3, -.2, -.45); g.lineTo(-3.4, -.45); g.quadraticCurveTo(-3.9, -.5, -4.1, -1.2); g.fill();
    line(-3.9, -.5, -.2, -.5, .12, '#f2c14e'); line(-3.4, .45, .1, .45, .1, '#f2c14e');
    line(-3.2, .75, -3.3, 1.35, .1, '#f2c14e'); line(-.6, .75, -.6, 1.35, .1, '#f2c14e');
    g.strokeStyle = '#f2c14e'; g.lineWidth = .2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-4.0, 1.45); g.lineTo(.2, 1.45); g.quadraticCurveTo(1.6, 1.45, 1.55, .15); g.stroke();
    g.restore();
  }
  function drawSleigh(now) {
    var t = (now - slT0) / 1000, u;
    if (slPin != null) u = slPin; else { var c = FLY_S + GAP_S, tt = (t - FIRST_S) % c; if (t < FIRST_S || tt < 0 || tt > FLY_S) { trail.length = 0; return; } u = tt / FLY_S; }
    var sc = W / 36, x = -9 * sc + u * (W + 22 * sc), y = H * (.1 + .025 * Math.sin(u * 6.2832 * 1.0)) + Math.sin(t * 2.2) * sc * .15, tilt = -.07 + .1 * Math.cos(u * 6.2832);
    if (!reduced || slPin != null) {
      trail.push({ x: x - 4 * sc, y: y + 1 * sc, a: 1, r: rnd(1, 2.6) }); if (trail.length > 70) trail.shift();
      for (var i = 0; i < trail.length; i++) { var p = trail[i]; p.a *= .955; p.y += .15; p.x -= .1;
        g.globalAlpha = p.a * .8; g.fillStyle = i % 3 ? '#ffe9a8' : '#fff'; g.shadowColor = '#ffd36b'; g.shadowBlur = 6; g.beginPath(); g.arc(p.x, p.y, p.r * (W < 500 ? .8 : 1), 0, 6.2832); g.fill(); }
      g.globalAlpha = 1; g.shadowBlur = 0;
      santaSleigh(x, y, sc, t, tilt);
    }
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
    raf = 0; var t = (now - t0) / 1000; draw(t); drawSnow(now); drawSleigh(now);
    if (!reduced && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function shower() { if (reduced) return; seed(); t0 = performance.now(); if (!raf) raf = requestAnimationFrame(frame); }
  function play() {
    host.classList.remove('is-in'); void host.offsetWidth; host.classList.add('is-in');
    if (reduced) { draw(0); drawSnow(performance.now()); return; } seed(); t0 = performance.now(); if (!raf) raf = requestAnimationFrame(frame);
  }

  /* Fairy-light glow: positions were detected from the photo (fractions of the square image) and mapped through object-fit:cover. */
  var LIGHTS = [[0.0549,0.0075],[0.0691,0.0328],[0.0971,0.0313],[0.0182,0.0509],[0.0765,0.0492],[0.1016,0.0537],[0.0238,0.0676],[0.0073,0.0745],[0.0198,0.0807],[0.0322,0.0814],[0.0004,0.0922],[0.0657,0.0936],[0.065,0.1125],[0.0868,0.1098],[0.1085,0.1075],[0.1196,0.1201],[0.0019,0.1287],[0.0406,0.1248],[0.0202,0.135],[0.0584,0.1369],[0.1377,0.133],[0.0976,0.1477],[0.1475,0.1472],[0.0458,0.1609],[0.1506,0.1588],[0.0114,0.1695],[0.0802,0.1737],[0.1282,0.1702],[0.0499,0.1799],[0.0719,0.2003],[0.1027,0.2039],[0.0141,0.2128],[0.0936,0.2169],[0.0421,0.2262],[0.0073,0.2333],[0.1078,0.2344],[0.1849,0.2343],[0.0271,0.2524],[0.0855,0.2494],[0.1272,0.2579],[0.1503,0.2614],[0.0918,0.2665],[0.1648,0.2658],[0.0238,0.2744],[0.1018,0.2758],[0.1241,0.279],[0.1355,0.2748],[0.1528,0.2749],[0.1424,0.2851],[0.1784,0.2835],[0.0556,0.2965],[0.0361,0.3054],[0.103,0.3034],[0.1796,0.3042],[0.142,0.3215],[0.1769,0.3208],[0.1917,0.3161],[0.0146,0.3309],[0.1983,0.3299],[0.028,0.3391],[0.2107,0.3372],[0.0681,0.363],[0.0902,0.365],[0.2065,0.3738],[0.232,0.373],[0.4624,0.3787],[0.195,0.3916],[0.4754,0.3907],[0.0462,0.4016],[0.0665,0.3956],[0.1977,0.4072],[0.2118,0.4076],[0.1473,0.4138],[0.4946,0.4126],[0.1818,0.4212],[0.1997,0.4277],[0.2116,0.4213],[0.2338,0.4351],[0.0419,0.4386],[0.1303,0.4409],[0.2167,0.4415],[0.0859,0.4485],[0.064,0.4612],[0.1206,0.4588],[0.1566,0.4567],[0.2466,0.4596],[0.0005,0.4702],[0.083,0.4661],[0.2206,0.4704],[0.2336,0.4667],[0.2721,0.4715],[0.2026,0.4762],[0.2439,0.4773],[0.0234,0.4824],[0.1731,0.4867],[0.2319,0.4861],[0.2766,0.4873],[0.1095,0.4923],[0.212,0.4964],[0.2421,0.4948],[0.2644,0.4922],[0.1168,0.5042],[0.2352,0.5051],[0.0036,0.5147],[0.2502,0.5116],[0.0213,0.5176],[0.221,0.5201],[0.1599,0.5325],[0.2003,0.5325],[0.2313,0.5325],[0.0214,0.5369],[0.0385,0.5409],[0.0653,0.5369],[0.1446,0.5396],[0.1709,0.5392],[0.1881,0.5403],[0.278,0.539],[0.0779,0.5466],[0.1018,0.55],[0.1297,0.5489],[0.2526,0.5488],[0.1635,0.556],[0.1765,0.5579],[0.2425,0.565],[0.1713,0.5708],[0.2173,0.576],[0.265,0.5714],[0.2847,0.5707],[0.3051,0.5732],[0.0161,0.5841],[0.2504,0.5823],[0.2635,0.5841],[0.0853,0.602],[0.2587,0.5972],[0.278,0.5966],[0.1255,0.6089],[0.1933,0.6075],[0.2077,0.6083],[0.2659,0.6069],[0.2867,0.6179],[0.1727,0.6251],[0.2602,0.6268],[0.2729,0.6339],[0.0405,0.6451],[0.2134,0.6412],[0.0461,0.6573],[0.2697,0.6633],[0.3038,0.6608],[0.0954,0.667],[0.075,0.6887],[0.1467,0.6848],[0.2589,0.6883],[0.1194,0.6939],[0.1693,0.6942],[0.2142,0.7041],[0.3013,0.7066],[0.0146,0.7112],[0.07,0.7127],[0.2807,0.7142],[0.2216,0.7203],[0.3258,0.7191],[0.0802,0.7316],[0.1029,0.7318],[0.1155,0.7307],[0.2942,0.7337],[0.1304,0.7407],[0.2397,0.7394],[0.2785,0.7416],[0.3139,0.7377],[0.3469,0.7386],[0.3824,0.7497],[0.3947,0.7517],[0.0389,0.7605],[0.2781,0.7548],[0.3379,0.7558],[0.1037,0.7675],[0.2896,0.763],[0.3476,0.765],[0.3792,0.7644],[0.0548,0.7753],[0.182,0.7757],[0.317,0.7746],[0.338,0.7745],[0.3637,0.772],[0.3918,0.775],[0.0144,0.7824],[0.4175,0.7788],[0.3723,0.792],[0.3891,0.7915],[0.089,0.8017],[0.1366,0.8038],[0.3302,0.8043],[0.3427,0.8034],[0.0968,0.812],[0.2776,0.813],[0.2898,0.8123],[0.313,0.8089],[0.2601,0.8174],[0.3274,0.8168],[0.0367,0.8264],[0.2738,0.8246],[0.032,0.8376],[0.0947,0.8331],[0.0221,0.8449],[0.1122,0.8475],[0.1903,0.8459],[0.2177,0.8477],[0.1736,0.8562],[0.2295,0.8553],[0.3634,0.8569],[0.1912,0.8606],[0.381,0.8612],[0.1686,0.8692],[0.2336,0.8719],[0.2466,0.8711],[0.3381,0.8713],[0.3536,0.8725],[0.3887,0.8738],[0.1814,0.8771],[0.1981,0.8768],[0.2248,0.8807],[0.404,0.8767],[0.1724,0.8909],[0.1909,0.8889],[0.2493,0.885],[0.3026,0.888],[0.3161,0.8867],[0.3754,0.8907],[0.3878,0.8891],[0.2255,0.893],[0.238,0.8996],[0.1931,0.905],[0.2072,0.9142],[0.1948,0.9198]];
  var lc = document.createElement('canvas'); lc.className = 'xmas-fx xmas-lights'; lc.setAttribute('aria-hidden', 'true'); host.insertBefore(lc, cv);
  var lg = lc.getContext('2d'), sprite = document.createElement('canvas'); sprite.width = sprite.height = 64;
  (function () { var s = sprite.getContext('2d'), r = s.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,248,214,1)'); r.addColorStop(.18, 'rgba(255,214,120,.85)'); r.addColorStop(.5, 'rgba(255,170,60,.25)'); r.addColorStop(1, 'rgba(255,150,40,0)');
    s.fillStyle = r; s.fillRect(0, 0, 64, 64); })();
  var lraf = 0, lstart = performance.now(), LW = 0, LH = 0, ldpr = 1;
  var ph = LIGHTS.map(function (p, i) { return { a: (Math.sin(i * 12.9898) * .5 + .5) * 6.28, f: .8 + ((i * 37) % 17) / 17 * 1.6 }; });
  function lsize() { var r = host.getBoundingClientRect(); ldpr = Math.min(window.devicePixelRatio || 1, 2); LW = r.width; LH = r.height; lc.width = LW * ldpr; lc.height = LH * ldpr; lg.setTransform(ldpr, 0, 0, ldpr, 0, 0); }
  function ldraw(now) {
    lraf = 0; var t = (now - lstart) / 1000, k = Math.min(1, Math.max(0, (t - (pin != null ? -9 : 1.4)) / 1.6)), fr = frameOf(LW, LH), sc = fr.sc, ox = fr.ox, oy = fr.oy;
    lg.clearRect(0, 0, LW, LH); lg.globalCompositeOperation = 'lighter';
    var base = sc / 1600 * 46;
    for (var i = 0; i < LIGHTS.length; i++) {
      var x = ox + LIGHTS[i][0] * sc, y = oy + LIGHTS[i][1] * sc; if (x < -20 || x > LW + 20 || y < -20 || y > LH + 20) continue;
      var tw = reduced ? .75 : Math.pow(.5 + .5 * Math.sin(t * ph[i].f * 3.2 + ph[i].a), 2.2), s = base * (.7 + .6 * tw);
      lg.globalAlpha = k * (.08 + .92 * tw); lg.drawImage(sprite, x - s / 2, y - s / 2, s, s);
    }
    if (!reduced && lvisible && !document.hidden) lraf = requestAnimationFrame(ldraw);
  }
  var lvisible = true; lsize();
  function lkick() { if (!lraf) lraf = requestAnimationFrame(ldraw); }
  if (window.ResizeObserver) new ResizeObserver(function () { lsize(); lkick(); }).observe(host);
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { lvisible = e[0].isIntersecting; if (lvisible) lkick(); }).observe(host);
  document.addEventListener('visibilitychange', lkick); lkick();

  /* Maps the square photo into the card: cover-fit, but keep the bouquet/door in view when the card is wide or narrow. */
  function frameOf(w, h) { var sc = Math.max(w, h), k = sc / 1600; return { sc: sc, k: k, ox: Math.min(0, Math.max(w - sc, w / 2 - .6 * 1600 * k)), oy: Math.min(0, Math.max(h - sc, h / 2 - .47 * 1600 * k)) }; }
  /* ---- Door scene: plate (room without bouquet/arm) + hand sprite + door-leaf layer, all drawn on one canvas.
     Loop: door closed -> opens -> Santa's hand pushes the bouquet in -> hold -> hand pulls back -> door closes. ---- */
  var scene = host.querySelector('.xmas-scene'), sg = scene.getContext('2d'), imgs = {}, loaded = 0, SW = 0, SH = 0, sdpr = 1;
  var CYCLE = 10.6, START_AT = 3.4, phFix = params.has('ph') ? parseFloat(params.get('ph')) : null, sraf = 0, svisible = true, sT0 = performance.now(), lastCyc = -1;
  ['plate', 'hand', 'leaf'].forEach(function (k) { var im = new Image(); im.onload = function () { loaded++; skick(); }; im.src = scene.getAttribute('data-' + k); imgs[k] = im; });
  function ss(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function state(p) {   // p = seconds into the cycle
    var open = ss(.6, 2.0, p) - ss(8.2, 9.6, p);
    var hand = ss(1.8, 3.4, p) - ss(7.0, 8.4, p);
    return { open: open, hand: hand };
  }
  function ssize() { var r = host.getBoundingClientRect(); sdpr = Math.min(window.devicePixelRatio || 1, 2); SW = r.width; SH = r.height; scene.width = SW * sdpr; scene.height = SH * sdpr; sg.setTransform(sdpr, 0, 0, sdpr, 0, 0); }
  function sdraw(now) {
    sraf = 0; if (loaded < 3) return;
    var el = (now - sT0) / 1000, ph = phFix != null ? phFix : (el + START_AT) % CYCLE, st = state(ph);
    if (reduced) st = { open: 1, hand: 1 };
    var cyc = Math.floor((el + START_AT) / CYCLE);
    if (phFix == null && !reduced && cyc !== lastCyc && ph >= START_AT && ph < START_AT + .5 && lastCyc !== -1) { shower(); lastCyc = cyc; } else if (lastCyc === -1) lastCyc = cyc;
    var fr = frameOf(SW, SH), sc = fr.sc, ox = fr.ox, oy = fr.oy, k = fr.k;
    sg.clearRect(0, 0, SW, SH);
    sg.drawImage(imgs.plate, ox, oy, sc, sc);
    if (st.hand > .001) {
      var h = st.hand, dx = (1 - h) * 780, bob = reduced ? 0 : Math.sin(el * 1.3) * 4 * h, sca = .9 + .1 * h, rot = (1 - h) * .05;
      var ax = 1388, ay = 740;                       // pivot where the arm meets the door edge
      sg.save(); sg.translate(ox + (ax + dx) * k, oy + (ay + bob) * k); sg.rotate(rot); sg.scale(sca, sca); sg.translate(-ax * k, -ay * k);
      sg.drawImage(imgs.hand, ox + 725 * k - ox, oy + 250 * k - oy, 667 * k, 985 * k); sg.restore();
    }
    var d = 85 * (1 - st.open), L = 1385 - d, lw = 215, ly = 95, lh = 1385;
    // door leaf: the free-edge strip (with the handle) slides left as the door closes, the hinge side stretches to fill
    sg.drawImage(imgs.leaf, 0, 0, 145, lh, ox + L * k, oy + ly * k, 145 * k, lh * k);
    sg.drawImage(imgs.leaf, 145, 0, 70, lh, ox + (L + 145) * k, oy + ly * k, (1600 - L - 145) * k, lh * k);
    if (st.open < 1) { sg.fillStyle = 'rgba(8,20,24,' + (.28 * (1 - st.open)) + ')'; sg.fillRect(ox + L * k, oy + ly * k, (1600 - L) * k, lh * k); }
    glow.style.opacity = String(st.open * (.28 + (reduced ? 0 : .06 * Math.sin(el * 1.7))) * (pin != null || phFix != null ? 1 : Math.min(1, el / 1.2)));
    if (!reduced && phFix == null && svisible && !document.hidden) sraf = requestAnimationFrame(sdraw);
  }
  var glow = host.querySelector('.xmas-glow');
  function skick() { if (!sraf) sraf = requestAnimationFrame(sdraw); }
  ssize();
  if (window.ResizeObserver) new ResizeObserver(function () { ssize(); skick(); }).observe(host);
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { svisible = e[0].isIntersecting; if (svisible) { sT0 += 0; skick(); } }).observe(host);
  document.addEventListener('visibilitychange', skick);
  resize(); seedSnow();
  if (window.ResizeObserver) new ResizeObserver(function () { resize(); seedSnow(); }).observe(host);
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible && !raf) { snowT = performance.now(); raf = requestAnimationFrame(frame); } }).observe(host);
  host.addEventListener('click', play);
  if (pin != null) { host.classList.add('is-in'); host.querySelector('.xmas-img').style.animationDuration = '0s'; host.querySelector('.xmas-img').style.animationDelay = '0s'; seed(); draw(pin); drawSnow(performance.now()); if (slPin == null) slPin = .45; drawSleigh(performance.now()); if (phFix == null) phFix = START_AT; return; }
  var go = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(play); };
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
