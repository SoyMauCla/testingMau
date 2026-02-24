-- Drop existing policies that cause infinite recursion
DROP POLICY IF EXISTS "Users can view their own calculator results" ON public.calculator_results;
DROP POLICY IF EXISTS "Users can insert calculator results" ON public.calculator_results;
DROP POLICY IF EXISTS "Users can update their own calculator results" ON public.calculator_results;

-- Create a security definer function to get current user ID safely
CREATE OR REPLACE FUNCTION public.get_current_user_id()
RETURNS UUID AS $$
  SELECT auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE SET search_path = public;

-- Create new policies without infinite recursion
CREATE POLICY "Allow anonymous and users to view calculator results" 
ON public.calculator_results 
FOR SELECT 
USING (
  user_id IS NULL OR 
  user_id IN (SELECT id FROM public.users WHERE auth_user_id = public.get_current_user_id())
);

CREATE POLICY "Allow anonymous and users to insert calculator results" 
ON public.calculator_results 
FOR INSERT 
WITH CHECK (
  user_id IS NULL OR 
  user_id IN (SELECT id FROM public.users WHERE auth_user_id = public.get_current_user_id())
);

CREATE POLICY "Allow anonymous and users to update calculator results" 
ON public.calculator_results 
FOR UPDATE 
USING (
  user_id IS NULL OR 
  user_id IN (SELECT id FROM public.users WHERE auth_user_id = public.get_current_user_id())
);