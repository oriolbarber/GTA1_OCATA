"""L'estudi on es graven les peces del joc: instruments mostrejats (MuseScore General, llicència MIT), amplificadors, ecos i mescla.
Cal: apt install fluidsynth musescore-general-soundfont ffmpeg · pip install numpy scipy mido pedalboard"""
import subprocess, tempfile, pathlib
import numpy as np, mido
from scipy import signal
import pedalboard as pb

SR = 44100
SF = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3'


class Peca:
    """temps: negres per segon (ha de coincidir amb TEMPS de persones.js) · compassos de 4 temps"""

    def __init__(s, temps, compassos, llavor=1):
        s.neg = 1 / temps; s.b = compassos; s.r = np.random.default_rng(llavor)
        s.n = round(compassos * 4 * s.neg * SR); s.cua = 6 * SR; s.bus = np.zeros((2, s.n + s.cua)); s.nivells = {}

    def toca(s, notes, prog=0, bat=False, hum=.006, hv=6, afina=0):
        """notes: (temps, durada en temps, nota, força[, lliscat en semitons]) -> so estèreo"""
        ev = []
        for x in notes:
            t, d, n, v = x[:4]
            a = max(0, t * s.neg + s.r.normal(0, hum)); z = a + max(.03, d * s.neg)
            v = int(np.clip(v + s.r.normal(0, hv), 8, 127))
            ev += [(a, 1, 'on', n, v), (z, 0, 'off', n, 0)]
            if len(x) > 4:  # arriba a la nota des de fora, com un dit que estira la corda
                for i in range(9): ev.append((max(0, a - .001 + i * .012), 0, 'bend', x[4] * (1 - i / 8) ** 1.5, 0))
        ev.sort(key=lambda e: (e[0], e[1]))
        m = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); m.tracks.append(tr)  # 120 per minut: 1920 parts per segon
        c = 9 if bat else 0; tr.append(mido.Message('program_change', program=prog, channel=c))
        for cc, val in ((101, 0), (100, 0), (6, 2), (91, 0), (93, 0)): tr.append(mido.Message('control_change', control=cc, value=val, channel=c))
        base = afina / 100; tr.append(mido.Message('pitchwheel', pitch=int(base / 2 * 8191), channel=c)); u = 0
        for t, _, k, n, v in ev:
            k2 = round(t * 1920); dt = max(0, k2 - u); u = max(u, k2)
            tr.append(mido.Message('pitchwheel', pitch=int(np.clip((n + base) / 2 * 8191, -8191, 8191)), channel=c, time=dt) if k == 'bend' else mido.Message('note_on' if k == 'on' else 'note_off', note=int(n), velocity=v, channel=c, time=dt))
        tr.append(mido.Message('note_off', note=0, velocity=0, channel=c, time=1920 * 5))
        with tempfile.TemporaryDirectory() as d:
            m.save(d + '/a.mid')
            subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '0.5', '-r', str(SR), '-O', 'float', '-T', 'wav', '-F', d + '/a.wav', SF, d + '/a.mid'], check=True, capture_output=True)
            with pb.io.AudioFile(d + '/a.wav') as f: x = f.read(f.frames).astype(np.float64)
        y = np.zeros((2, s.n + s.cua)); k = min(y.shape[1], x.shape[1]); y[:, :k] = x[:, :k]
        return y

    def posa(s, nom, x, db, pan=0, ampla=1.):
        """Suma una pista a la mescla. db: sonoritat real de la pista quan toca, no guany; així l'equilibri no depèn de cada mostra"""
        assert np.isfinite(x).all() and abs(x).max() > 1e-5, f'pista buida o trencada: {nom}'
        m = x.mean(0); c = (x[0] - x[1]) / 2 * ampla; x = np.stack([m + c, m - c])
        g = 10 ** ((db - sonor(x)) / 20); a = (pan + 1) * np.pi / 4
        s.bus += x * g * np.array([[np.cos(a)], [np.sin(a)]]) * 2 ** .5; s.nivells[nom] = db
        return x * g

    def acaba(s, objectiu=-14.):
        """La cua d'ecos torna al començament, i el màster es fa sobre dues voltes perquè la unió no es noti"""
        y = s.bus[:, :s.n].copy(); y[:, :s.cua] += s.bus[:, s.n:]
        y = np.tile(y, 2)
        y = pb.Pedalboard([pb.HighpassFilter(32), pb.Compressor(-16 + 0, 2, 25, 160), pb.HighShelfFilter(7500, 1.5), pb.LowShelfFilter(110, .5)])((y * 10 ** ((-17 - sonor(y)) / 20)).astype(np.float32), SR)
        y = y.astype(np.float64)
        for _ in range(3): y = limita(y * 10 ** ((objectiu - sonor(y)) / 20))
        return y[:, s.n:]


