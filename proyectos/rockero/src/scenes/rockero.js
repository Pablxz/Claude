// rockero.js: "El rockero que salía de noche" (60 s, vertical 1080×1920): the same story as robi.js, with an original rocker.
(() => {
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

  const night = (k, col = '#0E1230') => { if (k > .01) { boilSeed('night'); paint(rectPts(-300, -300, W + 600, H + 600), { wash: col, washOp: 255 * k, ink: null }); } };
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

  // ---------- the rocker (original design: long black hair, red bandana, dark glasses, studded black jacket) ----------
  const SKIN = '#E7B48E', HAIR = '#16141C', JACKET = '#23232B', SHIRT = '#C23A3A', JEANS = '#2E3550', BOOT = '#111116';
  // (x, y) = point between the feet; s = unit (≈ 1/12 of his height). o: view 'front'|'side', flip, walk (phase), aL/aR (arm
  // angle from hanging: 0 down, 1.5 forward/out, 3 up), jacket, glasses, bag, mota (cat peeking from the jacket),
  // crouch 0..1, sit, guitar, blink
  function rocker(x, y, s, o = {}) {
    const side = o.view === 'side', d = o.flip ? -1 : 1, cr = o.crouch || 0, sit = o.sit || 0;
    const hipY = -5 * s * (1 - .42 * cr) - (sit ? -2.2 * s : 0), shY = hipY - 3.8 * s, headY = shY - 1.6 * s;
    push(); translate(x, y); scale(d, 1);
    const ph = (o.walk || 0) * TAU, sw = side ? Math.sin(ph) : 0;
    // hair behind the head and shoulders
    paint(side ? [[-1.3 * s, headY - .7 * s], [.4 * s, headY - 1 * s], [.2 * s, shY + .8 * s], [-1.5 * s, shY + .9 * s]]
               : [[-1.2 * s, headY - .6 * s], [1.2 * s, headY - .6 * s], [1.45 * s, shY + 1.1 * s], [-1.45 * s, shY + 1.1 * s]], { wash: HAIR, ink: PAL.ink, sw: .9, curv: .3 });
    if (o.bag) paint([[-2.6 * s, shY - .4 * s], [-.6 * s, shY - .8 * s], [-.4 * s, hipY + .6 * s], [-2.9 * s, hipY + .2 * s]], { wash: '#D9B784', ink: PAL.ink, sw: .9, curv: .2 });
    if (o.bag) for (const k of [0, 1]) paint(rrPts(-2.4 * s + k * .8 * s, shY - 1.6 * s - k * .3 * s, .55 * s, 1.6 * s, .25 * s), { wash: '#C98B4A', ink: PAL.ink, sw: .7 });
    // legs (sitting: legs forward)
    for (const k of [-1, 1]) {
      const fx = sit ? k * .5 * s + 1.8 * s : (side ? sw * k * .9 * s : k * .55 * s) + (cr ? k * .9 * s * cr : 0);
      const kx = (side ? sw * k * .5 * s : k * .5 * s) + (cr ? k * 1.4 * s * cr : 0), ky = (hipY) / 2 - (cr ? .6 * s * cr : 0);
      const lift = side ? Math.max(0, Math.cos(ph + (k > 0 ? 0 : Math.PI))) * .5 * s : 0;
      paint(ribbon(sit ? [[k * .45 * s, hipY], [k * .4 * s + 1 * s, hipY + .2 * s], [fx, -.6 * s]] : [[k * .45 * s, hipY], [kx, ky], [fx, -.4 * s - lift]], .95 * s, .75 * s), { wash: JEANS, ink: PAL.ink, sw: .8 });
      paint(ellPts(fx + (side ? .35 * s : 0), -.25 * s - lift, .7 * s, .38 * s, 12), { wash: BOOT, ink: PAL.ink, sw: .7 });
    }
    // torso: t-shirt, and the jacket over it
    const tw = side ? 1.1 : 1.45;
    paint([[-tw * s, shY], [tw * s, shY], [(tw - .15) * s, hipY + .3 * s], [-(tw - .15) * s, hipY + .3 * s]], { wash: SHIRT, ink: PAL.ink, sw: .9 });
    if (o.jacket) {
      for (const k of side ? [-1] : [-1, 1]) paint([[k * .35 * s, shY], [k * tw * s, shY], [k * (tw - .1) * s, hipY + .35 * s], [k * .55 * s, hipY + .35 * s]], { wash: JACKET, ink: PAL.ink, sw: .9 });
      for (let i = 0; i < 4; i++) for (const k of side ? [-1] : [-1, 1]) paint(ellPts(k * (tw - .25) * s, shY + (.3 + i * .35) * s, .09 * s, .09 * s, 6), { wash: '#D8D2C4', ink: null });
    }
    if (o.mota) {   // Mota peeking out of the jacket
      const mx = .55 * s, my = shY + 1.4 * s;
      paint(ellPts(mx, my, .55 * s, .45 * s, 12), { wash: '#8A8D96', ink: PAL.ink, sw: .6 });
      for (const k of [-1, 1]) paint([[mx + k * .25 * s, my - .3 * s], [mx + k * .45 * s, my - .75 * s], [mx + k * .05 * s, my - .4 * s]], { wash: '#8A8D96', ink: PAL.ink, sw: .5 });
      for (const k of [-1, 1]) paint(ellPts(mx + k * .2 * s, my - .02 * s, .09 * s, .12 * s, 8), { wash: '#BFE0F0', ink: PAL.ink, sw: .3 });
    }
    // arms
    const arm = (k, a) => {
      const ax = k * (tw - .1) * s, ay = shY + .2 * s, L = 3.3 * s, ex = ax + Math.sin(a) * k * L * .5, ey = ay + Math.cos(a) * L * .5;
      const hx = ax + Math.sin(a) * k * L, hy = ay + Math.cos(a) * L;
      paint(ribbon([[ax, ay], [ex, ey], [hx, hy]], .75 * s, .6 * s), { wash: o.jacket ? JACKET : SKIN, ink: PAL.ink, sw: .8 });
      if (!o.jacket) paint(ellPts(ax + Math.sin(a) * k * .4 * s, ay + Math.cos(a) * .4 * s, .45 * s, .4 * s, 10), { wash: SHIRT, ink: PAL.ink, sw: .6 });
      paint(ellPts(hx, hy, .34 * s, .34 * s, 10), { wash: SKIN, ink: PAL.ink, sw: .6 });
      return [hx, hy];
    };
    const swing = side ? .5 * Math.sin(ph) : 0;
    const hL = arm(-1, o.aL ?? (side ? -swing : .15)), hR = arm(1, o.aR ?? (side ? swing : .15));
    if (o.guitar) {   // a red electric guitar across the body
      push(); translate(.2 * s, hipY - .3 * s); rotate(-.45);
      paint(ellPts(-.9 * s, 0, 1.1 * s, .8 * s, 14), { wash: '#B8343C', ink: PAL.ink, sw: .8 });
      paint(ellPts(-.1 * s, -.1 * s, .8 * s, .6 * s, 12), { wash: '#B8343C', ink: null });
      paint(rectPts(.4 * s, -.15 * s, 3.4 * s, .3 * s), { wash: '#5A3A22', ink: PAL.ink, sw: .6 });
      paint(rectPts(3.7 * s, -.3 * s, .6 * s, .6 * s), { wash: '#222', ink: PAL.ink, sw: .5 });
      pop();
    }
    // head
    const hx0 = side ? .2 * s : 0;
    paint(ellPts(hx0, headY, (side ? .8 : .9) * s, 1.05 * s, 16), { wash: SKIN, ink: PAL.ink, sw: .9 });
    if (side) paint([[hx0 + .7 * s, headY - .1 * s], [hx0 + 1.05 * s, headY + .25 * s], [hx0 + .72 * s, headY + .35 * s]], { wash: SKIN, ink: PAL.ink, sw: .6 });
    paint(side ? [[hx0 - .9 * s, headY - .3 * s], [hx0 - .7 * s, headY - 1.1 * s], [hx0 + .8 * s, headY - .9 * s], [hx0 + .5 * s, headY - .5 * s]]
               : [[-1 * s, headY - .2 * s], [-.8 * s, headY - 1.15 * s], [.8 * s, headY - 1.15 * s], [1 * s, headY - .2 * s], [.3 * s, headY - .75 * s], [-.3 * s, headY - .75 * s]], { wash: HAIR, ink: PAL.ink, sw: .7 });
    paint(side ? rectPts(hx0 - .8 * s, headY - .72 * s, 1.55 * s, .28 * s) : rectPts(-.92 * s, headY - .78 * s, 1.84 * s, .3 * s), { wash: '#D8392F', ink: PAL.ink, sw: .6 });   // bandana
    if (o.glasses) {
      for (const k of side ? [1] : [-1, 1]) paint(rrPts(hx0 + (side ? .2 : k * .42 - .3) * s, headY - .2 * s, .6 * s, .36 * s, .12 * s), { wash: '#0D0D12', ink: PAL.ink, sw: .5 });
      if (!side) inkLine([[-.1 * s, headY - .05 * s], [.1 * s, headY - .05 * s]], .8, PAL.ink, 'inkfine', 0);
    } else {
      const bl = o.blink ? .15 : 1;
      for (const k of side ? [1] : [-1, 1]) paint(ellPts(hx0 + (side ? .45 : k * .35) * s, headY - .05 * s, .1 * s, .14 * s * bl, 8), { wash: PAL.ink, ink: null });
    }
    { const gx = hx0 + (side ? .45 : 0) * s; paint([[gx - .14 * s, headY + .62 * s], [gx + .14 * s, headY + .62 * s], [gx, headY + 1.0 * s]], { wash: HAIR, ink: null }); }   // little goatee
    inkLine([[hx0 + (side ? .3 : -.28) * s, headY + .4 * s], [hx0 + (side ? .5 : 0) * s, headY + .48 * s], [hx0 + (side ? .65 : .28) * s, headY + .4 * s]], .55, PAL.ink, 'inkfine', .5);   // a small smile
    pop();
    return { hL: [x + d * hL[0], y + hL[1]], hR: [x + d * hR[0], y + hR[1]] };
  }

  // ---------- sets ----------
  const SIDEWALK = 1500;
  function building(t, o = {}) {   // his building's front door at night (o.day for the morning); o.open 0..1
    boilSeed('bwall');
    paint(rectPts(-300, -300, W + 600, H + 600), { wash: o.day ? '#C9B49A' : '#2B2848', ink: null });
    for (let r = 0; r < 18; r++) for (let c = 0; c < 6; c++) if ((r * 7 + c * 3) % 5 === 0) paint(rectPts(c * 200 - 60 + (r % 2) * 100, r * 90, 150, 50), { wash: o.day ? '#B9A285' : '#332F55', ink: null });
    paint(rectPts(-300, SIDEWALK, W + 600, 120, 2), { wash: o.day ? '#B8B2A6' : '#4A4762', ink: PAL.ink, sw: 1 });
    paint(rectPts(-300, SIDEWALK + 120, W + 600, 700), { wash: o.day ? '#6F6C72' : '#1C1B2B', ink: null });
    boilSeed('bdoor');
    paint(rectPts(320, 840, 440, 660, 2), { wash: o.day ? '#6E4B35' : '#3B2C28', ink: PAL.ink, sw: 1.2 });   // frame
    const open = clamp(o.open ?? 0);
    paint(rectPts(345, 865, 390, 635), { wash: o.day ? '#3A2A22' : '#120E18', ink: null });            // inside, dark
    if (!o.day && open > 0) glow(540, 1150, 260, '#FFC874', .45 * open);
    paint(rectPts(345 + 390 * open * .85, 865, 390 * (1 - open * .85), 635), { wash: o.day ? '#A0704E' : '#5A4236', ink: PAL.ink, sw: 1 });   // door leaf
    paint(rectPts(300, 1500, 480, 30), { wash: o.day ? '#9F988C' : '#3D3A52', ink: PAL.ink, sw: .9 });   // step
    paint(ellPts(540, 780, 34, 22, 12), { wash: '#FFE2A0', ink: PAL.ink, sw: .7 });                         // lamp
    if (!o.day) glow(540, 790, 300, '#FFB85A', .7);
  }
  function crossWindow(t, lit) {   // the building across the street, seen from the narrator's window
    boilSeed('across');
    paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#0F1230', ink: null });
    paint(rectPts(80, 300, 920, 1700), { wash: '#262A50', ink: PAL.ink, sw: 1 });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const x = 170 + c * 290, y = 420 + r * 340, me = r === 1 && c === 1;
      paint(rectPts(x, y, 180, 230), { wash: me && lit > 0 ? mixCol('#141832', '#FFD27A', lit) : '#141832', ink: PAL.ink, sw: 1 });
      if (me && lit > 0) {
        glow(x + 90, y + 115, 220, '#FFC874', .8 * lit);
        paint([[x + 60, y + 230], [x + 70, y + 110], [x + 90, y + 80], [x + 112, y + 110], [x + 122, y + 230]], { wash: '#1A1622', washOp: 255 * lit, ink: null });   // his silhouette, long hair
      }
    }
  }

  // ---------- shots ----------
  const S = [0, 7.6, 12.9, 16.2, 18.9, 23.1, 27.3, 34.0, 38.5, 45.4, 51.3, 57.4];
  function doorway(t, lt, withMota) {   // the opening (and the loop): he steps out of the door with the bag, in action from frame 0
    building(t, { open: 1 });
    const k = ease(seg(lt, 0, 2.2)), y = lerp(1520, 1640, k), s = lerp(52, 60, k);
    rocker(540, y, s, { jacket: 1, glasses: 0, bag: 1, mota: withMota, aR: .35 + .1 * Math.sin(t * 2), aL: -.1 + .05 * Math.sin(t * 3) });
  }
  function shot1(t, lt) {
    camBegin(540, lerp(1050, 1150, ease(seg(lt, 0, 5))), lerp(1.55, 1.05, ease(seg(lt, 0, 5))));
    if (lt < 5.2) doorway(t, lt, false);
    else {   // he walks off to the right
      building(t, { open: 1 - seg(lt, 6.2, 6.8) });
      const x = lerp(540, 1300, easeIn(seg(lt, 5.2, 7.4)));
      rocker(x, 1640, 60, { view: 'side', walk: x / 260, jacket: 1, bag: 1 });
    }
    camEnd();
  }
  function shot2(t, lt) {   // the morning: a trail of crumbs from his door to the street
    const tm = 8.78;   // "migas:"
    camBegin(lerp(500, 820, ease(lt / 5.3)), 1300, 1.25);
    building(t, { day: 1, open: 0 });
    for (let i = 0; i < 26; i++) {
      boilSeed('crumb' + i);
      const x = 540 + i * 42 + 14 * Math.sin(i * 1.7), y = 1545 + 30 * Math.sin(i * .9) + (i % 3) * 10;
      paint(ellPts(x, y, 7 + 3 * hash(i), 5 + 2 * hash(i + 3), 8), { wash: '#D9A05B', ink: PAL.ink, sw: .4 });
      const k = seg(t, tm + i * .03, tm + .8 + i * .03);
      if (k > 0 && k < 1) paint(starPts(x, y - 14, 16 * backOut(k) * (1 - k), .3, 4), { wash: '#FFF4C8', ink: null });
    }
    camEnd();
  }
  function shot3(t, lt) {   // the narrator stays up at the window (from behind), looking across
    camBegin(540, 1100, 1.0);
    crossWindow(t, 0);
    boilSeed('frame3');
    paint(rectPts(-100, -100, 160, H + 200), { wash: '#0A0C1E', ink: null }); paint(rectPts(1020, -100, 160, H + 200), { wash: '#0A0C1E', ink: null });
    paint(rectPts(-100, 1560, W + 200, 500), { wash: '#0A0C1E', ink: PAL.ink, sw: 1 });   // sill
    paint(ellPts(540, 1580, 230, 250, 22), { wash: '#2A2230', ink: PAL.ink, sw: 1.1 });       // back of the narrator's head, messy hair
    for (let i = 0; i < 7; i++) paint([[400 + i * 45, 1380], [420 + i * 45, 1320 - 20 * hash(i)], [440 + i * 45, 1385]], { wash: '#2A2230', ink: PAL.ink, sw: .6 });
    paint(rrPts(260, 1720, 560, 260, 60), { wash: '#3B4A7A', ink: PAL.ink, sw: 1 });           // shoulders
    camEnd();
  }
  function shot4(t, lt) {   // half past three: his light comes on
    const te = 17.6;
    camBegin(530, lerp(900, 880, lt / 2.7), lerp(1.7, 2.0, ease(lt / 2.7)));
    crossWindow(t, seg(t, te, te + .15));
    camEnd();
  }
  function shot5(t, lt) {   // his flat: puts the jacket on, grabs a huge bag, and goes out
    const tj = 19.3, tb = 21.2, ts = 21.98;
    camBegin(540, 1180, 1.15);
    boilSeed('flat');
    paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#3A2E4E', ink: null });
    paint(rectPts(-300, 1500, W + 600, 700), { wash: '#2A2236', ink: PAL.ink, sw: 1 });
    glow(300, 700, 380, '#FFC874', .6);
    paint(rectPts(720, 700, 260, 800, 2), { wash: '#5A4236', ink: PAL.ink, sw: 1.1 });   // door
    // a guitar on the wall and two posters (no text)
    push(); translate(240, 860); rotate(.5);
    paint(ellPts(0, 120, 90, 70, 14), { wash: '#B8343C', ink: PAL.ink, sw: .8 }); paint(rectPts(-12, -180, 24, 260), { wash: '#5A3A22', ink: PAL.ink, sw: .6 }); pop();
    paint(rectPts(90, 400, 200, 260), { wash: '#7A3F8E', ink: PAL.ink, sw: .9 }); paint(starPts(190, 530, 60, .45, 5), { wash: '#FFD86B', ink: null });
    paint(rectPts(400, 380, 180, 240), { wash: '#2F6E7A', ink: PAL.ink, sw: .9 }); paint(ellPts(490, 500, 50, 50, 14), { wash: '#F2EEE6', ink: null });
    paint(rrPts(-60, 1300, 300, 200, 20), { wash: '#1E1E24', ink: PAL.ink, sw: 1 });   // amp
    const jacket = t > tj + .5, bagOn = t > tb;
    const x = t < ts ? 520 : lerp(520, 860, ease(seg(t, ts, ts + .7)));
    const out = t > ts + .7;
    if (!out) rocker(x, 1560, 50, { view: t > ts ? 'side' : 'front', walk: x / 220, jacket, bag: bagOn,
      aL: t > tj && t < tj + .5 ? 2.6 : undefined, aR: t > tj && t < tj + .5 ? 2.6 : (t > tb - .3 && t < tb + .2 ? 2.2 : undefined) });
    else paint(rectPts(720, 700, 260 * (1 - seg(t, ts + .7, ts + 1.1)), 800), { wash: '#120E18', ink: null });
    camEnd();
  }
  function shot6(t, lt) {   // the street at night; he walks right with the bag; bare feet follow and hide
    const wx = lerp(0, 900, lt / 4.2);
    camBegin(W / 2 - 60, 1380, 1.35);
    boilSeed('sky6');
    paint(rectPts(-100, -100, W + 200, H + 200), { wash: '#141A3E', ink: null });
    for (let i = -1; i < 8; i++) {
      boilSeed('house' + i);
      const x = i * 300 - (wx * .5) % 300, h = 420 + 180 * hash(i + Math.floor(wx * .5 / 300) + 20);
      paint(rectPts(x, 1300 - h, 280, h, 2), { wash: '#2A2F5C', ink: PAL.ink, sw: .8 });
      paint(rectPts(x + 60, 1300 - h + 80, 60, 70), { wash: '#FFC874', washOp: 200, ink: null });
    }
    for (let i = -1; i < 4; i++) {
      boilSeed('lamp' + i);
      const x = i * 520 + 200 - (wx % 520);
      inkLine([[x, 1560], [x, 980], [x + 60, 960]], 3, '#1A1A28', 'ink', .3);
      glow(x + 60, 980, 260, '#FFB85A', .8);
      paint(ellPts(x + 60, 975, 22, 14, 10), { wash: '#FFE2A0', ink: PAL.ink, sw: .6 });
    }
    paint(rectPts(-100, 1500, W + 200, 80, 2), { wash: '#6E6A78', ink: PAL.ink, sw: .9 });
    paint(rectPts(-100, 1580, W + 200, 500, 2), { wash: '#2C2C3A', ink: null });
    rocker(660 + 30 * Math.sin(lt), 1540, 26, { view: 'side', walk: wx / 150, jacket: 1, bag: 1 });
    const fx = 190 + 30 * ease(seg(lt, 0, 2)) - 20 * ease(seg(lt, 2.6, 3.2)), step = lt < 2.4 ? Math.sin(lt * 9) : 0;
    boilSeed('feet');
    for (const k of [0, 1]) { const ph = k ? step : -step; paint(ellPts(fx + k * 70, 1525 - 18 * Math.max(0, ph), 38, 18, 12), { wash: '#E2B190', ink: PAL.ink, sw: .8 }); }
    boilSeed('mailbox');
    paint(rrPts(230, 1300, 140, 120, 30), { wash: '#C0473A', ink: PAL.ink, sw: 1 });
    paint(rectPts(290, 1420, 20, 100), { wash: '#3A3A44', ink: PAL.ink, sw: .8 });
    camEnd();
  }
  function shot7(t, lt) {   // the lot: seven pairs of eyes, seven cats; he hands out the bread crumb by crumb
    camBegin(W / 2, lerp(1420, 1480, ease(lt / 6.7)), lerp(1.2, 1.32, ease(lt / 6.7)));
    solar(t);
    const tEye = i => 28.0 + i * .26, tOut = i => 29.9 + i * .12, tFeed = i => 31.0 + i * .36;
    const crouch = ease(seg(t, 30.4, 31.0));
    rocker(W / 2, 1660, 24, { jacket: 1, bag: 1, crouch, aR: t > 31 ? 1.4 + .5 * Math.sin(t * 7) : .2 });
    CATS.forEach(([x, y, col], i) => {
      boilSeed('cat' + i);
      const out = seg(t, tOut(i), tOut(i) + .4);
      if (out <= 0) { eyesDark(x, y - 90, 1, seg(t, tEye(i), tEye(i) + .25)); return; }
      const fed = t > tFeed(i) + .3, s = 26 * (.6 + .4 * backOut(out));
      cat(x, y, s, { col, pose: fed ? 'eat' : 'sit', bob: fed ? .7 + .3 * Math.abs(Math.sin(t * 6 + i)) : 0, flip: x > W / 2, look: x > W / 2 ? -1 : 1 });
      if (t > tFeed(i) && t < tFeed(i) + .35) { const k = seg(t, tFeed(i), tFeed(i) + .35), p = arcPt([W / 2 + 40, 1520], [x, y - 40], 120, k); paint(ellPts(p[0], p[1], 9, 7, 8), { wash: '#C98B4A', ink: PAL.ink, sw: .5 }); }
    });
    night(.12);
    camEnd();
  }
  function shot8(t, lt) {   // Mota, the eighth, small and trembling
    camBegin(W / 2, lerp(1280, 1300, lt / 4.5), lerp(1.7, 1.85, ease(lt / 4.5)));
    solar(t);
    cat(W / 2, 1420, 30, { col: '#8A8D96', patch: 1, bigEyes: 1, earsDown: t > 36.0, tremble: t > 37.5, look: -1, eyeCol: '#BFE0F0' });
    night(.25);
    camEnd();
  }
  function shot9(t, lt) {   // the jacket comes off and wraps Mota; he stays there in his t-shirt all night
    const tj = 39.78, tw = 40.8;
    camBegin(W / 2, lerp(1380, 1460, ease(seg(lt, 2.5, 6.9))), lerp(1.55, 1.25, ease(seg(lt, 2.5, 6.9))));
    solar(t);
    const jacketOn = t < tj + .3, wrapped = t > tw;
    if (wrapped) glow(660, 1440, 160 + 60 * seg(t, tw, tw + 1), '#FFB25A', .7 * seg(t, tw, tw + .6));
    rocker(430, 1520, 26, { jacket: jacketOn, glasses: 0, sit: wrapped ? 1 : 0, crouch: wrapped ? 0 : .6,
      aL: t > tj - .2 && t < tj + .4 ? 2.6 : wrapped ? 1.2 : undefined, aR: t > tj - .2 && t < tj + .4 ? 2.6 : wrapped ? 1.0 : (t > tj + .4 && t < tw ? 1.5 : undefined) });
    if (!wrapped) cat(660, 1480, 24, { col: '#8A8D96', patch: 1, bigEyes: 1, earsDown: 1, tremble: 1, look: -1 });
    else {   // a bundle: the black jacket around Mota, his head peeking out
      boilSeed('bundle');
      paint(ellPts(660, 1440, 120, 75, 18), { wash: JACKET, ink: PAL.ink, sw: 1 });
      for (let i = 0; i < 4; i++) paint(ellPts(580 + i * 50, 1410, 5, 5, 6), { wash: '#D8D2C4', ink: null });
      cat(700, 1440, 18, { col: '#8A8D96', patch: 1, eyes: t > 43 ? 'closed' : 'open', look: -1 });
    }
    if (lt > 3.8) [[150, 1660, '#E0A060'], [920, 1650, '#C76E3C'], [300, 1760, '#F2EEE6']].forEach(([cx, cy, col], i) => { boilSeed('ccat' + i); cat(cx, cy, 20, { col, pose: 'curl', flip: i % 2 }); });
    if (wrapped) for (let i = 0; i < 3; i++) { const k = frac(t * .5 + i / 3); paint(ellPts(470 + 30 * k, 1250 - 80 * k, 14 + 10 * k, 10 + 6 * k, 10), { wash: '#E6E6F0', washOp: 180 * (1 - k), ink: null }); }   // his breath in the cold
    night(.2);
    camEnd();
  }
  function shot10(t, lt) {   // dawn; he walks home with the bundle; at his door: sunglasses on, as if nothing happened
    const dawn = ease(seg(t, 45.4, 46.6)), tIn = 47.6, tg = 48.12;
    if (t < tIn) {
      camBegin(W / 2, 1460, 1.25);
      solar(t, dawn);
      const x = lerp(430, 1250, easeIn(seg(t, 46.2, 47.6)));
      rocker(x, 1520, 26, { view: t > 46.2 ? 'side' : 'front', walk: x / 150, sit: t < 46.2 ? 1 : 0, mota: 1, aR: 1.2 });
      [[150, 1660, '#E0A060'], [920, 1650, '#C76E3C'], [300, 1760, '#F2EEE6']].forEach(([cx, cy, col], i) => { boilSeed('ccat' + i); cat(cx, cy, 20, { col, pose: 'curl', flip: i % 2 }); });
      night(.2 * (1 - dawn));
      camEnd();
    } else {
      camBegin(540, 1150, 1.45);
      building(t, { day: 1, open: 0 });
      glow(800, 500, 500, '#FFD6A0', .5);
      rocker(540, 1560, 48, { jacket: 1, mota: 1, glasses: t > tg + .2, aR: t > tg - .3 && t < tg + .3 ? 2.6 : .1, aL: .1 });
      camEnd();
    }
  }
  function shot11(t, lt) {   // today: Mota goes to every concert in his jacket
    const tc = 53.6;
    camBegin(540, lerp(1080, 1000, ease(lt / 6.1)), lerp(1.15, 1.4, ease(lt / 6.1)));
    boilSeed('stage');
    paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#1A0F2E', ink: null });
    for (let i = 0; i < 5; i++) {   // stage lights: beams that sweep on the beat
      const a = .35 * Math.sin(t * 1.2 + i * 1.3), x0 = 120 + i * 210, col = ['#E0408A', '#8A5CE0', '#E07A40', '#40A0E0', '#E0408A'][i];
      paint([[x0, 120], [x0 + 30, 120], [x0 + 30 + Math.sin(a) * 1500 + 200, 1500], [x0 + Math.sin(a) * 1500 - 200, 1500]], { wash: col, washOp: 70, ink: null });
      glow(x0 + 15, 130, 90, col, .9);
    }
    paint(rectPts(-300, 1480, W + 600, 80), { wash: '#2A1F3A', ink: PAL.ink, sw: 1 });   // stage edge
    rocker(540, 1480, 46, { jacket: 1, mota: 1, glasses: 1, guitar: 1, aL: 1.1 + .15 * Math.sin(t * 9), aR: .6 + .3 * Math.abs(Math.sin(t * 9)) });
    if (t > tc) for (let i = 0; i < 6; i++) { boilSeed('note' + i); const k = frac(t * .7 + i / 6); paint(starPts(560 + 60 * Math.sin(i * 2 + t), 900 - 300 * k, 12 * (1 - k), .4, 5), { wash: '#FFE27A', washOp: 255 * (1 - k), ink: null }); }
    for (let i = 0; i < 9; i++) {   // the crowd, phone lights up
      boilSeed('crowd' + i);
      const x = 40 + i * 125, y = 1720 + 30 * hash(i), bob = 12 * Math.abs(Math.sin(t * 4 + i));
      paint(ellPts(x, y - bob, 55, 60, 12), { wash: '#0F0A1C', ink: null });
      paint(rrPts(x - 60, y + 40 - bob, 120, 220, 40), { wash: '#0F0A1C', ink: null });
      if (i % 3 === 1) glow(x + 40, y - 80 - bob, 50, '#FFFFFF', .7);
    }
    camEnd();
  }
  function shotLoop(t, lt) {   // the same framing as the opening, now with Mota peeking from the jacket
    camBegin(540, 1050, 1.55);
    doorway(t, lt * .5, true);
    camEnd();
  }

  const SHOT_FNS = [shot1, shot2, shot3, shot4, shot5, shot6, shot7, shot8, shot9, shot10, shot11, shotLoop];
  shots(S.map((t0, i) => [t0, (t, lt, dur) => { SHOT_FNS[i](t, lt, dur); captions(t); }]));
})();
