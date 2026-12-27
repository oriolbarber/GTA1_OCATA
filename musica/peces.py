"""Les cinc peces del joc, totes originals. Notes en números MIDI; temps en negres des del començament."""
import numpy as np, pedalboard as pb
from estudi import *

KICK, RIM, CAIXA, CLAP, CAIXA2, HH, HP, HO, XOC, RIDE, XOC2 = 36, 37, 38, 39, 40, 42, 44, 46, 49, 51, 57
c8 = lambda b, i: b * 4 + i / 2
s16 = lambda b, i, gr=0: b * 4 + i / 4 + (gr / 4 if i % 2 else 0)


def bateria(p, d, kit, nivells, room=.35, hum=.004):
    """Cada peça per separat, com amb un micro a cada lloc, i un parell de micros de sala per a tot"""
    grups = {'bombo': (35, 36), 'caixa': (37, 38, 39, 40), 'plats': (42, 44, 46, 51, 53, 59, 70, 82, 54), 'xocs': (49, 55, 57), 'toms': (41, 43, 45, 47, 48, 50, 65, 66)}
    tot = np.zeros_like(p.bus)
    for g, ns in grups.items():
        l = [x for x in d if x[2] in ns]
        if not l: continue
        x = p.toca(l, kit, True, hum, 5)
        if g == 'bombo': x = fx(x, pb.PeakFilter(65, 4, 1), pb.PeakFilter(330, -5, 1), pb.PeakFilter(3600, 5, 1), pb.Compressor(-22, 4, 8, 90))
        if g == 'caixa': x = fx(x, pb.HighpassFilter(110), pb.PeakFilter(200, 3, 1), pb.PeakFilter(4200, 3, .8), pb.Compressor(-22, 4, 6, 90))
        if g in ('plats', 'xocs'): x = fx(x, pb.HighpassFilter(420))
        if g == 'toms': x = fx(x, pb.PeakFilter(400, -4, 1), pb.PeakFilter(100, 3, 1))
        tot += p.posa(g, x, nivells[g], ampla=1.2)
    p.posa('sala bateria', fx(sala(tot, room, 1, .4), pb.Compressor(-30, 6, 3, 120)), nivells.get('sala', -30))
    return tot


