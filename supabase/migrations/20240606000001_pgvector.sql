-- Enable pgvector
create extension if not exists vector;

-- Repository Embeddings Table
create table repository_embeddings (
  id uuid primary key default gen_random_uuid(),
  repository_id uuid references repositories(id) on delete cascade,
  file_path text not null,
  content text not null,
  embedding vector(1536), -- Match model dimensions (OpenAI text-embedding-3-small)
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

-- Index for similarity search
create index on repository_embeddings using ivfflat (embedding vector_cosine_ops);

-- Search function (RPC)
create or replace function match_repository_code (
  query_embedding vector(1536),
  match_threshold float,
  match_count int,
  repo_id uuid
)
returns table (
  id uuid,
  file_path text,
  content text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    re.id,
    re.file_path,
    re.content,
    1 - (re.embedding <=> query_embedding) as similarity
  from repository_embeddings re
  where re.repository_id = repo_id
    and 1 - (re.embedding <=> query_embedding) > match_threshold
  order by re.embedding <=> query_embedding
  limit match_count;
end;
$$;
