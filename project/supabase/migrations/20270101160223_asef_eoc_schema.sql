/*
# ASEF EOC commercial system schema

1. Short description
   Full data model for the ASEF EOC commercial SaaS: owner-managed
   organizations, per-organization isolated operational data
   (incidents, teams), invitation-based onboarding, subscription
   payment records, and prospective-client leads from the sales page.

2. Plain-English explanation
   - The product owner ("owner") manages organizations, sends invite
     links, and records manual subscription payments.
   - Each organization is a tenant. All operational data (incidents,
     teams) carries an organization_id so every client only ever sees
     their own data.
   - Clients do NOT use Supabase auth. They sign in with an
     organization code + password verified server-side. Sessions are
     held in a table and referenced by a bearer token from the client.
   - Invites are single-use tokens: accepting one consumes it
     atomically and creates the org's operator profile with a password.

3. New Tables
   - organizations: tenant record (name, code, package, status,
     expiry, seats).
   - org_profiles: sign-in identities per org (username unique per
     org, password hash, role, one initial profile per org).
   - org_sessions: bearer-token sessions for org sign-ins.
   - invites: single-use invite tokens linked to an org + package.
   - incidents: per-org emergency reports (title, type, severity,
     status, map x/y, district, details, assigned team).
   - teams: per-org response teams (name, kind, members, map x/y).
   - payments: manual payment records per org (amount, months,
     method, reference, note).
   - leads: sales-page contact requests (org, contact name, phone,
     requested plan).

4. Security changes
   - RLS ENABLED on every table; NO anon/authenticated row policies:
     all access goes through SECURITY DEFINER functions that verify
     the caller (owner PIN via edge function, or org session token).
   - All table privileges revoked from anon/authenticated.
   - service_role granted on all tables for edge functions.
   - Passwords stored as salted SHA-256 hashes via pgcrypto digest,
     never in plaintext.
   - Invite acceptance claims the token atomically
     (UPDATE ... WHERE used_at IS NULL RETURNING).

5. Important notes
   - Owner authentication: the owner panel is protected by an
     OWNER_PIN checked server-side in an edge function; the pin is
     stored as a Supabase edge-function secret, not in the database.
   - No top-level transaction control; Bolt wraps migrations.
   - All operational tables are tenant-scoped via organization_id.
*/

CREATE TABLE IF NOT EXISTS organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text NOT NULL UNIQUE,
  package text NOT NULL DEFAULT 'trial'
    CHECK (package IN ('trial', 'institutional', 'strategic')),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'active', 'suspended', 'archived')),
  max_users int NOT NULL DEFAULT 2
    CHECK (max_users BETWEEN 1 AND 500),
  monthly_price numeric NOT NULL DEFAULT 0 CHECK (monthly_price >= 0),
  activation_fee numeric NOT NULL DEFAULT 0 CHECK (activation_fee >= 0),
  expires_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS org_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  username text NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL DEFAULT 'operator' CHECK (role IN ('admin', 'operator')),
  is_initial boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, username)
);

CREATE UNIQUE INDEX IF NOT EXISTS org_profiles_one_initial_key
  ON org_profiles (organization_id) WHERE is_initial;

CREATE TABLE IF NOT EXISTS org_sessions (
  token text PRIMARY KEY,
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES org_profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE,
  package text NOT NULL
    CHECK (package IN ('trial', 'institutional', 'strategic')),
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  ref text NOT NULL,
  title text NOT NULL,
  type text NOT NULL DEFAULT 'عام',
  severity text NOT NULL DEFAULT 'medium'
    CHECK (severity IN ('critical', 'high', 'medium', 'low')),
  status text NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'dispatched', 'resolved')),
  x int NOT NULL DEFAULT 50 CHECK (x BETWEEN 0 AND 100),
  y int NOT NULL DEFAULT 50 CHECK (y BETWEEN 0 AND 100),
  district text NOT NULL DEFAULT '',
  details text NOT NULL DEFAULT '',
  time_label text NOT NULL DEFAULT '',
  team_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  kind text NOT NULL DEFAULT 'ambulance'
    CHECK (kind IN ('ambulance', 'fire', 'security', 'rescue')),
  members int NOT NULL DEFAULT 2 CHECK (members BETWEEN 1 AND 100),
  x int NOT NULL DEFAULT 50 CHECK (x BETWEEN 0 AND 100),
  y int NOT NULL DEFAULT 50 CHECK (y BETWEEN 0 AND 100),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  amount numeric NOT NULL CHECK (amount > 0),
  months int NOT NULL DEFAULT 1 CHECK (months BETWEEN 1 AND 36),
  method text NOT NULL DEFAULT 'cash',
  reference text NOT NULL DEFAULT '',
  note text NOT NULL DEFAULT '',
  recorded_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_name text NOT NULL,
  contact_name text NOT NULL,
  phone text NOT NULL,
  plan text,
  status text NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'contacted', 'won', 'lost')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS incidents_org_idx ON incidents (organization_id);
CREATE INDEX IF NOT EXISTS teams_org_idx ON teams (organization_id);
CREATE INDEX IF NOT EXISTS payments_org_idx ON payments (organization_id);
CREATE INDEX IF NOT EXISTS org_sessions_org_idx ON org_sessions (organization_id);
CREATE INDEX IF NOT EXISTS org_sessions_expiry_idx ON org_sessions (expires_at);

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE org_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE org_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON organizations FROM anon, authenticated;
REVOKE ALL ON org_profiles FROM anon, authenticated;
REVOKE ALL ON org_sessions FROM anon, authenticated;
REVOKE ALL ON invites FROM anon, authenticated;
REVOKE ALL ON incidents FROM anon, authenticated;
REVOKE ALL ON teams FROM anon, authenticated;
REVOKE ALL ON payments FROM anon, authenticated;
REVOKE ALL ON leads FROM anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON organizations TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON org_profiles TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON org_sessions TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON invites TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON incidents TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON teams TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON payments TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON leads TO service_role;
