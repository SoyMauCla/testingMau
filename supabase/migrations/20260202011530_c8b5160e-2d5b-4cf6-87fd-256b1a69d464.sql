-- ============================================
-- MIGRACIÓN PARTE 1: Agregar 'superadmin' al enum
-- ============================================

ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'superadmin';