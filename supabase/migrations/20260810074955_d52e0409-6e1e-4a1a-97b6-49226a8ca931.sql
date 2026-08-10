CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM anon;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

CREATE OR REPLACE FUNCTION private.current_profile_id()
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id FROM public.profiles WHERE user_id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION private.current_student_id()
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.id FROM public.students s
  JOIN public.profiles p ON p.id = s.profile_id
  WHERE p.user_id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION private.current_issuer_id()
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT i.id FROM public.issuers i
  JOIN public.profiles p ON p.id = i.profile_id
  WHERE p.user_id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION private.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE OR REPLACE FUNCTION private.is_public_student(_student_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.students WHERE id = _student_id AND public_profile_enabled);
$$;

CREATE OR REPLACE FUNCTION private.issuer_can_see_student(_student_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.students s WHERE s.id = _student_id AND s.public_profile_enabled)
      OR EXISTS (SELECT 1 FROM public.credentials c WHERE c.student_id = _student_id AND c.issuer_id = private.current_issuer_id())
      OR EXISTS (SELECT 1 FROM public.internships i WHERE i.student_id = _student_id AND i.issuer_id = private.current_issuer_id());
$$;

CREATE OR REPLACE FUNCTION private.student_can_see_issuer(_issuer_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.credentials c WHERE c.issuer_id = _issuer_id AND c.student_id = private.current_student_id())
      OR EXISTS (SELECT 1 FROM public.internships i WHERE i.issuer_id = _issuer_id AND i.student_id = private.current_student_id());
$$;

