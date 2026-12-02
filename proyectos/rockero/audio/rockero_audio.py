"""Soundtrack for 'El robot que salía de noche': music box + effects + the narration (voice 7), ducked under the voice.
    python3 audio/robi_audio.py   -> audio/robi_mix.wav
Reuses the synth helpers from the shorts repo (audio/make_audio.py)."""
import sys, wave
import numpy as np
sys.path.insert(0, '/home/user/claude/audio')
import make_audio as A
from make_audio import Mix, bell, pluck, pad, bass, osc, env, noise, lp_fast, T, SR

def meow(f=650, d=.55, amp=.18):
    t = T(d)
    contour = f * (1 + .45 * np.sin(np.pi * t / d) - .25 * (t / d))
    ph = 2 * np.pi * np.cumsum(contour * (1 + .02 * np.sin(2 * np.pi * 6 * t))) / SR
    s = np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3 * ph)
    s = lp_fast(s, 2200) * np.sin(np.pi * t / d) ** .7
    return s * amp

def purr(d, amp=.12):
    t = T(d)
    return noise(d, fc=260) * (.55 + .45 * np.sin(2 * np.pi * 26 * t)) * np.minimum(1, t / .4) * np.minimum(1, (d - t) / .4) * amp

def flap(amp=.35):   # plastic flap knock
    s = osc(320, .12, f2=160) * env(int(.12 * SR), .001, .03) + noise(.12, fc=1500) * env(int(.12 * SR), .001, .015) * .6
    return s * amp

def bip(f=1320, amp=.18):
    s = osc(f, .16) * env(int(.16 * SR), .003, .06)
    return s * amp

def whir(d=.45, f0=180, f1=420, amp=.12):
    s = lp_fast(osc(f0, d, 'saw', f2=f1), 1400)
    return s * np.sin(np.pi * T(d) / d) * amp

def foot(amp=.08):
    return noise(.09, fc=700) * env(int(.09 * SR), .004, .03) * amp

def sparkle(m=96, amp=.08):
    a = bell(m, .5, 1) * amp
    a[:int(.4 * SR)] += bell(m + 7, .4, 1)[:int(.4 * SR)] * amp * .5
    return a

def music_box(M, t0, t1, chords, bpm=72, amp=1.0, density=1.0, seed=0):
    beat = 60 / bpm; bar = 4 * beat; r = np.random.default_rng(seed)
    b = 0
    while t0 + b * bar < t1:
        tb = t0 + b * bar; root, q = chords[b % len(chords)]
        tri = [root, root + (3 if q == 'm' else 4), root + 7]
        d = min(bar, t1 - tb)
        M.add(tb, pad([n + 12 for n in tri], d + .4, .035), amp)
        M.add(tb, bass(root - 12, beat * 2.5, .14), amp)
        pat = [0, 2, 1, 2, 0, 2, 1, 2]
        for k, p in enumerate(pat):
            tk = tb + k * beat / 2
            if tk < t1 and r.random() < density:
                M.add(tk, bell(tri[p] + 24 + (12 if k == 4 else 0), .9, .07), amp)
        b += 1

M = Mix(60)
Am, F, C, G, Dm, E = (57, 'm'), (53, 'M'), (48, 'M'), (55, 'M'), (50, 'm'), (52, 'M')
music_box(M, 0.0, 27.3, [Am, F, Dm, E], amp=.9, density=.85)
music_box(M, 27.3, 34.0, [C, G, Am, F], amp=1.0, density=1.0, seed=1)        # major: the cats
music_box(M, 34.0, 38.5, [Am], amp=.45, density=.35, seed=2)                   # almost nothing: Mota trembles
music_box(M, 38.5, 51.3, [F, C, G, C], amp=.9, density=.7, seed=3)
music_box(M, 57.4, 59.4, [C], amp=.9, density=.9, seed=4)
M.add(58.9, pad([60, 64, 67, 72, 76], 1.2, .06)); M.add(59.0, bell(88, 1.0, .12))

