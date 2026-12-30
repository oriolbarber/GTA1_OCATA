#!/usr/bin/env python3
"""Munta l'APK del joc.

  python3 android/munta.py

Cal: apt install aapt apksigner zipalign dalvik-exchange, un JDK, i la clau de signatura (vegeu CLAU_DIR).
La clau NO és al repositori: sense la mateixa clau, l'Android no deixa actualitzar l'app i s'hauria de desinstal·lar, perdent la partida.
"""
import datetime, json, os, re, shutil, subprocess, sys, tempfile, urllib.request
from pathlib import Path

AQUI = Path(__file__).resolve().parent
JOC = AQUI.parent
OBRA = Path(tempfile.gettempdir()) / 'joc-cotxes-obra'
CLAU_DIR = Path(os.environ.get('CLAU_DIR', '/mnt/project-files/clau-app'))
FITXERS = ['index.html', 'mapa.js', 'adreces.js', 'relleu.js', 'cotxes.js', 'danys.js', 'taller3d.js', 'vehicles.js', 'persones.js', 'mon3d.js', 'graffiti.js', 'escenes.js', 'petanca.js', 'missions.js', 'motors.js', 'sons.js', 'musica.js', 'radio.js', 'nits.js', 'camp.js', 'pati.js', 'heli.js', 'busseig.js', 'selfie.js', 'telefon.js', 'top10.js']
V = '14-robolectric-10818077'
API = f'https://repo1.maven.org/maven2/org/robolectric/android-all/{V}/android-all-{V}.jar'

def corre(*a):
    r = subprocess.run([str(x) for x in a], capture_output=True, text=True)
    if r.returncode:
        sys.exit(f'{a[0]}: {r.stdout}{r.stderr}')


def main():
    shutil.rmtree(OBRA, ignore_errors=True)
    joc = OBRA / 'assets/joc'
    joc.mkdir(parents=True)

    # 1. El joc
    f = {n: (JOC / n).read_text() for n in FITXERS}
    # Fora els comentaris de línia sencera: parlen de decisions del projecte, no del joc
    falten = set(re.findall(r'<script src="([^"]+)"', h)) - set(FITXERS)
    assert not falten, f'falten a FITXERS: {falten}'
    f['index.html'] = re.sub(r'(?m)^\s*//.*\n', '', f['index.html'])
    for n, s in f.items():
        (joc / n).write_text(s)
    for q in JOC.glob('so-*.js'):
        shutil.copy(q, joc)
    shutil.copytree(JOC / 'fonts', joc / 'fonts')

    for n in ('portada-v.jpg', 'portada-h.jpg'):
        shutil.copy(JOC / n, joc)
    # Escenes en 3D (escenes.js) i three.js, que comparteixen
    for n in ('petanca', 'wimpi', 'esglesia', 'llibreria', 'tres'):
        shutil.copytree(JOC / n, joc / n)
    if '--sencer' not in sys.argv:
        sys.path.insert(0, str(AQUI))
        from alleuger import alleuger
        alleuger(joc)

    # 2. Codi i recursos
    memoria = Path.home() / '.cache/joc-cotxes'
    memoria.mkdir(parents=True, exist_ok=True)
    jar = memoria / f'android-{V}.jar'
    if not jar.exists():
        t = jar.with_suffix('.part')
        urllib.request.urlretrieve(API, t)
        t.rename(jar)
    corre('javac', '-nowarn', '--release', '8', '-cp', jar, '-d', OBRA / 'classes', *(AQUI / 'src').glob('*.java'))
    corre('dalvik-exchange', '--dex', '--min-sdk-version=26', f'--output={OBRA}/classes.dex', OBRA / 'classes')
    ara = datetime.datetime.now(datetime.timezone.utc)
    corre('aapt2', 'compile', '--dir', AQUI / 'res', '-o', OBRA / 'res.zip')
    corre('aapt2', 'link', '-o', OBRA / 'a.apk', '-I', jar, '--manifest', AQUI / 'AndroidManifest.xml',
          '-A', OBRA / 'assets', '--version-code', int(ara.timestamp() // 60), '--version-name', ara.strftime('%Y.%m.%d-%H%M'),
          OBRA / 'res.zip')
    corre('zip', '-jq', OBRA / 'a.apk', OBRA / 'classes.dex')

    # 3. Signatura
    fora = AQUI / 'sortida'
    fora.mkdir(exist_ok=True)
    apk = fora / 'gto1.apk'
    corre('zipalign', '-f', '4', OBRA / 'a.apk', OBRA / 'b.apk')
    corre('apksigner', 'sign', '--ks', CLAU_DIR / 'joc.p12', '--ks-type', 'PKCS12', '--ks-pass', f'file:{CLAU_DIR}/contrasenya.txt',
          '--min-sdk-version', '26', '--out', apk, OBRA / 'b.apk')
    corre('apksigner', 'verify', '--min-sdk-version', '26', apk)
    print(apk, f'{apk.stat().st_size / 1e6:.1f} MB')


if __name__ == '__main__':
    main()
