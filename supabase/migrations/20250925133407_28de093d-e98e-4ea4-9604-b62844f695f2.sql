-- Create table for socio vs no socio calculator data
CREATE TABLE IF NOT EXISTS public.calculator_results (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES public.users(id),
    session_id uuid NOT NULL DEFAULT gen_random_uuid(),
    calculator_type text NOT NULL DEFAULT 'socio_vs_nosocio',
    config_data jsonb NOT NULL DEFAULT '{}',
    selected_items jsonb NOT NULL DEFAULT '[]',
    results jsonb NOT NULL DEFAULT '{}',
    total_savings numeric DEFAULT 0,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.calculator_results ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own calculator results" 
ON public.calculator_results 
FOR SELECT 
USING (auth.uid() IN (SELECT auth_user_id FROM public.users WHERE id = user_id) OR user_id IS NULL);

CREATE POLICY "Users can insert calculator results" 
ON public.calculator_results 
FOR INSERT 
WITH CHECK (auth.uid() IN (SELECT auth_user_id FROM public.users WHERE id = user_id) OR user_id IS NULL);

CREATE POLICY "Users can update their own calculator results" 
ON public.calculator_results 
FOR UPDATE 
USING (auth.uid() IN (SELECT auth_user_id FROM public.users WHERE id = user_id) OR user_id IS NULL);

-- Add trigger for updated_at
CREATE TRIGGER update_calculator_results_updated_at
    BEFORE UPDATE ON public.calculator_results
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();