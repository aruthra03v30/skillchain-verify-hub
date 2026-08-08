
-- ENUMS
CREATE TYPE public.app_role AS ENUM ('student','issuer','recruiter','admin');
CREATE TYPE public.verification_status AS ENUM ('self_declared','pending','verified','rejected');
CREATE TYPE public.org_status AS ENUM ('pending','approved','rejected');
CREATE TYPE public.credential_status AS ENUM ('pending','valid','expired','revoked','rejected');
CREATE TYPE public.skill_source AS ENUM ('student','certificate','internship','project','assessment','issuer');

-- UPDATED_AT HELPER
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- PROFILES
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT,
  profile_photo TEXT,
  bio TEXT,
  location TEXT,
  role public.app_role NOT NULL DEFAULT 'student',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- USER ROLES (authoritative for access control)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE OR REPLACE FUNCTION public.current_profile_id()
RETURNS UUID LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id FROM public.profiles WHERE user_id = auth.uid();
$$;

-- STUDENTS
CREATE TABLE public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_id TEXT,
  institution TEXT,
  degree TEXT,
  department TEXT,
  graduation_year INTEGER,
  cgpa NUMERIC(4,2),
  public_profile_enabled BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ISSUERS
CREATE TABLE public.issuers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  organization_name TEXT NOT NULL DEFAULT '',
  organization_type TEXT,
  organization_description TEXT,
  website TEXT,
  organization_email TEXT,
  verification_status public.org_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RECRUITERS
CREATE TABLE public.recruiters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_name TEXT,
  designation TEXT,
  company_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- OWNERSHIP HELPERS
CREATE OR REPLACE FUNCTION public.current_student_id()
RETURNS UUID LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.id FROM public.students s
  JOIN public.profiles p ON p.id = s.profile_id
  WHERE p.user_id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.current_issuer_id()
RETURNS UUID LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT i.id FROM public.issuers i
  JOIN public.profiles p ON p.id = i.profile_id
  WHERE p.user_id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_public_student(_student_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.students WHERE id = _student_id AND public_profile_enabled);
$$;

-- SKILLS
CREATE TABLE public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  skill_name TEXT NOT NULL,
  category TEXT,
  proficiency_level TEXT,
  verification_status public.verification_status NOT NULL DEFAULT 'self_declared',
  source public.skill_source NOT NULL DEFAULT 'student',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- EDUCATION
CREATE TABLE public.education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  institution TEXT NOT NULL,
  degree TEXT,
  field_of_study TEXT,
  start_year INTEGER,
  end_year INTEGER,
  grade TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- PROJECTS
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  technologies TEXT[] NOT NULL DEFAULT '{}',
  project_url TEXT,
  github_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- INTERNSHIPS
CREATE TABLE public.internships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  issuer_id UUID REFERENCES public.issuers(id) ON DELETE SET NULL,
  company_name TEXT NOT NULL,
  role TEXT NOT NULL,
  description TEXT,
  start_date DATE,
  end_date DATE,
  skills_used TEXT[] NOT NULL DEFAULT '{}',
  verification_status public.verification_status NOT NULL DEFAULT 'self_declared',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- CREDENTIALS
CREATE TABLE public.credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  issuer_id UUID REFERENCES public.issuers(id) ON DELETE SET NULL,
  credential_type TEXT NOT NULL DEFAULT 'certificate',
  title TEXT NOT NULL,
  description TEXT,
  issue_date DATE,
  expiry_date DATE,
  status public.credential_status NOT NULL DEFAULT 'pending',
  document_url TEXT,
  document_hash TEXT,
  blockchain_transaction_id TEXT,
  blockchain_network TEXT,
  wallet_address TEXT,
  verification_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- VERIFICATION LOGS
CREATE TABLE public.verification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  credential_id UUID REFERENCES public.credentials(id) ON DELETE CASCADE,
  verifier_id UUID,
  verification_result TEXT NOT NULL,
  verification_method TEXT NOT NULL DEFAULT 'credential_id',
  verified_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- GRANTS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.students TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.issuers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.recruiters TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skills TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.education TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.internships TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.credentials TO authenticated;
GRANT SELECT, INSERT ON public.verification_logs TO authenticated;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.profiles, public.students, public.issuers, public.recruiters,
  public.skills, public.education, public.projects, public.internships,
  public.credentials, public.verification_logs, public.user_roles TO service_role;

-- RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issuers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recruiters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_logs ENABLE ROW LEVEL SECURITY;

-- user_roles policies
CREATE POLICY "own roles readable" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

-- profiles policies
CREATE POLICY "own profile select" ON public.profiles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "admin profile select" ON public.profiles FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "public student profile select" ON public.profiles FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.students s WHERE s.profile_id = profiles.id AND s.public_profile_enabled));
CREATE POLICY "issuer profile select" ON public.profiles FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.issuers i WHERE i.profile_id = profiles.id));
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "admin profile manage" ON public.profiles FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- students policies
CREATE POLICY "own student row" ON public.students FOR ALL TO authenticated
  USING (profile_id = public.current_profile_id()) WITH CHECK (profile_id = public.current_profile_id());
CREATE POLICY "public students readable" ON public.students FOR SELECT TO authenticated USING (public_profile_enabled);
CREATE POLICY "admin students" ON public.students FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "issuer reads students" ON public.students FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'issuer'));

-- issuers policies
CREATE POLICY "own issuer row" ON public.issuers FOR ALL TO authenticated
  USING (profile_id = public.current_profile_id()) WITH CHECK (profile_id = public.current_profile_id());
