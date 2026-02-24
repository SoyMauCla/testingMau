-- Corregir las funciones para agregar search_path
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (auth_user_id, name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
    NEW.email
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Crear políticas para survey_responses que no tenía
CREATE POLICY "Users can view their own survey responses" 
ON public.survey_responses 
FOR SELECT 
USING (true);

CREATE POLICY "Users can insert survey responses" 
ON public.survey_responses 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Users can update survey responses" 
ON public.survey_responses 
FOR UPDATE 
USING (true);