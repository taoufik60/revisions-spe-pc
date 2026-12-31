-- PC Lab v2 · mise à jour 5 : les QCM (essais des élèves)
-- À coller une seule fois dans Supabase > SQL Editor, puis « Run ». La relancer est sans danger.
-- Ce script AJOUTE une table et une fonction. Il ne modifie ni les comptes, ni les cartes,
-- ni la progression des élèves. Les QCM apparaissent sur le site dès qu'il a été lancé.

create table if not exists qcm_essais (
  id        uuid primary key,               -- choisi par l'appareil : un essai envoyé deux fois n'est compté qu'une fois
  eleve_id  uuid not null references eleves(id) on delete cascade,
  slug      text not null,                  -- ex. 'ch6-p1-kepler'
  serie     smallint not null check (serie between 1 and 20),
  ok        smallint not null,              -- nombre de bonnes réponses
  n         smallint not null check (n between 1 and 20 and ok between 0 and n),
  questions jsonb not null,                 -- [["ch6-q101", 2, 1], …] : question, version, 1 juste / 0 ratée
  fait_le   timestamptz not null default now()
);
create index if not exists qcm_essais_eleve on qcm_essais (eleve_id, slug, serie);

alter table qcm_essais enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'qcm_essais' and policyname = 'qcm_lecture') then
    create policy qcm_lecture on qcm_essais for select to authenticated
      using (eleve_id = current_eleve_id() or est_prof_de(classe_de_eleve(eleve_id)));
  end if;
end $$;
-- Aucune écriture directe : tout passe par enregistrer_qcm(), qui recompte le score.
revoke all on qcm_essais from anon, authenticated;
grant select on qcm_essais to authenticated;

-- p_age : depuis combien de secondes la série est finie (0 si elle est envoyée tout de suite)
create or replace function enregistrer_qcm(p_id uuid, p_slug text, p_serie int, p_questions jsonb, p_age int default 0)
returns void
language plpgsql security definer set search_path = public as $$
declare
  e  uuid := current_eleve_id();
  nb int;
  ok int;
begin
  if e is null then raise exception 'Réservé aux élèves connectés'; end if;
  if p_id is null or p_slug !~ '^ch\d{1,2}-[a-z0-9-]{1,60}$' or p_serie not between 1 and 20
     or jsonb_typeof(p_questions) <> 'array' or jsonb_array_length(p_questions) not between 1 and 20
     or pg_column_size(p_questions) > 4000 then
    raise exception 'Essai invalide';
  end if;
  select count(*), count(*) filter (where q ->> 2 = '1') into nb, ok from jsonb_array_elements(p_questions) q;
  insert into qcm_essais (id, eleve_id, slug, serie, ok, n, questions, fait_le)
  values (p_id, e, p_slug, p_serie, ok, nb, p_questions, now() - make_interval(secs => least(greatest(coalesce(p_age, 0), 0), 5184000)))
  on conflict (id) do nothing;
end $$;
revoke all on function enregistrer_qcm(uuid, text, int, jsonb, int) from public, anon;
grant execute on function enregistrer_qcm(uuid, text, int, jsonb, int) to authenticated;

notify pgrst, 'reload schema';

-- Contrôle : s'affiche en bas après « Run ». Les deux premiers nombres sont le travail des élèves, intact.
select (select count(*) from carte_suivi)    as cartes_suivies,
       (select count(*) from carte_reponses) as reponses_flashcards,
       (select count(*) from qcm_essais)     as essais_qcm,
       'QCM activés'                         as resultat;
