"""Soundtrack for 'Mensajes de mañana' (parte 1): a tense music-box score, effects, and the voices (ducked under them).
    python3 audio/mensajes_audio.py -> audio/mensajes_mix.wav"""
import sys, wave, json
import numpy as np
sys.path.insert(0, '/home/user/claude/audio')
import make_audio as A
from make_audio import Mix, bell, pad, bass, osc, env, noise, lp_fast, T, SR

D = json.load(open('/home/user/mensajes/audio/tiempos.json'))['dur']
M = Mix(D)

def drone(t0, t1, root=38, amp=.05):
    d = t1 - t0; t = T(d)
    s = sum(osc(A.mtof(root + k), d, 'tri', vib=.004, vibf=.3 + .1 * k) for k in (0, 7, 12))
    M.add(t0, s * np.minimum(1, t / 2) * np.minimum(1, (d - t) / 1.5) * amp)
def box(t0, t1, notes, step=.94, amp=.07, seed=0):
    r = np.random.default_rng(seed); t = t0; i = 0
    while t < t1:
        if r.random() < .8: M.add(t, bell(notes[i % len(notes)], 1.4, amp))
        t += step; i += 1
def buzz(t0, t1, amp=.12):   # a phone vibrating on wood: bursts of a low buzz
    t = t0
    while t < t1:
        d = .3; s = lp_fast(np.sign(np.sin(2 * np.pi * 150 * T(d))) * (1 + .3 * noise(d)), 900) * env(int(d * SR), .01, .25, .2)
        M.add(t, s * amp); t += .45 if int((t - t0) / .45) % 3 != 1 else .9
def heartbeat(t0, n, amp=.3):
    for k in range(n):
        for dt, a in [(0, 1), (.18, .7)]: M.add(t0 + k * .85 + dt, A.kick(amp * a))
def ding(t, amp=.18):
    M.add(t, bell(86, .9, amp)); M.add(t + .12, bell(93, .8, amp * .7))
def pour(t, d=1.8, amp=.06):
    s = noise(d, fc=2200, hp=300) * (.6 + .4 * np.sin(2 * np.pi * 9 * T(d))) * np.sin(np.pi * T(d) / d)
    M.add(t, s * amp)

# music: night (A minor drone + music box), morning (lighter, but uneasy), night again, the key
drone(0, 44.0, 33, .05); box(1.0, 38.5, [69, 72, 76, 74, 72, 71], seed=1)
box(44.3, 60.5, [72, 76, 79, 77, 76, 74], .8, .05, seed=2); M.add(44.3, pad([60, 64, 67], 6, .03))
drone(60.6, D - .5, 33, .055); box(65.0, 86.5, [69, 72, 75, 74, 72, 68], .9, .07, seed=3)
M.add(86.9, pad([45, 48, 51, 56], 3.2, .06)); M.add(87.0, bell(80, 2.2, .12))   # a diminished chord: to be continued

# effects
buzz(.2, 8.9); ding(18.7)
M.add(25.6, A.sfx_click(.25))                                 # play the voice message
heartbeat(39.6, 4)
for tb in (44.5, 45.3, 46.6): M.add(tb, A.sfx_slide(2700, 3500, .12, .04)); M.add(tb + .15, A.sfx_slide(2900, 3700, .1, .03))
M.add(52.3, noise(1.3, fc=900) * np.sin(np.pi * T(1.3) / 1.3) * .05)   # the cup slides across the table
M.add(53.7, A.sfx_tick(.15, 2000))
M.add(58.9, pour.__call__ if False else noise(.01) * 0); pour(58.9)
M.add(62.5, bell(96, .9, .06))                                          # the white grains glint
buzz(65.6, 69.6); M.add(69.9, A.sfx_click(.25))
M.add(78.1, noise(.8, fc=600) * np.sin(np.pi * T(.8) / .8) * .08)       # the drawer slides out
for k in range(3): M.add(79.9 + k * .09, A.sfx_tick(.12, 3200 + 300 * k))   # the key jingles
M.add(83.7, A.sting_surprise(.35))

# the voices (16 kHz) on their own track
w = wave.open('/home/user/mensajes/audio/narracion.wav')
v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
v = np.interp(np.arange(int(len(v) * SR / 16000)) * 16000 / SR, np.arange(len(v)), v)
M.say(0, v / max(1e-6, np.abs(v).max()), .9)
M.render('/home/user/mensajes/audio/mensajes_mix.wav', fade_in=.02, fade_out=.6)
