-- ============================================================================
-- CITÉMIND DATABASE SCHEMA
-- Based on docs/arquitectura-bd.md
-- ============================================================================

-- 1. EXTENSIONS
create extension if not exists vector;
create extension if not exists "uuid-ossp";
create extension if not exists pg_trgm;
create extension if not exists unaccent;

-- 2. ENUMS
create type message_role as enum ('user', 'assistant', 'system');

-- 3. TABLES

-- 3.1. Documents
create table public.documents (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  content text,
  summary text,
  word_count integer default 0,
  char_count integer default 0,
  is_processed boolean default false,
  is_favorite boolean default false,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  deleted_at timestamptz,
  constraint documents_title_length check (char_length(title) >= 1 and char_length(title) <= 255),
  constraint documents_content_length check (char_length(content) <= 100000)
);

-- 3.2. Document Embeddings
create table public.document_embeddings (
  id bigserial primary key,
  document_id bigint not null references public.documents(id) on delete cascade,
  content_chunk text not null,
  chunk_index integer not null default 0,
  embedding vector(768) not null,
  metadata jsonb default '{}'::jsonb,
  token_count integer,
  created_at timestamptz default now() not null,
  constraint embeddings_chunk_not_empty check (char_length(content_chunk) > 0),
  constraint embeddings_chunk_index_positive check (chunk_index >= 0)
);

-- 3.3. Tags
create table public.tags (
  id serial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text default '#6366f1',
  description text,
  created_at timestamptz default now() not null,
  constraint tags_name_unique unique (user_id, name),
  constraint tags_name_length check (char_length(name) >= 1 and char_length(name) <= 50),
  constraint tags_color_format check (color ~ '^#[0-9a-fA-F]{6}$')
);

-- 3.4. Document Tags (Pivot)
create table public.document_tags (
  document_id bigint not null references public.documents(id) on delete cascade,
  tag_id integer not null references public.tags(id) on delete cascade,
  created_at timestamptz default now() not null,
  primary key (document_id, tag_id)
);

-- 3.5. Chat Sessions
create table public.chat_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text default 'Nueva conversación',
  message_count integer default 0,
  total_tokens_used integer default 0,
  model text default 'gemini-1.5-flash',
  temperature float default 0.7,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  deleted_at timestamptz,
  constraint sessions_title_length check (char_length(title) <= 255),
  constraint sessions_temperature_range check (temperature >= 0 and temperature <= 2)
);

-- 3.6. Chat Messages
create table public.chat_messages (
  id uuid primary key default uuid_generate_v4(),
  session_id uuid not null references public.chat_sessions(id) on delete cascade,
  role message_role not null,
  content text not null,
  model text,
  tokens_used integer,
  latency_ms integer,
  created_at timestamptz default now() not null,
  constraint messages_content_not_empty check (char_length(content) > 0)
);

-- 3.7. Message Sources
create table public.message_sources (
  id uuid primary key default uuid_generate_v4(),
  message_id uuid not null references public.chat_messages(id) on delete cascade,
  embedding_id bigint not null references public.document_embeddings(id) on delete cascade,
  similarity float not null,
  rank integer not null,
  created_at timestamptz default now() not null,
  constraint sources_similarity_range check (similarity >= 0 and similarity <= 1),
  constraint sources_rank_positive check (rank > 0)
);

-- 3.8. User Settings
create table public.user_settings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  theme text default 'system' check (theme in ('light', 'dark', 'system')),
  language text default 'es' check (language in ('es', 'en')),
  default_model text default 'gemini-1.5-flash',
  default_temperature float default 0.7,
  embedding_model text default 'text-embedding-004',
  chunk_size integer default 1000,
  chunk_overlap integer default 200,
  max_documents integer default 100,
  max_chat_messages_per_day integer default 50,
  documents_count integer default 0,
  chat_messages_today integer default 0,
  last_reset_date date default current_date,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  constraint settings_user_unique unique (user_id),
  constraint settings_chunk_size_range check (chunk_size >= 100 and chunk_size <= 5000),
  constraint settings_chunk_overlap_valid check (chunk_overlap >= 0 and chunk_overlap < chunk_size)
);

-- 4. RLS POLICIES

-- Enable RLS
alter table public.documents enable row level security;
alter table public.document_embeddings enable row level security;
alter table public.tags enable row level security;
alter table public.document_tags enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;
alter table public.message_sources enable row level security;
alter table public.user_settings enable row level security;

-- Documents Policies
create policy "Users can view their own documents"
  on public.documents for select
  using (auth.uid() = user_id and deleted_at is null);

create policy "Users can insert their own documents"
  on public.documents for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own documents"
  on public.documents for update
  using (auth.uid() = user_id);

create policy "Users can delete their own documents"
  on public.documents for delete
  using (auth.uid() = user_id);

-- Document Embeddings Policies
create policy "Users can view embeddings of their documents"
  on public.document_embeddings for select
  using (
    exists (
      select 1 from public.documents d
      where d.id = document_id and d.user_id = auth.uid()
    )
  );

