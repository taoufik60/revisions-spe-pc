"""Vérifie toutes les pages du site avec des données fictives, avant une mise en ligne.
Usage : python3 v2/outils/verifier.py            (vérification)
        python3 v2/outils/verifier.py --captures /tmp/captures   (+ captures d'écran clair et sombre)
Nécessite Chromium / Google Chrome. Aucune connexion à la vraie base : tests/faux_supabase.js la remplace."""
import functools, http.server, json, pathlib, re, shutil, subprocess, sys, threading

V2 = pathlib.Path(__file__).resolve().parent.parent
PREMIERE = json.loads((V2 / 'contenu' / 'ch5-p1-lois-de-newton.json').read_text(encoding='utf-8'))['cartes'][0]['id']
PAGES = [
  ('prof', ''), ('prof', 'eleves/jour'), ('prof', 'eleves/semaine'), ('prof', 'eleves/total'), ('prof', 'eleves/suivre'),
  ('prof', 'eleve/e02'), ('prof', 'eleve/e05'), ('prof', 'chapitres'), ('prof', 'chapitre/5'), ('prof', 'chapitre/9'),
  ('prof', f'projection/5/{PREMIERE}'), ('prof', 'reglages'), ('prof', 'reglages/comptes'), ('prof', 'reglages/classe'),
  ('prof', 'groupe'), ('prof', 'activite/semaine'), ('prof', 'temps/e02'), ('prof', 'reglages/chapitres'),
  ('eleve', 'accueil'), ('eleve', 'chapitres'), ('eleve', 'chapitre/1'), ('eleve', 'partie/ch1-p0-formules-calcul'),
  ('eleve', 'cartes/partie/ch1-p0-formules-calcul'), ('eleve', 'consulter/ch1-p1-acides-bases-ph'), ('eleve', 'complet/5'),
  ('eleve', 'revisions'), ('eleve', 'examen'), ('eleve', 'cartes/jour'), ('eleve', 'cartes/difficiles/tous'),
  ('eleve', 'chapitre/6'), ('eleve', 'partie/ch6-p1-kepler'), ('eleve', 'qcm/ch6-p1-kepler'), ('eleve', 'qcmserie/ch6-p1-kepler/0'),
  ('eleve', 'qcmessais/ch6-p1-kepler/0'), ('eleve', 'qcmmelange/6'), ('eleve', 'qcmexamen/6'),
  ('prof', 'chapitre/6'), ('prof', 'qcm/6'), ('prof', 'direct'), ('prof', 'qcm/6/questions'), ('prof', 'qcmeleve/e01/6'), ('prof', 'qcmquestions/6/0'),
  ('prof', 'qcmquestions/7/1'), ('prof', 'qcmquestions/8/2'),
  ('eleve', 'qcm/ch1-p1-acides-bases-ph'), ('eleve', 'qcmserie/ch1-p1-acides-bases-ph/0'), ('eleve', 'qcm/ch3-p1-titrages'), ('eleve', 'qcmserie/ch3-p1-titrages/0'),
  ('eleve', 'qcmserie/ch3-p1-titrages/5'), ('eleve', 'qcm/ch4-p1-cinematique'), ('eleve', 'qcmserie/ch4-p1-cinematique/0'), ('eleve', 'qcmserie/ch4-p1-cinematique/5'),
  ('prof', 'qcm/1'), ('prof', 'qcmquestions/1/0'), ('prof', 'qcm/3'), ('prof', 'qcmeleve/e01/3'), ('prof', 'qcmquestions/3/0'), ('prof', 'qcm/4'), ('prof', 'qcmquestions/4/0'),
  ('eleve', 'progression'), ('eleve', 'bonus'), ('eleve', 'profil'), ('eleve', 'cartes/partie/ch1-p0-formules-calcul', 'serie'),
]

def chrome():
    for n in ('chromium', 'chromium-browser', 'google-chrome', 'chrome'):
        if shutil.which(n): return shutil.which(n)
    sys.exit('Chromium introuvable.')

class Silencieux(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def serveur():
    h = functools.partial(Silencieux, directory=str(V2))
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, s.server_address[1]

def main():
    cap = pathlib.Path(sys.argv[sys.argv.index('--captures') + 1]) if '--captures' in sys.argv else None
    if cap: cap.mkdir(parents=True, exist_ok=True)
    srv, port = serveur(); ch = chrome(); ko = 0
    for role, route, *sc in PAGES:
        url = f'http://127.0.0.1:{port}/test_{role}.html?m=clair' + (f'&scenario={sc[0]}' if sc else '') + f'#/{"prof/" if role == "prof" else ""}{route}'.rstrip('/')
        base = [ch, '--headless=new', '--no-sandbox', '--disable-gpu', '--virtual-time-budget=' + ('40000' if sc else '8000')]
        dom = subprocess.run(base + ['--dump-dom', url], capture_output=True, text=True, timeout=120).stdout
        pb = []
        m = re.search(r'data-erreurs="([^"]*)"', dom)
        err = json.loads(m.group(1).replace('&quot;', '"')) if m else ['page non chargée']
        if err: pb.append('erreur : ' + err[0][:160])
        if 'Un problème est survenu' in dom: pb.append('message « Un problème est survenu »')
        if 'class="spin"' in dom or 'class="mx squelette"' in dom: pb.append('page restée en chargement')
        if sc and 'data-scenario="fini"' not in dom: pb.append('scénario non terminé')
        if sc and 'fiche-carte' not in dom: pb.append('fiche de révision absente')
        nom = f'{role}/{route or "(accueil)"}' + (f' [{sc[0]}]' if sc else '')
        print(('OK    ' if not pb else 'ÉCHEC ') + nom + ('' if not pb else ' → ' + ' ; '.join(pb)))
        ko += bool(pb)
        if cap and not sc:
            for mode in ('clair', 'sombre'):
                f = cap / f'{role}_{re.sub(r"[^a-z0-9]+", "-", route.lower()) or "accueil"}_{mode}.png'
                subprocess.run(base + ['--window-size=420,1100', '--screenshot=' + str(f), url.replace('m=clair', 'm=' + mode)], capture_output=True, timeout=120)
    srv.shutdown()
    print(f'\n{len(PAGES) - ko} / {len(PAGES)} pages correctes.' + (f' {ko} à corriger.' if ko else ''))
    sys.exit(1 if ko else 0)

main()
