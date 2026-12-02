// mensajes.js: "Mensajes de mañana", parte 1 (90 s, vertical 1080×1920). Original characters; flat vector style.
(() => {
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
  // ---------- people (original designs) ----------
  // Lucía: auburn hair in a bun, freckles, green pyjamas. Andrés: short dark hair, trimmed beard, grey jumper.
  const LU = { skin: '#E9BE9C', hair: '#9C4A2E', shirt: '#4F8A6B', freckles: 1, style: 'bun' };
  const AN = { skin: '#D9A57E', hair: '#2B211C', shirt: '#6D7480', beard: 1, style: 'short' };
  // portrait: (x, y) = bottom centre of the shoulders; s = head radius. o: eyes open|wide|closed|half, mouth smile|flat|o|forced,
  // look [-1..1, -1..1], rot (for lying in bed), tremble
  function person(x, y, s, P, o = {}) {
    const tr = o.tremble ? (Math.floor(T * 15) % 2 ? 1 : -1) * s * .015 : 0;
    push(); translate(x + tr, y); if (o.rot) rotate(o.rot);
    const hy = -2.35 * s, ink = { ink: PAL.ink, sw: 1 };
    if (!o.noBody) paint(rrPts(-1.9 * s, -1.05 * s, 3.8 * s, 1.4 * s, .7 * s), { wash: P.shirt, ...ink });
    if (!o.noBody) paint(rectPts(-.32 * s, hy + .8 * s, .64 * s, .75 * s), { wash: P.skin, ...ink });
    if (P.style === 'bun') paint(ellPts(.25 * s, hy - 1.2 * s, .55 * s, .5 * s, 14), { wash: P.hair, ...ink });
    paint(ellPts(-.97 * s, hy + .05 * s, .17 * s, .24 * s, 8), { wash: P.skin, ...ink }); paint(ellPts(.97 * s, hy + .05 * s, .17 * s, .24 * s, 8), { wash: P.skin, ...ink });
    paint(ellPts(0, hy, s, 1.12 * s, 22), { wash: P.skin, ...ink });
    // hair on top
    if (P.style === 'bun') paint([[-1.02 * s, hy - .05 * s], [-.9 * s, hy - .75 * s], [-.35 * s, hy - 1.13 * s], [.4 * s, hy - 1.12 * s], [.95 * s, hy - .7 * s], [1.02 * s, hy - .1 * s], [.5 * s, hy - .6 * s], [-.4 * s, hy - .5 * s]], { wash: P.hair, ...ink, curv: .4 });
    else paint([[-1.02 * s, hy - .2 * s], [-.85 * s, hy - .9 * s], [0, hy - 1.18 * s], [.85 * s, hy - .9 * s], [1.02 * s, hy - .2 * s], [.6 * s, hy - .7 * s], [-.6 * s, hy - .7 * s]], { wash: P.hair, ...ink, curv: .3 });
    if (P.beard) paint([[-.95 * s, hy + .2 * s], [-.7 * s, hy + .85 * s], [0, hy + 1.15 * s], [.7 * s, hy + .85 * s], [.95 * s, hy + .2 * s], [.55 * s, hy + .55 * s], [0, hy + .7 * s], [-.55 * s, hy + .55 * s]], { wash: P.hair, ink: null, curv: .3 });
    // eyes
    const [lx, ly] = o.look || [0, 0], e = o.eyes || 'open';
    for (const k of [-1, 1]) {
      const ex = k * .38 * s, ey = hy - .05 * s;
      if (e === 'closed') inkLine([[ex - .17 * s, ey + .02 * s], [ex, ey + .07 * s], [ex + .17 * s, ey + .02 * s]], .9, PAL.ink, 'inkfine', .5);
      else {
        const hgt = e === 'wide' ? .26 : e === 'half' ? .09 : .17;
        paint(ellPts(ex, ey, .19 * s, hgt * s, 12), { wash: '#FBF7EF', ink: PAL.ink, sw: .6 });
        paint(ellPts(ex + lx * .07 * s, ey + ly * .05 * s, .085 * s, Math.min(hgt, .11) * s, 8), { wash: '#2A2230', ink: null });
      }
      // brows
      const raise = e === 'wide' ? -.12 : o.worried ? -.05 : 0;
      inkLine([[ex - .2 * s, ey - .3 * s + raise * s + (o.worried ? k * .05 * s : 0)], [ex + .2 * s, ey - .32 * s + raise * s - (o.worried ? k * .05 * s : 0)]], 1, P.hair, 'ink', .2);
    }
    if (P.freckles) for (let i = 0; i < 6; i++) paint(ellPts((i < 3 ? -1 : 1) * (.3 + (i % 3) * .12) * s, hy + .25 * s + (i % 2) * .06 * s, .025 * s, .025 * s, 6), { wash: '#B5705A', ink: null });
    inkLine([[0, hy + .1 * s], [.06 * s, hy + .3 * s], [-.02 * s, hy + .34 * s]], .7, PAL.ink, 'inkfine', .3);   // nose
    const m = o.mouth || 'flat', my = hy + .58 * s;
    if (m === 'smile') inkLine([[-.3 * s, my - .04 * s], [0, my + .1 * s], [.3 * s, my - .04 * s]], 1, PAL.ink, 'ink', .6);
    else if (m === 'forced') inkLine([[-.28 * s, my + .03 * s], [-.05 * s, my + .05 * s], [.28 * s, my - .05 * s]], 1, PAL.ink, 'ink', .4);
    else if (m === 'o') paint(ellPts(0, my + .03 * s, .1 * s, .13 * s, 10), { wash: '#5A2A2A', ink: PAL.ink, sw: .6 });
    else inkLine([[-.22 * s, my], [.22 * s, my + .01 * s]], 1, PAL.ink, 'ink', 0);
    pop();
  }
  function hand(x, y, s, P, rot = 0) {   // a simple hand (fist + thumb) for holding things
    push(); translate(x, y); rotate(rot);
    paint(rrPts(-.45 * s, -.35 * s, .9 * s, .7 * s, .25 * s), { wash: P.skin, ink: PAL.ink, sw: .8 });
    paint(rrPts(-.6 * s, -.15 * s, .35 * s, .22 * s, .1 * s), { wash: P.skin, ink: PAL.ink, sw: .6 });
    pop();
  }

  // ---------- the phone ----------
  const UI = s => `600 ${s}px "Inter", "Helvetica Neue", Arial, sans-serif`;
  const txt = (s, x, y, size, col = '#FFFFFF', w = 600, align = 'center') => letter(s, x, y, size, col, { font: `${w} ${size}px "Inter", Arial, sans-serif`, align, ink: false });
  function phone(x, y, w, o = {}) {   // (x, y) = centre; w = width; o.mode: 'call' | 'msg' | 'notif' | 'dark'; o.buzz; o.play 0..1
    const h = w * 2.05, bz = o.buzz ? Math.sin(T * 90) * w * .015 : 0;
    push(); translate(x + bz, y); rotate(o.rot || 0);
    paint(rrPts(-w / 2, -h / 2, w, h, w * .12), { wash: '#16161C', ink: PAL.ink, sw: 1.2 });
    const sx = -w / 2 + w * .05, sy = -h / 2 + w * .05, sw2 = w * .9, sh = h - w * .1;
    const mode = o.mode || 'dark';
    if (mode === 'dark') { paint(rrPts(sx, sy, sw2, sh, w * .09), { wash: '#0B0B10', ink: null }); pop(); return; }
    paint(rrPts(sx, sy, sw2, sh, w * .09), { wash: mode === 'msg' ? '#14181F' : '#2B2350', ink: null });
    pop();
    const X = x + bz, Y = y, k = w / 400;   // the UI is laid out for a 400-wide phone, then scaled
    if (mode === 'call' || mode === 'notif') {
      glow(X, Y - 100 * k, 260 * k, '#8E7CFF', .5);
      txt('3:17', X, Y - 250 * k, 110 * k, '#FFFFFF', 300);
      txt('miércoles', X, Y - 330 * k, 30 * k, '#D6D0F5', 500);
      if (mode === 'call') {
        txt('Llamada entrante', X, Y - 60 * k, 32 * k, '#D6D0F5', 500);
        txt('Lucía (yo)', X, Y - 10 * k, 46 * k, '#FFFFFF', 700);
        txt('+34 6•• ••• 317', X, Y + 40 * k, 30 * k, '#D6D0F5', 500);
        for (const [dx, col] of [[-90, '#E24C4C'], [90, '#3DBE6A']]) paint(ellPts(X + dx * k, Y + 260 * k, 48 * k, 48 * k, 18), { wash: col, ink: null });
      } else {
        paint(rrPts(X - 175 * k, Y - 70 * k, 350 * k, 120 * k, 22 * k), { wash: '#F2F0FA', washOp: 235, ink: null });
        txt('Lucía (yo)', X - 150 * k, Y - 35 * k, 28 * k, '#1A1630', 700, 'left');
        txt('🎤 Mensaje de voz · 0:12', X - 150 * k, Y + 10 * k, 26 * k, '#3A3550', 500, 'left');
      }
    } else if (mode === 'msg') {
      paint(rectPts(X - 180 * k, Y - 400 * k, 360 * k, 90 * k), { wash: '#1F2530', ink: null });
      paint(ellPts(X - 140 * k, Y - 355 * k, 26 * k, 26 * k, 14), { wash: '#B5705A', ink: null });
      txt('Lucía (yo)', X - 100 * k, Y - 368 * k, 30 * k, '#FFFFFF', 700, 'left');
      txt(o.sub || 'hoy, 3:17', X - 100 * k, Y - 335 * k, 22 * k, '#9AA3B5', 500, 'left');
      // the voice-message bubble: play icon, waveform, progress
      const bx = X - 160 * k, by = Y - 60 * k, bw = 320 * k, bh = 110 * k, p = clamp(o.play || 0);
      paint(rrPts(bx, by, bw, bh, 30 * k), { wash: '#2E3A4E', ink: null });
      paint(ellPts(bx + 52 * k, by + bh / 2, 30 * k, 30 * k, 16), { wash: '#4FC3A1', ink: null });
      if (p > 0 && p < 1) { for (const dx of [-8, 8]) paint(rectPts(bx + (52 + dx - 4) * k, by + bh / 2 - 13 * k, 8 * k, 26 * k), { wash: '#14181F', ink: null }); }
      else paint([[bx + 44 * k, by + bh / 2 - 14 * k], [bx + 66 * k, by + bh / 2], [bx + 44 * k, by + bh / 2 + 14 * k]], { wash: '#14181F', ink: null });
      for (let i = 0; i < 22; i++) {
        const hh = (10 + 34 * Math.abs(Math.sin(i * 1.7 + 1) * Math.cos(i * .6))) * k, xx = bx + 100 * k + i * 9.5 * k;
        const live = p > i / 22 && p < 1 ? 1 + .25 * Math.sin(T * 20 + i) : 1;
        paint(rrPts(xx, by + bh / 2 - hh * live / 2, 6 * k, hh * live, 3 * k), { wash: p > i / 22 ? '#4FC3A1' : '#7D879A', ink: null });
      }
      txt(o.len || '0:12', bx + bw - 10 * k, by + bh + 26 * k, 22 * k, '#9AA3B5', 500, 'right');
      txt('Escuchado', X + 150 * k, Y + 330 * k, 20 * k, p >= 1 ? '#4FC3A1' : 'rgba(0,0,0,0)', 500, 'right');
    }
    glow(X, Y, w * .9, '#9FB4FF', .25);
  }
  const vib = (t, t0, t1) => t > t0 && t < t1 && (Math.floor((t - t0) / .45) % 3 !== 2);

  // ---------- sets ----------
  function bedroom(t, light = 0) {   // dark blue bedroom; light = phone glow strength
    boilSeed('bedroom');
    paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#141A38', ink: null });
    paint(rectPts(-300, 820, W + 600, 120), { wash: '#2A2438', ink: PAL.ink, sw: 1 });          // headboard
    paint(rectPts(-300, 940, W + 600, 1400), { wash: '#25345E', ink: null });                    // sheet
    paint(rrPts(60, 960, 420, 170, 60), { wash: '#C9CEDF', ink: PAL.ink, sw: 1 });               // pillows
    paint(rrPts(600, 960, 420, 170, 60), { wash: '#C9CEDF', ink: PAL.ink, sw: 1 });
  }
  function blanket(lift = 0) {
    boilSeed('blanket');
    paint([[-300, 1250 - lift], [300, 1210 - lift * 1.3], [800, 1240 - lift], [W + 300, 1260], [W + 300, 2300], [-300, 2300]], { wash: '#3E5A9A', ink: PAL.ink, sw: 1.1, curv: .5 });
    for (let i = 0; i < 4; i++) inkLine([[100 + i * 250, 1320 - lift], [180 + i * 250, 1600]], .7, '#2E467C', 'inkfine', .4);
  }
  function kitchen(t) {   // morning kitchen, warm
    boilSeed('kitchen');
    paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#F1DEC0', ink: null });
    paint(rectPts(620, 300, 380, 420), { wash: '#BFE3F2', ink: PAL.ink, sw: 1.2 }); glow(810, 500, 420, '#FFE2A8', .6);
    paint(rectPts(805, 300, 10, 420), { wash: '#F7F2E8', ink: null });
    for (let i = 0; i < 3; i++) paint(rrPts(60 + i * 170, 520, 140, 200, 12), { wash: '#D8C3A0', ink: PAL.ink, sw: .9 });   // cupboards
    paint(rectPts(-300, 1280, W + 600, 90), { wash: '#C98E5E', ink: PAL.ink, sw: 1 });   // counter top
    paint(rectPts(-300, 1370, W + 600, 900), { wash: '#A86E46', ink: PAL.ink, sw: 1 });
  }
  function table(t) {   // the table where Lucía sits (front view)
    boilSeed('table');
    paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#EBD6B6', ink: null });
    glow(200, 400, 500, '#FFE2A8', .5);
    paint(rectPts(-300, 1380, W + 600, 900), { wash: '#B9845A', ink: PAL.ink, sw: 1.2 });
  }
  function cup(x, y, s, o = {}) {   // a mug from the side; o.steam, o.tilt
    push(); translate(x, y); rotate(o.tilt || 0);
    paint(ellPts(.95 * s, -.55 * s, .38 * s, .42 * s, 14), { wash: 'rgba(0,0,0,0)', ink: '#E7E1D6', sw: 3 });
    paint(rrPts(-.9 * s, -1.4 * s, 1.8 * s, 1.5 * s, .25 * s), { wash: '#E7E1D6', ink: PAL.ink, sw: 1 });
    paint(rectPts(-.9 * s, -1.05 * s, 1.8 * s, .28 * s), { wash: '#C0473A', ink: null });
    pop();
    if (o.steam) for (let i = 0; i < 3; i++) { const k = frac(T * .6 + i / 3); paint(ellPts(x + (i - 1) * .4 * s + .2 * s * Math.sin(T * 3 + i), y - 1.6 * s - 1.4 * s * k, .2 * s * (1 + k), .3 * s * (1 + k), 10), { wash: '#FFFFFF', washOp: 140 * (1 - k), ink: null }); }
  }

  // ---------- shots ----------
  const L = i => [0.3, 5.9, 9.31, 13.98, 19.27, 25.86, 30.84, 35.34, 39.02, 44.5, 48.19, 50.17, 50.79, 52.28, 54.34, 56.14, 60.97, 65.45, 70.04, 74.9, 78.18, 83.75, 87.24][i - 1];
  const S = [0, 9.05, 19.0, 25.6, 38.75, 44.25, 49.95, 52.05, 55.9, 58.35, 60.75, 65.2, 69.8, 77.9, 86.95];

  function nightstand(t, lt, msg) {   // shot 1 and its rhyme (shot 11): the phone vibrating on the nightstand at 3:17
    camBegin(540, lerp(1050, 1000, ease(lt / 8)), lerp(1.25, 1.5, ease(lt / 8)));
    boilSeed('stand');
    paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#10142E', ink: null });
    paint(rectPts(-300, 1300, W + 600, 900), { wash: '#3A2E2A', ink: PAL.ink, sw: 1.2 });   // the nightstand top
    paint(rectPts(-300, 1300, W + 600, 26), { wash: '#4A3A34', ink: null });
    paint(rrPts(70, 1060, 170, 240, 20), { wash: '#262A44', ink: PAL.ink, sw: 1 });         // a lamp, off
    const buzz = vib(t, msg ? 65.6 : .2, msg ? 69.6 : 8.9);
    glow(540, 1180, 420, '#8E7CFF', .45);
    push(); translate(540, 1220); rotate(-.06); pop();
    phone(540, 1110, 330, { mode: 'call', buzz });
    camEnd();
  }
  function shot1(t, lt) { nightstand(t, lt, false); }
  function shot2(t, lt) {   // Lucía doesn't answer, turns over; then the voice-message notification lights up
    const tn = 18.7;
    camBegin(540, 1120, 1.25);
    bedroom(t);
    const turned = lt > 3.2;
    person(270 + 2.35 * 120, 1050, 120, LU, { rot: turned ? -1.45 : -1.6, eyes: lt < 3.0 ? 'half' : 'closed', mouth: 'flat', noBody: 1 });
    person(810 - 2.35 * 120, 1050, 120, AN, { rot: 1.55, eyes: 'closed', mouth: 'flat', noBody: 1 });
    blanket(8 * Math.sin(t * 1.4));
    phone(140, 1400, 150, { mode: t > tn ? 'notif' : 'dark', rot: .1 });
    if (t > tn) glow(140, 1400, 260, '#8E7CFF', .6 * seg(t, tn, tn + .2));
    night(.15);
    camEnd();
  }
  function shot3(t, lt) {   // close: her face lit by the phone, listening at minimum volume
    camBegin(540, 1050, lerp(1.1, 1.3, ease(lt / 6.6)));
    boilSeed('dark3'); paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#0C0F22', ink: null });
    glow(540, 1150, 520, '#8E9CFF', .55);
    person(540, 1500, 220, LU, { eyes: lt > 3.3 ? 'wide' : 'open', mouth: lt > 3.3 ? 'o' : 'flat', look: [0, .6], worried: lt > 3.3 });
    phone(540, 1720, 300, { mode: 'msg', play: 0 });
    camEnd();
  }
  function shot4(t, lt) {   // the message plays: her own voice
    const t0 = 25.86, t1 = 38.0;
    camBegin(540, 1000, lerp(1.28, 1.4, ease(lt / 13)));
    boilSeed('dark4'); paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#0C0F22', ink: null });
    phone(540, 1090, 420, { mode: 'msg', play: seg(t, t0, t1), len: '0:12' });
    camEnd();
  }
  function shot5(t, lt) {   // frozen; Andrés sleeps beside her, breathing calmly
    camBegin(540, 1150, lerp(1.3, 1.45, ease(lt / 5.5)));
    bedroom(t);
    person(270 + 2.35 * 120, 1050, 120, LU, { rot: -1.45, eyes: 'wide', mouth: 'flat', noBody: 1, look: [0, -.8], worried: 1 });
    person(810 - 2.35 * 120, 1050, 120, AN, { rot: 1.55, eyes: 'closed', mouth: 'flat', noBody: 1 });
    blanket(10 + 14 * Math.sin(t * 1.3));
    phone(140, 1400, 150, { mode: 'dark', rot: .1 });
    night(.15);
    camEnd();
  }
  function shot6(t, lt) {   // the morning: he smiles from the kitchen
    camBegin(540, 1050, lerp(1.25, 1.4, ease(lt / 5.7)));
    kitchen(t);
    person(540, 1280, 170, AN, { eyes: 'open', mouth: lt > 1.2 ? 'smile' : 'flat', look: [-.2, 0] });
    paint(rectPts(-300, 1280, W + 600, 90), { wash: '#C98E5E', ink: PAL.ink, sw: 1 });
    cup(800, 1290, 70, { steam: 1 });
    camEnd();
  }
  function shot7(t, lt) {   // "Bien." — a forced smile
    camBegin(540, 1050, 1.45);
    table(t);
    person(540, 1380, 170, LU, { eyes: 'open', mouth: t > L(12) + .1 ? 'forced' : 'flat', look: [.4, 0] });
    camEnd();
  }
  function shot8(t, lt) {   // the steaming cup slides across the table to her
    camBegin(540, 1250, 1.4);
    table(t);
    const x = lerp(1100, 560, ease(seg(t, L(14), L(14) + 1.4)));
    cup(x, 1440, 120, { steam: 1 });
    hand(x + 200, 1390, 110, AN, -.2);
    paint(rectPts(x + 240, 1330, 600, 120), { wash: AN.shirt, ink: PAL.ink, sw: 1 });   // his sleeve
    camEnd();
  }
  function shot9(t, lt) {   // she pretends to drink
    camBegin(540, 1050, 1.5);
    table(t);
    person(540, 1380, 170, LU, { eyes: 'half', mouth: 'flat', look: [.5, -.2] });
    const up = ease(seg(lt, .2, .8));
    cup(lerp(780, 600, up), lerp(1500, 1110, up), 95, { tilt: -.25 * up, steam: 1 });
    hand(lerp(840, 680, up), lerp(1460, 1080, up), 80, LU, 0);
    camEnd();
  }
  function shot10(t, lt) {   // she empties the cup into the sink
    camBegin(540, 1100, 1.3);
    boilSeed('sink');
    paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#D9E2E6', ink: null });
    paint(rrPts(140, 1050, 800, 500, 80), { wash: '#AEB9C2', ink: PAL.ink, sw: 1.3 });
    paint(rrPts(200, 1100, 680, 400, 70), { wash: '#8C99A4', ink: PAL.ink, sw: 1 });
    paint(ellPts(540, 1400, 50, 26, 14), { wash: '#4A545C', ink: PAL.ink, sw: .8 });
    const tilt = ease(seg(lt, .2, .8)) * 2.1;
    cup(620, 820, 110, { tilt });
    if (lt > .6 && lt < 2.3) paint(ribbon([[560, 830], [545, 1100], [540, 1390]], 26, 12), { wash: '#8A5A32', washOp: 220, ink: null });
    if (lt > .9) paint(ellPts(540, 1395, 120 * seg(lt, .9, 1.6), 40 * seg(lt, .9, 1.6), 16), { wash: '#8A5A32', washOp: 160 * (1 - seg(lt, 2.2, 2.4)), ink: null });
    camEnd();
  }
  function shot11(t, lt) {   // close: the bottom of the cup, white grains that never dissolved
    camBegin(540, 1000, lerp(1.6, 2.1, ease(lt / 4.4)));
    boilSeed('cupin');
    paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#8C99A4', ink: null });
    paint(ellPts(540, 1000, 330, 330, 40), { wash: '#E7E1D6', ink: PAL.ink, sw: 1.3 });
    paint(ellPts(540, 1000, 270, 270, 40), { wash: '#B48A62', ink: PAL.ink, sw: 1 });
    for (let i = 0; i < 26; i++) { const a = hash(i) * TAU, r = 150 * Math.sqrt(hash(i + 7)); paint(ellPts(540 + Math.cos(a) * r, 1020 + Math.sin(a) * r * .8, 7, 6, 6), { wash: '#FBFBF6', ink: '#9A9A90', sw: .3 }); }
    if (t > 62.4) glow(540, 1020, 220, '#FFFFFF', .35 * seg(t, 62.4, 63));
    camEnd();
  }
  function shot12(t, lt) { nightstand(t, lt, true); }
  function shot13(t, lt) {   // the second message
    camBegin(540, 1000, lerp(1.28, 1.4, ease(lt / 8)));
    boilSeed('dark13'); paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#0C0F22', ink: null });
    phone(540, 1090, 420, { mode: 'msg', play: seg(t, L(19), 77.4), len: '0:07', sub: 'hoy, 3:17' });
    camEnd();
  }
  function shot14(t, lt) {   // the cutlery drawer: at the back, an old key with a tag in her own handwriting
    const tk = 80.4, tag = 83.6;
    const kyc = t < tk ? 520 : lerp(520, 680, ease(seg(t, tk, tk + 1)));
    camBegin(lerp(540, 600, ease(seg(t, tag - .6, tag + .3))), lerp(1050, kyc + 20, ease(seg(t, tag - .6, tag + .3))), lerp(1.2, 1.7, ease(seg(t, tag - .6, tag + .3))));
    boilSeed('drawer');
    paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#2C2440', ink: null });
    glow(540, 600, 600, '#C8B8FF', .3);
    const open = ease(seg(t, 78.1, 78.9));
    paint(rectPts(80, 700 - 500 * open, 920, 900 + 500 * open), { wash: '#6A4E3A', ink: PAL.ink, sw: 1.2 });   // drawer box (seen from above)
    paint(rectPts(110, 730 - 500 * open, 860, 840 + 500 * open), { wash: '#4E3A2C', ink: null });
    for (let i = 0; i < 4; i++) {   // cutlery: forks, knives, spoons
      const x = 200 + i * 120;
      paint(rrPts(x, 900, 26, 380, 12), { wash: '#C9CED6', ink: PAL.ink, sw: .7 });
      if (i % 2) paint(ellPts(x + 13, 880, 34, 50, 14), { wash: '#C9CED6', ink: PAL.ink, sw: .7 });
      else for (let j = 0; j < 3; j++) paint(rectPts(x - 6 + j * 13, 800, 8, 100), { wash: '#C9CED6', ink: PAL.ink, sw: .5 });
    }
    // the key and its tag, at the back
    const ky = t < tk ? 520 : lerp(520, 680, ease(seg(t, tk, tk + 1)));
    paint(ellPts(760, ky, 40, 40, 16), { wash: '#B88A3E', ink: PAL.ink, sw: 1 }); paint(ellPts(760, ky, 18, 18, 12), { wash: '#4E3A2C', ink: PAL.ink, sw: .6 });
    paint(rectPts(752, ky + 38, 16, 170), { wash: '#B88A3E', ink: PAL.ink, sw: .8 });
    paint(rectPts(768, ky + 170, 34, 14), { wash: '#B88A3E', ink: PAL.ink, sw: .6 }); paint(rectPts(768, ky + 192, 24, 12), { wash: '#B88A3E', ink: PAL.ink, sw: .6 });
    inkLine([[740, ky], [640, ky + 40]], 1.2, '#E8E0C8', 'inkfine', .3);
    push(); translate(560, ky + 110); rotate(-.15);
    paint(rrPts(-170, -70, 340, 150, 14), { wash: '#F2E6C8', ink: PAL.ink, sw: 1 });
    pop();
    letter('Hotel Miramar', 560, ky + 80, 40, '#3A2A6A', { font: 'italic 600 40px Georgia, serif', ink: false, rot: -.15 });
    letter('Habitación 14', 565, ky + 135, 40, '#3A2A6A', { font: 'italic 600 40px Georgia, serif', ink: false, rot: -.15 });
    if (t > tk - .8) hand(lerp(1100, 860, ease(seg(t, tk - .8, tk))), ky + 10, 120, LU, -.3);
    camEnd();
  }
  function shot15(t, lt) {   // end card: part 1 of 3
    boilSeed('end');
    paint(rectPts(-100, -100, W + 200, H + 200), { wash: '#0C0F22', ink: null });
    glow(540, 900, 420, '#B88A3E', .4);
    const sw = .2 * Math.sin(lt * 2.2);
    push(); translate(540, 700); rotate(sw);
    paint(ellPts(0, 0, 50, 50, 16), { wash: '#B88A3E', ink: PAL.ink, sw: 1 }); paint(ellPts(0, 0, 22, 22, 12), { wash: '#0C0F22', ink: PAL.ink, sw: .6 });
    paint(rectPts(-10, 48, 20, 220), { wash: '#B88A3E', ink: PAL.ink, sw: .8 }); paint(rectPts(10, 220, 40, 16), { wash: '#B88A3E', ink: PAL.ink, sw: .6 });
    pop();
    const k = seg(lt, .2, .7);
    letter('Mensajes de mañana', 540, 1130, 72, `rgba(255,255,255,${k})`, { font: '800 72px "Inter", Arial, sans-serif', ink: false });
    letter('Parte 1 de 3', 540, 1220, 46, `rgba(200,190,255,${k})`, { font: '600 46px "Inter", Arial, sans-serif', ink: false });
    letter('Continuará…', 540, 1330, 46, `rgba(255,255,255,${seg(lt, .6, 1.1)})`, { font: 'italic 600 46px Georgia, serif', ink: false });
    if (lt > 3.0) flash(seg(lt, 3.0, 3.45), '#000000');
  }

  const SHOT_FNS = [shot1, shot2, shot3, shot4, shot5, shot6, shot7, shot8, shot9, shot10, shot11, shot12, shot13, shot14, shot15];
  shots(S.map((t0, i) => [t0, (t, lt, dur) => { SHOT_FNS[i](t, lt, dur); if (i < 14) captions(t); }]));
})();
