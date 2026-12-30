#!/usr/bin/env python3
"""Grava les peces i en fa so-*.js, que musica.js carrega quan cal.   python3 joc/musica/compon.py [id ...]"""
import sys, base64, json, subprocess, tempfile, pathlib
import numpy as np, pedalboard as pb
import peces
from estudi import SR, sonor
AQUI = pathlib.Path(__file__).resolve().parent; JOC = AQUI.parent
VORA = .25  # segons de més a cada punta, repetits: el punt on el descodificador comença no importa
for id in sys.argv[1:] or ['dub', 'trena', 'pop', 'llati']:  # so-punk.js ara és una cançó lliure (lliures.py)
    p = getattr(peces, id)(); y = p.acaba(); k = round(VORA * SR); z = np.concatenate([y[:, -k:], y, y[:, :k]], 1)
    with tempfile.TemporaryDirectory() as d:
        with pb.io.AudioFile(d + '/a.wav', 'w', SR, 2, bit_depth=24) as f: f.write(z)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', d + '/a.wav', '-c:a', 'libmp3lame', '-b:a', '96k', '-joint_stereo', '1', d + '/a.mp3'], check=True)
        m = pathlib.Path(d + '/a.mp3').read_bytes()
        s = pathlib.Path('/tmp/so'); s.mkdir(exist_ok=True); subprocess.run(['cp', d + '/a.wav', s / f'{id}.wav'])
    (JOC / f'so-{id}.js').write_text(f'// Fet per musica/compon.py\nMusica.so({json.dumps(id)},{y.shape[1] / SR:.6f},{VORA},"{base64.b64encode(m).decode()}")\n')
    print(id, f'{y.shape[1] / SR:.1f} s · {len(m) / 1e3:.0f} kB · {sonor(y):.1f} LUFS · pic {abs(y).max():.2f}')
