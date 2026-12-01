// conectar.js: "Conectar". Clawd is alone in a window at dusk. Across the alley a window lights up and a shy
// neighbour appears. Clawd throws over one end of a tin-can telephone; a note goes over, a heart comes back, and the
// string between them lights up. See STORYBOARD.md.
(() => {
  const G = 820, U = 25, CX = 470, NX = 1450;            // ground line behind the sills, unit, the two characters' x
  const WIN_L = [250, 440, 440, 350], WIN_R = [1230, 440, 440, 350];   // window openings x, y, w, h
  const SILL_Y = 770;
  const NB = { col: '#86A9D9', dk: '#5574A8', lt: '#C9DCF2' };   // the neighbour's colours (passed into every key)
  const BLD_L = '#5D6A9C', BLD_R = '#7A6597', TRIM = '#E4D6BF', LIT = '#F2C77E', DARK = '#3A3460';
  const STRING_IN = '#F6E9CF';
  const SILL_CAN = [645, 750];
  const WIPE = [PAL.indigo, PAL.violet];

  // ---------- world ----------
  // night 0..1: dusk → night. rightLit 0..1: the neighbour's window. warm 0..1: extra warmth at the end.
  function world(t, night, rightLit, warm = 0) {
    boilSeed('sky');
    const skyCol = mixCol('#8C79B4', '#232A5E', night);
    paint(rectPts(-700, -500, W + 1400, H + 1000), { wash: skyCol, ink: null });
    paint(ellPts(960, 640, 1500, 420, 28, 8), { fill: mixCol('#F0A58C', '#3A3F7E', night), fillOp: 120 * (1 - .6 * night), bleed: .25, tex: .5, ink: null });
    for (let i = 0; i < 26; i++) {   // stars come out with the night, each on its own clock
      const a = clamp(night * 1.6 - hash(i + 40) * .6); if (a <= .02) continue;
      boilSeed('star' + i);
      const x = hash(i) * (W + 600) - 300, y = hash(i + 100) * 420 - 220, tw = .6 + .4 * Math.sin(t * (2 + 2 * hash(i + 300)) + i);
      paint(starPts(x, y, (3 + 5 * hash(i + 200)) * tw, .35, 4), { wash: PAL.cream, washOp: 230 * a, ink: null });
    }
    // the alley: far rooftops and deep shadow between the buildings
    boilSeed('alley');
    paint(rectPts(760, 330, 400, 1200, 2), { wash: mixCol('#3E3870', '#1E1C44', night), ink: null });
    paint([[760, 330], [860, 300], [900, 330], [1010, 290], [1060, 330], [1160, 310], [1160, 420], [760, 420]], { wash: mixCol('#4B4580', '#29275A', night), ink: PAL.ink, sw: .7 });
    // left building
    boilSeed('bldL');
    paint(rectPts(-500, 250, 1300, 1400, 2), { wash: BLD_L, ink: null });
    inkLine([[800, 260], [802, 620], [799, 1100]], 1.2, PAL.ink, 'ink', .3);
    paint(rectPts(-500, 230, 1330, 36, 2), { wash: mixCol(BLD_L, PAL.ink, .25), ink: PAL.ink, sw: 1 });
    bricks(-200, 780, 300, 1080, 'L');
    // right building
    boilSeed('bldR');
    paint(rectPts(1120, 210, 1400, 1450, 2), { wash: BLD_R, ink: null });
    inkLine([[1120, 220], [1118, 620], [1121, 1100]], 1.2, PAL.ink, 'ink', .3);
    paint(rectPts(1090, 190, 1430, 36, 2), { wash: mixCol(BLD_R, PAL.ink, .25), ink: PAL.ink, sw: 1 });
    bricks(1140, 2100, 260, 1080, 'R');
    // windows: interiors, lintels, curtains
    windowBack(WIN_L, LIT, warm, 'L');
    windowBack(WIN_R, mixCol(DARK, LIT, rightLit), warm * rightLit, 'R');
    if (rightLit > 0) glow(WIN_R[0] + WIN_R[2] / 2, WIN_R[1] + WIN_R[3] * .55, 300 + 60 * warm, '#FFC874', .45 * rightLit + .25 * warm);
    glow(WIN_L[0] + WIN_L[2] / 2, WIN_L[1] + WIN_L[3] * .55, 300 + 60 * warm, '#FFC874', .35 + .25 * warm);
  }
  function bricks(x0, x1, y0, y1, key) {
    boilSeed('bricks' + key);
    for (let i = 0; i < 16; i++) {
      const x = lerp(x0, x1, hash(i * 3.1 + key.length)), y = lerp(y0, y1, hash(i * 5.7 + 11 + key.length));
      if (Math.abs(y - 615) < 230 && (Math.abs(x - 470) < 270 || Math.abs(x - 1450) < 270)) continue;   // not over the windows
      inkLine([[x, y], [x + 46, y + 1]], .6, PAL.ink, 'inkfine', 0);
      inkLine([[x + 12, y + 18], [x + 58, y + 19]], .6, PAL.ink, 'inkfine', 0);
    }
  }
  function windowBack([x, y, w, h], col, warm, key) {
    boilSeed('win' + key);
    paint(rectPts(x, y, w, h, 2), { wash: mixCol(col, '#FFD9A0', warm * .3), ink: PAL.ink, sw: 1.3 });
    paint(rectPts(x - 16, y - 26, w + 32, 30, 2), { wash: TRIM, ink: PAL.ink, sw: 1 });
    // a curtain gathered on the outer side
    const left = key === 'L', cx = left ? x : x + w, d = left ? 1 : -1, c = left ? PAL.rose : PAL.teal;
    paint([[cx, y + 4], [cx + d * 70, y + 4], [cx + d * 34, y + 150], [cx + d * 52, y + h - 4], [cx, y + h - 4]], { wash: mixCol(c, PAL.cream, .15), ink: PAL.ink, sw: .9, curv: .4 });
  }
  // the sill and the wall under it, painted over the characters so they stand behind the sill
  function windowFront([x, y, w, h], bld, key) {
    boilSeed('front' + key);
    paint(rectPts(x - 6, y + h + 2, w + 12, 420), { wash: bld, ink: null });
    paint(rectPts(x - 28, SILL_Y, w + 56, 34, 2), { wash: TRIM, ink: PAL.ink, sw: 1.2 });
    inkLine([[x - 20, SILL_Y + 36], [x + w / 2, SILL_Y + 40], [x + w + 20, SILL_Y + 36]], .7, mixCol(bld, PAL.ink, .5), 'inkfine', .3);
  }
  // the neighbour's flower pot (sways a little)
  function pot(t) {
    boilSeed('pot');
    const x = 1615, y = SILL_Y, sw = wob(t, .4) * 4;
    for (const [dx, h, c] of [[-10, 46, PAL.sap], [4, 60, PAL.sap], [16, 40, PAL.sap]]) inkLine([[x + dx, y - 20], [x + dx + sw, y - 20 - h]], 1.4, mixCol(c, PAL.ink, .2), 'ink', .4);
    paint(ellPts(x + 4 + sw, y - 82, 11, 11, 12), { wash: PAL.ochre, ink: PAL.ink, sw: .8 });
    paint([[x - 24, y - 30], [x + 30, y - 30], [x + 22, y], [x - 16, y]], { wash: PAL.clayDk, ink: PAL.ink, sw: 1 });
  }

  // ---------- props ----------
  function can(x, y, s, rot = 0) {
    push(); translate(x, y); rotate(rot);
    paint(rectPts(-.5 * s, -.65 * s, s, 1.3 * s, 1), { wash: '#C9CED8', ink: PAL.ink, sw: clamp(s / 30, .5, 1.1) });
    paint(ellPts(0, -.65 * s, .5 * s, .14 * s, 14), { wash: '#ECEEF2', ink: PAL.ink, sw: clamp(s / 40, .4, .9) });
    for (const yy of [-.25, .3]) inkLine([[-.45 * s, yy * s], [.45 * s, yy * s + 1]], .5, '#7E8798', 'inkfine', 0);
    pop();
  }
  const CAN = 30;
  // a can held at the 3/4-view leading arm tip (aR), kept upright
  const holdCan = a => (u, sw) => { push(); translate(.4 * u, 0); rotate(a); can(0, 0, CAN); pop(); };
  // world position of that can, from the same pose (q view: arm root at 5u, -4.5u, sliding out when raised; reach 2.6u)
  function tipS(x, y, u, o) {
    const a = o.aR ?? .2, fl = o.flip ? -1 : 1, sq = o.sq || 0, sm = clamp(o.smear || 0);
    let lx = (5 + .55 * clamp((Math.abs(a) - .7) / .9) + 2.6 * Math.cos(a)) * u, ly = (-4.5 - 2.6 * Math.sin(a)) * u;
    lx *= fl * (1 + sq * .6) * (1 + sm * .35); ly *= 1 - sq;
    const r = o.rot || 0, c = Math.cos(r), s = Math.sin(r);
    return [x + (o.dx || 0) * u + lx * c - ly * s, y + (o.dy || 0) * u + lx * s + ly * c];
  }
  // the string: a sagging curve between two points
  const strAt = (p, q, sag, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k) + sag * 4 * k * (1 - k)];
  function string(p, q, sag) {
    boilSeed('string');
    const P = []; for (let i = 0; i <= 18; i++) P.push(strAt(p, q, sag, i / 18));
    inkLine(P, 2.4, PAL.ink, 'ink', .6);
    inkLine(P, 1.2, STRING_IN, 'inkfine', .6);
  }
  const sum = (...os) => { const r = {}; for (const f of ['dy', 'sq', 'rot', 'dx']) r[f] = os.reduce((s, o) => s + (o[f] || 0), 0); return r; };

  // ---------- shot A: alone ----------
  function shotAlone(t, lt, dur) {
    const tLight = 1.9, tRise = 2.55, tWave = 3.3, tIdea = 4.0, tTurn = 4.55, tDuck = 4.72;
    camBegin(960 + 14 * Math.sin(lt * .5), 600, lerp(1.1, 1.15, ease(lt / dur)));
    const lit = lt < tLight ? 0 : lt < tLight + .12 ? (Math.floor(lt * 24) % 2 ? 1 : .2) : 1;
    world(t, .15 * lt / dur, lit);
    if (lt > tLight) glow(WIN_R[0] + 220, WIN_R[1] + 190, 380, '#FFE0A0', .9 * Math.exp(-(lt - tLight - .1) * 3));

    // Clawd: sad → the light (surprised, looking right) → idea → turns right → ducks out of sight
    const mood = emotions(lt, [[0, 'sad', { lookX: -.4 }], [tLight + .12, 'surprised', { lookX: 1, lookY: 0 }], [2.9, 'hopeful', { lookX: 1, lookY: 0 }], [tIdea, 'idea', { lookX: 1 }]]);
    const face = lt < tTurn ? {} : turn(lt, tTurn, tTurn + .15, 0, .125);
    const duck = lt < tDuck ? { dy: -1.4 * Math.sin(Math.PI * seg(lt, tDuck - .17, tDuck)) } : { dy: 10 * easeIn(seg(lt, tDuck, tDuck + .22)), sq: -.15 };
    clawd(CX, G, U, { ...mood, ...face, ...sum(mood, duck), noLegs: true, noShadow: true, boilKey: 'clawd' });

    // the neighbour: rises into the window, shy, gives a small wave
    const rise = lt < tRise ? 10 : 10 * (1 - backOut(seg(lt, tRise, tRise + .4)));
    const nm = emotions(lt, [[0, 'shy', NB]]);
    const wave = seg(lt, tWave, tWave + .15) * (1 - seg(lt, tWave + .7, tWave + .85));
    const n = { ...nm, dy: (nm.dy || 0) + rise, lookX: lt > tIdea ? -1 : nm.lookX, lookY: lt > tIdea ? 0 : nm.lookY };
    n.aL = lerp(nm.aL, 1.25 + .35 * Math.sin((lt - tWave) * 14), wave);
    if (lt > tRise - .1) clawd(NX, G, U, { ...n, hat: 'bow', noLegs: true, noShadow: true, boilKey: 'nb' });

    windowFront(WIN_L, BLD_L, 'L'); windowFront(WIN_R, BLD_R, 'R'); pot(t);
    boilSeed('sillcan'); can(...SILL_CAN, CAN);
    const eye = toScreen(CX, G - 5 * U);
    camEnd();
    boilSeed('transition');
    if (lt < .6) iris(...eye, lerp(0, 1500, easeIn(lt / .6)));
    if (lt > dur - .3) brushWipe((lt - (dur - .3)) / .6, WIPE);
  }

  // ---------- shot B: the throw ----------
  function shotThrow(t, lt, dur) {
    const tUp = .3, tWind = 1.0, tThrow = 1.45, tRel = 1.53, tLand = 2.6, tSee = 1.85;
    const camX = kf(lt, [[0, 540], [1.5, 575], [2.55, 1370], [3.3, 1400], [4.4, 960]]);
    const camY = kf(lt, [[0, 655], [3.3, 650], [4.4, 600]]);
    const zoom = kf(lt, [[0, 1.65], [1.45, 1.72], [2.05, 1.42], [2.6, 1.62], [3.3, 1.6], [4.4, 1.1]]);
    const shake = lt > tLand ? shakeXY(t, 4 * Math.exp(-(lt - tLand) * 8)) : [0, 0];
    camBegin(camX + shake[0], camY + shake[1], zoom);
    world(t, .15 + .15 * lt / dur, 1);

    // Clawd: pops up with a can, winds up, throws, watches it go
    const mood = emotions(lt, [[0, 'determined', { lookX: 1 }], [1.85, 'hopeful', { lookX: 1, lookY: -.2 }]], { take: .6 });
    const pop = lt < tUp ? 10 : 10 * (1 - backOut(seg(lt, tUp, tUp + .35)));
    let aR, rot = 0, sq = 0, smear = 0;
    const A0 = .8, A1 = -.75, A2 = 1.3, hop = jump(lt, 1.5, 1.88, 1.6);   // crouch with the can low, then hop and toss it up
    if (lt < tWind) aR = A0 + .08 * Math.sin(lt * 5);
    else if (lt < tThrow) { const k = ease(seg(lt, tWind, tThrow)); aR = lerp(A0, A1, k); rot = -.12 * k; sq = .14 * k; }
    else if (lt < 1.62) { const k = easeIn(seg(lt, tThrow, 1.62)); aR = lerp(A1, A2, k); rot = lerp(-.12, .18, k); sq = .14 * (1 - k); smear = .6 * Math.sin(Math.PI * k); }
    else { const a = lt - 1.62; aR = lerp(A2, .5, ease(seg(a, .25, .8))) + .2 * spring(lt, 1.62, 7, 16); rot = .18 * Math.exp(-a * 3) + .05 * spring(lt, 1.62); }
    const cl = { ...mood, view: 'q', aR, smear, smearDir: 1, noLegs: true, noShadow: true, boilKey: 'clawd' };
    Object.assign(cl, { dy: (mood.dy || 0) * .5 + pop + hop.dy, rot: (mood.rot || 0) * .3 + rot, sq: (mood.sq || 0) * .5 + sq + hop.sq });
    if (lt < tRel) cl.armR = holdCan(aR);
    clawd(CX, G, U, cl);
    const kr = easeIn(seg(tRel, tThrow, 1.62)), hr = jump(tRel, 1.5, 1.88, 1.6);
    const release = tipS(CX, G, U, { ...cl, aR: lerp(A1, A2, kr), rot: lerp(-.12, .18, kr), sq: .14 * (1 - kr) + hr.sq, smear: 0, dy: hr.dy, dx: 0 });

    // the neighbour: shy → sees it coming (surprised, turns to face it) → catches it → confused
    const nm = emotions(lt, [[0, 'shy', NB], [tSee, 'surprised', { ...NB, lookX: 1, lookY: -.3 }], [tLand + .02, 'surprised', { ...NB, lookX: 1, lookY: .4 }], [2.95, 'confused', { ...NB, lookX: 1, lookY: .3 }]]);
    const nTurn = lt < 2.0 ? {} : turn(lt, 2.0, 2.15, 0, -.125);
    const reach = ease(seg(lt, 2.2, 2.5));
    const n = { ...nm, ...nTurn, hat: 'bow', noLegs: true, noShadow: true, boilKey: 'nb' };
    if (lt > 2.15) { n.aR = lerp(nm.aR ?? .2, lt < tLand ? .9 : .45 + .45 * Math.exp(-(lt - tLand) * 5), reach); n.rot = (nm.rot || 0) * .3 + .12 * spring(lt, tLand, 6, 15); }
    if (lt > 2.15) n.lookX = 1;   // flipped: lookX +1 looks the way it faces (left, at Clawd)
    const catchPt = tipS(NX, G, U, { ...n, aR: .9, rot: 0, sq: 0, dy: 0, dx: 0, flip: true });
    if (lt >= tLand) n.armR = holdCan(n.aR);
    clawd(NX, G, U, n);

    windowFront(WIN_L, BLD_L, 'L'); windowFront(WIN_R, BLD_R, 'R'); pot(t);
    boilSeed('sillcan'); can(...SILL_CAN, CAN);

    // the can and its string: in Clawd's hand → flying on an arc → in the neighbour's hand
    let end, sag;
    if (lt < tRel) { end = tipS(CX, G, U, cl); sag = 45; }
    else if (lt < tLand) {
      const k = seg(lt, tRel, tLand), kk = lerp(k, ease(k), .4);
      end = arcPt(release, catchPt, 190, kk); sag = 25 * (1 - k) + 6;
      boilSeed('flying'); can(...end, CAN, lt * 9);
    } else { end = tipS(NX, G, U, { ...n, flip: true }); sag = lerp(10, 70, ease(seg(lt, tLand, tLand + .6))); }
    string(SILL_CAN, end, sag);
    camEnd();
    boilSeed('transition');
    if (lt < .3) brushWipe(.5 + lt / .6, WIPE);
  }

  // ---------- shot C: connected ----------
  function shotTalk(t, lt, dur) {
    const tGrab = .7, tUp = 1.1, tNote = 1.5, tNoteIn = 2.7, tHear = 2.85, tHappy = 3.45, tHeart = 4.0, tHeartIn = 5.0, tLove = 5.15, tLights = 5.5, tIris = 6.4;
    camBegin(960 + 10 * Math.sin(lt * .4), lerp(600, 625, ease(lt / dur)), lerp(1.1, 1.17, ease(lt / dur)));
    const lightsK = seg(lt, tLights, tLights + .6);
    world(t, .3 + .7 * ease(seg(lt, 0, tLights + .4)), 1, lightsK);

    // Clawd: picks up the sill can, talks into it, gets a heart back
    const mood = emotions(lt, [[0, 'hopeful', { lookX: 1, lookY: .2 }], [tUp + .05, 'happy', { lookX: 1 }], [2.0, 'hopeful', { lookX: 1 }], [tLove, 'love']], { take: .7 });
    let aR;
    if (lt < tGrab) aR = lerp(.35, -.7, ease(seg(lt, .25, tGrab)));
    else aR = lerp(-.7, .9, backOut(seg(lt, tGrab, tUp)));
    const lean = .08 * Math.sin(Math.PI * seg(lt, .25, tUp));
    const cl = { ...mood, view: 'q', aR, rot: (mood.rot || 0) * .4 + lean, noLegs: true, noShadow: true, boilKey: 'clawd' };
    if (lt > tUp && lt < 1.9) cl.mouth = Math.floor(lt * 9) % 2 ? 'open' : 'o';
    if (lt > tLove) cl.dy = (mood.dy || 0) * .5;
    if (lt >= tGrab) cl.armR = holdCan(aR);
    clawd(CX, G, U, cl);
    const myCan = lt < tGrab ? SILL_CAN : tipS(CX, G, U, cl);

    // the neighbour: confused → the can buzzes → lifts it to the ear (surprised) → happy → talks back
    const nm = emotions(lt, [[0, 'confused', { ...NB, lookX: 1, lookY: .3 }], [tHear, 'surprised', { ...NB, lookX: 1 }], [tHappy, 'happy', NB], [tLove + .2, 'love', NB]], { take: .8 });
    const buzz = lt > tNoteIn && lt < tHear + .2 ? .12 * Math.sin(lt * 70) : 0;
    const nA = lerp(.45, .9, backOut(seg(lt, tHear - .05, tHear + .3)));
    const n = { ...nm, view: 'q', flip: true, aR: nA + buzz, hat: 'bow', noLegs: true, noShadow: true, boilKey: 'nb', rot: (nm.rot || 0) * .4 };
    if (lt < tHear) n.lookX = 1;
    if (lt > 3.75 && lt < 4.3) n.mouth = Math.floor(lt * 9) % 2 ? 'open' : 'o';
    n.armR = holdCan(n.aR);
    clawd(NX, G, U, n);
    const theirCan = tipS(NX, G, U, n);

    windowFront(WIN_L, BLD_L, 'L'); windowFront(WIN_R, BLD_R, 'R'); pot(t);
    if (lt < tGrab) { boilSeed('sillcan'); can(...SILL_CAN, CAN); }

    // the string, what travels along it, and finally its lights
    const sag = 70 + 6 * Math.sin(lt * 2);
    string(myCan, theirCan, sag);
    if (lt > tNote && lt < tNoteIn + .1) {
      const k = ease(seg(lt, tNote, tNoteIn)), [x, y] = strAt(myCan, theirCan, sag, k), fade = 1 - seg(lt, tNoteIn - .05, tNoteIn + .1);
      glow(x, y - 20, 120, '#FFE7A8', .9 * fade);
      boilSeed('note'); emote('music', x, y - 34 + 8 * Math.sin(lt * 14), 46, fade, lt - tNote);
    }
    if (lt > tHeart && lt < tHeartIn + .1) {
      const k = ease(seg(lt, tHeart, tHeartIn)), [x, y] = strAt(theirCan, myCan, sag, k), fade = 1 - seg(lt, tHeartIn - .05, tHeartIn + .1);
      const s = 24 * backOut(seg(lt, tHeart, tHeart + .25)) * (1 + .15 * pulse(t, 5)) * (fade > 0 ? 1 : 0);
      glow(x, y - 24, 120, '#FFB2C0', .9 * fade);
      boilSeed('heart'); if (s > 1) paint(heartPts(x, y - 30 + 6 * Math.sin(lt * 12), s), { wash: PAL.rose, ink: PAL.ink, sw: .8 });
    }
    for (let i = 0; i < 11; i++) {   // the lights pop on from the middle out
      const k = (i + 1) / 12, t0 = tLights + Math.abs(k - .5) * 1.1, p = seg(lt, t0, t0 + .25);
      if (p <= 0) continue;
      const [x, y] = strAt(myCan, theirCan, sag, k), tw = .85 + .15 * Math.sin(lt * 5 + i * 1.7);
      glow(x, y + 10, 70 * backOut(p) * tw, '#FFD27A', .9);
      boilSeed('bulb' + i);
      inkLine([[x, y], [x, y + 6]], .8, PAL.ink, 'inkfine', 0);
      paint(ellPts(x, y + 12, 6.5 * backOut(p), 8 * backOut(p), 12), { wash: ['#FFE6A3', '#FFC3B0', '#CFE6FF'][i % 3], ink: PAL.ink, sw: .6 });
    }
    const mid = toScreen(...strAt(myCan, theirCan, sag, .5));
    camEnd();
    // a heart-shaped iris closes on the lit string, holds on the two of them, then shuts
    boilSeed('transition');
    if (lt > tIris) {
      const r = lt < tIris + .45 ? lerp(1900, 780, ease(seg(lt, tIris, tIris + .45))) : lt < dur - .35 ? lerp(780, 740, seg(lt, tIris + .45, dur - .35)) : lerp(740, 0, easeIn(seg(lt, dur - .35, dur - .05)));
      if (r < 6) iris(0, 0, 0); else irisShape(heartPts(mid[0], mid[1] + 80, r, 48), PAL.ink);
    }
  }

  shots([[0, shotAlone], [5.2, shotThrow], [9.6, shotTalk]]);
})();
