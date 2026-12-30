"""Fa l'APK més petit sense canviar el joc: música en Opus en lloc d'MP3, imatges en WebP (amb el mateix nom de fitxer, que el
navegador de l'app reconeix pel contingut) i una sola còpia dels fitxers repetits (iguals.txt, que llegeix Joc.java).
Només per a l'app: la web es queda els MP3, perquè els iPhone vells no obren Opus. El que ja s'ha convertit es desa a CAU, amb la
suma del fitxer original. Si falta ffmpeg o Pillow i no és a CAU, el fitxer es queda com era."""
import base64, hashlib, io, os, re, subprocess, tempfile
from pathlib import Path

CAU = Path(os.environ.get('CAU_LLEUGER', '/mnt/project-files/app/lleuger'))
# Les imatges, al disc de la màquina: a la carpeta compartida cada còpia rep una marca pròpia i les repetides deixen de ser iguals
CAU_IMG = Path.home() / '.cache/joc-cotxes/webp'
SENSE_US = {'pop'}  # peces que ja no sonen enlloc


def desat(dades, ext, fes, cau=CAU):
    c = cau / (hashlib.sha256(dades).hexdigest()[:24] + ext)
    if c.exists():
        return c.read_bytes()
    try:
        r = fes(dades)
    except (ImportError, OSError, subprocess.CalledProcessError) as e:
        print('sense alleugerir:', type(e).__name__, e)
        return None
    try:
        cau.mkdir(parents=True, exist_ok=True)
        c.write_bytes(r)
    except OSError:
        pass  # sense memòria: es torna a convertir cada cop
    return r


def opus(mp3, taxa='48k'):
    with tempfile.TemporaryDirectory() as d:
        a, b = Path(d, 'a.mp3'), Path(d, 'b.ogg')
        a.write_bytes(mp3)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', a, '-map_metadata', '-1', '-c:a', 'libopus', '-b:a', taxa, '-vbr', 'on', b], check=True)
        return b.read_bytes()


def webp(q):
    def f(b):
        from PIL import Image
        o = io.BytesIO()
        Image.open(io.BytesIO(b)).convert('RGB').save(o, 'webp', quality=q, method=6)
        return o.getvalue()
    return f


def alleuger(joc):
    # Música
    for p in sorted(joc.glob('so-*.js')):
        s = p.read_text()
        m = re.search(r'Musica\.so\("(\w+)",[^"]*"([^"]+)"', s)
        if not m:
            continue
        if m[1] in SENSE_US:
            p.unlink()
            continue
        o = desat(base64.b64decode(m[2]), '.ogg', opus)
        if o:
            p.write_text(s[:m.start(2)] + base64.b64encode(o).decode() + s[m.end(2):])
    # Imatges: els mapes de relleu i de llum, amb més qualitat
    for p in sorted(joc.rglob('*.jpg')):
        n, b = p.name, p.read_bytes()
        q = 95 if n.startswith('llum-') else 80 if n.startswith('n_') or n.endswith('-n.jpg') else 84 if n.startswith('portada') else 77
        w = desat(b, f'.{q}.webp', webp(q), CAU_IMG)
        if w and len(w) < len(b):
            p.write_bytes(w)
    # Repetits
    vist, iguals = {}, []
    for p in sorted(joc.rglob('*')):
        if p.is_file() and p.suffix in ('.jpg', '.json', '.webp', '.js'):
            k = hashlib.sha256(p.read_bytes()).digest()
            r = p.relative_to(joc).as_posix()
            if k in vist:
                iguals.append(f'{r}\t{vist[k]}\n')
                p.unlink()
            else:
                vist[k] = r
    (joc / 'iguals.txt').write_text(''.join(iguals))
