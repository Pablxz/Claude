// robot.js: "Se quedó dormido". A little robot oversleeps on the day of its factory interview, races there late,
// and wins the job by fixing the jammed machine. See STORYBOARD_robot.md.
(() => {
  // ---------- characters ----------
  const RB = { col: '#9FB6C6', dk: '#5F7A8E', lt: '#DCE8F0' };          // the robot: brushed steel
  const BS = { col: '#5FA092', dk: '#3B6E62', lt: '#A3D3C5' };          // the boss: teal
  const K = (t, name, over = {}, C = RB) => [t, name, { ...C, ...over }];
  const BOW = '#D9534F';
  // the robot: Clawd's body in steel, with an antenna (its light shows the charge), rivets, an optional bowtie
  function robot(x, y, u, o) {
    const V = o.view || 'front', half = V === 'side' ? 3.1 : 5, front = V === 'side' ? 1.6 : V === 'q' ? 1.5 : 0;
    clawd(x, y, u, { ...o, draw: (u, sw) => {
      if (!o.hat) {
        const sway = .35 * Math.sin(T * 3) + (o.antSway || 0);
        inkLine([[0, -8 * u], [sway * u * .5, -9.2 * u], [sway * u, -10.1 * u]], sw * 1.1, PAL.ink, 'ink', .5);
        paint(ellPts(sway * u, -10.5 * u, .6 * u, .6 * u, 12), { wash: o.ant || '#E8574B', ink: PAL.ink, sw: sw * .7 });
      }
      for (const s of [-1, 1]) paint(ellPts(s * (half - .7) * u, -7.3 * u, .22 * u, .22 * u, 8), { wash: RB.dk, ink: null });
      if (o.tie != null) {
        push(); translate(front * u, -2.55 * u); rotate(o.tie);
        for (const s of [-1, 1]) paint([[0, 0], [s * 1.3 * u, -.6 * u], [s * 1.3 * u, .6 * u]], { wash: BOW, ink: PAL.ink, sw: sw * .7 });
        paint(ellPts(0, 0, .32 * u, .32 * u, 8), { wash: mixCol(BOW, PAL.ink, .3), ink: PAL.ink, sw: sw * .6 });
        pop();
      }
      if (o.draw2) o.draw2(u, sw);
    } });
  }
  // the boss: a big teal robot with a hard hat and a moustache
  function boss(x, y, u, o) {
    clawd(x, y, u, { ...o, hat: 'hard', draw: (u, sw) => {
      const cx = o.view === 'q' ? (o.flip ? 1.1 : 1.1) * u : 0;
      for (const s of [-1, 1]) paint(ribbon([[cx, -4.9 * u], [cx + s * 1.2 * u, -4.7 * u], [cx + s * 2.1 * u, -4.2 * u]], .55 * u, .15 * u), { wash: PAL.ink, ink: null });
    } });
  }

  // ---------- props ----------
  // alarm clock: hands in hours (h) and the red alarm hand (al); ring 0..1 shakes it and draws ring marks
  function alarmClock(x, y, r, o = {}) {
    const ring = o.ring || 0, sh = ring * Math.sin(T * 60) * .18;
    push(); translate(x, y); rotate((o.rot || 0) + sh);
    const sw = clamp(r / 40, .5, 1.1), body = o.col || '#E0704F';
    for (const s of [-1, 1]) {   // bells and legs
      paint(ellPts(s * r * .62, -r * .95, r * .38, r * .3, 12, 0, s * .5), { wash: '#E9C46A', ink: PAL.ink, sw });
      inkLine([[s * r * .55, r * .8], [s * r * .75, r * 1.15]], sw * 1.4, PAL.ink, 'ink', 0);
    }
    paint(ellPts(0, 0, r, r, 24), { wash: body, ink: PAL.ink, sw });
    paint(ellPts(0, 0, r * .78, r * .78, 22), { wash: PAL.cream, ink: PAL.ink, sw: sw * .6 });
    for (let i = 0; i < 12; i += 3) { const a = i / 12 * TAU; inkLine([[Math.sin(a) * r * .62, -Math.cos(a) * r * .62], [Math.sin(a) * r * .72, -Math.cos(a) * r * .72]], sw * .8, PAL.ink, 'inkfine', 0); }
    const hand = (a, len, w, c) => inkLine([[0, 0], [Math.sin(a) * len, -Math.cos(a) * len]], w, c, 'ink', 0);
    const h = o.h ?? 10.1;
    hand((o.al ?? 7) / 12 * TAU, r * .5, sw * 1.1, '#D23B33');
    hand(h / 12 * TAU, r * .42, sw * 1.8, PAL.ink);
    hand(frac(h) * TAU, r * .64, sw * 1.2, PAL.ink);
    paint(ellPts(0, 0, r * .07, r * .07, 8), { wash: PAL.ink, ink: null });
    pop();
    if (ring > .05) for (const s of [-1, 1]) for (let j = 0; j < 3; j++) {   // ring marks
      const a = -Math.PI / 2 + s * (.55 + j * .32), r0 = r * 1.35 + 6 * Math.sin(T * 40 + j), r1 = r0 + r * .45 * ring;
      inkLine([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], sw * 1.3, PAL.ink, 'ink', 0);
    }
  }
  function gear(x, y, r, a, col, teeth = 10) {
    const P = []; for (let i = 0; i < teeth * 4; i++) { const k = i / (teeth * 4), q = i % 4, rr = q === 0 || q === 1 ? r : r * .82; P.push([x + Math.cos(a + k * TAU) * rr, y + Math.sin(a + k * TAU) * rr]); }
    paint(P, { wash: col, ink: PAL.ink, sw: clamp(r / 70, .6, 1.2) });
    paint(ellPts(x, y, r * .3, r * .3, 14), { wash: mixCol(col, PAL.ink, .35), ink: PAL.ink, sw: .7 });
  }
  function hardHat(x, y, s, rot = 0) {   // a loose hard hat (hook, flight); (x, y) = middle of the brim
    push(); translate(x, y); rotate(rot);
    const d = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; d.push([Math.cos(a) * 3.5 * s, Math.sin(a) * 3.3 * s]); }
    paint(d, { wash: '#F2C53D', ink: PAL.ink, sw: .9 });
    paint(rectPts(-4.9 * s, -.45 * s, 9.8 * s, .9 * s), { wash: '#F2C53D', ink: PAL.ink, sw: .9 });
    pop();
  }
  function bowtie(x, y, s, rot = 0) {
    push(); translate(x, y); rotate(rot);
    for (const k of [-1, 1]) paint([[0, 0], [k * 1.3 * s, -.6 * s], [k * 1.3 * s, .6 * s]], { wash: BOW, ink: PAL.ink, sw: .8 });
    paint(ellPts(0, 0, .32 * s, .32 * s, 8), { wash: mixCol(BOW, PAL.ink, .3), ink: PAL.ink, sw: .6 });
    pop();
  }
  const puff = (x, y, r, k, col = '#E8E2D6') => { if (k > 0 && k < 1) paint(ellPts(x, y - 30 * k, r * (.4 + .9 * easeOut(k)), r * (.35 + .7 * easeOut(k)), 14, r * .06), { wash: col, washOp: 255 * (1 - k * k), ink: PAL.ink, sw: .5 * (1 - k) }); };
  const spark = (x, y, r, k) => { if (k > 0 && k < 1) paint(starPts(x, y, r * backOut(k) * (1 - .6 * k), .25, 4, k * 2), { wash: '#FFE27A', washOp: 255 * (1 - k * k), ink: null }); };

  // ---------- the room ----------
  const FL = 860, RX = 760, RU = 26;
  const CLOCK = [540, 692], STAND = [470, 610, 732];
  const SOCKET = [1010, 800], HOOK = [1230, 520];
  // o: dark 0..1, sky 0 night .. 1 day, ring, clockAt [x, y, rot] (it can fall), clockH, clocks (count), hook: 'tie' | 'hat' | null
  function room(t, o) {
    const sky = o.sky ?? 0;
    boilSeed('wall');
    paint(rectPts(-400, -300, 2700, FL + 300, 2), { wash: '#DCC6A2', ink: null });
    paint(rectPts(-400, FL - 120, 2700, 30, 1), { wash: '#C9AF88', ink: null });
    inkLine([[-300, FL - 90], [960, FL - 88], [2300, FL - 91]], .6, PAL.ink, 'inkfine', .3);
    boilSeed('floor');
    paint(rectPts(-400, FL, 2700, 500, 2), { wash: '#9E7150', ink: null });
    inkLine([[-300, FL], [960, FL + 2], [2300, FL]], 1.2, PAL.ink, 'ink', .3);
    for (let i = 0; i < 6; i++) inkLine([[-300, FL + 40 + i * 45], [2300, FL + 42 + i * 45]], .5, mixCol('#9E7150', PAL.ink, .45), 'inkfine', .2);
    // window: the sky goes night → dawn → day
    boilSeed('window');
    const sk = sky < .5 ? mixCol('#1F2550', '#F0A58C', sky * 2) : mixCol('#F0A58C', '#A9D6EE', (sky - .5) * 2);
    paint(rectPts(300, 220, 340, 320, 2), { wash: sk, ink: PAL.ink, sw: 1.3 });
    if (sky < .35) { paint(ellPts(560, 300 + 200 * sky, 30, 30, 16), { wash: PAL.cream, ink: PAL.ink, sw: .7 }); }
    if (sky > .3) { const k = seg(sky, .3, 1); glow(380 + 120 * k, 520 - 260 * k, 70, '#FFD27A', .9); paint(ellPts(380 + 120 * k, 520 - 260 * k, 36, 36, 16), { wash: '#FFD86B', ink: PAL.ink, sw: .7 }); }
    paint(rectPts(300, 375, 340, 14, 1), { wash: '#F1E4CC', ink: PAL.ink, sw: .8 });
    paint(rectPts(462, 220, 14, 320, 1), { wash: '#F1E4CC', ink: PAL.ink, sw: .8 });
    paint(rectPts(280, 535, 380, 24, 2), { wash: '#F1E4CC', ink: PAL.ink, sw: 1 });
    // calendar: crossed-out days and one circled, with a gear (the factory)
    boilSeed('calendar');
    paint(rectPts(880, 270, 190, 200, 2), { wash: '#FBF2E2', ink: PAL.ink, sw: 1 });
    paint(rectPts(880, 270, 190, 34, 1), { wash: BOW, ink: PAL.ink, sw: .8 });
    for (let i = 1; i < 4; i++) inkLine([[880 + i * 47.5, 306], [880 + i * 47.5, 468]], .45, PAL.ink, 'inkfine', 0);
    for (let j = 1; j < 3; j++) inkLine([[882, 304 + j * 55], [1068, 304 + j * 55]], .45, PAL.ink, 'inkfine', 0);
    for (let i = 0; i < 5; i++) { const cx = 904 + (i % 4) * 47.5, cy = 332 + Math.floor(i / 4) * 55; inkLine([[cx - 12, cy - 12], [cx + 12, cy + 12]], .9, '#C0392B', 'ink', 0); inkLine([[cx + 12, cy - 12], [cx - 12, cy + 12]], .9, '#C0392B', 'ink', 0); }
    gear(951.5, 387, 15, .3, '#8A97A8', 8);
    inkLine(ellPts(951.5, 387, 27, 24, 16, 2).concat([[951.5 + 25, 380]]), 1.4, '#C0392B', 'ink', .6);
    // door and hook
    boilSeed('door');
    paint(rectPts(1690, 380, 210, FL - 380, 2), { wash: '#8A5A3C', ink: PAL.ink, sw: 1.1 });
    paint(ellPts(1715, 640, 10, 10, 10), { wash: '#E9C46A', ink: PAL.ink, sw: .6 });
    paint(ellPts(...HOOK, 9, 9, 10), { wash: '#6B4A33', ink: PAL.ink, sw: .7 });
    if (o.hook === 'tie') bowtie(HOOK[0], HOOK[1] + 26, 18, .1 * Math.sin(t * 1.3));
    if (o.hook === 'hat') hardHat(HOOK[0], HOOK[1] + 6, 11, .08);
    // socket
    paint(rrPts(SOCKET[0] - 20, SOCKET[1] - 26, 40, 52, 6), { wash: '#F1E4CC', ink: PAL.ink, sw: .8 });
    // nightstand and the clock(s)
    boilSeed('stand');
    paint(rectPts(STAND[0], STAND[2], STAND[1] - STAND[0], FL - STAND[2], 2), { wash: '#7C5640', ink: PAL.ink, sw: 1.1 });
    paint(rectPts(STAND[0] - 10, STAND[2] - 12, STAND[1] - STAND[0] + 20, 18, 1), { wash: '#93684D', ink: PAL.ink, sw: 1 });
    inkLine([[STAND[0] + 20, 790], [STAND[1] - 20, 791]], .6, PAL.ink, 'inkfine', 0);
  }
  function clocks(t, o) {
    const n = o.clocks || 1;
    for (let i = 0; i < n; i++) {
      boilSeed('clock' + i);
      const [x, y, rot] = n === 1 ? (o.clockAt || [...CLOCK, 0]) : [488 + i * 52, 696, 0];
      const tap = o.taps ? spring(t, o.taps[i] ?? 1e9, 8, 22) * .5 : 0;
      alarmClock(x, y, n === 1 ? 36 : 28, { ring: o.ring, h: o.clockH, rot: rot + tap, col: ['#E0704F', '#5FA0C8', '#E9B44C'][i] });
    }
  }
  // the charging cable from the socket to the robot's right side; plugged 0..1 = how far it reaches
  function cable(rx, ry, plugged = 1, loose = null) {
    boilSeed('cable');
    const a = [SOCKET[0], SOCKET[1] + 8], b = loose || [rx, ry];
    const P = []; for (let i = 0; i <= 12; i++) { const k = i / 12 * plugged; P.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k) + 50 * Math.sin(Math.PI * k)]); }
    inkLine(P, 3, PAL.ink, 'ink', .6);
    inkLine(P, 1.4, '#4F5B66', 'inkfine', .6);
  }
  const night = (k, col = '#141838') => { if (k > .01) { boilSeed('night'); paint(rectPts(-400, -300, 2700, 1700), { wash: col, washOp: 255 * k, ink: null }); } };

  // ---------- 1: the night before ----------
  function shot1(t, lt, dur) {
    const tCal = .6, tTurn = 2.7, tTap = 3.4, tPlug = 4.6, tOff = 5.8, tSleep = 6.4;
    camBegin(kf(lt, [[0, 820], [2.5, 860], [4.0, 720], [8.5, 680]]), kf(lt, [[0, 560], [4, 600], [8.5, 640]]), kf(lt, [[0, 1.15], [2.5, 1.25], [4, 1.2], [8.5, 1.35]]));
    room(t, { sky: 0, hook: 'tie' });
    const mood = emotions(lt, [K(0, 'neutral', { lookX: .6, lookY: -.8 }), K(tCal, 'excited', { lookX: .7, lookY: -.9 }), K(tTurn, 'determined', { lookX: -1, lookY: -.2 }),
                               K(tPlug, 'relieved'), K(tSleep, 'sleepy')]);
    const plugK = seg(lt, tPlug - .5, tPlug);
    const reach = lt > tTurn ? ease(seg(lt, tTurn + .3, tTap)) * (1 - ease(seg(lt, tTap + .35, tTap + .7))) : 0;
    const r = { ...mood, aL: lerp(mood.aL ?? .2, .45, reach), tie: null, boilKey: 'robot' };
    if (lt > tCal && lt < tTurn) r.aR = 1.3 + .25 * Math.sin(lt * 14);   // pointing up at the calendar, excited
    cable(RX + 5 * RU, FL - 3 * RU, plugK);
    robot(RX, FL, RU, { ...r, ant: lt > tPlug ? mixCol('#E8574B', '#7BD389', seg(lt, tPlug, tPlug + .8)) : '#E8574B' });
    clocks(t, { taps: [tTap], clockH: 10.1 });
    if (lt > tPlug) { boilSeed('plug'); spark(RX + 5 * RU + 10, FL - 3 * RU, 22, seg(lt, tPlug, tPlug + .4)); }
    const dark = .62 * ease(seg(lt, tOff, tOff + .25));
    night(dark);
    if (dark > 0) { glow(470, 380, 260, '#9FB4FF', .45 * seg(lt, tOff, tOff + .4)); glow(RX, FL - 10.5 * RU, 40, '#7BD389', .8 * seg(lt, tOff, tOff + .4)); }
    const eye = toScreen(RX, FL - 5 * RU);
    camEnd();
    boilSeed('fx');
    if (lt < .6) iris(...eye, lerp(0, 1500, easeIn(lt / .6)));
  }

  // ---------- 2: the alarm ----------
  function shot2(t, lt, dur) {
    const tRing = 1.2, tSwat = 2.5, tLand = 3.0, tLapse = 4.0;
    camBegin(kf(lt, [[0, 680], [1.0, 640], [4, 640], [7.5, 740]]), kf(lt, [[0, 640], [1, 660], [4, 650], [7.5, 690]]), kf(lt, [[0, 1.35], [1, 1.5], [4, 1.45], [7.5, 2.1]]));
    const sky = .1 + .35 * seg(lt, 0, 1.2) + .55 * ease(seg(lt, tLapse, 7.0));
    room(t, { sky, hook: 'tie' });
    // the clock rings, the robot swats it (in its sleep), it tumbles to the floor and stops; then the hands race on
    const ring = lt > tRing && lt < tSwat + .15 ? 1 : 0;
    const k = seg(lt, tSwat + .1, tLand);
    let clockAt;
    if (lt < tSwat + .1) clockAt = [...CLOCK, 0];
    else if (lt < tLand) { const p = arcPt(CLOCK, [380, 832], 90, k); clockAt = [...p, -k * 4.2]; }
    else clockAt = [380, 832, -4.2 + 1.1 + .15 * spring(lt, tLand, 6, 20)];
    const clockH = 7 + .02 * lt + 4 * ease(seg(lt, tLapse, 7.2));
    const swat = lt < tSwat ? ease(seg(lt, tSwat - .35, tSwat)) : 1 - ease(seg(lt, tSwat + .2, tSwat + .8));
    const mood = emotions(lt, [K(0, 'sleepy'), K(tRing + .3, 'sleepy', { eyes: 'squeeze', mouth: 'wobble', emote: null }), K(tLand + .4, 'sleepy')], { take: .3 });
    cable(RX + 5 * RU, FL - 3 * RU, 1);
    robot(RX, FL, RU, { ...mood, aL: lt < tSwat ? lerp(mood.aL ?? -.6, 1.2, swat) : lerp(-.4, 1.2, swat), boilKey: 'robot', ant: '#7BD389' });
    clocks(t, { ring, clockAt, clockH });
    if (lt > tSwat && lt < tSwat + .4) { boilSeed('swat'); spark(CLOCK[0] + 30, CLOCK[1] - 10, 30, seg(lt, tSwat + .05, tSwat + .4)); }
    if (lt > tLand) { boilSeed('land'); puff(370, 860, 40, seg(lt, tLand, tLand + .6)); }
    night(.62 * (1 - ease(seg(lt, 0, 1.4))) + .08 * (1 - seg(lt, tLapse, 6)));
    if (sky > .3) glow(470, 380, 300, '#FFD27A', .5 * seg(sky, .3, 1));
    camEnd();
  }

  // ---------- 3: late! ----------
  function shot3(t, lt, dur) {
    const tOpen = 1.0, tLook = 1.8, tPanBack = 2.9, tTake = 3.2, tScared = 3.9, tRun = 4.7;
    const cx = kf(lt, [[0, 740], [tLook + .2, 740], [tLook + .8, 395], [tPanBack, 400], [tPanBack + .25, 760], [tRun, 760], [6.5, 1300]]);
    const cy = kf(lt, [[0, 690], [tLook + .2, 690], [tLook + .8, 815], [tPanBack, 815], [tPanBack + .25, 700], [tRun, 690], [6.5, 640]]);
    const z = kf(lt, [[0, 2.1], [tLook + .2, 2.2], [tLook + .8, 3.0], [tPanBack, 3.1], [tPanBack + .25, 2.0], [tRun, 1.9], [6.5, 1.3]]);
    camBegin(cx, cy, z);
    room(t, { sky: 1, hook: lt < 5.82 ? 'tie' : null });
    glow(470, 380, 320, '#FFD27A', .5);
    glow(RX - 40, FL - 6 * RU, 160, '#FFE3A0', .5 * (1 - seg(lt, tRun, tRun + .4)));   // sunlight on its face
    const mood = emotions(lt, [K(0, 'sleepy', { emote: null }), K(tOpen, 'sleepy', { eyes: ['sleepy', 'closed'], emote: null }), K(tLook, 'neutral', { eyes: 'sleepy', lookX: -1, lookY: .9 }),
                               K(tTake, 'surprised', { lookX: -1, lookY: .7, emote: '!!' }), K(tScared, 'scared')], { take: 1.3 });
    // the run: a turn to the right, a stretch, gone; it snatches the bowtie on the way past the hook
    const x = lt < tRun ? RX : lerp(RX, 2100, easeIn(seg(lt, tRun + .1, 6.3)));
    const pose = lt < tRun ? {} : { ...turn(lt, tRun, tRun + .12, 0, .25), view: 'side', ...move('run', t), smear: .7 * seg(lt, tRun + .2, tRun + .5), smearDir: 1 };
    const anti = lt > tRun - .15 && lt < tRun + .1 ? { sq: .2 } : {};
    const looseEnd = lt > tRun + .1 ? [x - 3 * RU, FL - 3 * RU] : null;
    const plugOut = lt > tRun + .25;
    if (!plugOut) cable(RX + 5 * RU, FL - 3 * RU, 1);
    else { boilSeed('cable'); const P = []; for (let i = 0; i <= 10; i++) { const k = i / 10; P.push([lerp(x - 2.6 * RU, x - 2.6 * RU - 260, k), FL - 3 * RU + 70 * k + 8 * Math.sin(lt * 30 + k * 9)]); } inkLine(P, 3, PAL.ink, 'ink', .6); }
    robot(x, FL, RU, { ...mood, ...pose, sq: (mood.sq || 0) + (anti.sq || 0), boilKey: 'robot', tie: lt > 5.82 ? .5 : null, ant: '#7BD389' });
    clocks(t, { clockAt: [380, 832, -4.2 + 1.1], clockH: 11.05 });
    if (plugOut && lt < tRun + .7) { boilSeed('rip'); spark(SOCKET[0], SOCKET[1], 34, seg(lt, tRun + .25, tRun + .7)); }
    if (lt > tRun) for (let i = 0; i < 4; i++) { boilSeed('dust' + i); puff(RX + 40 + i * 120, FL, 36, seg(lt, tRun + .15 + i * .12, tRun + .9 + i * .12)); }
    camEnd();
    boilSeed('fx');
    if (lt > dur - .25) smearWipe(seg(lt, dur - .25, dur + .25));
  }
  // a whip-pan smear: streaks across the frame (p 0 → .5 covers, .5 → 1 clears); colours of the street
  function smearWipe(p) {
    if (p <= 0 || p >= 1) return;
    const cover = p < .5 ? easeOut(p * 2) : 1 - ease((p - .5) * 2);
    for (let i = 0; i < 9; i++) {
      const y = -60 + i * 140, x0 = p < .5 ? -200 : lerp(-200, W + 200, ease((p - .5) * 2)), len = (W + 400) * (p < .5 ? easeOut(p * 2) : 1);
      paint(rectPts(x0 + (i % 3) * 30, y, len, 170, 6), { wash: ['#DCC6A2', '#A9D6EE', '#C99A6B'][i % 3], washOp: 255 * clamp(cover * 1.4), ink: null });
    }
  }

  // ---------- 4: the run ----------
  const FLS = 900, SX = 760;   // street line, the robot's screen x
  const runX = lt => lt < .6 ? 520 * easeIn(lt / .6) * .6 : lt < 8.9 ? 312 + 1040 * (lt - .6) : 312 + 1040 * 8.3 + 520 * easeOut((lt - 8.9) / .55) * .55;
  const STOP = 9.45, GATE = runX(STOP) + 420;
  function shot4(t, lt, dur) {
    const wx = runX(Math.min(lt, STOP)), off = SX - wx;
    // sky and far city (slow parallax)
    boilSeed('sky4');
    paint(rectPts(-100, -100, W + 200, H + 200), { wash: '#A9D6EE', ink: null });
    glow(1600, 160, 160, '#FFE08A', .9);
    paint(ellPts(1600, 160, 50, 50, 18), { wash: '#FFD86B', ink: PAL.ink, sw: .8 });
    const far = -wx * .18;
    for (let i = -2; i < 30; i++) {
      const x = i * 210 + far; if (x < -260 || x > W + 60) continue;
      boilSeed('far' + i);
      const h = 220 + 200 * hash(i + 7);
      paint(rectPts(x, FLS - 160 - h, 180, h + 10, 2), { wash: '#9FB4CF', ink: null });
    }
    // the factory's chimneys on the skyline, foreshadowing where it's going
    boilSeed('farfactory');
    const fx = 2300 + far * 1.4;
    for (const [dx, h] of [[0, 380], [90, 300]]) { paint(rectPts(fx + dx, FLS - 160 - h, 50, h, 2), { wash: '#8197B5', ink: null }); for (let j = 0; j < 3; j++) { const q = frac(t * .35 + j / 3); puff(fx + dx + 25 + 60 * q, FLS - 160 - h - 10 - 120 * q, 30, q, '#EEF2F6'); } }
    // near street: houses, a puddle, the factory gate at the end
    boilSeed('street');
    paint(rectPts(-100, FLS, W + 200, 300, 2), { wash: '#8E8A93', ink: null });
    paint(rectPts(-100, FLS - 14, W + 200, 22, 2), { wash: '#C7C1BA', ink: PAL.ink, sw: .9 });
    for (let i = 0; i < 40; i++) {
      const x = i * 330 + off; if (x < -360 || x > W + 40 || i * 330 > GATE - 900) continue;
      boilSeed('house' + i);
      const h = 300 + 140 * hash(i + 3), c = ['#E3A37A', '#C9D98F', '#F0D589', '#B9A0CF', '#9CC9C1'][i % 5];
      paint(rectPts(x, FLS - 14 - h, 300, h, 2), { wash: c, ink: PAL.ink, sw: 1 });
      paint(rectPts(x - 8, FLS - 30 - h, 316, 22, 1), { wash: mixCol(c, PAL.ink, .3), ink: PAL.ink, sw: .8 });
      for (const wx2 of [40, 180]) paint(rectPts(x + wx2, FLS - h + 40, 80, 90, 1), { wash: '#F6EAD0', ink: PAL.ink, sw: .8 });
    }
    // the factory: brick hall, two smoking chimneys, a clock tower, the gate
    boilSeed('factory');
    const gx = GATE + off;
    if (gx < W + 900) {
      paint(rectPts(gx - 300, FLS - 470, 1300, 470, 2), { wash: '#B5573F', ink: PAL.ink, sw: 1.2 });
      for (let i = 0; i < 5; i++) paint([[gx - 300 + i * 260, FLS - 470], [gx - 170 + i * 260, FLS - 560], [gx - 40 + i * 260, FLS - 470]], { wash: '#9A4632', ink: PAL.ink, sw: 1 });
      for (const [dx, h] of [[560, 420], [760, 360]]) {
        paint(rectPts(gx + dx, FLS - 470 - h, 70, h, 2), { wash: '#8E3E2C', ink: PAL.ink, sw: 1 });
        for (let j = 0; j < 3; j++) { const q = frac(t * .4 + j / 3 + dx * .001); puff(gx + dx + 35 + 70 * q, FLS - 480 - h - 140 * q, 40, q, '#EEF2F6'); }
      }
      paint(rectPts(gx - 40, FLS - 760, 220, 300, 2), { wash: '#A44D37', ink: PAL.ink, sw: 1.1 });
      paint([[gx - 60, FLS - 760], [gx + 70, FLS - 860], [gx + 200, FLS - 760]], { wash: '#6E7A8A', ink: PAL.ink, sw: 1 });
      alarmClock(gx + 70, FLS - 650, 70, { h: 11.1, al: 9, col: '#E9D7B5' });
      paint(rectPts(gx - 220, FLS - 300, 180, 300, 2), { wash: '#4A3B44', ink: PAL.ink, sw: 1.1 });   // the gate, open
      gear(gx - 130, FLS - 360, 34, t * .5, '#E9C46A', 8);
      paint(rectPts(gx + 120, FLS - 400, 560, 120, 3), { wash: '#F1E4CC', ink: PAL.ink, sw: 1.1 });   // the sign: one painted word
      letter('FÁBRICA', gx + 400, FLS - 340, 84, '#8E3E2C', { rot: -.02 });
    }
    // the puddle it hops
    const pud = runX(4.15) + off;
    boilSeed('puddle');
    if (pud > -200 && pud < W + 200) paint(ellPts(pud, FLS + 40, 120, 18, 18, 2), { wash: '#7FA9C9', ink: PAL.ink, sw: .8 });

    // the robot: running, hopping the puddle, skidding to a stop, looking up at the tower clock, dashing in
    const tLookUp = 9.6, tDash = 10.15;
    const hop = jump(lt, 3.85, 4.45, 3.2);
    const mood = emotions(lt, [K(0, 'scared', { emote: 'sweat' }), K(3.6, 'determined'), K(STOP + .05, 'surprised', { lookX: .6, lookY: -1 }), K(tLookUp + .2, 'scared', { lookX: .6, lookY: -1 })], { take: .8 });
    let pose, x = SX;
    if (lt < STOP - .4) pose = { view: 'side', ...move('run', t), dy: move('run', t).dy + hop.dy, sq: hop.sq, smear: .35, smearDir: 1 };
    else if (lt < STOP) pose = { view: 'side', rot: -.25, sq: .1, smear: .5, smearDir: 1 };   // skid, leaning back
    else if (lt < tDash) pose = { ...turn(lt, STOP, STOP + .15, .25, 0), sq: .06 * spring(lt, STOP) };
    else { pose = { ...turn(lt, tDash, tDash + .1, 0, .25), ...move('run', t), view: 'side', smear: .8, smearDir: 1 }; x = SX + 1400 * easeIn(seg(lt, tDash + .05, dur)); }
    // the plug dragging behind, bouncing
    boilSeed('drag');
    const tailX = x - 2.6 * (RU + 8), P = []; for (let i = 0; i <= 10; i++) { const k = i / 10; P.push([tailX - 280 * k, FLS - 3 * (RU + 8) + ((RU + 8) * 3) * k - Math.abs(Math.sin(lt * 9 + k * 4)) * 22 * k]); }
    if (lt < tDash) { inkLine(P, 3, PAL.ink, 'ink', .6); paint(rectPts(P[10][0] - 18, P[10][1] - 10, 22, 20, 1), { wash: '#F1E4CC', ink: PAL.ink, sw: .8 }); }
    robot(x, FLS, RU + 8, { ...mood, ...pose, dy: (mood.dy || 0) * .3 + (pose.dy || 0), sq: (mood.sq || 0) * .5 + (pose.sq || 0), rot: (pose.rot || 0), tie: .5 + .2 * Math.sin(t * 20), boilKey: 'robot', ant: '#7BD389', antSway: lt < STOP ? -1.2 : 0 });
    for (let i = 0; i < 5; i++) { boilSeed('kick' + i); const t0 = Math.floor(lt * 3) / 3 - i / 3; puff(SX - 120 - (lt - t0) * 900, FLS, 26, seg(lt, t0, t0 + .7)); }
    if (lt > STOP - .4 && lt < STOP + .6) for (let i = 0; i < 3; i++) { boilSeed('skid' + i); puff(SX + 60 + i * 50, FLS, 40, seg(lt, STOP - .4 + i * .1, STOP + .4 + i * .1)); }
    boilSeed('fx');
    if (lt < .25) smearWipe(.5 + lt / .5);
  }

  // ---------- 5 & 6: the factory floor ----------
  const FF = 880, BX = 1560, BU = 31, BG = 832, MACH = [250, 560, 590];   // floor, the boss, the machine x0, x1, top
  const JAM0 = 41.0, JAM1 = 45.4;                                // the jam, in video time
  const lineT = t => t - clamp(t - JAM0, 0, JAM1 - JAM0) + Math.max(0, t - JAM1) * 0 ;
  function factory(t, o = {}) {
    const lt2 = lineT(t), jam = t > JAM0 && t < JAM1;
    boilSeed('fwall');
    paint(rectPts(-400, -300, 2700, FF + 300, 2), { wash: '#D9A97F', ink: null });
    for (let i = 0; i < 26; i++) { boilSeed('brick' + i); const x = hash(i) * 2000 - 40, y = 60 + hash(i + 50) * 420; inkLine([[x, y], [x + 50, y + 1]], .6, '#A5714F', 'inkfine', 0); inkLine([[x + 15, y + 20], [x + 65, y + 21]], .6, '#A5714F', 'inkfine', 0); }
    boilSeed('ffloor');
    paint(rectPts(-400, FF, 2700, 500, 2), { wash: '#6E6872', ink: null });
    inkLine([[-300, FF], [960, FF + 2], [2300, FF]], 1.2, PAL.ink, 'ink', .3);
    // wall gears (stop during the jam), the red/green lamp, the wall clock
    const spinA = lt2 * 1.2;
    boilSeed('gears'); gear(760, 250, 110, spinA, '#C9A24E', 12); gear(948, 170, 72, -spinA * 110 / 72 + .2, '#8FA3B5', 9); gear(1120, 300, 60, spinA * 110 / 60, '#C9A24E', 8);
    boilSeed('lamp');
    const red = jam ? (Math.floor(t * 4) % 2 ? 1 : .35) : 0, green = t > JAM1 ? Math.exp(-(t - JAM1) * .8) : 0;
    paint(ellPts(1340, 140, 26, 26, 14), { wash: red > 0 ? '#E8483C' : green > .05 ? '#7BD389' : '#9B8F8A', ink: PAL.ink, sw: .9 });
    paint(rectPts(1316, 160, 48, 14, 1), { wash: '#5A5560', ink: PAL.ink, sw: .8 });
    if (red > 0) glow(1340, 140, 220 * red, '#FF5A4A', .9);
    if (green > .05) glow(1340, 140, 180, '#8CFF9E', .8 * green);
    boilSeed('wclock'); alarmClock(BX, 290, 62, { h: o.clockH ?? 11.1, al: 9, col: '#E9D7B5' });
    // the conveyor and its boxes
    boilSeed('belt');
    paint(rectPts(-200, 600, 2400, 34, 2), { wash: '#3F3C46', ink: PAL.ink, sw: 1 });
    for (let i = 0; i < 16; i++) { const x = -150 + i * 150; paint(ellPts(x, 646, 14, 14, 10), { wash: '#7D7887', ink: PAL.ink, sw: .6 }); }
    for (let i = 0; i < 10; i++) {
      boilSeed('box' + i);
      const x = ((i * 290 + lt2 * 160) % 2600) - 300;
      paint(rectPts(x, 540, 90, 62, 2), { wash: '#C99A6B', ink: PAL.ink, sw: .9 });
      inkLine([[x + 45, 542], [x + 45, 600]], .5, '#8B6440', 'inkfine', 0);
    }
    paint(rectPts(-200, 634, 2400, 240, 2), { wash: '#5A5560', ink: null });
    // the door on the left
    boilSeed('fdoor');
    paint(rectPts(20, 420, 200, FF - 420, 2), { wash: '#4A3B44', ink: PAL.ink, sw: 1.1 });
    const swing = o.door || 0;
    if (swing > 0) paint([[220, 420], [220 + 120 * swing, 400], [220 + 120 * swing, FF + 20], [220, FF]], { wash: '#7B5640', ink: PAL.ink, sw: 1 });
  }
  function machine(t, o = {}) {
    const lt2 = lineT(t), jam = t > JAM0 && t < JAM1, [x0, x1, top] = MACH, cx = (x0 + x1) / 2, sh = o.shake || 0;
    boilSeed('machine');
    push(); translate(sh * Math.sin(t * 80) * 6, 0);
    paint(rectPts(cx - 30, 120, 60, top - 120, 2), { wash: '#7D8794', ink: PAL.ink, sw: 1 });   // its pipe into the ceiling
    paint(rectPts(x0, top, x1 - x0, FF - top + 4, 2), { wash: '#6C8A9E', ink: PAL.ink, sw: 1.3 });
    paint(rectPts(x0 - 12, top - 18, x1 - x0 + 24, 24, 1), { wash: '#56707F', ink: PAL.ink, sw: 1 });
    gear(x0 + 90, top + 110, 62, lt2 * 2.4, '#E9C46A', 10);
    gear(x0 + 200, top + 175, 42, -lt2 * 2.4 * 62 / 42 + .3, '#D98C5F', 8);
    // the gauge: in the red while jammed
    const g = jam ? .9 + .08 * Math.sin(t * 30) : .25 + .05 * Math.sin(t * 3);
    paint(ellPts(x1 - 60, top + 70, 36, 36, 18), { wash: PAL.cream, ink: PAL.ink, sw: .9 });
    paint(ribbon([[x1 - 60 + 22, top + 70 - 22], [x1 - 60 + 33, top + 70 - 5], [x1 - 60 + 33, top + 70 + 8]], 8, 8), { wash: '#E8483C', ink: null });
    inkLine([[x1 - 60, top + 70], [x1 - 60 + Math.cos(Math.PI * (1.25 - 1.5 * g)) * 28, top + 70 - Math.sin(Math.PI * (1.25 - 1.5 * g)) * 28]], 1.4, PAL.ink, 'ink', 0);
    pop();
    if (jam) for (let j = 0; j < 4; j++) { boilSeed('smoke' + j); const q = frac(t * .9 + j / 4); puff(cx - 20 + 50 * hash(j), top - 30 - 160 * q, 50, q, '#8E8A93'); }
  }
  function desk() {
    boilSeed('desk');
    paint(rectPts(1330, 790, 460, FF - 790, 2), { wash: '#7C5640', ink: PAL.ink, sw: 1.1 });
    paint(rectPts(1310, 770, 500, 26, 1), { wash: '#93684D', ink: PAL.ink, sw: 1 });
  }

  // ---------- 5: late for the interview ----------
  function shot5(t, lt, dur) {
    const tBurst = 1.5, tStop = 2.1, tTurn = 2.7, tPoint = 3.1, tLook = 3.9, tDroop = 4.5;
    camBegin(kf(lt, [[0, 1380], [1.2, 1300], [2.0, 900], [8, 960]]), kf(lt, [[0, 520], [2, 560], [8, 560]]), kf(lt, [[0, 1.5], [1.2, 1.45], [2.0, 1.05], [8, 1.1]]));
    factory(t, { door: lt > tBurst ? backOut(seg(lt, tBurst, tBurst + .25)) - .2 * spring(lt, tBurst + .25) : 0 });
    machine(t);
    // the boss: drumming its fingers, glaring at the clock → turns to the robot, points at the clock
    const bm = emotions(lt, [K(0, 'bored', { lookX: .2, lookY: -1 }, BS), K(tTurn, 'angry', { lookX: -1 }, BS), K(tPoint + .9, 'angry', { lookX: -1, lookY: 0 }, BS)], { take: .6 });
    const b = { ...bm, boilKey: 'boss' };
    if (lt < tTurn) b.aR = -.4 + .25 * Math.abs(Math.sin(lt * 18));
    if (lt > tPoint) b.aR = lerp(-.4, 1.35, backOut(seg(lt, tPoint, tPoint + .3))) + .06 * Math.sin(lt * 9);
    boss(BX, BG, BU, b);
    desk();
    // the robot: bursts in, skids, pants (steam); looks at the clock; droops
    const x = lt < tBurst ? -300 : lerp(-300, 980, easeOut(seg(lt, tBurst, tStop)));
    const rm = emotions(lt, [K(0, 'nervous', { emote: 'steam', lookX: 1 }), K(tLook, 'nervous', { emote: 'sweat', lookX: .6, lookY: -1 }), K(tDroop, 'sad')], { take: .6 });
    const pant = lt > tStop && lt < tDroop ? { sq: .08 * Math.sin(lt * 16), dy: 0 } : {};
    const pose = lt < tStop ? { view: 'side', ...move('run', t), smear: .6 * (1 - seg(lt, tStop - .2, tStop)), smearDir: 1, rot: lt > tStop - .25 ? -.2 : 0 } : turn(lt, tStop, tStop + .15, .25, 0);
    robot(x, FF, RU + 3, { ...rm, ...pose, sq: (rm.sq || 0) + (pant.sq || 0), dy: rm.dy || 0, tie: .55, boilKey: 'robot', ant: '#7BD389' });
    if (lt > tStop - .3 && lt < tStop + .6) for (let i = 0; i < 3; i++) { boilSeed('skid' + i); puff(x + 80 + i * 40, FF, 36, seg(lt, tStop - .3 + i * .08, tStop + .5)); }
    camEnd();
    boilSeed('fx');
    if (lt < .2) smearWipe(.5 + lt / .4);
  }

  // ---------- 6: the jam ----------
  function shot6(t, lt, dur) {
    const tIdea = 1.4, tHop = 2.2, tHit = [3.2, 3.6, 4.0], tFixed = JAM1 - 41, tHappy = 5.3, tToss = 6.6, tHat = 7.4;
    const shake = tHit.reduce((s, h) => s + (lt > h ? 9 * Math.exp(-(lt - h) * 10) : 0), 0);
    const sh = shakeXY(t, shake);
    camBegin(kf(lt, [[0, 960], [2.0, 900], [3.0, 700], [5.0, 760], [7, 980], [12, 980]]) + sh[0], 560 + sh[1], kf(lt, [[0, 1.1], [2, 1.15], [3, 1.3], [5, 1.25], [7, 1.1], [12, 1.18]]));
    factory(t);
    machine(t, { shake: shake / 9 });
    // the boss: scared by the jam → surprised → happy → tosses a hard hat
    const bm = emotions(lt, [K(0, 'angry', { lookX: -1 }, BS), K(.35, 'scared', { lookX: -1 }, BS), K(tFixed + .1, 'surprised', { lookX: -1 }, BS), K(tHappy, 'happy', {}, BS)], { take: .8 });
    const b = { ...bm, boilKey: 'boss' };
    if (lt > tToss - .5 && lt < tToss + .4) b.aL = lt < tToss ? lerp(.2, -.6, ease(seg(lt, tToss - .5, tToss - .1))) : lerp(-.6, 1.3, easeOut(seg(lt, tToss - .1, tToss + .1)));
    boss(BX, BG, BU, b);
    desk();
    // the robot: droopy → idea → hops to the machine → pounds it three times → proud → the hat lands → starstruck
    const x = lt < tHop ? 980 : lerp(980, 700, ease(seg(lt, tHop, tHop + .7)));
    const hop = jump(lt, tHop, tHop + .7, 4);
    const rm = emotions(lt, [K(0, 'sad'), K(.4, 'scared', { lookX: -1 }), K(tIdea, 'idea', { lookX: -1 }), K(tHop - .3, 'determined', { lookX: -1 }), K(tFixed + .3, 'proud'), K(tHat + .05, 'starstruck')], { take: .9 });
    const facing = lt > tHop - .1 && lt < tFixed + .3 ? turn(lt, tHop - .1, tHop + .05, 0, -.125) : lt >= tFixed + .3 ? turn(lt, tFixed + .3, tFixed + .45, -.125, 0) : {};
    let aR = rm.aR, aL = rm.aL;
    if (lt > tHop + .7 && lt < tFixed + .3) {   // wind and pound with the near arm, toward the machine
      const ph = tHit.map(h => lt < h - .25 ? 0 : lt < h ? ease(seg(lt, h - .25, h - .05)) : 1 - ease(seg(lt, h, h + .1)));
      aL = lerp(-.3, 1.5, Math.max(...ph.map((p, i) => (lt < tHit[i] ? p : 0)))) - (tHit.some(h => lt > h && lt < h + .1) ? .6 : 0);
    }
    const hatOn = lt > tHat;
    robot(x, FF, RU + 3, { ...rm, ...facing, aL, aR, dy: (rm.dy || 0) + hop.dy, sq: (rm.sq || 0) + hop.sq, tie: .55, hat: hatOn ? 'hard' : null, boilKey: 'robot', ant: '#7BD389' });
    for (const h of tHit) if (lt > h && lt < h + .5) { boilSeed('hit' + h); for (let i = 0; i < 4; i++) spark(MACH[1] + 10 + 40 * hash(i + h), 690 - 60 * hash(i * 3 + h), 26, seg(lt, h + i * .03, h + .45)); }
    // the hard hat: tossed on an arc from the boss's hand onto the robot's head
    if (lt > tToss && !hatOn) {
      const k = seg(lt, tToss, tHat), p = arcPt([BX - 6 * BU, BG - 7 * BU], [x, FF - 8 * (RU + 3)], 260, k);
      boilSeed('hat'); hardHat(p[0], p[1], RU + 3, k * TAU);
    }
    if (hatOn && lt < tHat + .6) for (let i = 0; i < 5; i++) { boilSeed('star' + i); const a = -Math.PI / 2 + (i - 2) * .5; spark(x + Math.cos(a) * 250 * seg(lt, tHat, tHat + .5), FF - 9 * RU + Math.sin(a) * 200 * seg(lt, tHat, tHat + .5), 22, seg(lt, tHat, tHat + .6)); }
    camEnd();
    boilSeed('fx');
    if (lt > dur - .35) brushWipe((lt - (dur - .35)) / .7, ['#141838', '#2F3C7A']);
  }

  // ---------- 7: the night after ----------
  function shot7(t, lt, dur) {
    const taps = [1.2, 1.7, 2.2], tPlug = 2.9, tOff = 3.7, tSleep = 4.2, tIris = 5.6;
    camBegin(kf(lt, [[0, 860], [3, 820], [7, 700]]), kf(lt, [[0, 600], [7, 660]]), kf(lt, [[0, 1.15], [3, 1.2], [7, 1.45]]));
    room(t, { sky: 0, hook: 'hat' });
    const mood = emotions(lt, [K(0, 'happy', { lookX: -1, lookY: .3 }), K(tPlug, 'relieved'), K(tSleep, 'sleepy', { mouth: 'smile' })]);
    const tapA = taps.reduce((s, h) => s + Math.max(0, 1 - Math.abs(lt - h) / .2), 0);
    cable(RX + 5 * RU, FL - 3 * RU, seg(lt, tPlug - .4, tPlug));
    robot(RX, FL, RU, { ...mood, aL: lt > .8 && lt < 2.6 ? .45 - .35 * tapA : mood.aL, tie: null, boilKey: 'robot', ant: lt > tPlug ? '#7BD389' : '#E8574B' });
    clocks(t, { clocks: 3, taps, clockH: 10.1 });
    const dark = .62 * ease(seg(lt, tOff, tOff + .25));
    night(dark);
    if (dark > 0) { glow(470, 380, 260, '#9FB4FF', .45); glow(RX, FL - 10.5 * RU, 40, '#7BD389', .8); }
    const eye = toScreen(RX - 120, FL - 4 * RU);
    camEnd();
    boilSeed('fx');
    if (lt < .35) brushWipe(.5 + lt / .7, ['#141838', '#2F3C7A']);
    if (lt > tIris) { const r = lt < tIris + .5 ? lerp(1500, 330, ease(seg(lt, tIris, tIris + .5))) : lt < dur - .3 ? 330 - 20 * seg(lt, tIris + .5, dur - .3) : lerp(310, 0, easeIn(seg(lt, dur - .3, dur - .05))); iris(...eye, r); }
  }

  shots([[0, shot1], [8.5, shot2], [16, shot3], [22.5, shot4], [33, shot5], [41, shot6], [53, shot7]]);
})();
