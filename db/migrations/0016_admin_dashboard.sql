-- Owner dashboard: signup source tracking + email-marketing stats written by the email agent.
alter table public.signup_log add column if not exists source text;

-- One row per outbound marketing email. The email agent inserts on send and updates the timestamps as events arrive.
create table if not exists public.marketing_messages (
  id uuid primary key default gen_random_uuid(),
  campaign text not null default 'default',
  recipient_email text not null,
  recipient_domain text generated always as (lower(split_part(recipient_email, '@', 2))) stored,
  subject text,
  step int not null default 1,                 -- 1 = first email, 2+ = follow-ups
  status text not null default 'sent' check (status in ('queued','sent','bounced','failed')),
  sent_at timestamptz,
  bounced_at timestamptz,
  bounce_type text check (bounce_type in ('hard','soft')),
  replied_at timestamptz,
  reply_sentiment text check (reply_sentiment in ('positive','neutral','negative','auto')),
  opted_out_at timestamptz,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists marketing_messages_sent_idx on public.marketing_messages(sent_at desc);
create index if not exists marketing_messages_campaign_idx on public.marketing_messages(campaign, sent_at desc);
alter table public.marketing_messages enable row level security;
-- no policies: service role only (email agent and the admin dashboard)
