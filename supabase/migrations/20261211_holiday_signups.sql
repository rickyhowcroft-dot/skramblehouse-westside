CREATE TABLE IF NOT EXISTS holiday_signups (
  id             uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at     timestamptz DEFAULT now() NOT NULL,
  first_name     text NOT NULL,
  last_name      text NOT NULL,
  email          text NOT NULL,
  phone          text NOT NULL,
  location       text NOT NULL,
  package_option text NOT NULL
);

ALTER TABLE holiday_signups ENABLE ROW LEVEL SECURITY;
GRANT ALL ON holiday_signups TO service_role;

CREATE TABLE IF NOT EXISTS holiday_paid (
  id         uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  signup_id  uuid REFERENCES holiday_signups(id) ON DELETE CASCADE NOT NULL UNIQUE,
  notes      text,
  paid_at    timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE holiday_paid ENABLE ROW LEVEL SECURITY;
GRANT ALL ON holiday_paid TO service_role;