def sonor(x):
    """Sonoritat aproximada (LUFS): pes K i només els trossos on hi ha so"""
    b, a = signal.butter(2, 60, 'high', fs=SR); y = signal.lfilter(b, a, x, axis=1)
    b, a = signal.butter(1, 1500, 'high', fs=SR); y = y + .58 * signal.lfilter(b, a, y, axis=1)
    h = SR // 5; n = y.shape[1] // h; p = (y[:, :n * h].reshape(2, n, h) ** 2).mean(2).sum(0)
    p = p[p > p.max() * 1e-3]; p = p[p > p.mean() * .1]
    return -.7 + 10 * np.log10(p.mean() + 1e-12)


def limita(x, sostre=.87, avanca=.004, torna=.09):
    """Limitador que veu venir els pics"""
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    k = int(avanca * SR); g = np.minimum(1, sostre / np.maximum(abs(x).max(0), 1e-9)); g = minimum_filter1d(g, 2 * k + 1)
    a = np.exp(-1 / (torna * SR)); q = 1 - signal.lfilter([1 - a], [1, -a], 1 - g); g = uniform_filter1d(np.minimum(g, q), k)
    return np.clip(x * g, -sostre - .03, sostre + .03)


def fx(x, *l): return pb.Pedalboard(list(l))(x.astype(np.float32), SR).astype(np.float64)


def ampli(x, guany=30, mig=2., greix=3.):
    """Guitarra endollada: preamplificador de vàlvules en dues etapes i caixa de quatre altaveus de 12 polzades"""
    m = x.mean(0); m /= np.percentile(abs(m[abs(m) > 1e-4]), 97)
    m = fx(np.stack([m, m]), pb.HighpassFilter(130), pb.PeakFilter(800, 4, .7))[0]
    u = signal.resample_poly(m, 4, 1); k = 10 ** (guany / 20)
    u = np.tanh(u * k * .35 + .15) - np.tanh(.15); sos = signal.butter(1, [140, 7500], 'band', fs=SR * 4, output='sos'); u = signal.sosfilt(sos, u)
    u = np.tanh(u * 2.6); m = signal.resample_poly(u, 1, 4)[:x.shape[1]]
    y = np.stack([m, m])
    # Caixa: res per sobre de 5 kHz, cos als 120 i presència als 2.700
    return fx(y, pb.HighpassFilter(85), pb.HighpassFilter(70), pb.PeakFilter(125, greix, .9), pb.PeakFilter(420, -3.5, .9), pb.PeakFilter(1500, mig, .8), pb.PeakFilter(2700, 4.5, 1.1), pb.LowpassFilter(5200), pb.LowpassFilter(5600), pb.LowpassFilter(6500))


def eco(x, t, torna=.5, voltes=9, baix=2600, alt=280):
    """Eco de cinta: cada volta torna més fluixa, més fosca i a l'altra banda"""
    n = round(t * SR); y = np.zeros_like(x); s = np.stack([x.mean(0)] * 2)
    for k in range(1, voltes + 1):
        s = fx(s, pb.HighpassFilter(alt), pb.LowpassFilter(baix)); s = np.tanh(s * 1.2) / 1.2
        if n * k >= x.shape[1]: break
        g = torna ** (k - 1); p = (.95, .45) if k % 2 else (.45, .95)
        for c in (0, 1): y[c, n * k:] += s[c, :x.shape[1] - n * k] * g * p[c]
    return y


def sala(x, mida=.4, humit=1., esmort=.5, pre=0.):
    y = fx(x, pb.HighpassFilter(180), pb.Reverb(room_size=mida, damping=esmort, wet_level=humit, dry_level=0, width=1))
    k = round(pre * SR); return np.pad(y, ((0, 0), (k, 0)))[:, :x.shape[1]] if k else y
