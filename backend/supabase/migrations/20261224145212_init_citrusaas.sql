-- CitruSaaS initial schema, matching backend/prisma/schema.prisma.
-- Tables: users, projects, "File", templates.
-- Row Level Security is enabled with no policies: the publishable/anon key
-- cannot read or write these tables. The backend connects with the
-- database connection / secret key, which bypasses RLS.

create type "FileType" as enum ('FILE', 'FOLDER');

create table public.users (
    id uuid primary key default gen_random_uuid(),
    email text not null unique,
    username text not null unique,
    password text not null,
    "isPremium" boolean not null default false,
    created_at timestamp(3) not null default current_timestamp
);

create table public.projects (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    description text,
    framework text,
    privacy text,
    "userId" uuid references public.users (id) on delete set null on update cascade,
    created_at timestamp(3) not null default current_timestamp
);

create table public."File" (
    id text primary key,
    name text not null,
    path text not null,
    type "FileType" not null,
    content text not null default '',
    "projectId" uuid not null references public.projects (id) on delete restrict on update cascade,
    "parentId" text,
    "createdAt" timestamp(3) not null default current_timestamp
);

create table public.templates (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    type text not null,
    path text not null,
    description text,
    created_at timestamp(3) not null default current_timestamp
);

alter table public.users enable row level security;
alter table public.projects enable row level security;
alter table public."File" enable row level security;
alter table public.templates enable row level security;
