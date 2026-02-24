-- Asignar rol superadmin al usuario soymrstark1@gmail.com
INSERT INTO public.user_roles (user_id, role)
VALUES ('9fb1dc37-8d85-492d-9299-85824fa9610f', 'superadmin')
ON CONFLICT (user_id, role) DO NOTHING;