CREATE TABLE public.pending_phone_verifications (
  proof text PRIMARY KEY,
  phone text NOT NULL,
  expires_at timestamp with time zone NOT NULL,
  consumed_at timestamp with time zone
);

ALTER TABLE public.pending_phone_verifications ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.pending_phone_verifications FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.pending_phone_verifications TO service_role;

UPDATE public.profiles
SET mobile_verified = FALSE
WHERE mobile_verified IS DISTINCT FROM FALSE;

CREATE OR REPLACE FUNCTION public.prevent_unverified_mobile_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF current_setting('request.jwt.claim.role', true) = 'service_role'
    OR pg_trigger_depth() > 1 THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.mobile_number IS NOT NULL OR COALESCE(NEW.mobile_verified, FALSE) THEN
      RAISE EXCEPTION 'Phone numbers must be verified by the server';
    END IF;
  ELSIF NEW.mobile_number IS DISTINCT FROM OLD.mobile_number
    OR NEW.mobile_verified IS DISTINCT FROM OLD.mobile_verified THEN
    RAISE EXCEPTION 'Phone numbers must be verified by the server';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_profile_mobile_verification
BEFORE INSERT OR UPDATE OF mobile_number, mobile_verified
ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.prevent_unverified_mobile_changes();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  verified_mobile text := NULLIF(new.raw_user_meta_data->>'mobile_number', '');
  verification_proof text := NULLIF(new.raw_user_meta_data->>'phone_verification_proof', '');
  proof_consumed boolean := FALSE;
BEGIN
  IF verified_mobile IS NULL OR verification_proof IS NULL THEN
    RAISE EXCEPTION 'A verified mobile number is required to create an account';
  END IF;

  UPDATE public.pending_phone_verifications
  SET consumed_at = now()
  WHERE proof = verification_proof
    AND phone = verified_mobile
    AND consumed_at IS NULL
    AND expires_at > now()
  RETURNING TRUE INTO proof_consumed;

  IF NOT COALESCE(proof_consumed, FALSE) THEN
    RAISE EXCEPTION 'Phone verification is missing, expired, or already used';
  END IF;

  INSERT INTO public.profiles (id, full_name, email, mobile_number, mobile_verified)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email,
    verified_mobile,
    TRUE
  );

  RETURN new;
END;
$$;
