"""Synthesised soundtracks for the two shorts: music + sound effects, timed to the scenes.

    python3 audio/make_audio.py            -> audio/robot.wav, audio/conectar.wav
Then mux:  ffmpeg -i videos/x.mp4 -i audio/x.wav -c:v copy -c:a aac -b:a 192k -shortest out.mp4

Everything is generated from numpy (no samples), so it is all original. Event times are video times in seconds,
copied from src/scenes/robot.js and src/scenes/conectar.js.
"""
import sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)


# ---------------------------------------------------------------- primitives
def T(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=.005, r=.2, hold=0.0):
    """attack, hold, exponential release over n samples."""
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    rel = np.where(t > a + hold, np.exp(-(t - a - hold) / max(r, 1e-4)), 1)
    return e * rel


def osc(f, d, wave='sine', f2=None, vib=0.0, vibf=5.0):
    t = T(d)
    fr = np.full_like(t, f) if f2 is None else f * (f2 / f) ** (t / max(d, 1e-4))
    if vib:
        fr = fr * (1 + vib * np.sin(2 * np.pi * vibf * t))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    if wave == 'sine':
        return np.sin(ph)
    if wave == 'tri':
        return 2 / np.pi * np.arcsin(np.sin(ph))
    if wave == 'square':
        return np.tanh(4 * np.sin(ph)) * .7
    if wave == 'saw':
        return 2 * ((ph / (2 * np.pi)) % 1) - 1
    raise ValueError(wave)


def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):   # small buffers only
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def lp_fast(x, fc):
    """one-pole low-pass, vectorised by blocks via scipy-free IIR trick (repeated moving average)."""
    k = max(1, int(SR / fc / 2))
    ker = np.ones(k) / k
    y = np.convolve(x, ker, mode='same')
    return np.convolve(y, ker, mode='same')


def noise(d, fc=None, hp=None):
    x = rng.uniform(-1, 1, int(d * SR))
    if fc:
        x = lp_fast(x, fc)
        x /= max(1e-6, np.abs(x).max())
    if hp:
        x = x - lp_fast(x, hp)
    return x


def speak(text, pitch=50, speed=160, voice='es-419', robo=0.0, gain=1.0):
    """Spanish speech from espeak-ng, resampled to SR. robo > 0 adds a metallic ring-modulated edge."""
    import subprocess, tempfile, os
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
        path = f.name
    subprocess.run(['espeak-ng', '-v', voice, '-p', str(pitch), '-s', str(speed), '-a', '180', '-w', path, text], check=True)
    with wave.open(path) as w:
        sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
    os.unlink(path)
    x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
    nz = np.nonzero(np.abs(x) > .01)[0]
    if len(nz):
        x = x[max(0, nz[0] - 200):nz[-1] + 2000]
    if robo:
        t = np.arange(len(x)) / SR
        x = x * (1 - robo) + x * np.sin(2 * np.pi * 70 * t) * robo
    return x / max(1e-6, np.abs(x).max()) * gain


class Mix:
    def __init__(self, dur):
        self.buf = np.zeros(int(dur * SR) + SR)
        self.voice = np.zeros_like(self.buf)
        self.dur = dur

    def say(self, t, sig, amp=.8):
        i = int(t * SR)
        j = min(len(self.voice), i + len(sig))
        self.voice[i:j] += amp * sig[:j - i]

    def add(self, t, sig, amp=1.0):
        i = int(t * SR)
        if i < 0:
            sig, i = sig[-i:], 0
        j = min(len(self.buf), i + len(sig))
        self.buf[i:j] += amp * sig[:j - i]

    def render(self, path, fade_in=.05, fade_out=.6):
        # duck music and effects under the voices
        v = np.convolve(np.abs(self.voice), np.ones(4410) / 4410, mode='same')
        duck = 1 - .55 * np.clip(v * 12, 0, 1)
        x = (self.buf * duck + self.voice)[:int(self.dur * SR)]
        n0, n1 = int(fade_in * SR), int(fade_out * SR)
        x[:n0] *= np.linspace(0, 1, n0)
        x[-n1:] *= np.linspace(1, 0, n1)
        x = np.tanh(x * 1.1) / np.tanh(1.1)         # gentle limiter
        x = x / max(1e-6, np.abs(x).max()) * .89
        st = np.stack([x, np.roll(x, 90) * .97], axis=1)   # a touch of width
        pcm = (st * 32767).astype(np.int16)
        with wave.open(path, 'wb') as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes(pcm.tobytes())
        print('wrote', path)


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---------------------------------------------------------------- instruments
def pluck(m, d=.6, amp=.3, bright=1.0):
    f = mtof(m)
    s = osc(f, d) + .35 * bright * osc(2 * f, d) + .12 * bright * osc(3 * f, d)
    return s * env(len(s), .003, d * .35) * amp


