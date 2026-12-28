"""Aplana el port a relleu.js. Cal passar-lo cada cop just després de relleu.py (un sol cop).
La graella d'alçades és de 20 m i els espigons són més estrets: els agafava un punt sí i un no, i el terra quedava a bonys.
Ús: python3 port.py CARPETA_DEL_JOC"""
import sys, json, re, math
D = sys.argv[1]; F = D + '/relleu.js'; t = open(F).read()
m = re.search(r'"g":\[([-\d,]*)\]', t); s = 0; A = []
for v in m[1].split(','): s += int(v); A.append(s)
NX = int(re.search(r'"nx":(\d+)', t)[1]); PAS = int(re.search(r'"pas":(\d+)', t)[1])
COTA = 10  # decímetres: la dels carrers del port, que ja eren plans
# El port amb la dàrsena (x, y), i la via del tren, que queda al nord damunt d'un terraplè
PORT = [(9060, 17950), (9900, 17620), (10550, 17380), (11300, 17120), (12250, 16850), (13450, 16500), (14300, 16500), (14640, 16600), (14600, 17350), (14100, 17900), (12900, 18550), (12100, 19400), (11100, 20150), (10550, 20150), (10550, 19650), (9300, 19750), (9100, 19500)]
VIA = [(8512, 17582), (9988, 17077), (12000, 16465), (13936, 15875), (15416, 15445)]
def dins(x, y):
    r = False
    for (a, b), (c, d) in zip(PORT, PORT[1:] + PORT[:1]):
        if (b > y) != (d > y) and x < (c - a) * (y - b) / (d - b) + a: r = not r
    return r
def lluny(x, y):
    if dins(x, y): return 0
    q = 1e9
    for (a, b), (c, d) in zip(PORT, PORT[1:] + PORT[:1]):
        u, v = c - a, d - b; f = max(0, min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v))); q = min(q, math.hypot(x - a - u * f, y - b - v * f))
    return q
def via(x):
    for (a, b), (c, d) in zip(VIA, VIA[1:]):
        if x <= c: break
    return b + (d - b) * (x - a) / (c - a)
suau = lambda u: (lambda u: u * u * (3 - 2 * u))(max(0, min(1, u)))
n = 0
for k, h in enumerate(A):
    x, y = k % NX * PAS, k // NX * PAS
    if not 8700 < x < 15000 or not 16300 < y < 20900: continue
    w = suau((800 - lluny(x, y)) / 560) * suau((y - via(x) - 90) / 220) * suau((x - 8760) / 300) * suau((14860 - x) / 260)
    if x > 14100: w *= suau((y - 16330) / 260)
    q = round(h + (COTA - h) * w); n += q != h; A[k] = q
open(F, 'w').write(t[:m.start(1)] + ','.join(str(b - a) for a, b in zip([0] + A, A)) + t[m.end(1):])
print('port: punts canviats', n)
