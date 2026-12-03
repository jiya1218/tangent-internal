-- =========================================================================
-- TANGENTCORE B2B AGENCY GROWTH OS - SUPABASE SCHEMA & STRICT RLS
-- =========================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. PROJECTS (Multi-Client Agency Workspaces)
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  domain TEXT NOT NULL,
  name TEXT NOT NULL,
  brand_name TEXT,
  brand_tagline TEXT,
  brand_description TEXT,
  brand_voice TEXT DEFAULT 'Authoritative B2B',
  brand_colors JSONB DEFAULT '["#C7A15A", "#B87333", "#08090B"]'::jsonb,
  brand_logo_url TEXT,
  og_image_url TEXT,
  favicon_url TEXT,
  target_keywords TEXT[] DEFAULT '{}',
  competitors TEXT[] DEFAULT '{}',
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ensure columns exist if upgrading from earlier TangentCore schema
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS brand_tagline TEXT;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS brand_description TEXT;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS brand_voice TEXT DEFAULT 'Authoritative B2B';
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS brand_colors JSONB DEFAULT '["#C7A15A", "#B87333", "#08090B"]'::jsonb;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS brand_logo_url TEXT;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS og_image_url TEXT;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS favicon_url TEXT;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

-- 2. USER SUBSCRIPTIONS & WORKSPACE CREDITS
CREATE TABLE IF NOT EXISTS public.user_subscriptions (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  plan TEXT NOT NULL DEFAULT 'free', -- free, starter, growth, enterprise
  status TEXT NOT NULL DEFAULT 'active',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.workspace_credits (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  total_credits INTEGER NOT NULL DEFAULT 100,
  used_credits INTEGER NOT NULL DEFAULT 0,
  locked_credits INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.credit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- usage, refund, manual_adjustment, reset
  amount INTEGER NOT NULL,
  status TEXT NOT NULL, -- completed, locked, refunded
  description TEXT,
  content_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. AEO AUDITS, CRAWL RUNS & CRAWLED PAGES
CREATE TABLE IF NOT EXISTS public.aeo_audits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  overall_geo_score INT DEFAULT 0,
  schema_score INT DEFAULT 0,
  citation_score INT DEFAULT 0,
  entity_score INT DEFAULT 0,
  readability_score INT DEFAULT 0,
  audit_details JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.crawl_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, running, done, failed
  pages_found INTEGER NOT NULL DEFAULT 0,
  pages_crawled INTEGER NOT NULL DEFAULT 0,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.crawled_pages (
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  title TEXT,
  meta_desc TEXT,
  h1 TEXT,
  word_count INTEGER,
  status_code INTEGER,
  source TEXT,
  has_faq_schema BOOLEAN NOT NULL DEFAULT FALSE,
  has_howto BOOLEAN NOT NULL DEFAULT FALSE,
  schema_types TEXT[] NOT NULL DEFAULT '{}'::TEXT[],
  crawled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (project_id, url)
);

-- 4. AEO PROMPTS, PROMPT SCANS, CITATIONS, FANOUTS & CONTENT GAPS
CREATE TABLE IF NOT EXISTS public.aeo_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  topic TEXT NOT NULL DEFAULT 'General',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.prompt_scan_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  brand_name TEXT NOT NULL,
  models TEXT[] NOT NULL DEFAULT '{}'::TEXT[],
  status TEXT NOT NULL DEFAULT 'pending',
  total_prompts INTEGER NOT NULL DEFAULT 0,
  completed INTEGER NOT NULL DEFAULT 0,
  brand_mentioned_count INTEGER NOT NULL DEFAULT 0,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.prompt_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  prompt_text TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  model_name TEXT NOT NULL,
  brand_mentioned BOOLEAN DEFAULT FALSE,
  sentiment TEXT DEFAULT 'neutral',
  rank_position INT DEFAULT 0,
  ai_response_text TEXT,
  citations TEXT[] DEFAULT '{}',
  scanned_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.prompt_scan_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  prompt_id UUID REFERENCES public.aeo_prompts(id) ON DELETE CASCADE,
  prompt_text TEXT NOT NULL,
  model TEXT NOT NULL,
  response_text TEXT,
  brand_mentioned BOOLEAN NOT NULL DEFAULT FALSE,
  mention_position INTEGER,
  mention_context TEXT,
  mention_sentiment TEXT,
  mention_count INTEGER NOT NULL DEFAULT 0,
  competitors_mentioned TEXT[] NOT NULL DEFAULT '{}'::TEXT[],
  status TEXT NOT NULL DEFAULT 'success',
  error_message TEXT,
  latency_ms INTEGER NOT NULL DEFAULT 0,
  scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.citations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  source_url TEXT NOT NULL,
  target_url TEXT NOT NULL,
  model_name TEXT NOT NULL,
  citation_context TEXT,
  is_own_domain BOOLEAN DEFAULT FALSE,
  detected_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.aeo_citations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  query TEXT NOT NULL,
  cited_title TEXT NOT NULL,
  cited_url TEXT,
  position INTEGER,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.aeo_scan_schedules (
  project_id UUID PRIMARY KEY REFERENCES public.projects(id) ON DELETE CASCADE,
  week_day_utc INTEGER NOT NULL DEFAULT 1,
  hour_utc INTEGER NOT NULL DEFAULT 0,
  is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  last_run_at TIMESTAMPTZ,
  models TEXT[] NOT NULL DEFAULT '{"chatgpt", "gemini", "perplexity", "claude", "grok", "deepseek"}'::TEXT[]
);

CREATE TABLE IF NOT EXISTS public.aeo_analyses (
  project_id UUID PRIMARY KEY REFERENCES public.projects(id) ON DELETE CASCADE,
  overall_score INTEGER NOT NULL DEFAULT 0,
  website TEXT,
  brand_name TEXT,
  providers JSONB NOT NULL DEFAULT '[]'::jsonb,
  category_scores JSONB NOT NULL DEFAULT '[]'::jsonb,
  recommendations JSONB NOT NULL DEFAULT '[]'::jsonb,
  prompt_suggestions JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ai_referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  source TEXT NOT NULL,
  landing_path TEXT NOT NULL,
  sessions INTEGER NOT NULL DEFAULT 0,
  conversions INTEGER NOT NULL DEFAULT 0,
  event_date DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS public.query_fanouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  root_query TEXT NOT NULL,
  branch_query TEXT NOT NULL,
  engine TEXT NOT NULL,
  intent TEXT NOT NULL,
  score NUMERIC NOT NULL DEFAULT 0.5,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS query_fanouts_unique_idx ON public.query_fanouts (project_id, root_query, branch_query);

CREATE TABLE IF NOT EXISTS public.gap_analysis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  missing_prompt TEXT NOT NULL,
  competitor_domain TEXT NOT NULL,
  opportunity_score INT DEFAULT 50,
  suggested_content_brief TEXT,
  status TEXT DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.aeo_content_gaps (
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  prompt_text TEXT NOT NULL,
  topic TEXT NOT NULL,
  competitors TEXT[] NOT NULL DEFAULT '{}'::TEXT[],
  models TEXT[] NOT NULL DEFAULT '{}'::TEXT[],
  score NUMERIC NOT NULL DEFAULT 0,
  priority TEXT NOT NULL DEFAULT 'medium',
  content_exists BOOLEAN NOT NULL DEFAULT FALSE,
  brief_title TEXT NOT NULL,
  brief_outline JSONB NOT NULL DEFAULT '[]'::jsonb,
  scan_run_id UUID,
  miss_count INTEGER NOT NULL DEFAULT 1,
  last_detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (project_id, prompt_text)
);

-- 5. RANK TRACKING KEYWORDS
CREATE TABLE IF NOT EXISTS public.tracked_keywords (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  phrase TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 50,
  prev_position INTEGER NOT NULL DEFAULT 50,
  search_volume INTEGER NOT NULL DEFAULT 0,
  difficulty INTEGER NOT NULL DEFAULT 30,
  target_url TEXT,
  last_checked TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. CONTENT ENGINE & BLOG ITEMS
CREATE TABLE IF NOT EXISTS public.content_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  main_keyword TEXT NOT NULL,
  secondary_keywords TEXT[] NOT NULL DEFAULT '{}'::TEXT[],
  word_count_target INTEGER NOT NULL DEFAULT 1400,
  tone TEXT NOT NULL DEFAULT 'Authoritative B2B',
  target_country TEXT NOT NULL DEFAULT 'United States',
  icp TEXT,
  h1 TEXT NOT NULL,
  h2_list TEXT[] NOT NULL DEFAULT '{}'::TEXT[],
  h3_list TEXT[] NOT NULL DEFAULT '{}'::TEXT[],
  internal_links TEXT[] NOT NULL DEFAULT '{}'::TEXT[],
  generate_image BOOLEAN NOT NULL DEFAULT FALSE,
  featured_image_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft', -- draft, generating, completed, scheduled, published, failed
  sections_completed INTEGER NOT NULL DEFAULT 0,
  total_sections INTEGER,
  current_section TEXT,
  generated_title TEXT,
  meta_description TEXT,
  generated_content TEXT,
  published_url TEXT,
  cms_target TEXT,
  scheduled_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. MEDIA STUDIO ASSETS
CREATE TABLE IF NOT EXISTS public.media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  format TEXT NOT NULL DEFAULT 'square',
  prompt TEXT,
  caption TEXT,
  hashtags TEXT,
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. WORKSPACE INTEGRATIONS (Secrets stored server-side; masked on client reads)
CREATE TABLE IF NOT EXISTS public.workspace_integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  platform TEXT NOT NULL, -- wordpress, shopify, magento, gsc, ga4, cloudflare, google_ads, meta_ads
  label TEXT,
  credentials JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. SOCIAL MEDIA ACCOUNTS & SCHEDULED POSTS
CREATE TABLE IF NOT EXISTS public.social_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  platform TEXT NOT NULL, -- linkedin, twitter, instagram, facebook, pinterest
  handle TEXT NOT NULL,
  access_token TEXT,
  meta_ig_user_id TEXT,
  meta_page_id TEXT,
  connection_status TEXT NOT NULL DEFAULT 'connected',
  token_expires_at TIMESTAMPTZ,
  platform_account_id TEXT,
  last_publish_at TIMESTAMPTZ,
  last_publish_status TEXT,
  last_publish_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.social_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  caption TEXT,
  hashtags TEXT[] NOT NULL DEFAULT '{}'::TEXT[],
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft', -- draft, scheduled, published, failed
  scheduled_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  publish_error TEXT,
  last_publish_attempt_at TIMESTAMPTZ,
  publish_attempts INTEGER NOT NULL DEFAULT 0,
  external_post_id TEXT,
  publish_response JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. BACKLINKS & B2B OUTREACH SUBMISSIONS
CREATE TABLE IF NOT EXISTS public.backlink_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  site TEXT NOT NULL,
  niche TEXT NOT NULL,
  da INTEGER NOT NULL DEFAULT 50,
  type TEXT NOT NULL DEFAULT 'dofollow',
  status TEXT NOT NULL DEFAULT 'submitted', -- discovered, drafted, submitted, pending, active, lost, failed
  contact_email TEXT,
  outreach_subject TEXT,
  outreach_email TEXT,
  target_url TEXT,
  verified_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. AUDIT LEADS FUNNEL (Public Capture + Agency Lead CRM)
CREATE TABLE IF NOT EXISTS public.audit_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  domain TEXT NOT NULL,
  overall_score INT DEFAULT 0,
  email_sent BOOLEAN DEFAULT FALSE,
  whatsapp_sent BOOLEAN DEFAULT FALSE,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. SUPPORT TICKETS & MESSAGES
CREATE TABLE IF NOT EXISTS public.support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'other',
  priority TEXT NOT NULL DEFAULT 'medium',
  status TEXT NOT NULL DEFAULT 'open',
  assigned_to UUID REFERENCES auth.users(id),
  resolution_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.ticket_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id),
  message TEXT NOT NULL,
  is_internal_note BOOLEAN NOT NULL DEFAULT FALSE,
  attachments JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. ADMIN & SYSTEM CONFIG TABLES (Strictly Admin-Gated)
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.admin_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id UUID NOT NULL REFERENCES auth.users(id),
  action TEXT NOT NULL,
  target_type TEXT,
  target_id TEXT,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.system_config (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id)
);

-- 14. AGENCY PARTNER / AFFILIATE PROGRAM TABLES
CREATE TABLE IF NOT EXISTS public.affiliate_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  country TEXT NOT NULL,
  website TEXT,
  linkedin TEXT,
  social TEXT,
  strategy TEXT NOT NULL,
  audience_size TEXT NOT NULL,
  experience TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.affiliates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  ref_id TEXT NOT NULL UNIQUE,
  clicks INTEGER NOT NULL DEFAULT 0,
  signups INTEGER NOT NULL DEFAULT 0,
  active_customers INTEGER NOT NULL DEFAULT 0,
  pending_commission NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  paid_commission NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  total_earnings NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  balance NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.affiliate_referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id UUID REFERENCES public.affiliates(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  plan TEXT NOT NULL,
  signup_date DATE NOT NULL DEFAULT CURRENT_DATE,
  purchase_date DATE,
  status TEXT NOT NULL DEFAULT 'active',
  commission NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.affiliate_payouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id UUID REFERENCES public.affiliates(id) ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  method TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  reference TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================================
-- ENABLE ROW LEVEL SECURITY ON EVERY TABLE
-- =========================================================================
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aeo_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crawl_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crawled_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aeo_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompt_scan_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompt_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompt_scan_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.citations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aeo_citations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aeo_scan_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aeo_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.query_fanouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gap_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aeo_content_gaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracked_keywords ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backlink_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_payouts ENABLE ROW LEVEL SECURITY;

-- =========================================================================
-- STRICT OWNERSHIP & ROLE-GATED RLS POLICIES
-- =========================================================================

DROP POLICY IF EXISTS "Users can manage their own projects" ON public.projects;
CREATE POLICY "users_own_projects" ON public.projects
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_own_subscriptions" ON public.user_subscriptions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_own_credits" ON public.workspace_credits
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_own_credit_transactions" ON public.credit_transactions
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can access their project audits" ON public.aeo_audits;
CREATE POLICY "users_own_aeo_audits" ON public.aeo_audits
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = aeo_audits.project_id AND p.user_id = auth.uid()));

CREATE POLICY "users_own_crawl_runs" ON public.crawl_runs
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = crawl_runs.project_id AND p.user_id = auth.uid()));

