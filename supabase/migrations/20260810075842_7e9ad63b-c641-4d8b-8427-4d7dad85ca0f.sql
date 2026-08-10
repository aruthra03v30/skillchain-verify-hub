
-- 1. Extend skills
ALTER TABLE public.skills
  ADD COLUMN IF NOT EXISTS confidence numeric,
  ADD COLUMN IF NOT EXISTS credential_id uuid REFERENCES public.credentials(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS extraction_note text,
  ADD COLUMN IF NOT EXISTS verified_at timestamptz;

-- Anti-fraud: a skill may only be 'verified' when backed by an on-chain confirmed, valid credential.
CREATE OR REPLACE FUNCTION public.enforce_skill_verification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE ok boolean := false;
BEGIN
  IF NEW.credential_id IS NOT NULL THEN
    SELECT (c.on_chain_confirmed AND c.status = 'valid'
            AND c.student_id = NEW.student_id)
      INTO ok FROM public.credentials c WHERE c.id = NEW.credential_id;
  END IF;

  IF NEW.verification_status = 'verified' AND COALESCE(ok, false) = false THEN
    NEW.verification_status := 'self_declared';
  END IF;

  IF COALESCE(ok, false) AND NEW.verification_status = 'verified' THEN
    NEW.verified_at := COALESCE(NEW.verified_at, now());
  ELSE
    NEW.verified_at := NULL;
  END IF;

  IF NEW.confidence IS NOT NULL THEN
    NEW.confidence := LEAST(1.0, GREATEST(0.0, NEW.confidence));
  END IF;
  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS t_skills_enforce_verification ON public.skills;
CREATE TRIGGER t_skills_enforce_verification
BEFORE INSERT OR UPDATE ON public.skills
FOR EACH ROW EXECUTE FUNCTION public.enforce_skill_verification();

-- 2. Recruiter helper
CREATE OR REPLACE FUNCTION private.current_recruiter_id()
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.id FROM public.recruiters r
  JOIN public.profiles p ON p.id = r.profile_id
  WHERE p.user_id = auth.uid() LIMIT 1;
$$;
REVOKE ALL ON FUNCTION private.current_recruiter_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.current_recruiter_id() TO authenticated;

-- 3. Job opportunities
CREATE TABLE IF NOT EXISTS public.job_opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recruiter_id uuid NOT NULL REFERENCES public.recruiters(id) ON DELETE CASCADE,
  title text NOT NULL,
  company text NOT NULL,
  location text,
  work_type text NOT NULL DEFAULT 'onsite',
  opportunity_type text NOT NULL DEFAULT 'internship',
  experience_level text NOT NULL DEFAULT 'entry',
  description text,
  application_url text,
  posted_date date NOT NULL DEFAULT current_date,
  deadline date,
  is_open boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.job_opportunities TO authenticated;
GRANT ALL ON public.job_opportunities TO service_role;
ALTER TABLE public.job_opportunities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "recruiter manages own opportunities" ON public.job_opportunities FOR ALL TO authenticated
  USING (recruiter_id = private.current_recruiter_id()) WITH CHECK (recruiter_id = private.current_recruiter_id());
CREATE POLICY "admin opportunities" ON public.job_opportunities FOR ALL TO authenticated
  USING (private.has_role(auth.uid(),'admin')) WITH CHECK (private.has_role(auth.uid(),'admin'));
CREATE POLICY "open opportunities readable" ON public.job_opportunities FOR SELECT TO authenticated USING (is_open);
CREATE TRIGGER t_job_opportunities_updated BEFORE UPDATE ON public.job_opportunities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION private.owns_opportunity(_job uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.job_opportunities j
                 WHERE j.id = _job AND j.recruiter_id = private.current_recruiter_id());
$$;
REVOKE ALL ON FUNCTION private.owns_opportunity(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.owns_opportunity(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION private.opportunity_is_open(_job uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.job_opportunities j WHERE j.id = _job AND j.is_open);
$$;
REVOKE ALL ON FUNCTION private.opportunity_is_open(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.opportunity_is_open(uuid) TO authenticated;

-- 4. Required / preferred skills
CREATE TABLE IF NOT EXISTS public.job_required_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES public.job_opportunities(id) ON DELETE CASCADE,
  skill_name text NOT NULL,
  category text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (job_id, skill_name)
);
CREATE TABLE IF NOT EXISTS public.job_preferred_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES public.job_opportunities(id) ON DELETE CASCADE,
  skill_name text NOT NULL,
  category text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (job_id, skill_name)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.job_required_skills TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.job_preferred_skills TO authenticated;
GRANT ALL ON public.job_required_skills TO service_role;
GRANT ALL ON public.job_preferred_skills TO service_role;
ALTER TABLE public.job_required_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_preferred_skills ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner manages required skills" ON public.job_required_skills FOR ALL TO authenticated
  USING (private.owns_opportunity(job_id)) WITH CHECK (private.owns_opportunity(job_id));
CREATE POLICY "open job required skills readable" ON public.job_required_skills FOR SELECT TO authenticated
  USING (private.opportunity_is_open(job_id));
CREATE POLICY "owner manages preferred skills" ON public.job_preferred_skills FOR ALL TO authenticated
  USING (private.owns_opportunity(job_id)) WITH CHECK (private.owns_opportunity(job_id));
CREATE POLICY "open job preferred skills readable" ON public.job_preferred_skills FOR SELECT TO authenticated
  USING (private.opportunity_is_open(job_id));

-- 5. Applications
CREATE TABLE IF NOT EXISTS public.job_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES public.job_opportunities(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  match_score numeric,
  status text NOT NULL DEFAULT 'submitted',
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (job_id, student_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.job_applications TO authenticated;
GRANT ALL ON public.job_applications TO service_role;
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "student manages own applications" ON public.job_applications FOR ALL TO authenticated
  USING (student_id = private.current_student_id()) WITH CHECK (student_id = private.current_student_id());
CREATE POLICY "recruiter reads own applicants" ON public.job_applications FOR SELECT TO authenticated
  USING (private.owns_opportunity(job_id));
CREATE POLICY "recruiter updates own applicants" ON public.job_applications FOR UPDATE TO authenticated
  USING (private.owns_opportunity(job_id)) WITH CHECK (private.owns_opportunity(job_id));

CREATE OR REPLACE FUNCTION private.recruiter_can_see_student(_student uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.job_applications a
    JOIN public.job_opportunities j ON j.id = a.job_id
    WHERE a.student_id = _student AND j.recruiter_id = private.current_recruiter_id()
  );
$$;
REVOKE ALL ON FUNCTION private.recruiter_can_see_student(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.recruiter_can_see_student(uuid) TO authenticated;

CREATE POLICY "recruiter reads applicant students" ON public.students FOR SELECT TO authenticated
  USING (private.recruiter_can_see_student(id));
CREATE POLICY "recruiter reads applicant skills" ON public.skills FOR SELECT TO authenticated
  USING (private.recruiter_can_see_student(student_id));
CREATE POLICY "recruiter reads applicant credentials" ON public.credentials FOR SELECT TO authenticated
  USING (private.recruiter_can_see_student(student_id));
CREATE POLICY "recruiter reads applicant internships" ON public.internships FOR SELECT TO authenticated
  USING (private.recruiter_can_see_student(student_id));
CREATE POLICY "recruiter reads applicant profiles" ON public.profiles FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.students s
                 WHERE s.profile_id = profiles.id AND private.recruiter_can_see_student(s.id)));

-- 6. Career goals
CREATE TABLE IF NOT EXISTS public.career_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  target_role text NOT NULL,
  notes text,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.career_goals TO authenticated;
GRANT ALL ON public.career_goals TO service_role;
ALTER TABLE public.career_goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "student manages own goals" ON public.career_goals FOR ALL TO authenticated
  USING (student_id = private.current_student_id()) WITH CHECK (student_id = private.current_student_id());
