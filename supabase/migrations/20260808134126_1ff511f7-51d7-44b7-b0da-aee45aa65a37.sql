
REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.current_profile_id() FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.current_student_id() FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.current_issuer_id() FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.is_public_student(UUID) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.verify_credential(UUID) FROM public;
GRANT EXECUTE ON FUNCTION public.verify_credential(UUID) TO anon, authenticated;
