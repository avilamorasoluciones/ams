CREATE TABLE IF NOT EXISTS public.admin_credentials (
  id smallint NOT NULL DEFAULT 1,
  username text NOT NULL,
  password_hash text NOT NULL,
  password_salt text NOT NULL,
  password_iterations integer NOT NULL DEFAULT 310000,
  session_version integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT admin_credentials_pkey PRIMARY KEY (id),
  CONSTRAINT admin_credentials_id_check CHECK (id = 1),
  CONSTRAINT admin_credentials_username_unique UNIQUE (username),
  CONSTRAINT admin_credentials_username_length CHECK (char_length(username) BETWEEN 3 AND 32),
  CONSTRAINT admin_credentials_password_iterations_check CHECK (password_iterations BETWEEN 100000 AND 1000000),
  CONSTRAINT admin_credentials_session_version_check CHECK (session_version > 0)
);
INSERT INTO system_migrations (key, details)
VALUES ('20261215_admin_credentials', '{"purpose":"Store editable admin username and PBKDF2 password hash; invalidate prior sessions on credential changes."}'::jsonb)
ON CONFLICT (key) DO NOTHING;