def boot(amp=.1): return (osc(110, .1, f2=60) * env(int(.1 * SR), .002, .03) + noise(.1, fc=900) * env(int(.1 * SR), .002, .02) * .5) * amp
def rustle(d=.5, amp=.08): return noise(d, fc=3500, hp=600) * np.sin(np.pi * T(d) / d) * amp
def chord(root, d=.9, amp=.16):   # a distorted power chord
    s = sum(osc(A.mtof(m), d, 'saw') for m in (root, root + 7, root + 12))
    return lp_fast(np.tanh(2.5 * s), 2400) * env(int(d * SR), .005, d * .5) * amp
# 1: the door, his boots; walking off
M.add(0.0, whir(.6, 70, 90, .06))
for k in range(5): M.add(0.3 + k * .42, boot())
for k in range(5): M.add(5.3 + k * .42, boot(.08))
# 2: the crumbs sparkle
for i in range(5): M.add(8.78 + i * .08, sparkle(98 + i, .05))
# 3–4: a clock in the quiet; his light switches on
for k in range(int((18.9 - 12.9) / .5)): M.add(12.9 + k * .5, A.sfx_tick(.05 if k % 2 else .07, 2400))
M.add(17.6, A.sfx_click(.3))
# 5: the jacket, the bag, out the door
M.add(19.3, rustle(.6)); M.add(21.2, A.sfx_clunk(.25)); M.add(21.98, whir(.6, 70, 90, .05))
for k in range(3): M.add(22.0 + k * .4, boot(.08))
# 6: boots and bare feet
t = 23.3
while t < 27.0: M.add(t, boot(.07)); M.add(t + .21, foot(.06)); t += .42
# 7: eyes in the dark, the cats, crumbs
for i in range(7): M.add(28.0 + i * .26, sparkle(91 + i, .04))
for f, tt in [(640, 30.0), (820, 30.3), (560, 30.6)]: M.add(tt, meow(f, .5, .12))
for i in range(7):
    M.add(31.0 + i * .36, A.sfx_tick(.06, 1800))
    if i % 3 == 0: M.add(31.3 + i * .36, meow(700 + 40 * i, .35, .07))
# 8: Mota's tiny meow
M.add(35.0, meow(980, .4, .08))
# 9: the jacket comes off and wraps him; purring
M.add(39.7, rustle(.7, .1)); M.add(40.8, rustle(.5, .08)); M.add(41.2, purr(4.0, .1))
# 10: dawn birds; sunglasses
for tb in (45.8, 46.5, 47.2): M.add(tb, A.sfx_slide(2700, 3500, .12, .05)); M.add(tb + .15, A.sfx_slide(2900, 3700, .1, .04))
M.add(48.3, A.sfx_click(.2))
# 11: the concert: power chords and a crowd
for k, (tt, r) in enumerate([(51.4, 40), (52.3, 43), (53.2, 38), (53.6, 40), (54.5, 45), (55.4, 43), (56.3, 40)]): M.add(tt, chord(r, .85, .15))
M.add(51.3, noise(6.0, fc=1800) * np.minimum(1, T(6.0) / 1.0) * np.minimum(1, (6.0 - T(6.0)) / .6) * .05)
M.add(53.6, noise(1.2, fc=2500) * np.sin(np.pi * T(1.2) / 1.2) * .07)   # a cheer on "conciertos"
# loop: the door again
M.add(57.4, whir(.6, 70, 90, .05)); M.add(57.7, boot()); M.add(58.1, boot())

# the narration (16 kHz mono) on its own track, so the music ducks under it
w = wave.open('/home/user/rockero/audio/narracion.wav')
v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
v = np.interp(np.arange(int(len(v) * SR / 16000)) * 16000 / SR, np.arange(len(v)), v)
M.say(0, v / max(1e-6, np.abs(v).max()), .9)
M.render('/home/user/rockero/audio/rockero_mix.wav', fade_in=.02, fade_out=.4)
