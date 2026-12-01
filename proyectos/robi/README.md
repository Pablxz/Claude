# El robot que salía de noche (60 s, vertical)

Video: `videos/el_robot_que_salia_de_noche.mp4`. Guion y storyboard: `guion/el-robot-que-salia-de-noche.md`.

- `src/scenes/robi.js`: the scene (11 shots + loop) · `src/scenes/robi_words.js`: word timings for the karaoke captions.
- `src/core_vertical_plano.js`: the kit's core.js set to 1080×1920 and a flat vector look (`FLAT = true`: no boil, paper or grain).
- `audio/lineas.txt`: the narration lines (Piper voice es_ES-carlfm-x_low) · `audio/robi_audio.py`: music, effects and mix.

To render: use the kit with this core.js as `src/core.js`, `PROJECT = { duration: 60, bpm: 72 }`, the canvas in studio.html at 1080×1920
and the two scene scripts; then `node render.mjs --frames --fps=15` and encode at 30 fps with `audio/robi_mix.wav`.
