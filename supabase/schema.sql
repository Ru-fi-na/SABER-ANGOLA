-- ============================================================================
-- SABER ANGOLA — Schema Completo PostgreSQL + Row Level Security (Supabase)
-- ============================================================================
-- Execute este script no SQL Editor do seu projeto Supabase:
-- https://supabase.com/dashboard/project/yshemqagxhtqhbrcekjp/sql/new
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Função auxiliar para atualizar updated_at automaticamente
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. PERFIS DOS ALUNOS
-- ----------------------------------------------------------------------------
create table if not exists public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null check (char_length(trim(nome)) >= 2),
  email text not null unique,
  classe_preferida smallint check (classe_preferida between 1 and 12),
  papel text not null default 'student' check (papel in ('student', 'teacher', 'admin')),
  ultimo_acesso jsonb,
  historico_limpo_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_perfis_updated_at on public.perfis;
create trigger trg_perfis_updated_at
  before update on public.perfis
  for each row execute function public.set_updated_at();

-- Impede que um aluno altere o próprio papel (privilege escalation protection)
create or replace function public.protect_perfil_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() = 'authenticated' and new.papel is distinct from old.papel then
    new.papel := old.papel;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_perfil_role on public.perfis;
create trigger trg_protect_perfil_role
  before update on public.perfis
  for each row execute function public.protect_perfil_role();

-- Cria perfil automaticamente quando um utilizador se regista no Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nome text;
  v_classe smallint;
begin
  v_nome := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'nome'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(new.email, 'Estudante'), '@', 1)
  );

  if (new.raw_user_meta_data ->> 'classe_preferida') ~ '^\d+$' then
    v_classe := (new.raw_user_meta_data ->> 'classe_preferida')::smallint;
    if v_classe < 1 or v_classe > 12 then
      v_classe := null;
    end if;
  else
    v_classe := null;
  end if;

  insert into public.perfis (id, nome, email, classe_preferida, papel)
  values (new.id, left(v_nome, 80), lower(coalesce(new.email, '')), v_classe, 'student')
  on conflict (id) do update
    set email = excluded.email,
        nome = coalesce(nullif(public.perfis.nome, ''), excluded.nome);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. CLASSES E DISCIPLINAS