def bell(m, d=1.2, amp=.25):
    f = mtof(m)
    s = osc(f, d) + .5 * osc(f * 2.76, d) * env(int(d * SR), .002, .15) + .25 * osc(f * 5.4, d) * env(int(d * SR), .002, .06)
    return s * env(len(s), .002, d * .4) * amp


def pad(ms, d, amp=.08):
    s = sum(osc(mtof(m), d, 'tri', vib=.003, vibf=4 + i * .7) for i, m in enumerate(ms))
    n = len(s)
    e = np.minimum(1, np.arange(n) / (.4 * SR)) * np.minimum(1, (n - np.arange(n)) / (.5 * SR))
    return s * e * amp


def bass(m, d=.3, amp=.35):
    f = mtof(m)
    s = osc(f, d) + .3 * osc(2 * f, d, 'tri')
    return s * env(len(s), .005, d * .5) * amp


def hat(amp=.06, d=.05):
    s = noise(d, hp=6000)
    return s * env(len(s), .001, .015) * amp


def kick(amp=.5):
    s = osc(120, .25, f2=45)
    return s * env(len(s), .002, .08) * amp


# ---------------------------------------------------------------- sound effects
def sfx_alarm(d):   # a bell clock: fast hammer between two bells
    t = T(d)
    s = osc(2350, d) * .6 + osc(2900, d) * .4
    gate = (np.sin(2 * np.pi * 18 * t) > 0).astype(float)
    return s * gate * .35


def sfx_whack(amp=.6):
    return (noise(.12, fc=1800) * env(int(.12 * SR), .001, .03) + kick(.6)[:int(.12 * SR)]) * amp


def sfx_clunk(amp=.5):
    s = osc(180, .3, f2=90) * env(int(.3 * SR), .001, .06) + noise(.3, fc=900) * env(int(.3 * SR), .001, .04) * .5
    return s * amp


def sfx_clang(amp=.45, f=420):   # metal hit
    d = .9
    s = sum(osc(f * r, d) * env(int(d * SR), .001, d * k) for r, k in [(1, .25), (2.41, .18), (3.9, .1), (5.3, .07)])
    return (s * .4 + noise(d, hp=3000) * env(int(d * SR), .001, .02) * .6) * amp


def sfx_whoosh(d=.45, up=True, amp=.35):
    t = T(d)
    s = noise(d, fc=2500)
    sweep = np.sin(np.pi * t / d) ** 2
    return s * sweep * amp


def sfx_boing(f0=180, f1=520, d=.35, amp=.3):
    s = osc(f0, d, f2=f1, vib=.06, vibf=14)
    return s * env(len(s), .005, d * .5) * amp


def sfx_slide(f0, f1, d, amp=.25, wave='sine'):
    s = osc(f0, d, wave, f2=f1)
    return s * env(len(s), .01, d * .6) * amp


def sfx_tick(amp=.25, f=3200):
    s = osc(f, .03) * env(int(.03 * SR), .0005, .006) + noise(.03, hp=4000) * env(int(.03 * SR), .0005, .004) * .5
    return s * amp


def sfx_click(amp=.4):
    return (noise(.04, hp=2000) * env(int(.04 * SR), .0005, .008) + osc(1400, .04) * env(int(.04 * SR), .0005, .01) * .5) * amp


def sfx_zap(amp=.3):
    d = .3
    s = osc(900, d, 'saw', f2=250) * (rng.uniform(.4, 1, int(d * SR)) > .5) * env(int(d * SR), .002, .08)
    return s * amp


def sfx_snore(d=1.4, amp=.22):   # in on a rumble, out on a whistle
    t = T(d)
    half = d * .55
    rumble = noise(d, fc=300) * (np.sin(2 * np.pi * 34 * t) * .5 + .5)
    e_in = np.where(t < half, np.sin(np.pi * t / half), 0)
    whistle = osc(900, d, f2=600) * np.where(t > half, np.sin(np.pi * (t - half) / (d - half)), 0) * .25
    return (rumble * e_in + whistle) * amp