CREATE POLICY "users_own_crawled_pages" ON public.crawled_pages
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = crawled_pages.project_id AND p.user_id = auth.uid()));

CREATE POLICY "users_own_aeo_prompts" ON public.aeo_prompts
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = aeo_prompts.project_id AND p.user_id = auth.uid()));

CREATE POLICY "users_own_prompt_scan_runs" ON public.prompt_scan_runs
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = prompt_scan_runs.project_id AND p.user_id = auth.uid()));

DROP POLICY IF EXISTS "Users can access prompt scans for their projects" ON public.prompt_scans;
CREATE POLICY "users_own_prompt_scans" ON public.prompt_scans
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = prompt_scans.project_id AND p.user_id = auth.uid()));

CREATE POLICY "users_own_prompt_scan_results" ON public.prompt_scan_results
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = prompt_scan_results.project_id AND p.user_id = auth.uid()));

DROP POLICY IF EXISTS "Users can access citations for their projects" ON public.citations;
CREATE POLICY "users_own_citations" ON public.citations
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = citations.project_id AND p.user_id = auth.uid()));

CREATE POLICY "users_own_aeo_citations" ON public.aeo_citations
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = aeo_citations.project_id AND p.user_id = auth.uid()));

CREATE POLICY "users_own_aeo_scan_schedules" ON public.aeo_scan_schedules
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = aeo_scan_schedules.project_id AND p.user_id = auth.uid()));

