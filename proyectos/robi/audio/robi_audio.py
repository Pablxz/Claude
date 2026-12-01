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
music_box(M, 0.0, 27.8, [Am, F, Dm, E], amp=.9, density=.85)
music_box(M, 27.8, 35.4, [C, G, Am, F], amp=1.0, density=1.0, seed=1)        # major: the cats
music_box(M, 35.4, 39.6, [Am], amp=.45, density=.35, seed=2)                   # almost nothing: Mota trembles
music_box(M, 39.6, 52.4, [F, C, G, C], amp=.9, density=.7, seed=3)
music_box(M, 52.4, 59.2, [C, F, G, C], amp=1.0, density=.9, seed=4)
M.add(58.9, pad([60, 64, 67, 72, 76], 1.2, .06)); M.add(59.0, bell(88, 1.0, .12))

# 1: the flap, already moving, then swinging shut
for i, t in enumerate([0.0, 1.35, 1.8, 2.2, 2.55]):
    M.add(t, flap(.32 * (.8 ** i)))
M.add(0.05, whir(.5, 160, 260, .08))
# 2: crumbs that sparkle; the empty bag
for i in range(4): M.add(7.5 + i * .08, sparkle(98 + i, .05))
M.add(11.0, noise(.4, fc=3000) * np.sin(np.pi * T(.4) / .4) * .05)
# 3–4: the clock ticks; the light comes on
for k in range(int((18.8 - 15.6) / .5)): M.add(15.6 + k * .5, A.sfx_tick(.06 if k % 2 else .09, 2400))
M.add(17.64, bip(1320, .2)); M.add(17.8, bip(1760, .14))
# 5: two spins, the flap, gone
M.add(19.4, whir(.45, 200, 480, .12)); M.add(19.85, whir(.45, 200, 480, .12))
M.add(20.9, flap(.42)); M.add(21.45, flap(.3)); M.add(21.85, flap(.18)); M.add(22.2, flap(.1))
# 6: bare feet on the pavement, the robot's hum
t = 23.3
while t < 25.8: M.add(t, foot(.09)); t += .42
M.add(23.2, whir(4.3, 110, 120, .04))
# 7: eyes in the dark, then the cats; crumbs one by one
for i in range(7):
    M.add(28.6 + i * .27, sparkle(91 + i, .04))
for i, (f, tt) in enumerate([(640, 30.7), (820, 31.0), (560, 31.3)]): M.add(tt, meow(f, .5, .12))
for i in range(7):
    M.add(32.1 + i * .36, A.sfx_tick(.06, 1800))
    if i % 3 == 0: M.add(32.4 + i * .36, meow(700 + 40 * i, .35, .07))
# 8: Mota (a tiny, high meow), trembling
M.add(36.9, meow(980, .4, .08))
# 9: Robi rolls over; the warmth; purring
M.add(40.0, whir(2.3, 120, 140, .06))
M.add(43.0, purr(3.4, .1))
M.add(45.1, pad([48, 55, 64], 1.6, .05))
# 10: dawn birds; leaving; docking, power down
for tb in (46.8, 47.5, 48.4): M.add(tb, A.sfx_slide(2700, 3500, .12, .05)); M.add(tb + .15, A.sfx_slide(2900, 3700, .1, .04))
M.add(47.6, whir(1.6, 130, 160, .06))
M.add(50.5, A.sfx_click(.25)); M.add(51.0, A.sfx_slide(900, 300, .35, .07))
# 11: Mota purrs on the bed; Robi's light blinks
M.add(52.6, purr(2.6, .09))
M.add(55.9, bip(1320, .14)); M.add(56.15, bip(1320, .12))
# loop: the flap again
M.add(57.6, flap(.3)); M.add(58.0, whir(.5, 160, 260, .07))

# the narration (16 kHz mono) on its own track, so the music ducks under it
w = wave.open('/home/user/robi/audio/narracion.wav')
v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
v = np.interp(np.arange(int(len(v) * SR / 16000)) * 16000 / SR, np.arange(len(v)), v)
M.say(0, v / max(1e-6, np.abs(v).max()), .9)
M.render('/home/user/robi/audio/robi_mix.wav', fade_in=.02, fade_out=.4)