-- ----------------------------------------------------------------------------
create table if not exists public.classes (
  id smallint primary key check (id between 1 and 12),
  label text not null,
  ciclo text not null check (ciclo in ('primario', 'ciclo1', 'ciclo2')),
  ciclo_label text not null,
  resumo text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.disciplinas (
  id text primary key,
  classe_id smallint not null references public.classes(id) on delete cascade,
  nome text not null,
  area text,
  descricao text not null,
  ordem smallint not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_disciplinas_classe on public.disciplinas (classe_id, ordem);

-- ----------------------------------------------------------------------------
-- 3. CONTEÚDOS ESCOLARES
-- ----------------------------------------------------------------------------
create table if not exists public.conteudos_escolares (
  id text primary key,
  classe_id smallint not null references public.classes(id) on delete cascade,
  disciplina_id text not null references public.disciplinas(id) on delete cascade,
  trimestre smallint not null check (trimestre in (1, 2, 3)),
  titulo text not null,
  resumo text not null,
  duracao_minutos integer not null default 15,
  objetivo text not null,
  objetivos jsonb not null default '[]'::jsonb,
  conceitos jsonb not null default '[]'::jsonb,
  explicacao jsonb not null default '[]'::jsonb,
  pontos_chave jsonb not null default '[]'::jsonb,
  exemplos_resolvidos jsonb not null default '[]'::jsonb,
  estado_revisao text not null default 'aprovado' check (estado_revisao in ('aprovado', 'em_revisao', 'rascunho')),
  revisto_por text,
  revisto_em timestamptz,
  notas_revisao text,
  is_custom boolean not null default false,
  eliminado boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_conteudos_disciplina_trimestre
  on public.conteudos_escolares (classe_id, disciplina_id, trimestre);

drop trigger if exists trg_conteudos_updated_at on public.conteudos_escolares;
create trigger trg_conteudos_updated_at
  before update on public.conteudos_escolares
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. PROVAS E PERGUNTAS
-- ----------------------------------------------------------------------------
create table if not exists public.provas (
  id text primary key,
  classe_id smallint not null references public.classes(id) on delete cascade,
  disciplina_id text not null references public.disciplinas(id) on delete cascade,
  conteudo_id text references public.conteudos_escolares(id) on delete set null,
  trimestre smallint check (trimestre in (1, 2, 3)),
  escopo text not null check (escopo in ('materia', 'disciplina')),
  titulo text not null,
  total_perguntas integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_provas_classe_disciplina
  on public.provas (classe_id, disciplina_id);

create table if not exists public.perguntas (
  id text primary key,
  prova_id text references public.provas(id) on delete set null,
  classe_id smallint not null references public.classes(id) on delete cascade,
  disciplina_id text not null references public.disciplinas(id) on delete cascade,
  conteudo_id text references public.conteudos_escolares(id) on delete cascade,
  trimestre smallint not null check (trimestre in (1, 2, 3)),
  tipo text not null default 'exercicio' check (tipo in ('exercicio', 'prova_final')),
  enunciado text not null,
  opcoes jsonb not null,
  indice_correto smallint not null check (indice_correto >= 0),
  explicacao text not null,
  dificuldade text not null default 'medio' check (dificuldade in ('facil', 'medio', 'dificil')),
  competencia text not null default 'compreensao' check (competencia in ('compreensao', 'aplicacao', 'analise')),
  conceito_tag text,
  created_at timestamptz not null default now()
);

create index if not exists idx_perguntas_conteudo
  on public.perguntas (conteudo_id, tipo);

-- ----------------------------------------------------------------------------
-- 5. ESTADO DAS MATÉRIAS POR ALUNO (concluídas, guardadas, anotações)
-- ----------------------------------------------------------------------------
create table if not exists public.aulas_aluno_estado (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  conteudo_id text not null,
  concluida boolean not null default false,
  guardada boolean not null default false,
  anotacao text not null default '',
  concluida_em timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, conteudo_id)
);

create index if not exists idx_aulas_aluno_user on public.aulas_aluno_estado (user_id);

drop trigger if exists trg_aulas_aluno_updated_at on public.aulas_aluno_estado;
create trigger trg_aulas_aluno_updated_at
  before update on public.aulas_aluno_estado
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. RESULTADOS E NOTAS DAS PROVAS
-- ----------------------------------------------------------------------------
create table if not exists public.resultados (
  id uuid primary key default gen_random_uuid(),
  client_record_id text,
  user_id uuid not null references auth.users(id) on delete cascade,
  prova_id text references public.provas(id) on delete set null,
  classe_id smallint not null check (classe_id between 1 and 12),
  disciplina_id text not null,
  disciplina_nome text not null,
  trimestre smallint check (trimestre in (1, 2, 3)),
  conteudo_id text,
  conteudo_titulo text,
  escopo text not null default 'materia' check (escopo in ('materia', 'disciplina')),
  acertos integer not null check (acertos >= 0),
  total_questoes integer not null check (total_questoes > 0),
  percentagem smallint not null check (percentagem between 0 and 100),
  nota_20 numeric(4,1) not null check (nota_20 between 0 and 20),
  conceitos_fracos jsonb not null default '[]'::jsonb,
  realizada_em timestamptz not null default now(),
  unique (user_id, client_record_id)
);

create index if not exists idx_resultados_user_data
  on public.resultados (user_id, realizada_em desc);

create table if not exists public.notas (
  id uuid primary key default gen_random_uuid(),
  resultado_id uuid not null references public.resultados(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  classe_id smallint not null check (classe_id between 1 and 12),
  disciplina_id text not null,
  disciplina_nome text not null,
  trimestre smallint check (trimestre in (1, 2, 3)),
  nota_percentagem smallint not null check (nota_percentagem between 0 and 100),
  nota_20 numeric(4,1) not null check (nota_20 between 0 and 20),
  estado text not null check (estado in ('Excelente', 'Bom', 'Suficiente', 'Precisa reforço')),
  registada_em timestamptz not null default now(),
  unique (resultado_id)
);

create index if not exists idx_notas_user_data
  on public.notas (user_id, registada_em desc);

-- ----------------------------------------------------------------------------
-- 7. RESPOSTAS DOS ALUNOS (exercícios e provas)
-- ----------------------------------------------------------------------------
create table if not exists public.respostas_alunos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pergunta_id text not null,
  prova_id text references public.provas(id) on delete set null,
  resultado_id uuid references public.resultados(id) on delete set null,
  classe_id smallint not null check (classe_id between 1 and 12),
  disciplina_id text not null,
  disciplina_nome text not null default '',
  trimestre smallint not null check (trimestre in (1, 2, 3)),
  conteudo_id text not null,
  conteudo_titulo text not null default '',
  opcao_escolhida smallint,
  correta boolean not null,
  dificuldade text not null default 'medio' check (dificuldade in ('facil', 'medio', 'dificil')),
  competencia text not null default 'compreensao' check (competencia in ('compreensao', 'aplicacao', 'analise')),
  conceito_tag text not null default '',
  origem text not null default 'exercicio' check (origem in ('exercicio', 'prova')),
  respondida_em timestamptz not null default now()
);

create index if not exists idx_respostas_user_pergunta
  on public.respostas_alunos (user_id, pergunta_id, respondida_em desc);

create index if not exists idx_respostas_user_disciplina
  on public.respostas_alunos (user_id, classe_id, disciplina_id, trimestre);

-- ----------------------------------------------------------------------------
-- 8. HISTÓRICO DE APRENDIZAGEM
-- ----------------------------------------------------------------------------
create table if not exists public.historico_aprendizagem (
  id uuid primary key default gen_random_uuid(),
  client_entry_id text,
  user_id uuid not null references auth.users(id) on delete cascade,
  tipo text not null check (tipo in ('lesson', 'completed', 'assessment', 'ai')),
  titulo text not null,
  subtitulo text not null,
  detalhe text,
  classe_id smallint check (classe_id between 1 and 12),
  disciplina_id text,
  conteudo_id text,
  iniciar_quiz boolean not null default false,
  criado_em timestamptz not null default now()
);

create index if not exists idx_historico_user_data
  on public.historico_aprendizagem (user_id, criado_em desc);

-- ----------------------------------------------------------------------------
-- 9. PROGRESSO POR DISCIPLINA E TRIMESTRE (agregado automático por aluno)
-- ----------------------------------------------------------------------------
create table if not exists public.progresso_disciplina_trimestre (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  classe_id smallint not null check (classe_id between 1 and 12),
  disciplina_id text not null,
  disciplina_nome text not null default '',
  trimestre smallint not null check (trimestre in (1, 2, 3)),
  aulas_concluidas integer not null default 0,
  total_aulas integer not null default 0,
  provas_realizadas integer not null default 0,
  media_provas_pct numeric(5,2),
  exercicios_respondidos integer not null default 0,
  exercicios_corretos integer not null default 0,
  tem_dificuldade boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, classe_id, disciplina_id, trimestre)
);

create index if not exists idx_progresso_dt_user
  on public.progresso_disciplina_trimestre (user_id, classe_id, disciplina_id);

-- ----------------------------------------------------------------------------
-- 10. HISTÓRICO DO QUIZ ANGOLANO
-- ----------------------------------------------------------------------------
create table if not exists public.historico_quiz_angolano (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  categoria text not null,
  dificuldade text not null,
  pontuacao integer not null default 0,
  acertos integer not null default 0,
  erros integer not null default 0,
  total_perguntas integer not null check (total_perguntas > 0),
  aproveitamento_pct smallint not null check (aproveitamento_pct between 0 and 100),
  detalhes jsonb not null default '[]'::jsonb,
  realizado_em timestamptz not null default now()
);

create index if not exists idx_quiz_angolano_user_data
  on public.historico_quiz_angolano (user_id, realizado_em desc);

-- ----------------------------------------------------------------------------
-- TRIGGER AUTOMÁTICO: ao gravar um resultado, cria a nota e atualiza progresso
-- ----------------------------------------------------------------------------
create or replace function public.sync_nota_and_progresso_on_resultado()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_estado text;
  v_trimestre smallint;
  v_count integer;
  v_avg numeric(5,2);
begin
  if new.percentagem >= 80 then
    v_estado := 'Excelente';
  elsif new.percentagem >= 65 then
    v_estado := 'Bom';
  elsif new.percentagem >= 50 then
    v_estado := 'Suficiente';
  else
    v_estado := 'Precisa reforço';
  end if;

  insert into public.notas (
    resultado_id,
    user_id,
    classe_id,
    disciplina_id,
    disciplina_nome,
    trimestre,
    nota_percentagem,
    nota_20,
    estado,
    registada_em
  )
  values (
    new.id,
    new.user_id,
    new.classe_id,
    new.disciplina_id,
    new.disciplina_nome,
    new.trimestre,
    new.percentagem,
    new.nota_20,
    v_estado,
    new.realizada_em
  )
  on conflict (resultado_id) do update
    set nota_percentagem = excluded.nota_percentagem,
        nota_20 = excluded.nota_20,
        estado = excluded.estado;

  v_trimestre := coalesce(new.trimestre, 1);

  select count(*), round(avg(percentagem)::numeric, 2)
    into v_count, v_avg
    from public.resultados
   where user_id = new.user_id
     and classe_id = new.classe_id
     and disciplina_id = new.disciplina_id
     and coalesce(trimestre, 1) = v_trimestre;

  insert into public.progresso_disciplina_trimestre (
    user_id,
    classe_id,
    disciplina_id,
    disciplina_nome,
    trimestre,
    provas_realizadas,
    media_provas_pct,
    tem_dificuldade,
    updated_at
  )
  values (
    new.user_id,
    new.classe_id,
    new.disciplina_id,
    new.disciplina_nome,
    v_trimestre,
    coalesce(v_count, 1),
    v_avg,
    coalesce(v_avg < 60, false),
    now()
  )
  on conflict (user_id, classe_id, disciplina_id, trimestre) do update
    set disciplina_nome = excluded.disciplina_nome,
        provas_realizadas = excluded.provas_realizadas,
        media_provas_pct = excluded.media_provas_pct,
        tem_dificuldade = coalesce(excluded.media_provas_pct < 60, false),
        updated_at = now();

  return new;
end;
$$;

drop trigger if exists trg_sync_nota_on_resultado on public.resultados;
create trigger trg_sync_nota_on_resultado
  after insert on public.resultados
  for each row execute function public.sync_nota_and_progresso_on_resultado();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) — ISOLAMENTO ESTRITO POR ALUNO
-- ============================================================================
alter table public.perfis enable row level security;
alter table public.classes enable row level security;
alter table public.disciplinas enable row level security;
alter table public.conteudos_escolares enable row level security;
alter table public.provas enable row level security;
alter table public.perguntas enable row level security;
alter table public.aulas_aluno_estado enable row level security;
alter table public.resultados enable row level security;
alter table public.notas enable row level security;
alter table public.respostas_alunos enable row level security;
alter table public.historico_aprendizagem enable row level security;
alter table public.progresso_disciplina_trimestre enable row level security;
alter table public.historico_quiz_angolano enable row level security;

-- Políticas de leitura curricular para utilizadores autenticados
drop policy if exists "classes_read_authenticated" on public.classes;
create policy "classes_read_authenticated"
  on public.classes for select
  to authenticated
  using (true);

drop policy if exists "disciplinas_read_authenticated" on public.disciplinas;
create policy "disciplinas_read_authenticated"
  on public.disciplinas for select
  to authenticated
  using (true);

drop policy if exists "conteudos_read_approved_or_reviewer" on public.conteudos_escolares;
create policy "conteudos_read_approved_or_reviewer"
  on public.conteudos_escolares for select
  to authenticated
  using (
    (eliminado = false and estado_revisao = 'aprovado')
    or exists (
      select 1 from public.perfis p
       where p.id = auth.uid() and p.papel in ('teacher', 'admin')
    )
  );

drop policy if exists "provas_read_authenticated" on public.provas;
create policy "provas_read_authenticated"
  on public.provas for select
  to authenticated
  using (true);

drop policy if exists "perguntas_read_authenticated" on public.perguntas;
create policy "perguntas_read_authenticated"
  on public.perguntas for select
  to authenticated
  using (true);

-- Políticas de isolamento por utilizador: perfis
drop policy if exists "perfis_select_own" on public.perfis;
create policy "perfis_select_own"
  on public.perfis for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "perfis_insert_own" on public.perfis;
create policy "perfis_insert_own"
  on public.perfis for insert
  to authenticated
  with check (auth.uid() = id and papel = 'student');

drop policy if exists "perfis_update_own" on public.perfis;
create policy "perfis_update_own"
  on public.perfis for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Políticas de isolamento por utilizador: aulas_aluno_estado
drop policy if exists "aulas_estado_select_own" on public.aulas_aluno_estado;
create policy "aulas_estado_select_own"
  on public.aulas_aluno_estado for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "aulas_estado_insert_own" on public.aulas_aluno_estado;
create policy "aulas_estado_insert_own"
  on public.aulas_aluno_estado for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "aulas_estado_update_own" on public.aulas_aluno_estado;
create policy "aulas_estado_update_own"
  on public.aulas_aluno_estado for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "aulas_estado_delete_own" on public.aulas_aluno_estado;
create policy "aulas_estado_delete_own"
  on public.aulas_aluno_estado for delete
  to authenticated
  using (auth.uid() = user_id);

-- Políticas de isolamento por utilizador: resultados
drop policy if exists "resultados_select_own" on public.resultados;
create policy "resultados_select_own"
  on public.resultados for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "resultados_insert_own" on public.resultados;
create policy "resultados_insert_own"
  on public.resultados for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "resultados_delete_own" on public.resultados;
create policy "resultados_delete_own"
  on public.resultados for delete
  to authenticated
  using (auth.uid() = user_id);

-- Políticas de isolamento por utilizador: notas
drop policy if exists "notas_select_own" on public.notas;
create policy "notas_select_own"
  on public.notas for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "notas_insert_own" on public.notas;
create policy "notas_insert_own"
  on public.notas for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "notas_delete_own" on public.notas;
create policy "notas_delete_own"
  on public.notas for delete
  to authenticated
  using (auth.uid() = user_id);

-- Políticas de isolamento por utilizador: respostas_alunos
drop policy if exists "respostas_select_own" on public.respostas_alunos;
create policy "respostas_select_own"
  on public.respostas_alunos for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "respostas_insert_own" on public.respostas_alunos;
create policy "respostas_insert_own"
  on public.respostas_alunos for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "respostas_delete_own" on public.respostas_alunos;
create policy "respostas_delete_own"
  on public.respostas_alunos for delete
  to authenticated
  using (auth.uid() = user_id);

-- Políticas de isolamento por utilizador: historico_aprendizagem
drop policy if exists "historico_select_own" on public.historico_aprendizagem;
create policy "historico_select_own"
  on public.historico_aprendizagem for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "historico_insert_own" on public.historico_aprendizagem;
create policy "historico_insert_own"
  on public.historico_aprendizagem for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "historico_delete_own" on public.historico_aprendizagem;
create policy "historico_delete_own"
  on public.historico_aprendizagem for delete
  to authenticated
  using (auth.uid() = user_id);

-- Políticas de isolamento por utilizador: progresso_disciplina_trimestre
drop policy if exists "progresso_dt_select_own" on public.progresso_disciplina_trimestre;
create policy "progresso_dt_select_own"
  on public.progresso_disciplina_trimestre for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "progresso_dt_insert_own" on public.progresso_disciplina_trimestre;
create policy "progresso_dt_insert_own"
  on public.progresso_disciplina_trimestre for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "progresso_dt_update_own" on public.progresso_disciplina_trimestre;
create policy "progresso_dt_update_own"
  on public.progresso_disciplina_trimestre for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "progresso_dt_delete_own" on public.progresso_disciplina_trimestre;
create policy "progresso_dt_delete_own"
  on public.progresso_disciplina_trimestre for delete
  to authenticated
  using (auth.uid() = user_id);

-- Políticas de isolamento por utilizador: historico_quiz_angolano
drop policy if exists "quiz_angolano_select_own" on public.historico_quiz_angolano;
create policy "quiz_angolano_select_own"
  on public.historico_quiz_angolano for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "quiz_angolano_insert_own" on public.historico_quiz_angolano;
create policy "quiz_angolano_insert_own"
  on public.historico_quiz_angolano for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "quiz_angolano_delete_own" on public.historico_quiz_angolano;
create policy "quiz_angolano_delete_own"
  on public.historico_quiz_angolano for delete
  to authenticated
  using (auth.uid() = user_id);