create policy "Users can insert embeddings for their documents"
  on public.document_embeddings for insert
  with check (
    exists (
      select 1 from public.documents d
      where d.id = document_id and d.user_id = auth.uid()
    )
  );

create policy "Users can delete embeddings of their documents"
  on public.document_embeddings for delete
  using (
    exists (
      select 1 from public.documents d
      where d.id = document_id and d.user_id = auth.uid()
    )
  );

-- Tags Policies
create policy "Users can manage their own tags"
  on public.tags for all
  using (auth.uid() = user_id);

-- Document Tags Policies
create policy "Users can manage tags on their documents"
  on public.document_tags for all
  using (
    exists (
      select 1 from public.documents d
      where d.id = document_id and d.user_id = auth.uid()
    )
  );

-- Chat Sessions Policies
create policy "Users can manage their own chat sessions"
  on public.chat_sessions for all
  using (auth.uid() = user_id);

-- Chat Messages Policies
create policy "Users can view messages of their sessions"
  on public.chat_messages for select
  using (
    exists (
      select 1 from public.chat_sessions s
      where s.id = session_id and s.user_id = auth.uid()
    )
  );

create policy "Users can insert messages to their sessions"
  on public.chat_messages for insert
  with check (
    exists (
      select 1 from public.chat_sessions s
      where s.id = session_id and s.user_id = auth.uid()
    )
  );

-- Message Sources Policies
create policy "Users can view sources of their messages"
  on public.message_sources for select
  using (
    exists (
      select 1 from public.chat_messages m
      join public.chat_sessions s on s.id = m.session_id
      where m.id = message_id and s.user_id = auth.uid()
    )
  );

create policy "Users can insert sources for their messages"
  on public.message_sources for insert
  with check (
    exists (
      select 1 from public.chat_messages m
      join public.chat_sessions s on s.id = m.session_id
      where m.id = message_id and s.user_id = auth.uid()
    )
  );

-- User Settings Policies
create policy "Users can manage their own settings"
  on public.user_settings for all
  using (auth.uid() = user_id);

-- 5. RPC FUNCTIONS

-- 5.1 match_documents
create or replace function public.match_documents (
  query_embedding vector(768),
  match_threshold float default 0.5,
  match_count int default 5,
  filter_user_id uuid default null
)
returns table (
  id bigint,
  document_id bigint,
  document_title text,
  content_chunk text,
  chunk_index integer,
  similarity float,
  metadata jsonb
)
language plpgsql stable security definer
set search_path = public
as $$
begin
  return query
  select
    de.id,
    de.document_id,
    d.title as document_title,
    de.content_chunk,
    de.chunk_index,
    (1 - (de.embedding <=> query_embedding))::float as similarity,
    de.metadata
  from public.document_embeddings de
  inner join public.documents d on d.id = de.document_id
  where 
    d.user_id = coalesce(filter_user_id, auth.uid())
    and d.deleted_at is null
    and (1 - (de.embedding <=> query_embedding)) > match_threshold
  order by de.embedding <=> query_embedding
  limit match_count;
end;
$$;

-- 5.2 hybrid_search
create or replace function public.hybrid_search (
  query_text text,
  query_embedding vector(768),
  match_count int default 5,
  semantic_weight float default 0.7,
  filter_user_id uuid default null
)
returns table (
  id bigint,
  document_id bigint,
  document_title text,
  content_chunk text,
  combined_score float,
  semantic_score float,
  text_score float
)
language plpgsql stable security definer
set search_path = public
as $$
begin
  return query
  with semantic_results as (
    select 
      de.id,
      de.document_id,
      de.content_chunk,
      (1 - (de.embedding <=> query_embedding)) as score
    from public.document_embeddings de
    inner join public.documents d on d.id = de.document_id
    where d.user_id = coalesce(filter_user_id, auth.uid())
      and d.deleted_at is null
  ),
  text_results as (
    select 
      de.id,
      ts_rank(
        to_tsvector('spanish', de.content_chunk),
        plainto_tsquery('spanish', query_text)
      ) as score
    from public.document_embeddings de
    inner join public.documents d on d.id = de.document_id
    where d.user_id = coalesce(filter_user_id, auth.uid())
      and d.deleted_at is null
      and to_tsvector('spanish', de.content_chunk) @@ plainto_tsquery('spanish', query_text)
  )
  select 
    sr.id,
    sr.document_id,
    d.title as document_title,
    sr.content_chunk,
    (sr.score * semantic_weight + coalesce(tr.score, 0) * (1 - semantic_weight))::float as combined_score,
    sr.score::float as semantic_score,
    coalesce(tr.score, 0)::float as text_score
  from semantic_results sr
  inner join public.documents d on d.id = sr.document_id
  left join text_results tr on tr.id = sr.id
  order by (sr.score * semantic_weight + coalesce(tr.score, 0) * (1 - semantic_weight)) desc
  limit match_count;
end;
$$;

