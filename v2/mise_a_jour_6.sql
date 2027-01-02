-- PC Lab v2 · mise à jour 6 : le suivi des QCM en direct
-- À coller une seule fois dans Supabase > SQL Editor, puis « Run ». La relancer est sans danger.
-- Ce script AJOUTE une table et une fonction. Il ne modifie ni les comptes, ni les cartes, ni les essais déjà enregistrés.
-- Données gardées : où en est l'élève (nombre de questions faites et justes). Jamais la réponse qu'il a choisie.

create table if not exists qcm_cours (
  id          uuid primary key,              -- le même que celui de l'essai quand la série est finie
  eleve_id    uuid not null references eleves(id) on delete cascade,
  genre       text not null check (genre in ('serie', 'melange', 'retravail')),
  slug        text,                          -- vide pour un QCM mélangé
  serie       smallint check (serie between 1 and 20),
  chapitre    smallint check (chapitre between 1 and 99),   -- vide si plusieurs chapitres sont mélangés
  fait        smallint not null,
  ok          smallint not null,
  n           smallint not null check (n between 1 and 20 and fait between 1 and n and ok between 0 and fait),
  commence_le timestamptz not null default now(),
  maj_le      timestamptz not null default now()
);
create index if not exists qcm_cours_eleve on qcm_cours (eleve_id, maj_le);

alter table qcm_cours enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'qcm_cours' and policyname = 'qcm_cours_lecture') then
    create policy qcm_cours_lecture on qcm_cours for select to authenticated
      using (eleve_id = current_eleve_id() or est_prof_de(classe_de_eleve(eleve_id)));
  end if;
end $$;
revoke all on qcm_cours from anon, authenticated;
grant select on qcm_cours to authenticated;

-- p_age : depuis combien de secondes la dernière réponse a été donnée (0 si elle est envoyée tout de suite)
create or replace function enregistrer_qcm_cours(p_id uuid, p_genre text, p_slug text, p_serie int, p_chapitre int, p_fait int, p_ok int, p_n int, p_age int default 0)
returns void
language plpgsql security definer set search_path = public as $$
declare
  e uuid := current_eleve_id();
  d timestamptz := now() - make_interval(secs => least(greatest(coalesce(p_age, 0), 0), 5184000));
begin
  if e is null then raise exception 'Réservé aux élèves connectés'; end if;
  if p_id is null or p_slug !~ '^ch\d{1,2}-[a-z0-9-]{1,60}$' then raise exception 'Suivi invalide'; end if;
  insert into qcm_cours as t (id, eleve_id, genre, slug, serie, chapitre, fait, ok, n, commence_le, maj_le)
  values (p_id, e, p_genre, p_slug, p_serie, p_chapitre, p_fait, p_ok, p_n, d, d)
  on conflict (id) do update set fait = excluded.fait, ok = excluded.ok, maj_le = excluded.maj_le
   where t.eleve_id = excluded.eleve_id and excluded.fait > t.fait;   -- un envoi en retard ne fait jamais reculer
end $$;
revoke all on function enregistrer_qcm_cours(uuid, text, text, int, int, int, int, int, int) from public, anon;
grant execute on function enregistrer_qcm_cours(uuid, text, text, int, int, int, int, int, int) to authenticated;

notify pgrst, 'reload schema';

select (select count(*) from qcm_essais) as essais_qcm, (select count(*) from qcm_cours) as suivis, 'Suivi en direct activé' as resultat;