CREATE POLICY "issuers readable" ON public.issuers FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin issuers" ON public.issuers FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- recruiters policies
CREATE POLICY "own recruiter row" ON public.recruiters FOR ALL TO authenticated
  USING (profile_id = public.current_profile_id()) WITH CHECK (profile_id = public.current_profile_id());
CREATE POLICY "admin recruiters" ON public.recruiters FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- skills
CREATE POLICY "own skills" ON public.skills FOR ALL TO authenticated
  USING (student_id = public.current_student_id()) WITH CHECK (student_id = public.current_student_id());
CREATE POLICY "public skills readable" ON public.skills FOR SELECT TO authenticated USING (public.is_public_student(student_id));
CREATE POLICY "admin skills" ON public.skills FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- education
CREATE POLICY "own education" ON public.education FOR ALL TO authenticated
  USING (student_id = public.current_student_id()) WITH CHECK (student_id = public.current_student_id());
CREATE POLICY "public education readable" ON public.education FOR SELECT TO authenticated USING (public.is_public_student(student_id));
CREATE POLICY "admin education" ON public.education FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- projects
CREATE POLICY "own projects" ON public.projects FOR ALL TO authenticated
  USING (student_id = public.current_student_id()) WITH CHECK (student_id = public.current_student_id());
CREATE POLICY "public projects readable" ON public.projects FOR SELECT TO authenticated USING (public.is_public_student(student_id));
CREATE POLICY "admin projects" ON public.projects FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- internships
CREATE POLICY "own internships" ON public.internships FOR ALL TO authenticated
  USING (student_id = public.current_student_id()) WITH CHECK (student_id = public.current_student_id());
CREATE POLICY "public internships readable" ON public.internships FOR SELECT TO authenticated USING (public.is_public_student(student_id));
CREATE POLICY "issuer reads own internships" ON public.internships FOR SELECT TO authenticated USING (issuer_id = public.current_issuer_id());
CREATE POLICY "issuer updates own internships" ON public.internships FOR UPDATE TO authenticated
  USING (issuer_id = public.current_issuer_id()) WITH CHECK (issuer_id = public.current_issuer_id());
CREATE POLICY "admin internships" ON public.internships FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- credentials
CREATE POLICY "student reads own credentials" ON public.credentials FOR SELECT TO authenticated USING (student_id = public.current_student_id());
CREATE POLICY "public credentials readable" ON public.credentials FOR SELECT TO authenticated USING (public.is_public_student(student_id));
CREATE POLICY "issuer manages own credentials" ON public.credentials FOR ALL TO authenticated
  USING (issuer_id = public.current_issuer_id()) WITH CHECK (issuer_id = public.current_issuer_id());
CREATE POLICY "admin credentials" ON public.credentials FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- verification logs
CREATE POLICY "verifier reads own logs" ON public.verification_logs FOR SELECT TO authenticated USING (verifier_id = auth.uid());
CREATE POLICY "authenticated can log verification" ON public.verification_logs FOR INSERT TO authenticated WITH CHECK (verifier_id = auth.uid());
CREATE POLICY "admin logs" ON public.verification_logs FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- TRIGGERS
CREATE TRIGGER t_profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER t_students_updated BEFORE UPDATE ON public.students FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER t_issuers_updated BEFORE UPDATE ON public.issuers FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER t_recruiters_updated BEFORE UPDATE ON public.recruiters FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER t_skills_updated BEFORE UPDATE ON public.skills FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER t_projects_updated BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER t_internships_updated BEFORE UPDATE ON public.internships FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER t_credentials_updated BEFORE UPDATE ON public.credentials FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- SIGNUP HANDLER
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _role public.app_role;
  _profile_id UUID;
BEGIN
  _role := COALESCE(NULLIF(NEW.raw_user_meta_data->>'role','')::public.app_role, 'student');
  IF _role = 'admin' THEN _role := 'student'; END IF;

  INSERT INTO public.profiles (user_id, full_name, email, role)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name',''), COALESCE(NEW.email,''), _role)
  RETURNING id INTO _profile_id;

  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, _role) ON CONFLICT DO NOTHING;

  IF _role = 'student' THEN
    INSERT INTO public.students (profile_id) VALUES (_profile_id);
  ELSIF _role = 'issuer' THEN
    INSERT INTO public.issuers (profile_id, organization_name)
    VALUES (_profile_id, COALESCE(NEW.raw_user_meta_data->>'organization_name',''));
  ELSIF _role = 'recruiter' THEN
    INSERT INTO public.recruiters (profile_id, company_name)
    VALUES (_profile_id, NEW.raw_user_meta_data->>'company_name');
  END IF;

  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- PUBLIC CREDENTIAL VERIFICATION LOOKUP (no direct table access for anon)
CREATE OR REPLACE FUNCTION public.verify_credential(_credential_id UUID)
RETURNS TABLE (
  id UUID,
  title TEXT,
  credential_type TEXT,
  description TEXT,
  issue_date DATE,
  expiry_date DATE,
  status public.credential_status,
  document_hash TEXT,
  student_name TEXT,
  issuer_name TEXT
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT c.id, c.title, c.credential_type, c.description, c.issue_date, c.expiry_date,
         c.status, c.document_hash,
         COALESCE(sp.full_name,'Unknown student'),
         COALESCE(i.organization_name,'Unknown issuer')
  FROM public.credentials c
  LEFT JOIN public.students s ON s.id = c.student_id
  LEFT JOIN public.profiles sp ON sp.id = s.profile_id
  LEFT JOIN public.issuers i ON i.id = c.issuer_id
  WHERE c.id = _credential_id;
$$;

GRANT EXECUTE ON FUNCTION public.verify_credential(UUID) TO anon, authenticated;
