-- تفعيل امتداد التشفير داخل مخطط extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- جدول إعدادات رمز المالك (صف واحد فقط)
CREATE TABLE IF NOT EXISTS owner_config (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  pin_salt text NOT NULL,
  pin_hash text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE owner_config ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON owner_config FROM anon, authenticated;
GRANT SELECT, UPDATE, INSERT ON owner_config TO service_role;

-- دالة التحقق من الرمز السري
CREATE OR REPLACE FUNCTION owner_pin_matches(p_pin text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public, extensions
AS $$
DECLARE
  v_salt text;
  v_hash text;
  v_computed text;
BEGIN
  IF p_pin IS NULL THEN
    RETURN false;
  END IF;

  SELECT pin_salt, pin_hash INTO v_salt, v_hash FROM owner_config WHERE id = 1;
  IF NOT FOUND THEN
    RETURN false;
  END IF;

  v_computed := encode(
    extensions.digest(convert_to(p_pin || v_salt, 'UTF8'), 'sha256'),
    'hex'
  );

  RETURN v_hash = v_computed;
END;
$$;

-- دالة تعيين أو تغيير الرمز السري للمالك (لا يقل عن 6 أحرف/أرقام)
CREATE OR REPLACE FUNCTION owner_set_pin(p_new_pin text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public, extensions
AS $$
DECLARE
  v_salt text;
  v_hash text;
BEGIN
  IF p_new_pin IS NULL OR length(p_new_pin) < 6 THEN
    RAISE EXCEPTION 'PIN too short';
  END IF;

  v_salt := encode(extensions.gen_random_bytes(16), 'hex');
  v_hash := encode(
    extensions.digest(convert_to(p_new_pin || v_salt, 'UTF8'), 'sha256'),
    'hex'
  );

  INSERT INTO owner_config (id, pin_salt, pin_hash)
  VALUES (1, v_salt, v_hash)
  ON CONFLICT (id) DO UPDATE
    SET pin_salt = EXCLUDED.pin_salt,
        pin_hash = EXCLUDED.pin_hash,
        updated_at = now();
END;
$$;

-- دالة واجهة التحقق
CREATE OR REPLACE FUNCTION verify_owner_pin(p_pin text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public, extensions
AS $$
BEGIN
  RETURN owner_pin_matches(p_pin);
END;
$$;

-- سحب صلاحية التنفيذ من العامة وحصرها على service_role
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT proname, pg_get_function_identity_arguments(oid) AS args
    FROM pg_proc
    WHERE pronamespace = 'public'::regnamespace
      AND proname IN ('owner_set_pin', 'verify_owner_pin', 'owner_pin_matches')
  LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION public.%I(%s) FROM PUBLIC, anon, authenticated', r.proname, r.args);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%I(%s) TO service_role', r.proname, r.args);
  END LOOP;
END $$;