def sfx_step(amp=.18):
    s = osc(140, .07, f2=80) * env(int(.07 * SR), .001, .02) + noise(.07, fc=1200) * env(int(.07 * SR), .001, .012) * .4
    return s * amp


def sfx_skid(d=.45, amp=.3):
    t = T(d)
    s = noise(d, fc=3500, hp=800) * (1 - t / d)
    return (s + osc(1300, d, 'square', f2=900) * .08 * (1 - t / d)) * amp


def sfx_bang(amp=.7):
    return (kick(1.0) + np.pad(noise(.18, fc=2500) * env(int(.18 * SR), .001, .05), (0, int(.07 * SR)))) * amp


def sfx_pant(amp=.12):
    d = .22
    t = T(d)
    return noise(d, fc=1800, hp=400) * np.sin(np.pi * t / d) * amp


def sfx_klaxon(d, amp=.22):
    t = T(d)
    f = np.where((t * 2.4) % 1 < .5, 620, 820)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.tanh(3 * np.sin(ph)) * amp * (.6 + .4 * np.sin(2 * np.pi * 2.4 * t) ** 2)


def sfx_whirr_up(d=1.2, amp=.25):
    s = osc(60, d, 'saw', f2=240)
    s = lp_fast(s, 1200)
    return s * np.minimum(1, T(d) / d * 2) * np.minimum(1, (d - T(d)) / .3) * amp


def sfx_mumble(t0, t1, base, mix, amp=.2, seed=1):   # cartoon talk blips
    r = np.random.default_rng(seed)
    t = t0
    while t < t1:
        d = r.uniform(.07, .13)
        m = base + r.choice([0, 2, 4, 5, 7])
        s = osc(mtof(m), d, 'square', f2=mtof(m + r.choice([-2, 0, 3])))
        mix.add(t, lp_fast(s, 2500) * env(len(s), .005, d * .5), amp)
        t += d + r.uniform(.01, .05)


def sfx_sparkle(m=96, amp=.12):
    a = bell(m, .5, 1) * amp; a[:int(.4 * SR)] += bell(m + 7, .4, 1) * amp * .5; return a


def sting_surprise(amp=.35):   # a bright brass-like hit, up a fifth
    d = .6
    s = sum(osc(mtof(m), d, 'saw') for m in (72, 76, 79))
    s = lp_fast(s, 3500) * env(int(d * SR), .005, .2)
    return s * amp * .3


def sad_trombone(t0, mix, amp=.22):
    for i, m in enumerate([58, 57, 56]):
        s = osc(mtof(m), .45, 'saw', vib=.01, vibf=5)
        mix.add(t0 + i * .42, lp_fast(s, 1400) * env(len(s), .02, .3), amp)
    s = osc(mtof(55), 1.1, 'saw', vib=.03, vibf=6)
    mix.add(t0 + 1.26, lp_fast(s, 1400) * env(len(s), .02, .5), amp)