CREATE POLICY "users_own_aeo_analyses" ON public.aeo_analyses
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = aeo_analyses.project_id AND p.user_id = auth.uid()));

CREATE POLICY "users_own_ai_referrals" ON public.ai_referrals
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = ai_referrals.project_id AND p.user_id = auth.uid()));

CREATE POLICY "users_own_query_fanouts" ON public.query_fanouts
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = query_fanouts.project_id AND p.user_id = auth.uid()));

DROP POLICY IF EXISTS "Users can access gap analysis for their projects" ON public.gap_analysis;
CREATE POLICY "users_own_gap_analysis" ON public.gap_analysis
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = gap_analysis.project_id AND p.user_id = auth.uid()));

CREATE POLICY "users_own_aeo_content_gaps" ON public.aeo_content_gaps
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = aeo_content_gaps.project_id AND p.user_id = auth.uid()));

CREATE POLICY "users_own_tracked_keywords" ON public.tracked_keywords
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = tracked_keywords.project_id AND p.user_id = auth.uid()));

CREATE POLICY "users_own_content_items" ON public.content_items
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_own_media_assets" ON public.media_assets
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_own_integrations" ON public.workspace_integrations
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_own_social_accounts" ON public.social_accounts
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = social_accounts.project_id AND p.user_id = auth.uid()));

