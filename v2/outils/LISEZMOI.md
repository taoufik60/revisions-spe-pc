# Outils de maintenance (PC Lab v2)

Avant chaque mise en ligne :

1. `python3 v2/outils/verifier.py` : ouvre les 32 pages du site (élève et prof) avec une classe fictive
   et signale toute erreur. Ajouter `--captures /tmp/captures` pour obtenir des captures en mode clair et sombre.
2. `python3 v2/outils/version.py` : change le numéro de version, pour que les téléphones
   rechargent la nouvelle version au lieu de garder l'ancienne en mémoire.

Les pages `test_prof.html` et `test_eleve.html` utilisent `tests/faux_supabase.js` :
données inventées, aucune connexion à la vraie base.
