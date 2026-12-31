-- PC Lab v2 · mise à jour 5 : les QCM (essais et temps de travail des élèves)
-- À coller une seule fois dans Supabase > SQL Editor, puis « Run ». La relancer est sans danger.
-- Ce script AJOUTE deux tables et leurs fonctions, et fait compter les QCM dans les séances.
-- Il ne modifie ni les comptes, ni les cartes, ni la progression des élèves.
-- Les QCM apparaissent sur le site dès qu'il a été lancé.

-- ---------------------------------------------------------------- 1. Les essais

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

-- ---------------------------------------------------------------- 2. Le temps de travail
create table if not exists qcm_temps (
  id        uuid primary key,               -- une ligne par séance de travail et par chapitre, complétée au fil des questions
  eleve_id  uuid not null references eleves(id) on delete cascade,
  chapitre  smallint not null check (chapitre between 1 and 99),
  secondes  int not null check (secondes >= 0),
  questions int not null check (questions >= 0),
  fait_le   timestamptz not null default now()
);
create index if not exists qcm_temps_eleve on qcm_temps (eleve_id, fait_le);
alter table qcm_temps enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'qcm_temps' and policyname = 'qcm_temps_lecture') then
    create policy qcm_temps_lecture on qcm_temps for select to authenticated
      using (eleve_id = current_eleve_id() or est_prof_de(classe_de_eleve(eleve_id)));
  end if;
end $$;
revoke all on qcm_temps from anon, authenticated;
grant select on qcm_temps to authenticated;

-- Renvoyer la même séance ne compte pas double : on garde le plus grand temps. 4 minutes au plus par question.
create or replace function enregistrer_temps_qcm(p_id uuid, p_chapitre int, p_secondes int, p_questions int, p_age int default 0)
returns void
language plpgsql security definer set search_path = public as $$
declare e uuid := current_eleve_id();
begin
  if e is null then raise exception 'Réservé aux élèves connectés'; end if;
  if p_id is null or p_chapitre not between 1 and 99 or p_questions not between 1 and 200 or p_secondes is null then raise exception 'Temps invalide'; end if;
  insert into qcm_temps as t (id, eleve_id, chapitre, secondes, questions, fait_le)
  values (p_id, e, p_chapitre, least(greatest(p_secondes, 0), p_questions * 240), p_questions,
          now() - make_interval(secs => least(greatest(coalesce(p_age, 0), 0), 5184000)))
  on conflict (id) do update
     set secondes = greatest(t.secondes, excluded.secondes), questions = greatest(t.questions, excluded.questions), fait_le = greatest(t.fait_le, excluded.fait_le)
   where t.eleve_id = excluded.eleve_id;
end $$;

-- Temps passé sur les QCM, par élève, jour et chapitre (le temps des flashcards reste dans prof_activite)
create or replace function prof_temps_qcm(p_classe uuid)
returns table (eleve_id uuid, jour date, chapitre int, secondes int, questions int, derniere timestamptz)
language sql stable security definer set search_path = public as $$
  select t.eleve_id, (t.fait_le at time zone 'Europe/Paris')::date, t.chapitre::int, sum(t.secondes)::int, sum(t.questions)::int, max(t.fait_le)
    from qcm_temps t join eleves e on e.id = t.eleve_id
   where e.classe_id = p_classe and est_prof_de(p_classe)
   group by 1, 2, 3;
$$;
revoke all on function enregistrer_temps_qcm(uuid, int, int, int, int), prof_temps_qcm(uuid) from public, anon;
grant execute on function enregistrer_temps_qcm(uuid, int, int, int, int), prof_temps_qcm(uuid) to authenticated;

-- ---------------------------------------------------------------- 3. Les séances
-- Une séance = un jour avec au moins 5 réponses : flashcards et questions de QCM comptent ensemble.
create or replace function seances_semaine() returns integer
language sql stable security definer set search_path = public as $$
  select count(*)::int from (
    select d from (
      select (cree_le at time zone 'Europe/Paris')::date as d, 1 as n from carte_reponses where eleve_id = current_eleve_id()
      union all
      select (fait_le at time zone 'Europe/Paris')::date, questions from qcm_temps where eleve_id = current_eleve_id()) x
     where d >= date_trunc('week', now() at time zone 'Europe/Paris')::date
     group by d having sum(n) >= 5) j;
$$;

create or replace function prof_eleves(p_classe uuid)
returns table (eleve_id uuid, identifiant text, prenom text, actif boolean, derniere timestamptz,
               jours_7 int, s0 int, s1 int, s2 int, s3 int, vues int, acquises int, a_consolider int)
language sql stable security definer set search_path = public as $$
  with lundi as (select date_trunc('week', now() at time zone 'Europe/Paris')::date as l,
                        (now() at time zone 'Europe/Paris')::date as a),
  jours as (
    select x.eleve_id, x.d, sum(x.n) as n from (
      select r.eleve_id, (r.cree_le at time zone 'Europe/Paris')::date as d, 1 as n
        from carte_reponses r join eleves e on e.id = r.eleve_id
       where e.classe_id = p_classe and r.cree_le > now() - interval '36 days'
      union all
      select t.eleve_id, (t.fait_le at time zone 'Europe/Paris')::date, t.questions
        from qcm_temps t join eleves e on e.id = t.eleve_id
       where e.classe_id = p_classe and t.fait_le > now() - interval '36 days') x
     group by 1, 2)
  select e.id, e.identifiant, e.prenom, e.actif,
    greatest((select max(cree_le) from carte_reponses r where r.eleve_id = e.id), (select max(fait_le) from qcm_temps t where t.eleve_id = e.id)),
    (select count(*) from jours j, lundi where j.eleve_id = e.id and j.d > a - 7)::int,
    (select count(*) from jours j, lundi where j.eleve_id = e.id and j.n >= 5 and j.d >= l)::int,
    (select count(*) from jours j, lundi where j.eleve_id = e.id and j.n >= 5 and j.d >= l - 7  and j.d < l)::int,
    (select count(*) from jours j, lundi where j.eleve_id = e.id and j.n >= 5 and j.d >= l - 14 and j.d < l - 7)::int,
    (select count(*) from jours j, lundi where j.eleve_id = e.id and j.n >= 5 and j.d >= l - 21 and j.d < l - 14)::int,
    (select count(*) from carte_suivi s where s.eleve_id = e.id)::int,
    (select count(*) from carte_suivi s where s.eleve_id = e.id and s.boite >= 4 and not s.a_consolider)::int,
    (select count(*) from carte_suivi s where s.eleve_id = e.id and (s.a_consolider or s.boite <= 1))::int
  from eleves e
  where e.classe_id = p_classe and est_prof_de(p_classe)
  order by e.identifiant;
$$;

notify pgrst, 'reload schema';

-- Contrôle : s'affiche en bas après « Run ». Les deux premiers nombres sont le travail des élèves, intact.
select (select count(*) from carte_suivi)    as cartes_suivies,
       (select count(*) from carte_reponses) as reponses_flashcards,
       (select count(*) from qcm_essais)     as essais_qcm,
       'QCM activés'                         as resultat;
