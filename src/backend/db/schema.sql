-- Enable the pgvector extension
create extension if not exists vector;

-- Create diseases table
create table if not exists diseases (
    id bigint primary key generated always as identity,
    name text not null,
    symptoms text not null,
    treatment text not null,
    embedding vector(1536)  -- Dimension for OpenAI's text-embedding-ada-002
);

-- Create history table
create table if not exists history (
    id bigint primary key generated always as identity,
    user_input text not null,
    diagnosis text not null,
    created_at timestamptz default now()
);

-- Create function for similarity search
create or replace function match_diseases (
    query_embedding vector(1536),
    match_threshold float,
    match_count int
)
returns table (
    id bigint,
    name text,
    symptoms text,
    treatment text,
    similarity float
)
language plpgsql
as $$
begin
    return query
    select
        diseases.id,
        diseases.name,
        diseases.symptoms,
        diseases.treatment,
        1 - (diseases.embedding <=> query_embedding) as similarity
    from diseases
    where 1 - (diseases.embedding <=> query_embedding) > match_threshold
    order by diseases.embedding <=> query_embedding
    limit match_count;
end;
$$;