# ---------------------------------------------------------------- OcataPunk
def punk():
    p = Peca(2.7, 40, 3); E, G, A, B, C, D = 40, 43, 45, 47, 48, 50
    # Cada compàs: (corxera, durada en corxeres, fonamental, ofegada?)
    R1 = [(0, 3, E, 0), (3, 1, E, 1), (4, 1, G, 0), (5, 1, E, 1), (6, 2, A, 0)]; R2 = [(0, 3, E, 0), (3, 1, E, 1), (4, 2, D, 0), (6, 1, B, 0), (7, 1, D, 0)]
    mut = lambda n, ac=(0, 3): [(i, 1, n, 0 if i in ac else 1) for i in range(8)]
    ple = lambda n, m=None: [(i, 1, m if m and i > 3 else n, 0) for i in range(8)]
    part = {}
    for b in range(4): part[b] = [R1, R2][b % 2]
    for k, x in enumerate([mut(E), mut(E, (0, 3, 6)), ple(C), ple(D), mut(E), mut(E, (0, 3, 6)), ple(C), ple(B)]): part[4 + k] = x
    for k, x in enumerate([mut(A, (0, 4)), mut(A, (0, 4)), ple(C), [(0, 2, D, 0), (2, 2, D, 0), (4, 1, D, 0), (5, 1, D, 0), (6, 2, D, 0)]]): part[12 + k] = x
    for s in (16, 32):
        for k, x in enumerate([ple(G), ple(D), ple(E), ple(C, C), ple(G), ple(D), ple(E), ple(C, D)]): part[s + k] = x
    for k, x in enumerate([ple(E), ple(G), ple(A), ple(C, D), ple(E), ple(G), ple(A), ple(B)]): part[24 + k] = x
    part[39] = [(0, 2, C, 0), (2, 2, D, 0), (4, 1, E, 0)]
    obert, ofegat = [[], []], [[], []]
    for b, l in part.items():
        for i, d, n, m in l:
            for k in (0, 1):
                if k and b < 2: continue
                v = 112 if i % 2 == 0 else 98
                for j, h in enumerate((0, 7, 12)):
                    (ofegat if m else obert)[k].append((c8(b, i) + j * .006, d / 2 * (.5 if m else .97), n + h, v - 4 * j))
    for k, pan in ((0, -.88), (1, .88)):
        x = p.toca(obert[k], 27, hum=.007, afina=[-5, 6][k]) + .9 * p.toca(ofegat[k], 28, hum=.007, afina=[-5, 6][k])
        p.posa(f'guitarra {k}', ampli(x, [34, 31][k], [2, 3.5][k]), -21.5, pan)
    bx = [(c8(b, i), d / 2 * (.6 if m else .95), n - 12, 112 if i % 2 == 0 else 100) for b, l in part.items() if b > 1 for i, d, n, m in l]
    x = p.toca(bx, 34, hum=.005); net = fx(x, pb.Compressor(-24, 4, 10, 120), pb.LowpassFilter(900)); brut = fx(x, pb.HighpassFilter(250), pb.Distortion(22), pb.LowpassFilter(3800))
    p.posa('baix', net * 10 ** ((-20 - sonor(net)) / 20) + brut * 10 ** ((-28 - sonor(brut)) / 20), -20.5)
    d = []; h = lambda b, i, n, v: d.append((c8(b, i), .4, n, v))
    for i, v in ((4, 70), (5, 80), (6, 95), (7, 108)): h(1, i, CAIXA, v)
    for b in range(2, 40):
        torn = 16 <= b < 24 or b >= 32; solo = 24 <= b < 32; pre = 12 <= b < 16; omple = b in (3, 11, 15, 23, 31, 39)
        if b in (2, 4, 8, 16, 20, 24, 28, 32, 36): h(b, 0, XOC, 118)
        if pre:
            for i in range(8): h(b, i, 41 if b < 15 else 43, 88 + 3 * (b - 12) + (14 if i % 2 == 0 else 0))
            for i in (2, 6): h(b, i, CAIXA, 112)
            for i in (0, 4): h(b, i, KICK, 115)
            if b == 15:
                for i in (6, 6.5, 7, 7.5): h(b, i, CAIXA, 118)
            continue
        if solo and not omple:  # a doble velocitat
            for i in range(8): h(b, i, CAIXA if i % 2 else KICK, 116 if i % 2 else 112)
            for i in range(0, 8, 2): h(b, i, RIDE, 105)
            continue
        if b == 39:
            for i in (0, 2, 4): h(b, i, KICK, 120); h(b, i, XOC2 if i else XOC, 118); h(b, i, CAIXA, 110)
            for i, n in ((5, 48), (5.5, 48), (6, 45), (6.5, 45), (7, 41), (7.5, 41)): h(b, i, n, 112)
            continue
        for i in ((0, 3, 4) if b % 2 else (0, 4, 5)): h(b, i, KICK, 116)
        h(b, 2, CAIXA, 118)
        if omple:
            for i, n in ((4, CAIXA), (4.5, CAIXA), (5, CAIXA), (5.5, 48), (6, 48), (6.5, 45), (7, 41), (7.5, 41)): h(b, i, n, 100 + 3 * i)
        else: h(b, 6, CAIXA, 120)
        for i in range(0, 8, 2 if torn else 1):
            if not (omple and i > 3): h(b, i, (XOC2 if i % 4 else HO) if torn else HH, (92 if i % 4 == 0 else 80) if torn else (100 if i % 2 == 0 else 72))
    bateria(p, d, 16, {'bombo': -21, 'caixa': -19.5, 'plats': -30, 'xocs': -28.5, 'toms': -21, 'sala': -27}, .3)
    COR = [(0, 0, 1.5, 62), (0, 1.5, .5, 62), (0, 2, 1.9, 59), (1, 0, 1.5, 57), (1, 1.5, .5, 59), (1, 2, 1.9, 57), (2, 0, 1, 55), (2, 1, 1, 59), (2, 2, 1.5, 64), (2, 3.5, .5, 62), (3, 0, 3, 60), (4, 0, 1.5, 62), (4, 1.5, .5, 62), (4, 2, 1.9, 59), (5, 0, 1, 57), (5, 1, 1, 62), (5, 2, 1.9, 66), (6, 0, 1.5, 67), (6, 1.5, .5, 66), (6, 2, 1.9, 64), (7, 0, 1, 60), (7, 1, 1, 62), (7, 2, 1.7, 62)]
    v = np.zeros_like(p.bus)
    for prog, tr, af in ((52, 0, 0), (53, 0, 9), (52, -12, -8), (53, 12, 0)):
        x = p.toca([((s + b) * 4 + q, l * .92, n + tr, 112) for s in (16, 32) for b, q, l, n in COR if not (s == 32 and b == 7)], prog, hum=.022, afina=af); v += x * (.5 if tr else 1)
    v = fx(v, pb.HighpassFilter(220), pb.Distortion(9), pb.PeakFilter(1100, 4, .8), pb.PeakFilter(2800, 3, 1)); p.posa('cors', v, -23.5, ampla=1.5); p.posa('sala cors', sala(v, .35), -33)
    # La guitarra solista dobla el cor una octava amunt a la segona tornada i fa el solo
    S = [(0, 0, 1, 76), (0, 1, .5, 79), (0, 1.5, 1, 81, -2), (0, 2.5, .5, 79), (0, 3, 1, 76), (1, 0, .5, 74), (1, .5, .5, 71), (1, 1, 2.5, 74, -1), (2, 0, .5, 76), (2, .5, .5, 79), (2, 1, .5, 81), (2, 1.5, 1.5, 84, -2), (2, 3, 1, 81), (3, 0, 1, 79), (3, 1, .5, 76), (3, 1.5, .5, 79), (3, 2, 2, 78, -2),
         (4, 0, .5, 88), (4, .5, .5, 86), (4, 1, .5, 83), (4, 1.5, .5, 88), (4, 2, .5, 86), (4, 2.5, .5, 83), (4, 3, 1, 86, -2), (5, 0, .5, 83), (5, .5, .5, 79), (5, 1, 1, 81, -2), (5, 2, .5, 79), (5, 2.5, 1.5, 76), (6, 0, .5, 81), (6, .5, .5, 84), (6, 1, 1, 86, -2), (6, 2, .5, 84), (6, 2.5, .5, 81), (6, 3, 1, 79), (7, 0, 3.5, 83, -2)]
    l = [((24 + b) * 4 + q, d * .97, n, 110, *z) for b, q, d, n, *z in S] + [((32 + b) * 4 + q, l * .9, n + 12, 100) for b, q, l, n in COR if b < 7]
    x = ampli(p.toca(l, 27, hum=.008), 36, 4, 0); p.posa('solista', x, -23, .12); p.posa('eco solista', eco(x, p.neg * .75, .35, 4, 3200), -34)
    return p