CREATE POLICY "users_own_social_posts" ON public.social_posts
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = social_posts.project_id AND p.user_id = auth.uid()));

CREATE POLICY "users_own_backlink_submissions" ON public.backlink_submissions
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = backlink_submissions.project_id AND p.user_id = auth.uid()));

DROP POLICY IF EXISTS "Allow public insert of audit leads" ON public.audit_leads;
CREATE POLICY "public_insert_audit_leads" ON public.audit_leads
  FOR INSERT WITH CHECK (true);

CREATE POLICY "admins_read_audit_leads" ON public.audit_leads
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()));

CREATE POLICY "users_own_tickets" ON public.support_tickets
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_own_ticket_messages" ON public.ticket_messages
  FOR SELECT USING (
    is_internal_note = FALSE AND
    EXISTS (SELECT 1 FROM public.support_tickets t WHERE t.id = ticket_messages.ticket_id AND t.user_id = auth.uid())
  );

CREATE POLICY "users_insert_ticket_messages" ON public.ticket_messages
  FOR INSERT WITH CHECK (
    sender_id = auth.uid() AND
    is_internal_note = FALSE AND
    EXISTS (SELECT 1 FROM public.support_tickets t WHERE t.id = ticket_messages.ticket_id AND t.user_id = auth.uid())
  );

CREATE POLICY "admin_users_self_read" ON public.admin_users
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "admins_only_audit_log" ON public.admin_audit_log
  FOR ALL USING (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()));

CREATE POLICY "admins_only_system_config" ON public.system_config
  FOR ALL USING (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()));

CREATE POLICY "public_insert_affiliate_applications" ON public.affiliate_applications
  FOR INSERT WITH CHECK (true);

CREATE POLICY "users_read_own_affiliate_app" ON public.affiliate_applications
  FOR SELECT USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()));

CREATE POLICY "users_own_affiliate_record" ON public.affiliates
  FOR SELECT USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()));

CREATE POLICY "users_own_affiliate_referrals" ON public.affiliate_referrals
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.affiliates f WHERE f.id = affiliate_referrals.affiliate_id AND f.user_id = auth.uid()));

CREATE POLICY "users_own_affiliate_payouts" ON public.affiliate_payouts
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.affiliates f WHERE f.id = affiliate_payouts.affiliate_id AND f.user_id = auth.uid()));
