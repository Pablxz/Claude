// robi.js: "El robot que salía de noche" (60 s, vertical 1080×1920). See guion/el-robot-que-salia-de-noche.md.
// Shots follow the narration track (audio/narracion.wav); WORDS (robi_words.js) drives the karaoke captions.
(() => {
  // ---------- characters ----------
  const RB = { col: '#9FB6C6', dk: '#5F7A8E', lt: '#DCE8F0' };
  const GREEN = '#7BD389', GREEN_OFF = '#3E4A44';
  // Robi: the steel robot, antenna light on/off; o.bag = carrying the bread bag (in the near arm)
  function robi(x, y, u, o) {
    const V = o.view || 'front', half = V === 'side' ? 3.1 : 5;
    clawd(x, y, u, { ...RB, ...o, draw: (u, sw) => {
      const sway = .3 * Math.sin(T * 3);
      inkLine([[0, -8 * u], [sway * u * .5, -9.2 * u], [sway * u, -10.1 * u]], sw * 1.1, PAL.ink, 'ink', .5);
      paint(ellPts(sway * u, -10.5 * u, .6 * u, .6 * u, 12), { wash: o.ant ? GREEN : GREEN_OFF, ink: PAL.ink, sw: sw * .7 });
      for (const s of [-1, 1]) paint(ellPts(s * (half - .7) * u, -7.3 * u, .22 * u, .22 * u, 8), { wash: RB.dk, ink: null });
    }, armR: o.bag ? (u, sw) => bag(0, u * .2, u, o.bag) : undefined });
    if (o.ant) glow(x + (V === 'back' ? 0 : 0), y - 10.5 * u, 3 * u, '#8CFFA0', .7);
  }
  function bag(x, y, u, full) {   // a paper bread bag hanging from the arm tip
    paint([[x - 1.1 * u, y], [x + 1.1 * u, y], [x + 1.4 * u, y + 2.8 * u], [x - 1.4 * u, y + 2.8 * u]], { wash: '#E6C99A', ink: PAL.ink, sw: .8 });
    if (full) paint(ellPts(x, y - .1 * u, u * .9, u * .45, 12), { wash: '#C98B4A', ink: PAL.ink, sw: .7 });
  }
  // cats: sitting, eating (head down), curled asleep. s = size unit (~body height 4s)
  function cat(x, y, s, o = {}) {
    const col = o.col || '#8C8C8C', dk = mixCol(col, PAL.ink, .35), d = o.flip ? -1 : 1, tr = o.tremble ? (Math.floor(T * 12) % 2 ? 1 : -1) * s * .06 : 0;
    push(); translate(x + tr, y); scale(d, 1);
    if (o.pose === 'curl') {
      paint(ribbon([[1.4 * s, -.3 * s], [2.2 * s, -.8 * s], [1.6 * s, -1.4 * s]], .35 * s, .2 * s), { wash: dk, ink: PAL.ink, sw: .7 });
      paint(ellPts(0, -.8 * s, 1.9 * s, .9 * s, 18), { wash: col, ink: PAL.ink, sw: .9 });
      paint(ellPts(-1.3 * s, -1.1 * s, .8 * s, .7 * s, 14), { wash: col, ink: PAL.ink, sw: .8 });
      for (const k of [-1, 1]) paint([[-1.3 * s + k * .45 * s, -1.6 * s], [-1.3 * s + k * .75 * s, -2.1 * s], [-1.3 * s + k * .1 * s, -1.75 * s]], { wash: col, ink: PAL.ink, sw: .6 });
      if (o.patch) paint(ellPts(-.4 * s, -.6 * s, .5 * s, .3 * s, 10), { wash: '#F4EFE6', ink: null });
      for (const k of [-1, 1]) inkLine([[-1.3 * s + k * .35 * s - .12 * s, -1.15 * s], [-1.3 * s + k * .35 * s + .12 * s, -1.1 * s]], .7, PAL.ink, 'inkfine', .3);
      pop(); return;
    }
    const eat = o.pose === 'eat' ? (o.bob ?? 1) : 0, hx = .3 * s + eat * .9 * s, hy = -3.6 * s + eat * 2.2 * s;
    paint(ribbon([[.9 * s, -.3 * s], [2 * s, -.6 * s], [2.3 * s, -1.8 * s], [1.9 * s, -2.4 * s]], .35 * s, .2 * s), { wash: dk, ink: PAL.ink, sw: .7 });   // tail
    paint(ellPts(0, -1.6 * s, 1.3 * s, 1.7 * s, 18), { wash: col, ink: PAL.ink, sw: .9 });
    if (o.patch) paint(ellPts(.2 * s, -2 * s, .55 * s, .7 * s, 12), { wash: '#F4EFE6', ink: null });
    paint(ellPts(hx, hy, 1.05 * s, .95 * s, 16), { wash: col, ink: PAL.ink, sw: .8 });
    const ear = o.earsDown ? .35 : 0;
    for (const k of [-1, 1]) paint([[hx + k * .5 * s, hy - .6 * s], [hx + k * (.85 + ear) * s, hy - (1.4 - ear) * s], [hx + k * .1 * s, hy - .85 * s]], { wash: col, ink: PAL.ink, sw: .6 });
    if (o.eyes !== 'closed') for (const k of [-1, 1]) {
      paint(ellPts(hx + k * .38 * s, hy - .05 * s, .2 * s, (o.bigEyes ? .3 : .22) * s, 10), { wash: o.eyeCol || '#D9E36A', ink: PAL.ink, sw: .5 });
      paint(ellPts(hx + k * .38 * s + (o.look || 0) * .06 * s, hy - .03 * s, .06 * s, (o.bigEyes ? .2 : .14) * s, 8), { wash: PAL.ink, ink: null });
    } else for (const k of [-1, 1]) inkLine([[hx + k * .38 * s - .15 * s, hy], [hx + k * .38 * s + .15 * s, hy + .05 * s]], .8, PAL.ink, 'inkfine', .3);
    paint(ellPts(hx, hy + .3 * s, .1 * s, .07 * s, 8), { wash: '#E9A0A8', ink: null });
    pop();
  }
  // a pair of eyes in the dark
  function eyesDark(x, y, s, k) {
    if (k <= 0) return;
    glow(x, y, 26 * s, '#E6F27A', .5 * k);
    for (const d of [-1, 1]) paint(ellPts(x + d * 12 * s, y, 6 * s * backOut(k), 8 * s * backOut(k), 10), { wash: '#E6F27A', ink: null });
  }

  // ---------- captions (karaoke, top centre) ----------
  const MC = document.createElement('canvas').getContext('2d');
  const CFONT = s => `800 ${s}px "Inter", "Helvetica Neue", Arial, sans-serif`;
  function captions(t) {
    // the current line: from its first word (−0.15 s) until the next line starts (or 0.7 s after it ends)
    let L = -1;
    for (let i = 0; i < WORDS.length; i++) if (t >= WORDS[i][2] - .15) L = WORDS[i][0];
    if (L < 0) return;
    const ws = WORDS.filter(w => w[0] === L), last = ws[ws.length - 1];
    const next = WORDS.find(w => w[0] === L + 1);
    if (t > last[3] + .7 && (!next || t < next[2] - .15)) return;
    const size = 60, gap = 16, maxW = 900; MC.font = CFONT(size);
    const rows = [[]]; let rw = 0;
    for (const w of ws) { const ww = MC.measureText(w[1]).width; if (rw + ww > maxW && rows[rows.length - 1].length) { rows.push([]); rw = 0; } rows[rows.length - 1].push([w, ww]); rw += ww + gap; }
    rows.forEach((row, r) => {
      const tw = row.reduce((s, [, ww]) => s + ww + gap, -gap); let x = W / 2 - tw / 2; const y = 300 + r * (size * 1.25);
      for (const [w, ww] of row) {
        const active = t >= w[2] - .03 && t < (ws[ws.indexOf(w) + 1]?.[2] ?? w[3] + .7), said = t >= w[2] - .03;
        if (w[4] && said) {   // highlighted key word: a selection box
          paint(rrPts(x - 10, y - size * .62, ww + 20, size * 1.24, 10), { wash: '#3F6FD8', washOp: 150, ink: '#9CC0FF', sw: 1.2 });
          for (const [hx, hy] of [[x - 10, y - size * .62], [x + ww + 10, y + size * .62]]) paint(ellPts(hx, hy, 7, 7, 10), { wash: '#FFFFFF', ink: '#3F6FD8', sw: 1 });
        }
        letter(w[1], x, y, size, active || w[4] && said ? '#FFFFFF' : said ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.28)',
          { font: CFONT(size), align: 'left', ink: false, stroke: 'rgba(20,22,48,.85)', screen: true });
        x += ww + gap;
      }
    });
  }

  // ---------- sets ----------
  const FLOOR = 1500, HOLE = [585, 1310, 190, 190];   // the door's cat flap (x, y, w, h); door bottom at FLOOR
  const night = (k, col = '#0E1230') => { if (k > .01) { boilSeed('night'); paint(rectPts(-300, -300, W + 600, H + 600), { wash: col, washOp: 255 * k, ink: null }); } };
  // kitchen with the back door facing camera; robi(...) is drawn by the caller between back() and front()
  function kitchenBack(t, o = {}) {
    boilSeed('kwall');
    paint(rectPts(-400, -300, W + 800, FLOOR + 300, 2), { wash: o.day ? '#CFDCEB' : '#28345E', ink: null });
    paint(rectPts(-400, FLOOR, W + 800, 900, 2), { wash: o.day ? '#B9C4D2' : '#1E2648', ink: null });
    inkLine([[-300, FLOOR], [W / 2, FLOOR + 2], [W + 300, FLOOR]], 1.2, PAL.ink, 'ink', .3);
    // window with the moon (left) and a counter
    paint(rectPts(80, 520, 300, 360, 2), { wash: o.day ? '#F7D9B8' : '#0E1638', ink: PAL.ink, sw: 1.2 });
    if (!o.day) { paint(ellPts(300, 620, 34, 34, 16), { wash: PAL.cream, ink: PAL.ink, sw: .6 }); glow(300, 620, 120, '#BFD0FF', .5); }
    paint(rectPts(225, 520, 10, 360), { wash: '#8090B0', ink: null });
    paint(rectPts(-100, 1080, 420, 420, 2), { wash: o.day ? '#E8E2D6' : '#3A4472', ink: PAL.ink, sw: 1 });
    paint(rectPts(-110, 1060, 440, 30, 1), { wash: o.day ? '#C9BCA6' : '#4B5588', ink: PAL.ink, sw: 1 });
    // outside, seen through the flap's hole
    paint(rectPts(HOLE[0], HOLE[1], HOLE[2], HOLE[3]), { wash: '#0A0F2C', ink: null });
    paint(starPts(HOLE[0] + 140, HOLE[1] + 50, 6, .35, 4), { wash: PAL.cream, ink: null });
  }
  function kitchenFront(t, flapA, o = {}) {   // the door around the hole, and the swinging flap
    boilSeed('door');
    const [hx, hy, hw, hh] = HOLE, dx = 470, dw = 420, dy = 600, col = o.day ? '#B07A52' : '#5E4636';
    paint(rectPts(dx, dy, dw, hy - dy, 1), { wash: col, ink: null });
    paint(rectPts(dx, hy, hx - dx, FLOOR - hy, 1), { wash: col, ink: null });
    paint(rectPts(hx + hw, hy, dx + dw - hx - hw, FLOOR - hy, 1), { wash: col, ink: null });
    paint(rectPts(hx, hy + hh, hw, FLOOR - hy - hh, 1), { wash: col, ink: null });
    inkLine([[dx, FLOOR], [dx, dy], [dx + dw, dy], [dx + dw, FLOOR]], 1.3, PAL.ink, 'ink', 0);
    paint(ellPts(dx + dw - 50, 1020, 14, 14, 10), { wash: '#E9C46A', ink: PAL.ink, sw: .7 });
    paint(rectPts(hx - 10, hy - 10, hw + 20, 12, 1), { wash: '#3B2E26', ink: PAL.ink, sw: .8 });
    const k = Math.cos(clamp(Math.abs(flapA), 0, 1.45)), fh = hh * k;   // flap seen edge-on as it swings
    if (fh > 4) paint(rectPts(hx + 6, hy, hw - 12, fh, 1), { wash: flapA > 0 ? '#7E8BA0' : '#A9B6C8', washOp: 255, ink: PAL.ink, sw: .8 });
  }
  const swing = (t, t0, a0 = 1.1) => t < t0 ? 0 : a0 * Math.exp(-(t - t0) * 1.6) * Math.cos((t - t0) * 7);
  // Robi going through the flap: p 0 (well in front) → .6 (at the door) → 1 (through, gone)
  function robiThrough(p, o = {}) {
    if (p >= .98) return;
    const near = p < .6, k = near ? p / .6 : (p - .6) / .4;
    const y = near ? lerp(1820, FLOOR, ease(k)) : lerp(FLOOR, FLOOR - 40, k), u = near ? lerp(26, 15, ease(k)) : lerp(15, 11, k);
    const x = lerp(W / 2, HOLE[0] + HOLE[2] / 2, ease(Math.min(1, p / .6)));
    robi(x, y, u, { view: 'back', ant: true, noShadow: !near, walk: p * 10, ...o });
  }

  function bedroom(t, day) {
    boilSeed('bed');
    paint(rectPts(-300, -300, W + 600, H + 600), { wash: day ? '#E9D9C2' : '#1B2245', ink: null });
    paint(rectPts(760, 520, 260, 980, 2), { wash: day ? '#A9774F' : '#2C2A44', ink: PAL.ink, sw: 1.1 });   // door
    if (!day) paint(rectPts(760, 520, 18, 980), { wash: '#5D6BA8', ink: null });
    paint(rectPts(-200, 1500, W + 400, 700, 2), { wash: day ? '#C8A47E' : '#141A36', ink: null });
    paint(rrPts(-120, 1180, 820, 420, 40, 2), { wash: day ? '#7FA6C9' : '#2E3D78', ink: PAL.ink, sw: 1.2 });   // bed
    paint(rrPts(-60, 1100, 360, 140, 50, 2), { wash: day ? '#F4EFE6' : '#55618F', ink: PAL.ink, sw: 1 });      // pillow
  }
  function solar(t, dawn = 0, warm = 0) {
    boilSeed('solar');
    paint(rectPts(-300, -300, W + 600, H + 600), { wash: mixCol('#231B4A', '#F2A98C', dawn), ink: null });
    if (dawn > 0) { glow(W * .7, 760, 360 * dawn, '#FFD69A', .8 * dawn); }
    for (let i = 0; i < 5; i++) {   // buildings with warm windows behind the fence
      boilSeed('bld' + i);
      const x = -60 + i * 240, h = 520 + 160 * hash(i + 3), c = mixCol('#2F2760', '#8E6A8A', dawn);
      paint(rectPts(x, 1100 - h, 220, h + 10, 2), { wash: c, ink: null });
      for (let j = 0; j < 3; j++) if (hash(i * 7 + j) > .4) paint(rectPts(x + 40 + j * 55, 1100 - h + 60 + 90 * (j % 2), 30, 40), { wash: mixCol('#FFC874', '#FFE2B0', dawn), washOp: 255 * (1 - .6 * dawn), ink: null });
    }
    boilSeed('fence');
    paint(rectPts(-200, 1000, W + 400, 260, 2), { wash: mixCol('#3A2F5E', '#9C7A86', dawn), ink: null });
    for (let i = 0; i < 12; i++) inkLine([[i * 100 - 20, 1000], [i * 100 - 18, 1260]], .8, PAL.ink, 'inkfine', 0);
    paint(rectPts(-200, 1250, W + 400, 900, 2), { wash: mixCol('#2A2240', '#B08E7C', dawn), ink: null });   // ground
    for (const [x, y, w, h, r] of [[40, 1180, 220, 160, -.05], [800, 1210, 240, 150, .04], [950, 1360, 130, 80, .1]]) {   // cardboard boxes
      boilSeed('box' + x);
      push(); translate(x + w / 2, y + h / 2); rotate(r);
      paint(rectPts(-w / 2, -h / 2, w, h, 2), { wash: mixCol('#8A6440', '#D8A673', dawn * .7), ink: PAL.ink, sw: 1 });
      inkLine([[-w / 2, -h / 2 + 18], [w / 2, -h / 2 + 18]], .6, PAL.ink, 'inkfine', 0);
      pop();
    }
  }
  const CATS = [[170, 1560, '#E0A060'], [330, 1470, '#5A5A66'], [560, 1440, '#F2EEE6'], [760, 1470, '#C76E3C'], [910, 1560, '#2B2B33'], [250, 1700, '#B8A27E'], [830, 1710, '#9C8A9E']];

  // ---------- shots ----------
  const S = [0, 6.3, 12.6, 15.6, 18.8, 23.2, 27.6, 35.2, 39.6, 46.4, 52.4, 57.4];

  function shot1(t, lt) {   // 0–6.3: Robi pushing through the flap (in action from frame 0) → pull back to the kitchen
    const z = lerp(2.1, 1.0, ease(seg(lt, .3, 5.5)));
    camBegin(lerp(HOLE[0] + 95, W / 2, ease(seg(lt, .3, 5.5))), lerp(HOLE[1] + 60, 1100, ease(seg(lt, .3, 5.5))), z);
    kitchenBack(t);
    robiThrough(lerp(.66, 1, seg(lt, 0, 1.4)), { bag: 1 });
    kitchenFront(t, lt < 1.3 ? 1.38 : swing(lt, 1.3, 1.2));
    night(.15);
    camEnd();
  }
  function shot2(t, lt) {   // 6.3–12.6: morning, top-down: clean floor, the empty bread bag, crumbs that sparkle
    camBegin(W / 2, lerp(980, 1060, ease(lt / 6.3)), lerp(1, 1.12, ease(lt / 6.3)));
    boilSeed('tiles');
    paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#DDE6EE', ink: null });
    for (let i = 0; i < 7; i++) for (let j = 0; j < 11; j++) if ((i + j) % 2) paint(rectPts(i * 180 - 90, j * 200 - 100, 180, 200), { wash: '#C9D6E2', ink: null });
    paint(rectPts(-100, 300, W + 200, 260, 2), { wash: '#E8E2D6', ink: PAL.ink, sw: 1.2 });   // counter seen from above
    glow(700, 900, 300, '#FFFFFF', .25);
    boilSeed('bag2');   // empty bag, folded
    push(); translate(560, 1180); rotate(-.25);
    paint([[-150, -60], [150, -80], [170, 60], [-140, 80]], { wash: '#E6C99A', ink: PAL.ink, sw: 1.1 });
    inkLine([[-60, -70], [-40, 70]], .8, '#B89464', 'inkfine', .2); pop();
    const tm = 7.52;   // "migas:"
    for (let i = 0; i < 6; i++) { boilSeed('crumb' + i); const k = seg(t, tm + i * .06, tm + .9 + i * .06); if (k > 0 && k < 1) paint(starPts(420 + 260 * hash(i), 1280 + 160 * hash(i + 9), 18 * backOut(k) * (1 - k), .3, 4), { wash: '#FFF4C8', ink: null }); }
    if (t > 11.0) { const k = seg(t, 11.0, 11.6); paint(rrPts(380, 1100, 360, 170, 30), { wash: '#FFFFFF', washOp: 50 * Math.sin(Math.PI * k), ink: null }); }
    camEnd();
  }
  function shot3(t, lt) {   // 12.6–15.6: bedroom at night, the narrator pretends to sleep (one eye open)
    camBegin(320, 1240, 1.6);
    bedroom(t, false);
    boilSeed('sleeper');
    paint(ellPts(160, 1200, 150, 110, 18, 3), { wash: '#141629', ink: PAL.ink, sw: 1 });     // head (dark)
    paint(ellPts(330, 1320, 380, 150, 22, 3), { wash: '#3E4E90', ink: PAL.ink, sw: 1.1 });   // blanket bulk up to the nose
    const blink = (lt > 1.6 && lt < 1.75) ? .15 : 1;
    paint(ellPts(205, 1215, 22, 14 * blink, 12), { wash: '#E9E4D8', ink: PAL.ink, sw: .6 });
    paint(ellPts(214, 1215, 8, 8 * blink, 8), { wash: PAL.ink, ink: null });
    night(.25);
    camEnd();
  }
  function shot4(t, lt) {   // 15.6–18.8: the clock at half past three → tilt down to Robi's charging base; the light comes on
    const ty = 17.64;   // "encendió."
    camBegin(W / 2, kf(lt, [[0, 620], [.6, 620], [1.6, 1330]]), 1.25);
    boilSeed('wall4');
    paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#26325C', ink: null });
    paint(rectPts(-300, 1500, W + 600, 800), { wash: '#1D2547', ink: null });
    paint(ellPts(W / 2, 600, 150, 150, 30), { wash: '#E9E4D8', ink: PAL.ink, sw: 1.3 });
    inkLine([[W / 2, 600], [W / 2 + Math.sin(3.5 / 12 * TAU) * 80, 600 - Math.cos(3.5 / 12 * TAU) * 80]], 3, PAL.ink, 'ink', 0);
    inkLine([[W / 2, 600], [W / 2, 600 + 120]], 2, PAL.ink, 'ink', 0);
    paint(rrPts(W / 2 - 200, 1470, 400, 40, 12), { wash: '#55607A', ink: PAL.ink, sw: 1 });   // base
    const on = t >= ty;
    const mood = emotions(t, [[0, 'sleepy', { ...RB, emote: null }], [ty, 'neutral', { ...RB, lookX: .6 }]], { take: .5 });
    robi(W / 2, 1480, 22, { ...mood, ant: on, boilKey: 'robi' });
    if (on) glow(W / 2, 1480 - 10.5 * 22, 140 * (1 + Math.exp(-(t - ty) * 4)), '#8CFFA0', .6);
    night(.2);
    camEnd();
  }
  function shot5(t, lt) {   // 18.8–23.2: Robi spins twice, faces the flap, pushes it, and is gone
    const tg = 20.894, ts = 21.42;   // "gatera," / "salió."
    camBegin(lerp(W / 2, 640, seg(lt, 1.5, 3)), 1440, lerp(1.45, 1.7, seg(lt, 1.5, 3.5)));
    kitchenBack(t);
    let p, view;
    if (t < 19.4) { p = .05; view = { view: 'front' }; }
    else if (t < 20.3) { p = .05; view = spinView(2 * seg(t, 19.4, 20.3) + .5 * ease(seg(t, 20.1, 20.3))); view.smear = .4; }
    else { p = lerp(.05, .6, ease(seg(t, 20.3, tg))) + .4 * easeIn(seg(t, ts - .1, ts + .4)); view = { view: 'back' }; }
    robiThrough(p, { ...view, bag: 1 });
    kitchenFront(t, t < tg ? 0 : t < ts + .4 ? 1.38 * seg(t, tg, tg + .12) : swing(t, ts + .4, 1.2));
    night(.15);
    camEnd();
  }
  function shot6(t, lt) {   // 23.2–27.6: the street at night; Robi rolls right, bare feet follow and hide behind a mailbox
    const wx = lerp(0, 900, lt / 4.4);
    camBegin(W / 2 - 60, 1380, 1.35);
    boilSeed('sky6');
    paint(rectPts(-100, -100, W + 200, H + 200), { wash: '#141A3E', ink: null });
    for (let i = -1; i < 8; i++) {   // houses (parallax .5)
      boilSeed('house' + i);
      const x = i * 300 - (wx * .5) % 300, h = 420 + 180 * hash(i + Math.floor(wx * .5 / 300) + 20);
      paint(rectPts(x, 1300 - h, 280, h, 2), { wash: '#2A2F5C', ink: PAL.ink, sw: .8 });
      paint(rectPts(x + 60, 1300 - h + 80, 60, 70), { wash: '#FFC874', washOp: 200, ink: null });
    }
    for (let i = -1; i < 4; i++) {   // street lamps
      boilSeed('lamp' + i);
      const x = i * 520 + 200 - (wx % 520);
      inkLine([[x, 1560], [x, 980], [x + 60, 960]], 3, '#1A1A28', 'ink', .3);
      glow(x + 60, 980, 260, '#FFB85A', .8);
      paint(ellPts(x + 60, 975, 22, 14, 10), { wash: '#FFE2A0', ink: PAL.ink, sw: .6 });
    }
    paint(rectPts(-100, 1500, W + 200, 80, 2), { wash: '#6E6A78', ink: PAL.ink, sw: .9 });   // sidewalk
    paint(rectPts(-100, 1580, W + 200, 500, 2), { wash: '#2C2C3A', ink: null });
    for (let i = -1; i < 6; i++) paint(rectPts(i * 260 - (wx * 1.4 % 260), 1760, 120, 14), { wash: '#C9B27A', ink: null });
    const rx = 640 + 40 * Math.sin(lt);
    robi(rx, 1530, 18, { view: 'side', ant: true, walk: wx / 40, bag: 1, boilKey: 'robi' });
    // bare feet following behind, stopping behind a mailbox
    const fx = 190 + 30 * ease(seg(lt, 0, 2)) - 20 * ease(seg(lt, 2.6, 3.2)), step = lt < 2.4 ? Math.sin(lt * 9) : 0;
    boilSeed('feet');
    for (const k of [0, 1]) { const ph = k ? step : -step; paint(ellPts(fx + k * 70, 1525 - 18 * Math.max(0, ph), 38, 18, 12), { wash: '#E2B190', ink: PAL.ink, sw: .8 }); }
    boilSeed('mailbox');
    const mbx = 300 - (wx * .0);
    paint(rrPts(mbx - 70, 1300, 140, 120, 30), { wash: '#C0473A', ink: PAL.ink, sw: 1 });
    paint(rectPts(mbx - 10, 1420, 20, 100), { wash: '#3A3A44', ink: PAL.ink, sw: .8 });
    camEnd();
  }
  function shot7(t, lt) {   // 27.6–35.2: the vacant lot: seven pairs of eyes, seven cats; Robi hands out the bread crumb by crumb
    camBegin(W / 2, lerp(1420, 1500, ease(lt / 7.6)), lerp(1.3, 1.45, ease(lt / 7.6)));
    solar(t);
    const tEye = i => 28.6 + i * .27, tOut = i => 30.6 + i * .12, tFeed = i => 32.1 + i * .36;
    robi(W / 2, 1640, 15, { ...feel('happy', t, { ...RB }), ant: true, bag: t < 34.6 ? 1 : 0, aR: t > 32 ? .9 + .25 * Math.sin(t * 8) : .2, boilKey: 'robi' });
    CATS.forEach(([x, y, col], i) => {
      boilSeed('cat' + i);
      const out = seg(t, tOut(i), tOut(i) + .4);
      if (out <= 0) { eyesDark(x, y - 90, 1, seg(t, tEye(i), tEye(i) + .25)); return; }
      const fed = t > tFeed(i) + .3, s = 26 * (.6 + .4 * backOut(out));
      cat(x, y, s, { col, pose: fed ? 'eat' : 'sit', bob: fed ? .7 + .3 * Math.abs(Math.sin(t * 6 + i)) : 0, flip: x > W / 2, look: x > W / 2 ? -1 : 1 });
      if (t > tFeed(i) && t < tFeed(i) + .35) { const k = seg(t, tFeed(i), tFeed(i) + .35), p = arcPt([W / 2 + 30, 1520], [x, y - 40], 120, k); paint(ellPts(p[0], p[1], 9, 7, 8), { wash: '#C98B4A', ink: PAL.ink, sw: .5 }); }
    });
    night(.12);
    camEnd();
  }
  function shot8(t, lt) {   // 35.2–39.6: Mota, the eighth, small and trembling between two boxes
    camBegin(W / 2, lerp(1280, 1300, lt / 4.4), lerp(1.7, 1.85, ease(lt / 4.4)));
    solar(t);
    cat(W / 2, 1420, 30, { col: '#8A8D96', patch: 1, bigEyes: 1, earsDown: t > 37.3, tremble: t > 38.4, look: -1, eyeCol: '#BFE0F0' });
    night(.25);
    camEnd();
  }
  function shot9(t, lt) {   // 39.6–46.4: Robi comes over slowly and stays by Mota all night; the motor's warmth
    const tc = 45.14;   // "calor."
    camBegin(W / 2, lerp(1300, 1420, ease(seg(lt, 2.5, 6.8))), lerp(1.9, 1.35, ease(seg(lt, 2.5, 6.8))));
    solar(t, 0, 0);
    const x = lerp(160, 470, ease(seg(t, 40.0, 42.4))), arrive = t > 42.4;
    if (t > tc) glow(560, 1400, 200 + 160 * seg(t, tc, tc + .8), '#FFB25A', .9 * seg(t, tc, tc + .5));
    robi(x, 1460, 15, { ...(arrive ? feel('love', t, { ...RB, emote: null }) : feel('neutral', t, { ...RB, lookX: 1 })), view: arrive ? 'front' : 'side', walk: arrive ? null : x / 30, ant: true, boilKey: 'robi', sq: arrive ? .05 * seg(t, 42.4, 43) : 0 });
    const curl = t > 43.0;
    cat(650, 1470, 24, curl ? { col: '#8A8D96', patch: 1, pose: 'curl', flip: true } : { col: '#8A8D96', patch: 1, bigEyes: 1, earsDown: 1, tremble: t < 42.6, look: -1 });
    if (lt > 3.6) [[180, 1620, '#E0A060'], [900, 1640, '#C76E3C'], [420, 1700, '#F2EEE6']].forEach(([cx, cy, col], i) => { boilSeed('ccat' + i); cat(cx, cy, 20, { col, pose: 'curl', flip: i % 2 }); });
    night(.18);
    camEnd();
  }
  function shot10(t, lt) {   // 46.4–52.4: dawn fades in over the lot; Robi slips away → back home, docks, light off
    const dawn = ease(seg(t, 46.4, 47.8)), tIn = 49.6;
    if (t < tIn) {
      camBegin(W / 2, 1440, 1.35);
      solar(t, dawn);
      cat(650, 1470, 24, { col: '#8A8D96', patch: 1, pose: 'curl', flip: true });
      [[180, 1620, '#E0A060'], [900, 1640, '#C76E3C'], [420, 1700, '#F2EEE6']].forEach(([cx, cy, col], i) => { boilSeed('ccat' + i); cat(cx, cy, 20, { col, pose: 'curl', flip: i % 2 }); });
      const x = t < 47.6 ? 470 : lerp(470, 1250, easeIn(seg(t, 47.6, 49.2)));
      robi(x, 1460, 15, { ...feel('neutral', t, { ...RB }), view: t < 47.6 ? 'front' : 'side', walk: x / 30, ant: true, boilKey: 'robi' });
      night(.18 * (1 - dawn));
      camEnd();
    } else {   // home: docks, and the light goes off as if nothing happened
      camBegin(W / 2, 1330, 1.25);
      boilSeed('wall10');
      paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#C9D3E6', ink: null });
      paint(rectPts(-300, 1500, W + 600, 800), { wash: '#AEB8CC', ink: null });
      glow(200, 700, 500, '#FFD6A0', .5);
      paint(rrPts(W / 2 - 200, 1470, 400, 40, 12), { wash: '#55607A', ink: PAL.ink, sw: 1 });
      const x = lerp(-120, W / 2, ease(seg(t, tIn, 50.5))), docked = t > 50.5, off = t > 51.0;
      robi(x, 1480, 22, { ...emotions(t, [[0, 'neutral', { ...RB }], [51.0, 'relieved', { ...RB, emote: null, eyes: 'closed' }]], { take: .4 }), view: docked ? 'front' : 'side', walk: x / 40, ant: !off, boilKey: 'robi' });
      camEnd();
    }
  }
  function shot11(t, lt) {   // 52.4–57.4: Mota asleep on the bed by day → pan to Robi waiting by the door
    camBegin(kf(lt, [[0, 380], [2.2, 380], [3.6, 800]]), 1300, 1.7);
    bedroom(t, true);
    glow(400, 900, 500, '#FFE2B0', .4);
    cat(380, 1210, 28, { col: '#8A8D96', patch: 1, pose: 'curl' });
    const blink = t > 55.85 && t < 56.5 && Math.floor(t * 6) % 2;
    robi(890, 1500, 20, { ...feel('hopeful', t, { ...RB, emote: null, lookX: -.6 }), ant: !blink, boilKey: 'robi' });
    camEnd();
  }
  function shotLoop(t, lt) {   // 57.4–60: same framing as the opening: Robi pushing through the flap… with Mota beside him
    const z = 2.1;
    camBegin(HOLE[0] + 95, HOLE[1] + 60, z);
    kitchenBack(t);
    const p = lerp(.56, .66, ease(seg(lt, 0, 2.6)));
    robiThrough(p, { bag: 1 });
    boilSeed('mota');
    const ek = seg(lt, .5, .9);
    if (ek > 0) { const ex = HOLE[0] + HOLE[2] - 22, ey = HOLE[1] + 150; glow(ex, ey, 46, '#BFE0F0', .7 * ek); for (const d of [-1, 1]) paint(ellPts(ex + d * 8, ey, 4 * ek, 6 * ek, 8), { wash: '#DDF2FA', ink: null }); }
    kitchenFront(t, 1.38 * ease(seg(lt, .2, .9)));
    night(.15);
    camEnd();
    if (lt > 2.4) flash(seg(lt, 2.4, 2.6) * .0);
  }

  const SHOT_FNS = [shot1, shot2, shot3, shot4, shot5, shot6, shot7, shot8, shot9, shot10, shot11, shotLoop];
  shots(S.map((t0, i) => [t0, (t, lt, dur) => { SHOT_FNS[i](t, lt, dur); captions(t); }]));
})();