-- 5.3 get_user_stats
create or replace function public.get_user_stats(target_user_id uuid default null)
returns json
language plpgsql stable security definer
set search_path = public
as $$
declare
  result json;
  uid uuid := coalesce(target_user_id, auth.uid());
begin
  select json_build_object(
    'total_documents', (
      select count(*) from public.documents 
      where user_id = uid and deleted_at is null
    ),
    'total_chunks', (
      select count(*) from public.document_embeddings de
      inner join public.documents d on d.id = de.document_id
      where d.user_id = uid and d.deleted_at is null
    ),
    'total_chat_sessions', (
      select count(*) from public.chat_sessions 
      where user_id = uid and deleted_at is null
    ),
    'total_chat_messages', (
      select count(*) from public.chat_messages m
      inner join public.chat_sessions s on s.id = m.session_id
      where s.user_id = uid and s.deleted_at is null
    ),
    'total_tags', (
      select count(*) from public.tags where user_id = uid
    ),
    'favorite_documents', (
      select count(*) from public.documents 
      where user_id = uid and is_favorite = true and deleted_at is null
    )
  ) into result;
  
  return result;
end;
$$;

-- 5.4 create_chat_with_message
create or replace function public.create_chat_with_message(
  message_content text,
  session_title text default null
)
returns json
language plpgsql security definer
set search_path = public
as $$
declare
  new_session_id uuid;
  new_message_id uuid;
  final_title text;
begin
  final_title := coalesce(
    session_title, 
    left(message_content, 50) || case when length(message_content) > 50 then '...' else '' end
  );
  
  insert into public.chat_sessions (user_id, title)
  values (auth.uid(), final_title)
  returning id into new_session_id;
  
  insert into public.chat_messages (session_id, role, content)
  values (new_session_id, 'user', message_content)
  returning id into new_message_id;
  
  return json_build_object(
    'session_id', new_session_id,
    'message_id', new_message_id,
    'title', final_title
  );
end;
$$;

-- 6. TRIGGERS

-- 6.1 handle_updated_at
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at
  before update on public.documents
  for each row execute function public.handle_updated_at();

create trigger set_updated_at
  before update on public.chat_sessions
  for each row execute function public.handle_updated_at();

create trigger set_updated_at
  before update on public.user_settings
  for each row execute function public.handle_updated_at();

-- 6.2 calculate_document_stats
create or replace function public.calculate_document_stats()
returns trigger
language plpgsql
as $$
begin
  if new.content is not null then
    new.word_count := array_length(regexp_split_to_array(trim(new.content), '\s+'), 1);
    new.char_count := length(new.content);
  else
    new.word_count := 0;
    new.char_count := 0;
  end if;
  return new;
end;
$$;

create trigger calculate_stats
  before insert or update of content on public.documents
  for each row execute function public.calculate_document_stats();

-- 6.3 increment_session_message_count
create or replace function public.increment_session_message_count()
returns trigger
language plpgsql security definer
as $$
begin
  update public.chat_sessions
  set 
    message_count = message_count + 1,
    total_tokens_used = total_tokens_used + coalesce(new.tokens_used, 0),
    updated_at = now()
  where id = new.session_id;
  return new;
end;
$$;

create trigger increment_message_count
  after insert on public.chat_messages
  for each row execute function public.increment_session_message_count();

-- 6.4 handle_new_user (User Settings)
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.user_settings (user_id)
  values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6.5 invalidate_embeddings_on_content_change
create or replace function public.invalidate_embeddings_on_content_change()
returns trigger
language plpgsql
as $$
begin
  if old.content is distinct from new.content then
    new.is_processed := false;
    delete from public.document_embeddings where document_id = new.id;
  end if;
  return new;
end;
$$;

create trigger invalidate_embeddings
  before update of content on public.documents
  for each row execute function public.invalidate_embeddings_on_content_change();

-- 7. INDEXES

-- Documents
create index idx_documents_user_id on public.documents(user_id) where deleted_at is null;
create index idx_documents_updated_at on public.documents(user_id, updated_at desc) where deleted_at is null;
create index idx_documents_favorites on public.documents(user_id) where is_favorite = true and deleted_at is null;
create index idx_documents_unprocessed on public.documents(id) where is_processed = false and deleted_at is null;
create index idx_documents_title_trgm on public.documents using gin (title gin_trgm_ops);

-- Embeddings
create index idx_embeddings_vector_hnsw on public.document_embeddings using hnsw (embedding vector_cosine_ops) with (m = 16, ef_construction = 64);
create index idx_embeddings_document_id on public.document_embeddings(document_id);
create index idx_embeddings_content_fts on public.document_embeddings using gin (to_tsvector('spanish', content_chunk));

-- Chat
create index idx_chat_sessions_user on public.chat_sessions(user_id, updated_at desc) where deleted_at is null;
create index idx_chat_messages_session on public.chat_messages(session_id, created_at);

-- Tags
create index idx_tags_user on public.tags(user_id);
create index idx_document_tags_lookup on public.document_tags(tag_id, document_id);

-- Configs
alter system set hnsw.ef_search = 40;