# ---------------------------------------------------------------- music helpers
def music(mix, t0, t1, bpm, chords, style, amp=1.0, seed=0):
    """chords: list of (root midi, quality) per bar, cycled. style: lullaby | morning | panic | tense | triumph | lonely | warm"""
    beat = 60 / bpm
    bar = 4 * beat
    r = np.random.default_rng(seed)
    nb = int(np.ceil((t1 - t0) / bar))
    for b in range(nb):
        tb = t0 + b * bar
        if tb >= t1:
            break
        root, q = chords[b % len(chords)]
        tri = [root, root + (3 if q == 'm' else 4), root + 7]
        d = min(bar, t1 - tb)
        if style in ('lullaby', 'warm', 'morning', 'lonely'):
            mix.add(tb, pad([n + 12 for n in tri], d + .3, .05 if style != 'lonely' else .035), amp)
        if style in ('lullaby', 'warm'):
            mix.add(tb, bass(root - 12, beat * 1.8, .22), amp)
            pat = [0, 2, 1, 2, 0, 2, 1, 2] if style == 'lullaby' else [0, 1, 2, 1, 0, 2, 1, 2]
            for k, p in enumerate(pat):
                tk = tb + k * beat / 2
                if tk < t1:
                    mix.add(tk, pluck(tri[p] + 24, .5, .09 if style == 'lullaby' else .1), amp)
        if style == 'lonely':
            for k in range(2):
                tk = tb + k * beat * 2 + beat * .5
                if tk < t1:
                    mix.add(tk, bell(tri[r.integers(3)] + 24, 1.4, .08), amp)
        if style == 'morning':
            for k in range(4):
                tk = tb + k * beat
                if tk < t1 and r.random() < .7:
                    mix.add(tk, pluck(tri[r.integers(3)] + 24, .4, .06), amp)
        if style == 'panic':
            for k in range(8):
                tk = tb + k * beat / 2
                if tk >= t1:
                    break
                mix.add(tk, bass(root - 12 + (7 if k % 4 == 3 else 0), beat * .4, .28), amp)
                mix.add(tk, hat(.05), amp)
                if k % 2 == 0:
                    mix.add(tk, pluck(tri[(k // 2) % 3] + 24, .18, .08), amp)
                if k in (0, 4):
                    mix.add(tk, kick(.35), amp)
        if style == 'tense':
            mix.add(tb, bass(root - 24, bar * .9, .2), amp)
            for k in range(4):
                tk = tb + k * beat
                if tk < t1:
                    mix.add(tk, pluck(root + 12 + (1 if k % 2 else 0), .25, .05), amp)
        if style == 'triumph':
            mix.add(tb, pad([n + 12 for n in tri], d + .2, .05), amp)
            mel = [tri[0] + 24, tri[1] + 24, tri[2] + 24, tri[1] + 24, tri[2] + 24, tri[0] + 36, tri[2] + 24, tri[1] + 24]
            for k in range(8):
                tk = tb + k * beat / 2
                if tk >= t1:
                    break
                mix.add(tk, bass(root - 12 + (12 if k % 2 else 0), beat * .45, .24), amp)
                mix.add(tk, pluck(mel[k], .3, .1), amp)
                if k % 2 == 0:
                    mix.add(tk, kick(.3), amp)
                mix.add(tk, hat(.04), amp)


# ---------------------------------------------------------------- the robot short (60 s, 96 bpm)
def robot():
    M = Mix(60)
    C, Am, F, G = (48, 'M'), (57, 'm'), (53, 'M'), (55, 'M')
    music(M, 0, 9.7, 96, [C, Am, F, G], 'lullaby', .9)
    music(M, 12.5, 16.0, 96, [C, F], 'morning', .8, seed=2)
    music(M, 19.9, 32.0, 96 * 1.25, [(57, 'm'), (53, 'M'), (55, 'M'), (52, 'M')], 'panic', .85)
    music(M, 33.0, 41.0, 96, [(45, 'm'), (45, 'm'), (46, 'M'), (45, 'm')], 'tense', .8)
    music(M, 45.4, 52.8, 96 * 1.1, [C, F, G, C], 'triumph', .85)
    music(M, 53.0, 60.0, 96, [C, Am, F, (48, 'M')], 'lullaby', .85)
    M.add(58.9, pad([60, 64, 67, 72], 1.2, .07))
    # 1: the night before
    M.add(.8, sfx_sparkle(91))
    M.add(3.4, sfx_tick(.35)); M.add(3.55, sfx_tick(.3))
    M.add(4.6, sfx_click(.45)); M.add(4.62, sfx_zap(.18)); M.add(4.9, sfx_slide(400, 900, .5, .12))   # plugged in, charging
    M.add(5.8, sfx_click(.5))                                                                           # light switch
    for k, t in enumerate([7.6, 9.0]):
        M.add(t, sfx_snore(1.4, .2))
    # 2: the alarm
    M.add(9.7, sfx_alarm(1.4))
    M.add(11.0, sfx_whack(.6))
    M.add(11.1, sfx_slide(900, 300, .4, .15))
    M.add(11.5, sfx_clunk(.6))
    for t in [11.9, 13.4, 14.9]:
        M.add(t, sfx_snore(1.4, .2))
    for i in range(40):   # time-lapse: the clock races
        M.add(12.5 + 3.2 * (i / 40) ** .8, sfx_tick(.12, 3600))
    for t in [12.8, 13.9, 15.1]:   # morning birds
        M.add(t, sfx_slide(2600, 3400, .12, .06)); M.add(t + .16, sfx_slide(2800, 3600, .1, .05))
    # 3: late!
    M.add(16.1, sfx_snore(1.3, .2))
    M.add(17.0, sfx_slide(500, 700, .15, .1))
    M.add(17.8, sfx_slide(700, 500, .2, .08))
    M.add(19.2, sting_surprise(.5)); M.add(19.2, sfx_boing(300, 900, .3, .2))
    M.add(19.9, sfx_slide(1200, 1600, .6, .06, 'tri'))
    M.add(20.6, sfx_whoosh(.5, amp=.4))
    M.add(20.95, sfx_zap(.35)); M.add(20.95, sfx_click(.4))
    M.add(21.8, sfx_slide(1500, 2200, .1, .08))
    M.add(22.25, sfx_whoosh(.5, amp=.45))
    # 4: the run
    t = 22.6
    while t < 31.6:
        if not (26.35 < t < 26.95):
            M.add(t, sfx_step(.2))
        t += .16
    M.add(26.3, sfx_boing(200, 700, .4, .25)); M.add(26.95, sfx_clunk(.3))
    M.add(31.55, sfx_skid(.5, .4))
    M.add(32.0, sting_surprise(.4))
    M.add(32.6, sfx_whoosh(.45, amp=.45))
    # 5: late for the interview
    for k in range(10):   # the boss drums the desk
        M.add(33.1 + k * .11 + (k // 4) * .25, sfx_tick(.18, 900))
    for k in range(8):
        M.add(33.0 + k * .625, sfx_tick(.1, 2000))   # the wall clock
    M.add(34.5, sfx_bang(.5))
    M.add(34.8, sfx_skid(.4, .3))
    for k in range(7):
        M.add(35.2 + k * .33, sfx_pant(.14))
    M.add(36.1, sfx_slide(110, 80, .6, .25, 'saw'))   # the boss's grumble
    sad_trombone(37.5, M)
    # 6: the jam
    M.add(41.0, sfx_clunk(.6)); M.add(41.05, sfx_slide(300, 60, .8, .2, 'saw'))
    M.add(41.1, sfx_klaxon(4.2, .2))
    M.add(42.4, bell(84, 1.0, .3)); M.add(42.5, bell(91, .8, .2))   # idea
    M.add(43.2, sfx_boing(180, 600, .4, .25)); M.add(43.9, sfx_clunk(.35))
    for i, h in enumerate([44.2, 44.6, 45.0]):
        M.add(h, sfx_clang(.55, 380 + 40 * i)); M.add(h, kick(.5))
    M.add(45.3, sfx_whirr_up(1.4, .3))
    M.add(45.7, sfx_sparkle(96, .15))
    M.add(47.5, sfx_whoosh(.5, amp=.3))
    M.add(48.4, sfx_clunk(.3)); M.add(48.42, bell(88, 1.2, .3)); M.add(48.55, bell(95, 1.0, .2))
    for k in range(5):
        M.add(48.5 + k * .08, sfx_sparkle(98 + k, .08))
    M.add(52.6, sfx_whoosh(.7, amp=.35))
    # 7: the night after
    for i, t in enumerate([54.2, 54.7, 55.2]):
        M.add(t, sfx_tick(.3)); M.add(t + .02, bell(79 + 4 * i, .4, .12))
    M.add(55.9, sfx_click(.4)); M.add(56.0, sfx_slide(400, 900, .5, .1))
    M.add(56.7, sfx_click(.45))
    M.add(58.3, sfx_snore(1.4, .18))
    R = dict(pitch=62, speed=165, robo=.35)        # the robot
    B = dict(pitch=22, speed=140, robo=.45)        # the boss
    M.say(.9, speak('¡Mañana es mi entrevista!', **R))
    M.say(6.4, speak('Buenas noches.', pitch=55, speed=130, robo=.35), .6)
    M.say(19.35, speak('¡Ay no! ¡Llego tarde!', pitch=75, speed=190, robo=.35))
    M.say(32.1, speak('¡Ay, ay, ay!', pitch=80, speed=200, robo=.35), .7)
    M.say(36.2, speak('¡Llegas tarde!', **B), .9)
    M.say(37.05, speak('Lo siento...', pitch=50, speed=130, robo=.35), .65)
    M.say(42.5, speak('¡Yo lo arreglo!', pitch=68, speed=175, robo=.35))
    M.say(46.25, speak('¡Bien hecho! ¡Estás contratado!', **B), .9)
    M.say(49.0, speak('¡Sííí!', pitch=85, speed=150, robo=.35))
    for t, w in [(54.2, 'Uno.'), (54.7, 'Dos.'), (55.2, 'Tres.')]:
        M.say(t, speak(w, pitch=60, speed=170, robo=.35), .7)
    M.say(57.0, speak('Buenas noches.', pitch=55, speed=130, robo=.35), .6)
    M.render('audio/robot.wav')


# ---------------------------------------------------------------- Conectar (17 s, 100 bpm)
def conectar():
    M = Mix(17)
    music(M, 0, 2.4, 100, [(57, 'm')], 'lonely', 1)
    music(M, 2.4, 9.6, 100, [(53, 'M'), (55, 'M'), (48, 'M')], 'morning', .9, seed=3)
    music(M, 9.6, 16.4, 100, [(48, 'M'), (57, 'm'), (53, 'M'), (55, 'M')], 'warm', .9)
    M.add(16.0, pad([60, 64, 67, 72, 76], 1.4, .07))
    # A: alone
    M.add(1.9, sfx_click(.3)); M.add(1.95, sfx_slide(300, 1200, .4, .08, 'tri'))   # the light flickers on
    M.add(2.02, bell(84, .8, .2))
    M.add(2.55, sfx_slide(200, 500, .4, .12))                                       # the neighbour rises
    for k in range(3):
        M.add(3.3 + k * .22, pluck(88 + 2 * k, .25, .06))                           # little wave
    M.add(4.0, bell(84, 1.0, .25)); M.add(4.1, bell(91, .8, .18))                  # idea
    M.add(4.72, sfx_slide(600, 150, .3, .15))                                       # ducks out
    M.add(4.85, sfx_whoosh(.6, amp=.3))
    # B: the throw
    M.add(5.5, sfx_boing(200, 600, .3, .2))
    M.add(6.2, sfx_slide(300, 200, .45, .1, 'tri'))                                 # crouch
    M.add(6.68, sfx_whoosh(.3, amp=.4)); M.add(6.7, sfx_boing(250, 750, .25, .15))
    M.add(6.73, sfx_slide(900, 1500, .55, .07)); M.add(7.28, sfx_slide(1500, 800, .5, .07))   # flight whistle
    M.add(7.05, sting_surprise(.3))
    M.add(7.8, sfx_clang(.25, 900)); M.add(7.8, sfx_tick(.3, 2400))                  # catch: a tin clink
    M.add(8.15, sfx_slide(500, 700, .25, .1)); M.add(8.45, sfx_slide(700, 500, .25, .08))   # "?"
    # C: connected
    M.add(10.3, sfx_clang(.15, 1100))
    M.say(10.75, speak('¡Hola, vecina!', pitch=60, speed=165), .85)
    for k, m in enumerate([79, 83, 86, 91, 88]):                                    # the note travels the string
        M.add(11.1 + k * .24, bell(m, .6, .12))
    M.add(12.3, sfx_tick(.2, 2600)); M.add(12.35, sfx_tick(.15, 2900))               # the can buzzes
    M.add(12.45, sting_surprise(.3))
    M.add(13.05, bell(84, .9, .15))
    M.say(13.35, speak('¡Hola!', pitch=88, speed=160, voice='es-419+f3'), .85)
    M.add(13.6, sfx_slide(1400, 900, 1.0, .05, 'tri'))                               # the heart travels back
    for k, m in enumerate([88, 84, 81, 79]):
        M.add(13.65 + k * .25, bell(m, .6, .1))
    M.add(14.75, pad([64, 67, 71, 76], 1.0, .06)); M.add(14.75, bell(88, 1.2, .15))  # love
    for i in range(11):                                                             # the lights pop on
        k = (i + 1) / 12
        M.add(15.1 + abs(k - .5) * 1.1, sfx_sparkle(91 + (i % 5) * 2, .07))
    M.add(16.0, sfx_whoosh(.8, amp=.15))
    M.render('audio/conectar.wav')


if __name__ == '__main__':
    which = sys.argv[1:] or ['robot', 'conectar']
    if 'robot' in which:
        robot()
    if 'conectar' in which:
        conectar()
