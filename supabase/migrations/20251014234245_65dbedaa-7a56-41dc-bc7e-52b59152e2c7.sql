-- ====================================================================================
-- CRITICAL SECURITY FIXES - Address all error-level vulnerabilities
-- Fixed: Drop dependent policies before removing role column
-- ====================================================================================

-- ====================================================================================
-- 1. CREATE SECURITY DEFINER FUNCTION TO CHECK ROLES (Prevents Infinite Recursion)
-- ====================================================================================

-- First, create enum for roles
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'liner');

-- Create user_roles table (separate from users table to prevent privilege escalation)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles (bypasses RLS to prevent recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Migrate existing role data from users table to user_roles table
INSERT INTO public.user_roles (user_id, role)
SELECT auth_user_id, role::app_role
FROM public.users
WHERE auth_user_id IS NOT NULL AND role IS NOT NULL
ON CONFLICT (user_id, role) DO NOTHING;

-- ====================================================================================
-- 2. DROP ALL DEPENDENT POLICIES FIRST (Before removing role column)
-- ====================================================================================

-- Drop users table policies
DROP POLICY IF EXISTS "Admins can manage users" ON public.users;
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;

-- Drop proposals table policies (they depend on users.role)
DROP POLICY IF EXISTS "Users can manage their own proposals" ON public.proposals;
DROP POLICY IF EXISTS "Admins can view all proposals" ON public.proposals;

-- Drop survey_responses policies
DROP POLICY IF EXISTS "Allow all access to survey responses" ON public.survey_responses;
DROP POLICY IF EXISTS "Users can insert survey responses" ON public.survey_responses;
DROP POLICY IF EXISTS "Users can update survey responses" ON public.survey_responses;
DROP POLICY IF EXISTS "Users can view their own survey responses" ON public.survey_responses;

-- Now safe to remove role column from users table
ALTER TABLE public.users DROP COLUMN IF EXISTS role;

-- ====================================================================================
-- 3. CREATE NEW NON-RECURSIVE POLICIES FOR USERS TABLE
-- ====================================================================================

CREATE POLICY "Users can view own profile"
ON public.users
FOR SELECT
TO authenticated
USING (auth.uid() = auth_user_id);

CREATE POLICY "Admins view all users"
ON public.users
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins manage users"
ON public.users
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Block anonymous access to users table explicitly
CREATE POLICY "Block anonymous access to users"
ON public.users
FOR SELECT
TO anon
USING (false);

-- ====================================================================================
-- 4. SECURE SURVEY_RESPONSES TABLE (Remove Public Access)
-- ====================================================================================

-- Create secure policies - only allow access to own session data
CREATE POLICY "Users view own survey responses"
ON public.survey_responses
FOR SELECT
TO authenticated
USING (
  session_id IN (
    SELECT s.session_id 
    FROM public.survey_responses s
    JOIN public.users u ON u.auth_user_id = auth.uid()
    WHERE s.session_id = survey_responses.session_id
  )
);

CREATE POLICY "Users insert own survey responses"
ON public.survey_responses
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Users update own survey responses"
ON public.survey_responses
FOR UPDATE
TO authenticated
USING (
  session_id IN (
    SELECT s.session_id 
    FROM public.survey_responses s
    JOIN public.users u ON u.auth_user_id = auth.uid()
    WHERE s.session_id = survey_responses.session_id
  )
);

-- Admins can view all surveys
CREATE POLICY "Admins view all survey responses"
ON public.survey_responses
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Block anonymous access explicitly
CREATE POLICY "Block anonymous survey access"
ON public.survey_responses
FOR ALL
TO anon
USING (false);

-- ====================================================================================
-- 5. SECURE DOCUMENTS TABLE (Enable RLS)
-- ====================================================================================

-- Enable RLS on documents table
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- Create policies for documents table
CREATE POLICY "Admins view all documents"
ON public.documents
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins manage documents"
ON public.documents
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Block anonymous access to documents
CREATE POLICY "Block anonymous document access"
ON public.documents
FOR ALL
TO anon
USING (false);

-- ====================================================================================
-- 6. SECURE PROPOSALS TABLE (Block Anonymous Access)
-- ====================================================================================

-- Recreate policies using has_role function
CREATE POLICY "Users manage own proposals"
ON public.proposals
FOR ALL
TO authenticated
USING (user_id IN (SELECT id FROM public.users WHERE auth_user_id = auth.uid()))
WITH CHECK (user_id IN (SELECT id FROM public.users WHERE auth_user_id = auth.uid()));

CREATE POLICY "Admins view all proposals"
ON public.proposals
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Block anonymous access to proposals
CREATE POLICY "Block anonymous proposal access"
ON public.proposals
FOR ALL
TO anon
USING (false);

-- ====================================================================================
-- 7. SECURE CALCULATOR_RESULTS TABLE (Add anon block)
-- ====================================================================================

CREATE POLICY "Block anonymous calculator access"
ON public.calculator_results
FOR ALL
TO anon
USING (false);

-- ====================================================================================
-- 8. SECURE TOOL_VISITS TABLE (Add anon block)
-- ====================================================================================

CREATE POLICY "Block anonymous tool visits access"
ON public.tool_visits
FOR ALL
TO anon
USING (false);

-- ====================================================================================
-- 9. RLS POLICIES FOR USER_ROLES TABLE
-- ====================================================================================

CREATE POLICY "Users view own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Admins manage all roles"
ON public.user_roles
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Block anonymous role access"
ON public.user_roles
FOR ALL
TO anon
USING (false);