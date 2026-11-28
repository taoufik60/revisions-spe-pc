"""Met à jour le numéro de version du site (anti-cache) avant chaque mise en ligne.
Usage : python3 v2/outils/version.py
Les téléphones rechargent alors style.css, app.js, prof.js et les cartes au lieu de garder l'ancienne version."""
import datetime, pathlib, re
f = pathlib.Path(__file__).resolve().parent.parent / 'index.html'
v = datetime.datetime.now().strftime('%Y%m%d-%H%M')
s = f.read_text(encoding='utf-8')
s = re.sub(r"window\.VERSION='[^']*'", f"window.VERSION='{v}'", s)
s = re.sub(r'\?v=[0-9-]+', f'?v={v}', s)
f.write_text(s, encoding='utf-8')
print('Version', v)
