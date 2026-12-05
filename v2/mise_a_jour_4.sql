-- PC Lab v2 · mise à jour 4 : le professeur peut masquer « Consulter les cartes » pour sa classe
-- À coller une seule fois dans Supabase > SQL Editor, puis « Run ».
-- Ne touche ni aux cartes ni à la progression des élèves.

alter table classes add column if not exists consulter boolean not null default true;
