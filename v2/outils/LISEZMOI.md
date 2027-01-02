# Outils de maintenance (PC Lab v2)

Avant chaque mise en ligne :

1. `python3 v2/outils/verifier.py` : ouvre toutes les pages du site (élève et prof, flashcards et QCM) avec une classe fictive
   et signale toute erreur. Ajouter `--captures /tmp/captures` pour obtenir des captures en mode clair et sombre.
2. `python3 v2/outils/version.py` : change le numéro de version, pour que les téléphones
   rechargent la nouvelle version au lieu de garder l'ancienne en mémoire.

QCM : les questions sont dans `contenu/qcm-ch1.json`, `qcm-ch3.json`, `qcm-ch4.json`, `qcm-ch6.json`, `qcm-ch7.json`,
`qcm-ch8.json` ; pour ajouter un chapitre, déposer son fichier et compléter `QCM_FICHIERS` au début de `qcm.js`
(et `QCM_SERIES` si le QCM n'a pas 4 séries). Ne jamais changer l'identifiant d'une question
déjà en ligne : les essais des élèves y font référence.

Les pages `test_prof.html` et `test_eleve.html` utilisent `tests/faux_supabase.js` :
données inventées, aucune connexion à la vraie base.

- `mise_a_jour_6.sql` : suivi des QCM en direct (table `qcm_cours`, page « QCM en direct » du professeur). Sans ce script, le site marche comme avant.