# ---------------------------------------------------------------- OcataDub
def dub():
    p = Peca(1.17, 24, 5); gr = .14
    BX = [[(0, 3, 33), (3, 2, 33), (6, 2, 36), (8, 3, 40), (11, 1, 38), (12, 2, 36)], [(0, 3, 33), (4, 1, 31), (6, 5, 33), (13, 1, 31), (14, 2, 33)], [(0, 3, 38), (3, 2, 38), (6, 2, 41), (8, 3, 38), (12, 2, 36)], [(0, 3, 28), (4, 2, 31), (6, 3, 35), (10, 2, 33), (12, 2, 31), (14, 1, 31)]]
    AC = [(57, 60, 64, 69), (57, 60, 64, 69), (57, 62, 65, 69), (55, 59, 64, 67)]
    buit = {15: 8, 23: 6}  # compassos on el baix calla a partir d'aquesta semicorxera
    x = p.toca([(s16(b, i, gr), d / 4 * .93, n, 108 - (i % 4) * 5) for b in range(24) for i, d, n in BX[b % 4] if i < buit.get(b, 16)], 33, hum=.005)
    x = fx(x, pb.LowpassFilter(1100), pb.PeakFilter(80, 5, .8), pb.PeakFilter(700, 3, 1), pb.Compressor(-26, 4, 12, 180), pb.Distortion(5)); p.posa('baix', x, -20)
    d = []; h = lambda b, i, n, v, l=.3: d.append((s16(b, i, gr), l, n, v))
    for b in range(24):
        sec = 12 <= b < 16; steppers = 16 <= b < 20
        for q in range(4):
            if q % 2 or steppers: h(b, q * 4, KICK, 118 if q % 2 else 100)
            if q % 2 and not (b in buit and q == 3): h(b, q * 4, CAIXA if steppers else RIM, 112)
        if b % 2 and not sec: h(b, 7, CAIXA2, 42); h(b, 14, RIM, 58)
        for i in range(16):
            if sec and i % 4 != 2: continue
            h(b, i, HO if i == 14 and b % 4 == 1 else HH, 92 if i % 4 == 2 else 62 if i % 2 == 0 else 40, .15)
        if b % 8 == 0: h(b, 0, XOC, 84, 2)
        if b % 4 == 3:
            for i, n, v in ((11, 48, 88), (12, 48, 100), (13, 45, 96), (14, 45, 104), (15, 41, 110)): h(b, i, n, v)
    t = bateria(p, d, 0, {'bombo': -20, 'caixa': -21.5, 'plats': -27.5, 'xocs': -32, 'toms': -25, 'sala': -36}, .2)
    # El cop de cèrcol se'n va a una molla (reverberació curta i metàl·lica) i, a final de frase, a l'eco
    rim = p.toca([x for x in d if x[2] == RIM], 0, True, .003); p.posa('molla', fx(sala(rim, .62, 1, .15, .02), pb.PeakFilter(2300, 6, 1.4), pb.LowpassFilter(5200)), -33)
    fi = p.toca([(s16(b, 12, gr), .3, CAIXA, 118) for b in (3, 7, 11, 13, 15, 19, 23)] + [(s16(b, 15, gr), .3, 65, 112) for b in (12, 14, 22)], 0, True, .003); p.posa('eco caixa', eco(fi, p.neg * .75, .62, 10, 2200), -29)
    # Contratemps: guitarra neta i piano, molt curts
    sk = lambda b: [2, 6, 10, 14] if not 12 <= b < 16 else []
    l = [(s16(b, i, gr) + j * .008, .13, n, 100 - 6 * (i % 8 == 2)) for b in range(24) for i in sk(b) for j, n in enumerate(AC[b % 4])]
    x = fx(p.toca(l, 27, hum=.004), pb.HighpassFilter(320), pb.PeakFilter(2200, 4, .9), pb.Phaser(.25, .5, 1200, .2, .35)); p.posa('guitarra', x, -21.5, -.45); p.posa('sala guitarra', sala(x, .5), -36)
    x = fx(p.toca([(t, .15, n + 12 * (j == 0), v - 8) for (t, _, n, v), j in zip(l, [0, 1, 2, 3] * len(l))], 0, hum=.004), pb.HighpassFilter(260), pb.LowpassFilter(3600)); p.posa('piano', x, -23.5, .4)
    # Orgue que bombolleja entre cop i cop
    o = [(s16(b, i, gr), .16, n, 96 if i % 4 == 3 else 80) for b in range(24) if not 12 <= b < 16 for i in (1, 3, 5, 7, 9, 11, 13, 15) for n in AC[b % 4][:3]]
    p.posa('orgue', fx(p.toca(o, 16, hum=.004), pb.HighpassFilter(180), pb.LowpassFilter(2400)), -26, .15)
    # Acords llançats a l'eco a la part despullada
    ll = [(s16(b, i, gr) + j * .006, .16, n, 110) for b, i in ((3, 14), (7, 14), (11, 14), (12, 2), (13, 6), (14, 2), (15, 6), (19, 14), (23, 6)) for j, n in enumerate(AC[b % 4])]
    x = fx(p.toca(ll, 27, hum=.002), pb.HighpassFilter(380)); p.posa('llançats', x, -27, -.2); p.posa('eco llançats', eco(x, p.neg * .75, .66, 11, 2400), -26)
    M = [(0, .5, 1, 69), (0, 1.5, .5, 72), (0, 2, 1.6, 76), (1, .5, .5, 74), (1, 1, .5, 72), (1, 1.5, 1.7, 69), (2, .5, 1, 74), (2, 1.5, .5, 77), (2, 2, 1.5, 74), (3, .5, .5, 71), (3, 1, .5, 74), (3, 1.5, 1.5, 71), (3, 3.25, .6, 67), (4, 0, 1.5, 76), (4, 1.5, .5, 74), (4, 2, .5, 72), (4, 2.5, 1.4, 69), (5, 1, .5, 67), (5, 1.5, .5, 69), (5, 2, 1.8, 72), (6, .5, 1, 74), (6, 1.5, .5, 72), (6, 2, 1.8, 69), (7, .5, .5, 67), (7, 1, 2, 64)]
    l = [((s + b) * 4 + q, a * .93, n + 12, 100, *((-.6,) if a >= 1 else ())) for s, m in ((4, 8), (20, 3)) for b, q, a, n in M if b < m]
    x = p.toca(l, 22, hum=.012) + .6 * p.toca(l, 21, hum=.012, afina=7)  # harmònica i acordió junts fan de melòdica
    x = fx(x, pb.HighpassFilter(380), pb.PeakFilter(1300, 4, .9), pb.LowpassFilter(4200), pb.Chorus(5, .12, 6, 0, .3)); p.posa('melòdica', x, -21, .08); p.posa('eco melòdica', eco(x, p.neg * .75, .5, 8, 2300), -31); p.posa('sala melòdica', sala(x, .7), -34)
    # Metalls, de dos en dos compassos
    V = [(0, .5, .4, (69, 72, 76)), (0, 1, .4, (69, 72, 76)), (0, 2, 1.3, (69, 72, 76)), (1, .5, .4, (67, 72, 76)), (1, 1, 1.6, (69, 72, 76)), (2, .5, .4, (69, 74, 77)), (2, 1, .4, (69, 74, 77)), (2, 2, 1.3, (69, 74, 77)), (3, .5, .4, (67, 71, 76)), (3, 1, 1.2, (67, 71, 74))]
    l = [((16 + b) * 4 + q, a, n - 12 * (j == 0), 108) for b, q, a, no in V for j, n in enumerate(no)]
    x = p.toca(l, 61, hum=.01) * .8 + p.toca([y for y in l if y[2] < 68], 57, hum=.012); p.posa('metalls', x, -23.5, .1); p.posa('eco metalls', eco(x, p.neg * .75, .5, 7, 2000), -32); p.posa('sala metalls', sala(x, .6), -34)
    # Sirena de sound system
    t = np.arange(p.bus.shape[1]) / SR; s = np.zeros_like(t)
    for b, f, m in ((13, 700, 5.5), (15, 980, 9)):
        t0 = (b * 4 + 2) * p.neg; k = (t >= t0) & (t < t0 + p.neg * 1.1); u = t[k] - t0; fa = 2 * np.pi * np.cumsum(f * (1 + .22 * signal.sawtooth(2 * np.pi * m * u, .5))) / SR
        s[k] = (np.sin(fa) + .3 * np.sin(3 * fa)) * np.minimum(1, u * 60) * np.minimum(1, (p.neg * 1.1 - u) * 60)
    x = np.stack([s, s]); p.posa('sirena', x, -33); p.posa('eco sirena', eco(x, p.neg * .75, .64, 10, 2600), -31)
    return p


