-- NEXUS Strategic Decision Intelligence Platform
-- PostgreSQL / Neon Schema (Rancangan Tabel Bagian 9 & 10 + Auth & Persistensi)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  industry TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  permissions JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  head_name TEXT
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  role_id UUID NOT NULL REFERENCES roles(id),
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL DEFAULT '',
  google_id TEXT,
  avatar_url TEXT,
  account_type TEXT NOT NULL DEFAULT 'user' CHECK (account_type IN ('admin', 'user')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS business_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  period_month DATE NOT NULL,
  metric_name TEXT NOT NULL,
  metric_value NUMERIC(18, 2) NOT NULL,
  target_value NUMERIC(18, 2),
  unit TEXT DEFAULT 'IDR'
);

CREATE TABLE IF NOT EXISTS financial_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  record_date DATE NOT NULL,
  category TEXT NOT NULL,
  record_type TEXT NOT NULL CHECK (record_type IN ('revenue', 'expense')),
  amount NUMERIC(18, 2) NOT NULL,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS sales_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  record_date DATE NOT NULL,
  product_line TEXT NOT NULL,
  units_sold INTEGER NOT NULL,
  revenue NUMERIC(18, 2) NOT NULL,
  margin_percent NUMERIC(5, 2)
);

CREATE TABLE IF NOT EXISTS operational_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  record_date DATE NOT NULL,
  facility TEXT NOT NULL,
  output_units INTEGER NOT NULL,
  defect_rate_percent NUMERIC(5, 2),
  energy_cost NUMERIC(18, 2),
  capacity_utilization_percent NUMERIC(5, 2)
);

CREATE TABLE IF NOT EXISTS business_data_rows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  periode TEXT NOT NULL,
  departemen TEXT NOT NULL,
  pendapatan TEXT NOT NULL,
  biaya TEXT NOT NULL,
  utilisasi TEXT NOT NULL,
  status_validasi TEXT NOT NULL DEFAULT 'Valid' CHECK (status_validasi IN ('Valid', 'Perlu Cek')),
  source_file TEXT DEFAULT 'manual',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS strategic_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  requested_by UUID REFERENCES users(id),
  title TEXT NOT NULL,
  instruction TEXT NOT NULL,
  target_kpi TEXT NOT NULL,
  horizon_months INTEGER NOT NULL DEFAULT 6,
  constraints JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agent_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  strategic_request_id UUID NOT NULL REFERENCES strategic_requests(id) ON DELETE CASCADE,
  orchestrator_summary TEXT,
  status TEXT NOT NULL DEFAULT 'queued',
  started_at TIMESTAMPTZ DEFAULT NOW(),
  finished_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS agent_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_run_id UUID NOT NULL REFERENCES agent_runs(id) ON DELETE CASCADE,
  agent_name TEXT NOT NULL,
  subtask TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  output_summary TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tool_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_task_id UUID NOT NULL REFERENCES agent_tasks(id) ON DELETE CASCADE,
  tool_name TEXT NOT NULL,
  input_payload JSONB,
  output_payload JSONB,
  status TEXT NOT NULL DEFAULT 'success',
  executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agent_chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  sender TEXT NOT NULL CHECK (sender IN ('user', 'agent')),
  message_text TEXT NOT NULL,
  traces JSONB NOT NULL DEFAULT '[]'::jsonb,
  agent_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  engine TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  strategic_request_id UUID NOT NULL REFERENCES strategic_requests(id) ON DELETE CASCADE,
  model_name TEXT NOT NULL,
  horizon_months INTEGER NOT NULL,
  mape_percent NUMERIC(5, 2),
  forecast_series JSONB NOT NULL DEFAULT '[]'::jsonb,
  assumptions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS simulation_scenarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  strategic_request_id UUID NOT NULL REFERENCES strategic_requests(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  strategy_summary TEXT NOT NULL,
  parameters JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS simulation_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scenario_id UUID NOT NULL REFERENCES simulation_scenarios(id) ON DELETE CASCADE,
  projected_revenue NUMERIC(18, 2) NOT NULL,
  projected_cost NUMERIC(18, 2) NOT NULL,
  projected_profit NUMERIC(18, 2) NOT NULL,
  margin_gain_percent NUMERIC(5, 2) NOT NULL,
  meets_constraints BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS risk_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  strategic_request_id UUID NOT NULL REFERENCES strategic_requests(id) ON DELETE CASCADE,
  scenario_id UUID REFERENCES simulation_scenarios(id) ON DELETE SET NULL,
  risk_title TEXT NOT NULL,
  likelihood_score INTEGER NOT NULL CHECK (likelihood_score BETWEEN 1 AND 5),
  impact_score INTEGER NOT NULL CHECK (impact_score BETWEEN 1 AND 5),
  mitigation_plan TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS decision_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  strategic_request_id UUID NOT NULL REFERENCES strategic_requests(id) ON DELETE CASCADE,
  recommended_scenario_id UUID REFERENCES simulation_scenarios(id),
  rationale TEXT NOT NULL,
  supporting_evidence JSONB NOT NULL DEFAULT '[]'::jsonb,
  confidence_level TEXT DEFAULT 'high',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS approval_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recommendation_id UUID NOT NULL REFERENCES decision_recommendations(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'revision_requested')),
  reviewed_by UUID REFERENCES users(id),
  reviewer_notes TEXT,
  reviewed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS execution_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  approval_request_id UUID NOT NULL REFERENCES approval_requests(id) ON DELETE CASCADE,
  department_id UUID REFERENCES departments(id),
  task_code TEXT,
  department_name TEXT,
  title TEXT NOT NULL,
  assignee_name TEXT NOT NULL,
  due_date_label TEXT,
  due_date DATE,
  progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  status TEXT NOT NULL DEFAULT 'Menunggu Persetujuan'
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Manusia',
  action TEXT NOT NULL,
  target_object TEXT NOT NULL,
  details JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