REVOKE ALL ON FUNCTION private.current_profile_id() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.current_student_id() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.current_issuer_id() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.has_role(uuid, public.app_role) FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_public_student(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION private.issuer_can_see_student(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION private.student_can_see_issuer(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.current_profile_id() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.current_student_id() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.current_issuer_id() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.has_role(uuid, public.app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_public_student(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.issuer_can_see_student(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.student_can_see_issuer(uuid) TO authenticated, service_role;

-- credentials
DROP POLICY IF EXISTS "admin credentials" ON public.credentials;
DROP POLICY IF EXISTS "issuer manages own credentials" ON public.credentials;
DROP POLICY IF EXISTS "public credentials readable" ON public.credentials;
DROP POLICY IF EXISTS "student reads own credentials" ON public.credentials;
CREATE POLICY "admin credentials" ON public.credentials FOR ALL TO authenticated
  USING (private.has_role(auth.uid(), 'admin')) WITH CHECK (private.has_role(auth.uid(), 'admin'));
CREATE POLICY "issuer manages own credentials" ON public.credentials FOR ALL TO authenticated
  USING (issuer_id = private.current_issuer_id()) WITH CHECK (issuer_id = private.current_issuer_id());
CREATE POLICY "public credentials readable" ON public.credentials FOR SELECT TO authenticated
  USING (private.is_public_student(student_id));
CREATE POLICY "student reads own credentials" ON public.credentials FOR SELECT TO authenticated
  USING (student_id = private.current_student_id());

-- education
DROP POLICY IF EXISTS "admin education" ON public.education;
DROP POLICY IF EXISTS "own education" ON public.education;
DROP POLICY IF EXISTS "public education readable" ON public.education;
CREATE POLICY "admin education" ON public.education FOR ALL TO authenticated
  USING (private.has_role(auth.uid(), 'admin')) WITH CHECK (private.has_role(auth.uid(), 'admin'));
CREATE POLICY "own education" ON public.education FOR ALL TO authenticated
  USING (student_id = private.current_student_id()) WITH CHECK (student_id = private.current_student_id());
CREATE POLICY "public education readable" ON public.education FOR SELECT TO authenticated
  USING (private.is_public_student(student_id));

-- internships
DROP POLICY IF EXISTS "admin internships" ON public.internships;
DROP POLICY IF EXISTS "issuer reads own internships" ON public.internships;
DROP POLICY IF EXISTS "issuer updates own internships" ON public.internships;
DROP POLICY IF EXISTS "own internships" ON public.internships;
DROP POLICY IF EXISTS "public internships readable" ON public.internships;
CREATE POLICY "admin internships" ON public.internships FOR ALL TO authenticated
  USING (private.has_role(auth.uid(), 'admin')) WITH CHECK (private.has_role(auth.uid(), 'admin'));
CREATE POLICY "issuer reads own internships" ON public.internships FOR SELECT TO authenticated
  USING (issuer_id = private.current_issuer_id());
CREATE POLICY "issuer updates own internships" ON public.internships FOR UPDATE TO authenticated
  USING (issuer_id = private.current_issuer_id()) WITH CHECK (issuer_id = private.current_issuer_id());
CREATE POLICY "own internships" ON public.internships FOR ALL TO authenticated
  USING (student_id = private.current_student_id()) WITH CHECK (student_id = private.current_student_id());
CREATE POLICY "public internships readable" ON public.internships FOR SELECT TO authenticated
  USING (private.is_public_student(student_id));

-- issuers
DROP POLICY IF EXISTS "admin issuers" ON public.issuers;
DROP POLICY IF EXISTS "issuers readable" ON public.issuers;
DROP POLICY IF EXISTS "own issuer row" ON public.issuers;
CREATE POLICY "admin issuers" ON public.issuers FOR ALL TO authenticated
  USING (private.has_role(auth.uid(), 'admin')) WITH CHECK (private.has_role(auth.uid(), 'admin'));
CREATE POLICY "own issuer row" ON public.issuers FOR ALL TO authenticated
  USING (profile_id = private.current_profile_id()) WITH CHECK (profile_id = private.current_profile_id());
CREATE POLICY "related issuers readable" ON public.issuers FOR SELECT TO authenticated
  USING (private.student_can_see_issuer(id));

-- profiles
DROP POLICY IF EXISTS "admin profile manage" ON public.profiles;
DROP POLICY IF EXISTS "admin profile select" ON public.profiles;
DROP POLICY IF EXISTS "issuer profile select" ON public.profiles;
DROP POLICY IF EXISTS "issuer reads student profiles" ON public.profiles;
DROP POLICY IF EXISTS "own profile insert" ON public.profiles;
DROP POLICY IF EXISTS "own profile select" ON public.profiles;
DROP POLICY IF EXISTS "own profile update" ON public.profiles;
DROP POLICY IF EXISTS "public student profile select" ON public.profiles;
CREATE POLICY "admin profile manage" ON public.profiles FOR ALL TO authenticated
  USING (private.has_role(auth.uid(), 'admin')) WITH CHECK (private.has_role(auth.uid(), 'admin'));
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "own profile select" ON public.profiles FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "public student profile select" ON public.profiles FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.students s WHERE s.profile_id = profiles.id AND s.public_profile_enabled));
CREATE POLICY "issuer reads related student profiles" ON public.profiles FOR SELECT TO authenticated
  USING (
    private.has_role(auth.uid(), 'issuer')
    AND EXISTS (SELECT 1 FROM public.students s WHERE s.profile_id = profiles.id AND private.issuer_can_see_student(s.id))
  );

-- projects
DROP POLICY IF EXISTS "admin projects" ON public.projects;
DROP POLICY IF EXISTS "own projects" ON public.projects;
DROP POLICY IF EXISTS "public projects readable" ON public.projects;
CREATE POLICY "admin projects" ON public.projects FOR ALL TO authenticated
  USING (private.has_role(auth.uid(), 'admin')) WITH CHECK (private.has_role(auth.uid(), 'admin'));
CREATE POLICY "own projects" ON public.projects FOR ALL TO authenticated
  USING (student_id = private.current_student_id()) WITH CHECK (student_id = private.current_student_id());
CREATE POLICY "public projects readable" ON public.projects FOR SELECT TO authenticated
  USING (private.is_public_student(student_id));

-- recruiters
DROP POLICY IF EXISTS "admin recruiters" ON public.recruiters;
DROP POLICY IF EXISTS "own recruiter row" ON public.recruiters;
CREATE POLICY "admin recruiters" ON public.recruiters FOR ALL TO authenticated
  USING (private.has_role(auth.uid(), 'admin')) WITH CHECK (private.has_role(auth.uid(), 'admin'));
CREATE POLICY "own recruiter row" ON public.recruiters FOR ALL TO authenticated
  USING (profile_id = private.current_profile_id()) WITH CHECK (profile_id = private.current_profile_id());

-- skills
DROP POLICY IF EXISTS "admin skills" ON public.skills;
DROP POLICY IF EXISTS "own skills" ON public.skills;
DROP POLICY IF EXISTS "public skills readable" ON public.skills;
CREATE POLICY "admin skills" ON public.skills FOR ALL TO authenticated
  USING (private.has_role(auth.uid(), 'admin')) WITH CHECK (private.has_role(auth.uid(), 'admin'));
CREATE POLICY "own skills" ON public.skills FOR ALL TO authenticated
  USING (student_id = private.current_student_id()) WITH CHECK (student_id = private.current_student_id());
CREATE POLICY "public skills readable" ON public.skills FOR SELECT TO authenticated
  USING (private.is_public_student(student_id));

-- students
DROP POLICY IF EXISTS "admin students" ON public.students;
DROP POLICY IF EXISTS "issuer reads students" ON public.students;
DROP POLICY IF EXISTS "own student row" ON public.students;
DROP POLICY IF EXISTS "public students readable" ON public.students;
CREATE POLICY "admin students" ON public.students FOR ALL TO authenticated
  USING (private.has_role(auth.uid(), 'admin')) WITH CHECK (private.has_role(auth.uid(), 'admin'));
CREATE POLICY "own student row" ON public.students FOR ALL TO authenticated
  USING (profile_id = private.current_profile_id()) WITH CHECK (profile_id = private.current_profile_id());
CREATE POLICY "public students readable" ON public.students FOR SELECT TO authenticated
  USING (public_profile_enabled);
CREATE POLICY "issuer reads related students" ON public.students FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'issuer') AND private.issuer_can_see_student(id));

-- user_roles
DROP POLICY IF EXISTS "own roles readable" ON public.user_roles;
CREATE POLICY "own roles readable" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR private.has_role(auth.uid(), 'admin'));

-- verification_logs
DROP POLICY IF EXISTS "admin logs" ON public.verification_logs;
DROP POLICY IF EXISTS "authenticated can log verification" ON public.verification_logs;
DROP POLICY IF EXISTS "verifier reads own logs" ON public.verification_logs;
CREATE POLICY "admin logs" ON public.verification_logs FOR ALL TO authenticated
  USING (private.has_role(auth.uid(), 'admin')) WITH CHECK (private.has_role(auth.uid(), 'admin'));
CREATE POLICY "authenticated can log verification" ON public.verification_logs FOR INSERT TO authenticated
  WITH CHECK (verifier_id = auth.uid());
CREATE POLICY "verifier reads own logs" ON public.verification_logs FOR SELECT TO authenticated
  USING (verifier_id = auth.uid());

-- replace public helper functions (now unused by policies) with private equivalents
DROP FUNCTION IF EXISTS public.current_profile_id();
DROP FUNCTION IF EXISTS public.current_student_id();
DROP FUNCTION IF EXISTS public.current_issuer_id();
DROP FUNCTION IF EXISTS public.is_public_student(uuid);
DROP FUNCTION IF EXISTS public.has_role(uuid, public.app_role);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $function$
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
END; $function$;