# ---------------------------------------------------------------- Trenatroman
VERS_A = [(0, .5, 62), (.5, .5, 62), (1, .5, 64), (1.5, .5, 62), (2, 1, 59), (3, 1, 62), (4, 1.5, 64), (5.5, 1, 60)]
VERS_T = [(0, .9, 64), (1, .9, 64), (2, 1.6, 67), (4, .9, 62), (5, .9, 62), (6, 1.6, 59)]
VERS = [VERS_A, [(0, .5, 59), (.5, .5, 59), (1, .5, 62), (1.5, .5, 59), (2, 1, 55), (3, 1, 59), (4, .9, 57), (5, 2, 62)], VERS_A, [(0, .5, 57), (.5, .5, 57), (1, .5, 60), (1.5, .5, 59), (2, 1, 57), (3, 1, 54), (4, .9, 57), (5, 2, 55)],
        VERS_T, [(0, .9, 57), (1, .9, 60), (2, 1.5, 62), (3.5, .5, 62), (4, .9, 62), (5, .9, 59), (6, 1.6, 59)], VERS_T, [(0, .5, 57), (.5, 1, 60), (1.5, .5, 60), (2, 1, 62), (3, 1, 60), (4, .9, 59), (5, .9, 57), (6, 1.7, 55)]]


