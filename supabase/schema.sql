-- =============================================================================
-- CampusFind — University Lost and Found Management System
-- Starter Supabase PostgreSQL Schema, Row Level Security (RLS), & Storage Setup
-- =============================================================================
-- Run this script in your Supabase project's SQL Editor to provision the
-- database tables, enums, indexes, policies, and storage bucket.

-- 1. Custom Enums
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'item_type') THEN
    CREATE TYPE public.item_type AS ENUM ('lost', 'found');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'item_status') THEN
    CREATE TYPE public.item_status AS ENUM ('open', 'claimed', 'resolved', 'archived');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'claim_status') THEN
    CREATE TYPE public.claim_status AS ENUM ('pending', 'approved', 'rejected', 'withdrawn');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE public.user_role AS ENUM ('student', 'staff', 'admin');
  END IF;
END
$$;

-- 2. Profiles Table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  university_email TEXT NOT NULL UNIQUE,
  student_or_staff_id TEXT,
  department TEXT,
  phone TEXT,
  avatar_url TEXT,
  role public.user_role NOT NULL DEFAULT 'student',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Items Table (Lost & Found reports)
CREATE TABLE IF NOT EXISTS public.items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type public.item_type NOT NULL,
  status public.item_status NOT NULL DEFAULT 'open',
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  campus_location TEXT NOT NULL,
  location_details TEXT,
  event_date DATE NOT NULL,
  image_url TEXT,
  image_path TEXT,
  contact_preference TEXT DEFAULT 'in_app',
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_items_type_status ON public.items(type, status);
CREATE INDEX IF NOT EXISTS idx_items_category ON public.items(category);
CREATE INDEX IF NOT EXISTS idx_items_created_at ON public.items(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_items_reporter ON public.items(reporter_id);

-- 4. Claims Table (Verification requests to reunite items)
CREATE TABLE IF NOT EXISTS public.claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID NOT NULL REFERENCES public.items(id) ON DELETE CASCADE,
  claimant_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status public.claim_status NOT NULL DEFAULT 'pending',
  proof_description TEXT NOT NULL,
  reviewer_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (item_id, claimant_id)
);

CREATE INDEX IF NOT EXISTS idx_claims_item_id ON public.claims(item_id);
CREATE INDEX IF NOT EXISTS idx_claims_claimant_id ON public.claims(claimant_id);

-- 5. Updated-at Trigger
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_items_updated_at ON public.items;
CREATE TRIGGER trg_items_updated_at
  BEFORE UPDATE ON public.items
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_claims_updated_at ON public.claims;
CREATE TRIGGER trg_claims_updated_at
  BEFORE UPDATE ON public.claims
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 6. Automatically create profile on new auth user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, university_email, department, student_or_staff_id)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''), split_part(NEW.email, '@', 1)),
    NEW.email,
    NULLIF(NEW.raw_user_meta_data ->> 'department', ''),
    NULLIF(NEW.raw_user_meta_data ->> 'student_or_staff_id', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 7. Grant Data API Privileges & Enable Row Level Security (RLS)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT (id, full_name) ON TABLE public.profiles TO anon;
GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT ALL ON TABLE public.profiles TO service_role;

GRANT SELECT ON TABLE public.items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.items TO authenticated;
GRANT ALL ON TABLE public.items TO service_role;

GRANT SELECT, INSERT, UPDATE ON TABLE public.claims TO authenticated;
GRANT ALL ON TABLE public.claims TO service_role;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Profiles are viewable by authenticated users"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- Items Policies
CREATE POLICY "Anyone can view non-archived items"
  ON public.items FOR SELECT
  USING (status <> 'archived' OR (SELECT auth.uid()) = reporter_id);

CREATE POLICY "Authenticated users can create items"
  ON public.items FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = reporter_id);

CREATE POLICY "Reporters can update their own items"
  ON public.items FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = reporter_id)
  WITH CHECK ((SELECT auth.uid()) = reporter_id);

CREATE POLICY "Reporters can delete their own items"
  ON public.items FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = reporter_id);

-- Claims Policies
CREATE POLICY "Claimants and item reporters can view claims"
  ON public.claims FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = claimant_id
    OR EXISTS (
      SELECT 1 FROM public.items
      WHERE items.id = claims.item_id AND items.reporter_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Authenticated users can submit claims on others' items"
  ON public.claims FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = claimant_id
    AND EXISTS (
      SELECT 1 FROM public.items
      WHERE items.id = claims.item_id AND items.reporter_id <> (SELECT auth.uid())
    )
  );

CREATE POLICY "Claimants or reporters can update claim status"
  ON public.claims FOR UPDATE
  TO authenticated
  USING (
    (SELECT auth.uid()) = claimant_id
    OR EXISTS (
      SELECT 1 FROM public.items
      WHERE items.id = claims.item_id AND items.reporter_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    (SELECT auth.uid()) = claimant_id
    OR EXISTS (
      SELECT 1 FROM public.items
      WHERE items.id = claims.item_id AND items.reporter_id = (SELECT auth.uid())
    )
  );

-- 8. Storage Bucket for Item Images
INSERT INTO storage.buckets (id, name, public)
VALUES ('item-images', 'item-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view item images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'item-images');

CREATE POLICY "Authenticated users can upload item images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'item-images'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

CREATE POLICY "Users can update their own item images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'item-images'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  )
  WITH CHECK (
    bucket_id = 'item-images'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

CREATE POLICY "Users can delete their own item images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'item-images'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );
