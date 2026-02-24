-- ============================================
-- MIGRACIÓN PARTE 2: Tablas, RLS, Storage y Seed Data
-- ============================================

-- ============================================
-- 1. TABLA: membership_config (34 niveles)
-- ============================================

CREATE TABLE public.membership_config (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  gema TEXT NOT NULL,
  precio NUMERIC NOT NULL,
  anos INTEGER NOT NULL,
  topes JSONB NOT NULL DEFAULT '{}',
  cc JSONB NOT NULL DEFAULT '{}',
  sp JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id)
);

ALTER TABLE public.membership_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read membership config"
  ON public.membership_config FOR SELECT
  USING (true);

CREATE POLICY "Superadmin can insert membership config"
  ON public.membership_config FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'superadmin'));

CREATE POLICY "Superadmin can update membership config"
  ON public.membership_config FOR UPDATE
  USING (public.has_role(auth.uid(), 'superadmin'));

CREATE POLICY "Superadmin can delete membership config"
  ON public.membership_config FOR DELETE
  USING (public.has_role(auth.uid(), 'superadmin'));

-- ============================================
-- 2. TABLA: perceived_values_config
-- ============================================

CREATE TABLE public.perceived_values_config (
  key TEXT PRIMARY KEY,
  value NUMERIC NOT NULL,
  label TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id)
);

ALTER TABLE public.perceived_values_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read perceived values"
  ON public.perceived_values_config FOR SELECT
  USING (true);

CREATE POLICY "Superadmin can insert perceived values"
  ON public.perceived_values_config FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'superadmin'));

CREATE POLICY "Superadmin can update perceived values"
  ON public.perceived_values_config FOR UPDATE
  USING (public.has_role(auth.uid(), 'superadmin'));

CREATE POLICY "Superadmin can delete perceived values"
  ON public.perceived_values_config FOR DELETE
  USING (public.has_role(auth.uid(), 'superadmin'));

-- ============================================
-- 3. TABLA: hotel_rates_config
-- ============================================

CREATE TABLE public.hotel_rates_config (
  hotel_id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  base_double NUMERIC NOT NULL,
  base_single NUMERIC NOT NULL,
  extra_adult NUMERIC NOT NULL,
  extra_child NUMERIC NOT NULL DEFAULT 0,
  infant_cost NUMERIC NOT NULL DEFAULT 0,
  teen_cost NUMERIC NOT NULL DEFAULT 0,
  allows_children BOOLEAN NOT NULL DEFAULT false,
  allows_infants BOOLEAN NOT NULL DEFAULT false,
  allows_teens BOOLEAN NOT NULL DEFAULT false,
  min_age INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id)
);

ALTER TABLE public.hotel_rates_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read hotel rates"
  ON public.hotel_rates_config FOR SELECT
  USING (true);

CREATE POLICY "Superadmin can insert hotel rates"
  ON public.hotel_rates_config FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'superadmin'));

CREATE POLICY "Superadmin can update hotel rates"
  ON public.hotel_rates_config FOR UPDATE
  USING (public.has_role(auth.uid(), 'superadmin'));

CREATE POLICY "Superadmin can delete hotel rates"
  ON public.hotel_rates_config FOR DELETE
  USING (public.has_role(auth.uid(), 'superadmin'));

-- ============================================
-- 4. TABLA: presentation_slides
-- ============================================

CREATE TABLE public.presentation_slides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  language TEXT NOT NULL CHECK (language IN ('es', 'en')),
  slide_number INTEGER NOT NULL,
  image_url TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id),
  UNIQUE (language, slide_number)
);

ALTER TABLE public.presentation_slides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read presentation slides"
  ON public.presentation_slides FOR SELECT
  USING (true);

CREATE POLICY "Superadmin can insert slides"
  ON public.presentation_slides FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'superadmin'));

CREATE POLICY "Superadmin can update slides"
  ON public.presentation_slides FOR UPDATE
  USING (public.has_role(auth.uid(), 'superadmin'));

CREATE POLICY "Superadmin can delete slides"
  ON public.presentation_slides FOR DELETE
  USING (public.has_role(auth.uid(), 'superadmin'));

-- ============================================
-- 5. CREAR BUCKET DE STORAGE
-- ============================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'presentation-slides',
  'presentation-slides',
  true,
  2097152,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
);

-- Políticas de Storage
CREATE POLICY "Public can view presentation slides"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'presentation-slides');

CREATE POLICY "Superadmin can upload slides"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'presentation-slides' 
    AND public.has_role(auth.uid(), 'superadmin')
  );

CREATE POLICY "Superadmin can update slides storage"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'presentation-slides' 
    AND public.has_role(auth.uid(), 'superadmin')
  );

CREATE POLICY "Superadmin can delete slides storage"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'presentation-slides' 
    AND public.has_role(auth.uid(), 'superadmin')
  );

-- ============================================
-- 6. SEED DATA: Valores Percibidos
-- ============================================

INSERT INTO public.perceived_values_config (key, value, label) VALUES
  ('rciWeekPublicPrice', 4000, 'Precio público semana RCI'),
  ('rciWeekMemberPrice', 818, 'Precio socio semana RCI'),
  ('rciBonusWeekTax', 339, 'Impuesto Semana Bonus RCI'),
  ('nightXcaret', 1000, 'Valor noche Hoteles Xcaret'),
  ('flybackFaceValue', 5000, 'Valor facial Flyback'),
  ('tourYateValue', 2500, 'Valor Tour Yate'),
  ('clubCashMultiplier', 1, 'Multiplicador Club Cash'),
  ('certificadoPremiumNights', 4, 'Noches por Certificado Premium'),
  ('cruiseCreditValue', 1, 'Valor Cruise Credit');

-- ============================================
-- 7. SEED DATA: Tarifas de Hoteles
-- ============================================

INSERT INTO public.hotel_rates_config (hotel_id, label, base_double, base_single, extra_adult, extra_child, infant_cost, teen_cost, allows_children, allows_infants, allows_teens, min_age) VALUES
  ('XCARET_MEXICO', 'Hotel Xcaret México', 443.96, 332.97, 166.49, 166.49, 0, 166.49, true, true, false, 0),
  ('XCARET_ARTE', 'Hotel Xcaret Arte', 547.60, 410.70, 205.35, 0, 0, 205.35, false, false, true, 16),
  ('CASA_DE_LA_PLAYA', 'La Casa de la Playa', 1743.95, 1743.95, 653.98, 0, 0, 653.98, false, false, true, 16);

-- ============================================
-- 8. SEED DATA: 34 Niveles de Membresía
-- ============================================

INSERT INTO public.membership_config (id, nombre, gema, precio, anos, topes, cc, sp) VALUES
  ('perla_1', 'PERLA 1', 'Perla', 11000, 10, '{"moveInn":{"n3":1,"n4":null,"n5":null,"n6":null},"plataformas":{"registry":null,"select":null,"elite":null},"rci":20,"cruise":2000}', '{"min":949,"max":1149}', '{"sp1":750,"sp2":1000}'),
  ('perla_2', 'PERLA 2', 'Perla', 12500, 10, '{"moveInn":{"n3":1,"n4":null,"n5":null,"n6":null},"plataformas":{"registry":null,"select":null,"elite":null},"rci":20,"cruise":2000}', '{"min":949,"max":1149}', '{"sp1":750,"sp2":1000}'),
  ('perla_3', 'PERLA 3', 'Perla', 13500, 10, '{"moveInn":{"n3":1,"n4":null,"n5":null,"n6":null},"plataformas":{"registry":null,"select":null,"elite":null},"rci":20,"cruise":2000}', '{"min":949,"max":1149}', '{"sp1":750,"sp2":1000}'),
  ('perla_4', 'PERLA 4', 'Perla', 16000, 10, '{"moveInn":{"n3":1,"n4":null,"n5":null,"n6":null},"plataformas":{"registry":null,"select":null,"elite":null},"rci":20,"cruise":2000}', '{"min":949,"max":1149}', '{"sp1":750,"sp2":1000}'),
  ('plata_1', 'PLATA 1', 'Plata', 18500, 20, '{"moveInn":{"n3":1,"n4":1,"n5":1,"n6":null},"plataformas":{"registry":null,"select":null,"elite":null},"rci":40,"cruise":2500}', '{"min":1239,"max":1539}', '{"sp1":1000,"sp2":1500}'),
  ('plata_2', 'PLATA 2', 'Plata', 20500, 20, '{"moveInn":{"n3":1,"n4":1,"n5":1,"n6":null},"plataformas":{"registry":null,"select":null,"elite":null},"rci":40,"cruise":2500}', '{"min":1239,"max":1539}', '{"sp1":1000,"sp2":1500}'),
  ('plata_3', 'PLATA 3', 'Plata', 22500, 20, '{"moveInn":{"n3":2,"n4":1,"n5":1,"n6":null},"plataformas":{"registry":1,"select":1,"elite":null},"rci":40,"cruise":2500}', '{"min":1239,"max":1539}', '{"sp1":1000,"sp2":1500}'),
  ('plata_4', 'PLATA 4', 'Plata', 30400, 20, '{"moveInn":{"n3":2,"n4":1,"n5":1,"n6":null},"plataformas":{"registry":1,"select":1,"elite":null},"rci":40,"cruise":2500}', '{"min":1239,"max":1539}', '{"sp1":1000,"sp2":1500}'),
  ('oro_1', 'ORO 1', 'Oro', 34900, 30, '{"moveInn":{"n3":3,"n4":3,"n5":3,"n6":2},"plataformas":{"registry":1,"select":1,"elite":null},"rci":60,"cruise":3000}', '{"min":1239,"max":1739}', '{"sp1":1000,"sp2":2000}'),
  ('oro_2', 'ORO 2', 'Oro', 36900, 30, '{"moveInn":{"n3":3,"n4":3,"n5":3,"n6":2},"plataformas":{"registry":1,"select":1,"elite":null},"rci":60,"cruise":3000}', '{"min":1239,"max":1739}', '{"sp1":1000,"sp2":2000}'),
  ('oro_3', 'ORO 3', 'Oro', 40900, 30, '{"moveInn":{"n3":3,"n4":3,"n5":3,"n6":2},"plataformas":{"registry":1,"select":1,"elite":null},"rci":60,"cruise":3000}', '{"min":1239,"max":1739}', '{"sp1":1000,"sp2":2000}'),
  ('oro_4', 'ORO 4', 'Oro', 43400, 30, '{"moveInn":{"n3":3,"n4":3,"n5":3,"n6":2},"plataformas":{"registry":1,"select":1,"elite":null},"rci":60,"cruise":3000}', '{"min":1239,"max":1739}', '{"sp1":1000,"sp2":2000}'),
  ('oro_5', 'ORO 5', 'Oro', 46400, 30, '{"moveInn":{"n3":4,"n4":4,"n5":4,"n6":3},"plataformas":{"registry":2,"select":2,"elite":1},"rci":60,"cruise":3000}', '{"min":1239,"max":1739}', '{"sp1":1000,"sp2":2000}'),
  ('platino_1', 'PLATINO 1', 'Platino', 50400, 30, '{"moveInn":{"n3":4,"n4":4,"n5":4,"n6":3},"plataformas":{"registry":2,"select":2,"elite":1},"rci":80,"cruise":4000}', '{"min":1875,"max":2675}', '{"sp1":2000,"sp2":3000}'),
  ('platino_2', 'PLATINO 2', 'Platino', 53400, 30, '{"moveInn":{"n3":4,"n4":4,"n5":4,"n6":3},"plataformas":{"registry":2,"select":2,"elite":1},"rci":80,"cruise":4000}', '{"min":1875,"max":2675}', '{"sp1":2000,"sp2":3000}'),
  ('platino_3', 'PLATINO 3', 'Platino', 55900, 30, '{"moveInn":{"n3":4,"n4":4,"n5":4,"n6":3},"plataformas":{"registry":2,"select":2,"elite":1},"rci":80,"cruise":4000}', '{"min":1875,"max":2675}', '{"sp1":2000,"sp2":3000}'),
  ('platino_4', 'PLATINO 4', 'Platino', 58900, 30, '{"moveInn":{"n3":5,"n4":5,"n5":5,"n6":4},"plataformas":{"registry":3,"select":3,"elite":2},"rci":80,"cruise":4000}', '{"min":1875,"max":2675}', '{"sp1":2000,"sp2":3000}'),
  ('platino_5', 'PLATINO 5', 'Platino', 61900, 30, '{"moveInn":{"n3":5,"n4":5,"n5":5,"n6":4},"plataformas":{"registry":3,"select":3,"elite":2},"rci":80,"cruise":4000}', '{"min":1875,"max":2675}', '{"sp1":2000,"sp2":3000}'),
  ('platino_6', 'PLATINO 6', 'Platino', 64900, 30, '{"moveInn":{"n3":5,"n4":5,"n5":5,"n6":4},"plataformas":{"registry":3,"select":3,"elite":2},"rci":80,"cruise":4000}', '{"min":1875,"max":2675}', '{"sp1":2000,"sp2":3000}'),
  ('diamante_1', 'DIAMANTE 1', 'Diamante', 66400, 30, '{"moveInn":{"n3":5,"n4":5,"n5":5,"n6":4},"plataformas":{"registry":3,"select":3,"elite":2},"rci":100,"cruise":5000}', '{"min":1875,"max":2875}', '{"sp1":2000,"sp2":3000}'),
  ('diamante_2', 'DIAMANTE 2', 'Diamante', 68400, 30, '{"moveInn":{"n3":5,"n4":5,"n5":5,"n6":4},"plataformas":{"registry":3,"select":3,"elite":2},"rci":100,"cruise":5000}', '{"min":1875,"max":2875}', '{"sp1":2000,"sp2":3000}'),
  ('diamante_3', 'DIAMANTE 3', 'Diamante', 72400, 30, '{"moveInn":{"n3":5,"n4":5,"n5":5,"n6":4},"plataformas":{"registry":3,"select":3,"elite":2},"rci":100,"cruise":5000}', '{"min":1875,"max":2875}', '{"sp1":2000,"sp2":3000}'),
  ('diamante_4', 'DIAMANTE 4', 'Diamante', 74400, 30, '{"moveInn":{"n3":6,"n4":6,"n5":6,"n6":5},"plataformas":{"registry":4,"select":4,"elite":3},"rci":100,"cruise":5000}', '{"min":1875,"max":2875}', '{"sp1":2000,"sp2":3000}'),
  ('diamante_5', 'DIAMANTE 5', 'Diamante', 77900, 30, '{"moveInn":{"n3":6,"n4":6,"n5":6,"n6":5},"plataformas":{"registry":4,"select":4,"elite":3},"rci":100,"cruise":5000}', '{"min":1875,"max":2875}', '{"sp1":2000,"sp2":3000}'),
  ('diamante_6', 'DIAMANTE 6', 'Diamante', 79900, 30, '{"moveInn":{"n3":6,"n4":6,"n5":6,"n6":5},"plataformas":{"registry":4,"select":4,"elite":3},"rci":100,"cruise":5000}', '{"min":1875,"max":2875}', '{"sp1":2000,"sp2":3000}'),
  ('diamante_7', 'DIAMANTE 7', 'Diamante', 83900, 30, '{"moveInn":{"n3":7,"n4":7,"n5":7,"n6":6},"plataformas":{"registry":5,"select":5,"elite":3},"rci":100,"cruise":5000}', '{"min":1875,"max":2875}', '{"sp1":2000,"sp2":3000}'),
  ('azul_1', 'AZUL 1', 'Diamante Azul', 168400, 30, '{"moveInn":{"n3":9,"n4":9,"n5":9,"n6":8},"plataformas":{"registry":7,"select":7,"elite":4},"rci":0,"cruise":6000}', '{"min":1979,"max":2979}', '{"sp1":2000,"sp2":3000}'),
  ('azul_2', 'AZUL 2', 'Diamante Azul', 173900, 30, '{"moveInn":{"n3":9,"n4":9,"n5":9,"n6":8},"plataformas":{"registry":7,"select":7,"elite":4},"rci":0,"cruise":6000}', '{"min":1979,"max":2979}', '{"sp1":2000,"sp2":3000}'),
  ('azul_3', 'AZUL 3', 'Diamante Azul', 179400, 30, '{"moveInn":{"n3":9,"n4":9,"n5":9,"n6":8},"plataformas":{"registry":7,"select":7,"elite":4},"rci":0,"cruise":6000}', '{"min":1979,"max":2979}', '{"sp1":2000,"sp2":3000}'),
  ('azul_4', 'AZUL 4', 'Diamante Azul', 184900, 30, '{"moveInn":{"n3":9,"n4":9,"n5":9,"n6":8},"plataformas":{"registry":7,"select":7,"elite":4},"rci":0,"cruise":6000}', '{"min":1979,"max":2979}', '{"sp1":2000,"sp2":3000}'),
  ('azul_5', 'AZUL 5', 'Diamante Azul', 190400, 30, '{"moveInn":{"n3":12,"n4":12,"n5":12,"n6":11},"plataformas":{"registry":10,"select":10,"elite":5},"rci":0,"cruise":6000}', '{"min":1979,"max":2979}', '{"sp1":2000,"sp2":3000}'),
  ('black_1', 'BLACK 1', 'Black', 450000, 30, '{"moveInn":{"n3":27,"n4":27,"n5":27,"n6":26},"plataformas":{"registry":23,"select":23,"elite":23},"rci":0,"cruise":10000}', '{"min":1979,"max":2979}', '{"sp1":2000,"sp2":3002}'),
  ('black_2', 'BLACK 2', 'Black', 479900, 30, '{"moveInn":{"n3":30,"n4":30,"n5":30,"n6":27},"plataformas":{"registry":24,"select":24,"elite":24},"rci":0,"cruise":10000}', '{"min":1979,"max":2979}', '{"sp1":2000,"sp2":3001}'),
  ('black_3', 'BLACK 3', 'Black', 509900, 30, '{"moveInn":{"n3":36,"n4":36,"n5":36,"n6":30},"plataformas":{"registry":26,"select":26,"elite":26},"rci":0,"cruise":10000}', '{"min":1979,"max":2979}', '{"sp1":2000,"sp2":3000}');

-- ============================================
-- 9. SEED DATA: Diapositivas (ES y EN)
-- ============================================

INSERT INTO public.presentation_slides (language, slide_number, image_url) VALUES
  ('es', 1, '/diapositivas/diapositiva1.webp'),
  ('es', 2, '/diapositivas/diapositiva2.webp'),
  ('es', 3, '/diapositivas/diapositiva3.jpg'),
  ('es', 4, '/diapositivas/diapositiva4.webp'),
  ('es', 5, '/diapositivas/diapositiva5.webp'),
  ('es', 6, '/diapositivas/diapositiva6.webp'),
  ('es', 7, '/diapositivas/diapositiva7.webp'),
  ('es', 8, '/diapositivas/diapositiva8.webp'),
  ('es', 9, '/diapositivas/diapositiva9.jpg'),
  ('es', 10, '/diapositivas/diapositiva10.jpg'),
  ('es', 11, '/diapositivas/diapositiva11.webp'),
  ('es', 12, '/diapositivas/diapositiva12.jpg'),
  ('es', 13, '/diapositivas/diapositiva13.jpg'),
  ('es', 14, '/diapositivas/diapositiva14.webp'),
  ('es', 15, '/diapositivas/diapositiva15.webp'),
  ('es', 16, '/diapositivas/diapositiva16.jpg'),
  ('es', 17, '/diapositivas/diapositiva17.webp'),
  ('es', 18, '/diapositivas/diapositiva18.webp'),
  ('es', 19, '/diapositivas/diapositiva19.webp'),
  ('es', 20, '/diapositivas/diapositiva20.webp'),
  ('es', 21, '/diapositivas/diapositiva21.webp'),
  ('es', 22, '/diapositivas/diapositiva22.webp'),
  ('es', 23, '/diapositivas/diapositiva23.webp'),
  ('es', 24, '/diapositivas/diapositiva24.webp'),
  ('es', 25, '/diapositivas/diapositiva25.webp'),
  ('es', 26, '/diapositivas/diapositiva26.webp'),
  ('es', 27, '/diapositivas/diapositiva27.webp'),
  ('en', 1, '/diapositivas-en/diapositiva1.webp'),
  ('en', 2, '/diapositivas-en/diapositiva2.webp'),
  ('en', 3, '/diapositivas-en/diapositiva3.jpg'),
  ('en', 4, '/diapositivas-en/diapositiva4.webp'),
  ('en', 5, '/diapositivas-en/diapositiva5.webp'),
  ('en', 6, '/diapositivas-en/diapositiva6.webp'),
  ('en', 7, '/diapositivas-en/diapositiva7.webp'),
  ('en', 8, '/diapositivas-en/diapositiva8.webp'),
  ('en', 9, '/diapositivas-en/diapositiva9.jpg'),
  ('en', 10, '/diapositivas-en/diapositiva10.jpg'),
  ('en', 11, '/diapositivas-en/diapositiva11.webp'),
  ('en', 12, '/diapositivas-en/diapositiva12.jpg'),
  ('en', 13, '/diapositivas-en/diapositiva13.jpg'),
  ('en', 14, '/diapositivas-en/diapositiva14.webp'),
  ('en', 15, '/diapositivas-en/diapositiva15.webp'),
  ('en', 16, '/diapositivas-en/diapositiva16.jpg'),
  ('en', 17, '/diapositivas-en/diapositiva17.webp'),
  ('en', 18, '/diapositivas-en/diapositiva18.webp'),
  ('en', 19, '/diapositivas-en/diapositiva19.webp'),
  ('en', 20, '/diapositivas-en/diapositiva20.webp'),
  ('en', 21, '/diapositivas-en/diapositiva21.webp'),
  ('en', 22, '/diapositivas-en/diapositiva22.webp'),
  ('en', 23, '/diapositivas-en/diapositiva23.webp'),
  ('en', 24, '/diapositivas-en/diapositiva24.webp'),
  ('en', 25, '/diapositivas-en/diapositiva25.webp'),
  ('en', 26, '/diapositivas-en/diapositiva26.webp'),
  ('en', 27, '/diapositivas-en/diapositiva27.webp');

-- ============================================
-- 10. Triggers para updated_at
-- ============================================

CREATE TRIGGER update_membership_config_updated_at
  BEFORE UPDATE ON public.membership_config
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_perceived_values_updated_at
  BEFORE UPDATE ON public.perceived_values_config
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_hotel_rates_updated_at
  BEFORE UPDATE ON public.hotel_rates_config
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_presentation_slides_updated_at
  BEFORE UPDATE ON public.presentation_slides
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();