def trena():
    """Vuit versos de dos compassos, dues voltes: la bafarada de la lletra (missions.js) canvia cada 8 temps"""
    p = Peca(2, 32, 7); ACT = ['GC', 'GD', 'GC', 'DG', 'CG', 'DG', 'CG', 'DG']
    CO = {'G': (43, 47, 50, 55, 59, 67), 'C': (48, 52, 55, 60, 64, 67), 'D': (50, 57, 62, 66, 69)}; BA = {'G': (43, 50), 'C': (48, 43), 'D': (50, 45)}
    l = []
    for b in range(32):
        k = ACT[(b // 2) % 8][b % 2]; co = CO[k][1:] if k != 'D' else CO[k][1:]; fort = 8 if (b // 2) % 8 > 3 else 0
        l += [(b * 4, 1.8, BA[k][0], 104), (b * 4 + 2, 1.8, BA[k][1], 96)]
        for q, v, s in ((1, 92, 1), (1.5, 62, -1), (2.5, 66, -1), (3, 94, 1), (3.5, 64, -1)):
            for j, n in enumerate(co if s > 0 else co[::-1][:4]): l.append((b * 4 + q + j * .022, .42 if s > 0 else .3, n, v + fort - 3 * j))
    x = p.toca(l, 25, hum=.006, hv=5); x = fx(x, pb.HighpassFilter(75), pb.PeakFilter(200, -2, 1), pb.PeakFilter(3500, 3, .8), pb.HighShelfFilter(5000, 4), pb.Compressor(-22, 2.5, 12, 150)); p.posa('guitarra', x, -20, -.12)
    pic = p.toca([(b * 4 + q, .2, KICK, 74) for b in range(32) for q in (0, 2)], 0, True, .006); p.posa('peu', fx(pic, pb.LowpassFilter(900)), -34)
    # Primera volta, taral·leja; a la segona hi posa l'harmònica, amb segona veu a la tornada
    veu = [(k * 8 + q, d * .94, n, 104, *((-.7,) if d >= 1 else ())) for k, v in enumerate(VERS) for q, d, n in v]
    x = p.toca(veu, 53, hum=.012) + .5 * p.toca(veu, 52, hum=.015, afina=6); x = fx(x, pb.HighpassFilter(140), pb.PeakFilter(700, 3, .8), pb.PeakFilter(2600, 4, 1), pb.LowpassFilter(6000)); p.posa('veu', x, -22, .08, .3); a = x
    har = [(64 + k * 8 + q, d * .95, n + 12, 104, *((-.8,) if d >= 1 else ())) for k, v in enumerate(VERS) for q, d, n in v]
    ESC = [55, 57, 59, 60, 62, 64, 66, 67, 69, 71, 72, 74, 76, 78, 79]; ter = lambda n: ESC[ESC.index(n) - 2]
    seg = [(t, d, ter(n), 84) for t, d, n, *_ in har if t >= 96]
    x = p.toca(har, 22, hum=.012) + p.toca(seg, 22, hum=.014); x = fx(x, pb.HighpassFilter(300), pb.LowpassFilter(5200)); p.posa('harmònica', x, -19.5, .1, .4)
    p.posa('aire', sala(a + x, .25, 1, .6), -35)
    return p


# ---------------------------------------------------------------- Terrasses, pop dels vuitanta
def pop():
    p = Peca(2.1, 32, 11)
    PA = [((53, 57, 60, 64), 41), ((55, 59, 62, 67), 43), ((57, 60, 64, 67), 45), ((55, 60, 64, 67), 36)]; PB = [((57, 60, 64, 69), 45), ((57, 60, 65, 69), 41), ((55, 60, 64, 67), 36), ((55, 59, 62, 67), 43)]
    tor = lambda b: 12 <= b < 20 or b >= 24; pont = lambda b: 20 <= b < 24; ac = lambda b: (PB if tor(b) else PA)[b % 4]
    d = []; h = lambda b, i, n, v, l=.2: d.append((s16(b, i), l, n, v))
    for b in range(32):
        if b < 2:
            for i in range(0, 16, 2): h(b, i, HH, 80)
            continue
        for q in range(4):
            if not pont(b) or q % 2 == 0: h(b, q * 4, KICK, 118)
            if q % 2: h(b, q * 4, CAIXA, 118); (tor(b) or b > 7) and h(b, q * 4, CLAP, 100)
            h(b, q * 4 + 2, HO, 92)
        for i in range(16):
            if i % 4 != 2: h(b, i, HH, 78 if i % 4 == 0 else 52)
        if tor(b):
            for i in range(0, 16, 2): h(b, i, 54, 70 if i % 4 else 50)
        if b in (3, 11, 19, 23):
            for i, n in ((10, 50), (11, 50), (12, 48), (13, 45), (14, 43), (15, 41)): h(b, i, n, 112)
        if b in (4, 12, 20, 24, 28): h(b, 0, XOC, 104, 2)
    bateria(p, d, 24, {'bombo': -20, 'caixa': -21, 'plats': -31, 'xocs': -31, 'toms': -22, 'sala': -40}, .3, .0015)
    # Caixa amb la sala tallada en sec, com es feia llavors
    cx = p.toca([x for x in d if x[2] in (CAIXA, 50, 48, 45, 43, 41)], 24, True, .0015); s = sala(cx, .85, 1, .3); t = np.arange(s.shape[1]) / SR; o = np.zeros_like(t)
    for x in d:
        if x[2] in (CAIXA, 50, 48, 45, 43, 41): k = int(x[0] * p.neg * SR); o[k:k + int(.21 * SR)] = 1
    o = np.convolve(o, np.ones(400) / 400, 'same'); p.posa('sala tallada', s * o, -27)
    bx = [(s16(b, i), .22, ac(b)[1] + (12 if i % 4 else 0) , 112 if i % 4 == 0 else 96) for b in range(2, 32) for i in range(0, 16, 2) if not (pont(b) and i % 8 > 2)]
    x = p.toca(bx, 38, hum=.001) + .7 * p.toca(bx, 39, hum=.001); p.posa('baix', fx(x, pb.PeakFilter(90, 3, 1), pb.LowpassFilter(3200), pb.Compressor(-24, 4, 6, 80)), -20.5, ampla=.2)
    co = [(b * 4, 3.96, n + (12 if j < 1 else 0), 88) for b in range(32) for j, n in enumerate(ac(b)[0])]
    x = fx(p.toca(co, 50, hum=.003) + .8 * p.toca(co, 89, hum=.003), pb.HighpassFilter(230), pb.Chorus(.6, .3, 9, 0, .5)); p.posa('coixí', x, -27, ampla=1.6); p.posa('sala coixí', sala(x, .8), -34)
    # Cops de teclat a la tornada i piano elèctric a l'estrofa
    cops = [(s16(b, i), l, n + 12, 108) for b in range(32) if tor(b) for i, l in ((0, .3), (3, .3), (6, .6), (11, .2), (12, .5)) for n in ac(b)[0][:3]]
    x = fx(p.toca(cops, 62, hum=.002), pb.HighpassFilter(250), pb.Chorus(.8, .2, 8, 0, .4)); p.posa('metalls de sintetitzador', x, -25.5, ampla=1.3); p.posa('sala metalls', sala(x, .6), -36)
    ep = [(s16(b, i), .7, n + 12, v) for b in range(32) if not tor(b) for i, v in ((0, 96), (6, 84), (10, 78)) for n in ac(b)[0]]
    x = fx(p.toca(ep, 5, hum=.004), pb.Chorus(1.1, .25, 7, 0, .5)); p.posa('piano elèctric', x, -25, .2)
    N = lambda b: [*ac(b)[0], ac(b)[0][1] + 12, ac(b)[0][2] + 12]; seq = [0, 2, 3, 4, 5, 4, 3, 2] * 2
    ar = [(s16(b, i), .2, N(b)[seq[i]] + 12, 92 if i % 4 == 0 else 74) for b in range(32) for i in range(16)]
    x = fx(p.toca(ar, 81, hum=.001), pb.LowpassFilter(3000), pb.HighpassFilter(350)); p.posa('arpegi', x, -30, -.4); p.posa('eco arpegi', eco(x, p.neg * .75, .45, 5, 3500, 400), -34)
    PM = [(0, 0, .75, 76), (0, .75, .75, 72), (0, 1.5, .5, 74), (0, 2, 1.5, 76), (1, 0, .75, 77), (1, .75, .75, 76), (1, 1.5, .5, 72), (1, 2, 1.5, 69), (2, 0, .75, 67), (2, .75, .75, 72), (2, 1.5, .5, 76), (2, 2, 1, 79), (2, 3, 1, 76), (3, 0, 1.5, 74), (3, 1.5, .5, 71), (3, 2, 1.5, 67), (4, 0, .75, 76), (4, .75, .75, 72), (4, 1.5, .5, 74), (4, 2, 1.5, 81), (5, 0, .75, 79), (5, .75, .75, 77), (5, 1.5, .5, 76), (5, 2, 1.5, 72), (6, 0, 1, 76), (6, 1, .5, 74), (6, 1.5, 1, 72), (6, 2.5, 1.5, 67), (7, 0, 1, 71), (7, 1, 1, 74), (7, 2, 1.7, 79)]
    me = [((s + b) * 4 + q, a * .95, n, 104, *((-1,) if a >= 1.5 else ())) for s in (12, 24) for b, q, a, n in PM]
    x = p.toca(me, 81, hum=.003, afina=-7) + p.toca(me, 81, hum=.003, afina=7) + .5 * p.toca([(t, a, n - 12, v, *z) for t, a, n, v, *z in me], 80, hum=.003)
    x = fx(x, pb.LowpassFilter(4800), pb.Chorus(.9, .2, 7, 0, .4)); p.posa('melodia', x, -21, ampla=.8); p.posa('eco melodia', eco(x, p.neg * .75, .4, 5, 3200), -32); p.posa('sala melodia', sala(x, .7), -34)
    # A l'estrofa, una frase més tranquil·la de saxo que respon
    SX = [(0, 1, .5, 69), (0, 1.5, .5, 72), (0, 2, 1.8, 76), (1, 1, .5, 74), (1, 1.5, .5, 71), (1, 2, 1.8, 67), (2, 1, .5, 72), (2, 1.5, .5, 76), (2, 2, 1, 79), (2, 3, .9, 76), (3, 0, 3, 72), (4, 1, .5, 69), (4, 1.5, .5, 72), (4, 2, 1.8, 77), (5, .5, .5, 79), (5, 1, 1, 77), (5, 2, 1.8, 74), (6, .5, .5, 76), (6, 1, 1, 79), (6, 2, 2, 81), (7, 0, 1.5, 79), (7, 1.5, 2, 76)]
    sx = [((4 + b) * 4 + q, a * .95, n, 100, *((-1,) if a >= 1 else ())) for b, q, a, n in SX] + [((20 + b) * 4 + q, a * .95, n, 100, *((-1,) if a >= 1 else ())) for b, q, a, n in SX if b < 4]
    x = fx(p.toca(sx, 65, hum=.012), pb.HighpassFilter(200), pb.PeakFilter(1600, 2, 1)); p.posa('saxo', x, -22, -.05); p.posa('eco saxo', eco(x, p.neg * .75, .42, 5, 3000), -33); p.posa('sala saxo', sala(x, .8), -32)
    return p


# ---------------------------------------------------------------- Terrasses, rumba
def llati():
    p = Peca(1.8, 24, 13); gr = .06
    RA = [((57, 60, 64, 69, 72), 45), ((55, 59, 62, 67, 71), 43), ((53, 57, 60, 65, 69), 41), ((52, 56, 59, 64, 68), 40)]; RB = [((50, 57, 62, 65, 69), 38), ((55, 59, 62, 65, 71), 43), ((55, 60, 64, 67, 72), 36), ((52, 56, 59, 62, 68), 40)]
    ac = lambda b: (RB if 12 <= b < 16 or b >= 20 else RA)[b % 4]; ple = lambda b: b >= 4
    for k, pan in ((0, -.6), (1, .6)):
        l = []; seq = []
        for b in range(24):
            no = ac(b)[0]
            for i, v, s in ((0, 108, 1), (2, 70, -1), (3, 92, 1), (4, 40, 0), (6, 104, 1), (7, 66, -1), (8, 84, 1), (10, 100, -1), (11, 78, 1), (12, 40, 0), (14, 104, 1), (15, 66, -1)):
                if s == 0: seq += [(s16(b, i, gr), .05, n, 78) for n in no[:4]]; continue
                if k and i in (3, 11): continue
                l += [(s16(b, i, gr) + j * .02, .42 if i % 8 == 0 else .26, n, v - 3 * j) for j, n in enumerate(no if s > 0 else no[::-1][:4])]
        x = p.toca(l, 24, hum=.007) + p.toca(seq, 28, hum=.004) * .5
        x = fx(x, pb.HighpassFilter(120), pb.PeakFilter(250, -3, 1), pb.PeakFilter(3200, 4, .8), pb.HighShelfFilter(6000, 4), pb.Compressor(-22, 3, 5, 100)); p.posa(f'guitarra {k}', x, -22.5, pan, .4); p.posa(f'sala guitarra {k}', sala(x, .3), -37)
    bx = []
    for b in range(24):
        ba = ac(b)[1]; se = ac((b + 1) % 24)[1]; q = ba + (7 if ba < 43 else -5)
        bx += [(s16(b, 0), 1.3, ba, 110), (s16(b, 6), 1.3, q, 100), (s16(b, 11), .22, ba, 72), (s16(b, 12), .9, se if b % 4 != 3 else ba, 104)]
    p.posa('baix', fx(p.toca(bx, 32, hum=.005) + .5 * p.toca(bx, 33, hum=.005), pb.PeakFilter(90, 3, 1), pb.LowpassFilter(3000), pb.Compressor(-24, 3, 10, 120)), -20.5, ampla=.3)
    d = []; h = lambda b, i, n, v: d.append((s16(b, i, gr), .25, n, v))
    for b in range(24):
        for i, v in ((0, 104), (6, 84), (8, 92), (14, 82)): h(b, i, KICK, v)
        for i in (4, 12): h(b, i, RIM, 92)
        for i in range(16): h(b, i, 70, 88 if i % 4 == 2 else 60 if i % 2 == 0 else 46)
        if b in (4, 12, 20): h(b, 0, XOC, 88)
    bateria(p, d, 8, {'bombo': -23, 'caixa': -28, 'plats': -28, 'xocs': -33, 'sala': -40}, .25, .005)
    co = []
    for b in range(24):
        if b < 2: continue
        for i, n, v in ((0, 62, 60), (2, 63, 92), (3, 63, 78), (4, 62, 96), (6, 64, 104), (7, 64, 96), (8, 62, 56), (10, 63, 92), (11, 63, 78), (12, 62, 98), (14, 64, 108), (15, 64, 92)): co.append((s16(b, i, gr), .25, n, v))
        if ple(b): co += [(s16(b, i, gr), .15, 60 if i % 4 else 61, 84 if i % 4 == 0 else 58) for i in range(0, 16, 1 if b % 4 == 3 else 2)]
        if b >= 12: co += [(s16(b, i, gr), .15, 56, 72) for i in (0, 4, 8, 12)]
    x = p.toca(co, 0, True, .005); p.posa('congues', fx(x, pb.HighpassFilter(90), pb.Compressor(-24, 3, 5, 80)), -23.5, ampla=1.3); p.posa('sala congues', sala(x, .3), -37)
    # Palmes: quatre persones, cap de les quatre no pica exactament igual
    pm = np.zeros_like(p.bus)
    for k in range(4): pm += np.roll(p.toca([(s16(b, i, gr), .1, 39, 96) for b in range(24) for i in ((2, 4, 7, 10, 12, 15) if ple(b) else (4, 12))], [0, 8, 16, 25][k], True, .011, 14, [-60, 45, 110, -120][k]), k % 2, 0)
    p.posa('palmes', fx(pm, pb.HighpassFilter(500), pb.LowpassFilter(7500)), -28, ampla=1.5)
    pn = []; MO = [(0, 0), (2, 2), (3, 1), (5, 3), (7, 2), (8, 1), (10, 3), (11, 2), (13, 1), (15, 3)]
    for b in range(8, 24):
        no = ac(b)[0][1:5]
        for i, j in MO: pn += [(s16(b, i, gr), .22, no[j] + o, 96 if i in (0, 3, 7, 11) else 80) for o in (0, 12)]
    x = fx(p.toca(pn, 0, hum=.005), pb.HighpassFilter(220), pb.PeakFilter(2500, 3, .8)); p.posa('piano', x, -24.5, .25)
    T = [(0, .5, .5, 76), (0, 1, .5, 76), (0, 1.5, 1, 77), (0, 2.5, 1.2, 76), (1, .5, .5, 74), (1, 1, .5, 74), (1, 1.5, 1, 76), (1, 2.5, 1.2, 74), (2, .5, .5, 72), (2, 1, .5, 72), (2, 1.5, 1, 74), (2, 2.5, .5, 72), (2, 3, .8, 69), (3, 0, 1.5, 71), (3, 1.5, .5, 68), (3, 2, 1.6, 64)]
    T2 = [(0, .5, .5, 81), (0, 1, .5, 81), (0, 1.5, 1, 79), (0, 2.5, 1.2, 77), (1, .5, .5, 79), (1, 1, .5, 79), (1, 1.5, 1, 77), (1, 2.5, 1.2, 74), (2, .5, .5, 76), (2, 1, .5, 79), (2, 1.5, 1, 76), (2, 2.5, 1.2, 72), (3, 0, 1, 71), (3, 1, 1, 74), (3, 2, 1.6, 76)]
    tr = [((s + b) * 4 + q, a * .85, n, 106) for s, m in ((4, T), (8, T), (12, T2), (20, T2)) for b, q, a, n in m]
    LA = [64, 65, 67, 68, 69, 71, 72, 74, 76, 77, 79, 81]; sota = lambda n: max([m for m in (*ac(0)[0],) if 0] or [LA[max(0, LA.index(n) - 2)]])
    dos = [(t, a, sota(n), 92) for t, a, n, _ in tr if t >= 32]
    x = p.toca(tr, 56, hum=.008); y = p.toca(dos, 56, hum=.014, afina=5); p.posa('trompeta', x, -21.5, -.12); p.posa('segona trompeta', y, -25.5, .3); p.posa('sala trompetes', sala(x + y, .55), -33)
    # Resposta de guitarra flamenca
    PU = [(0, 0, 76), (0, .5, 77), (0, .75, 76), (0, 1, 74), (0, 1.5, 72), (0, 2, 71), (0, 2.5, 72), (0, 3, 74), (0, 3.5, 71), (1, 0, 74), (1, .5, 76), (1, .75, 74), (1, 1, 72), (1, 1.5, 71), (1, 2, 69), (1, 2.5, 71), (1, 3, 67), (2, 0, 72), (2, .5, 74), (2, .75, 72), (2, 1, 71), (2, 1.5, 69), (2, 2, 67), (2, 2.5, 69), (2, 3, 65), (2, 3.5, 69), (3, 0, 68), (3, .25, 71), (3, .5, 74), (3, .75, 77), (3, 1, 76), (3, 1.5, 74), (3, 2, 71), (3, 2.5, 68), (3, 3, 64)]
    x = fx(p.toca([((s + b) * 4 + q, .6, n, 112) for s in (0, 16) for b, q, n in PU], 24, hum=.007), pb.HighpassFilter(200), pb.PeakFilter(3000, 4, .9)); p.posa('punteig', x, -21.5, .1, .4); p.posa('sala punteig', sala(x, .5), -33)
    return p
