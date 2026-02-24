// Tipos para el sistema de incentivos oficiales - MDC 2026

// === CERTIFICADOS PREMIUM (REGRESO) 2026 ===

// Hotel donde se usará el certificado Premium
export type PremiumCertificateHotel = 'XCARET_MEXICO' | 'XCARET_ARTE';

// Configuración detallada de certificados Premium
export interface PremiumCertificateSelection {
  hotel: PremiumCertificateHotel;
  cantidad: number;
}

// Resultado del cálculo de costos de certificados Premium
export interface PremiumCertificateCostResult {
  included: number;      // Certificados incluidos sin costo
  extras: number;        // Certificados extra con costo
  costPerExtra: number;  // Costo por certificado extra según hotel
  totalCost: number;     // Costo total solo de los extras
}

// === PACKEO DE UTILIDAD (Ingeniería Financiera) ===
export interface PackeoUtilidad {
  precioLista: number;        // Precio base del nivel detectado
  precioVenta: number;        // Lo que el cliente paga
  utilidadInicial: number;    // precioVenta - precioLista (sobreprecio)
  costoIncentivos: number;    // Suma de incentivos packeados
  baseComisionable: number;   // precioLista + costoIncentivos
  utilidadFinal: number;      // precioVenta - baseComisionable
  porcentajeUtilidad: number; // (utilidadFinal / precioVenta) * 100
}

// === MOTOR DE PRECIOS MOVE IN 2026 ===

// Hotel disponible para Move In
export type MoveInHotel = 'XCARET_MEXICO' | 'XCARET_ARTE' | 'CASA_DE_LA_PLAYA';

// Legacy alias for backwards compatibility
export type MoveInnHotel = MoveInHotel;

// Configuración de ocupación por certificado Move In
export interface MoveInOccupancy {
  hotel: MoveInHotel;
  isSingleOccupancy?: boolean; // true = ocupación sencilla (1 persona)
  extraAdults: number;    // Adultos extra (más allá de ocupación doble)
  extraChildren: number;  // Niños 6-17 años (solo aplica en México)
  infants: number;        // Infantes 0-5 años (solo aplica en México, sin costo)
  teens: number;          // Jóvenes 16+ (solo Arte/CDLP, mismo costo que adulto)
}

// Legacy alias for backwards compatibility
export type MoveInnOccupancy = MoveInOccupancy;

// Un cuarto/certificado individual de noches libres (2026)
export interface FreeNightRoom {
  id: string;              // UUID único para identificar el cuarto
  nights: number;          // 1-10 noches
  hotel: MoveInHotel;
  isSingleOccupancy?: boolean; // true = ocupación sencilla (1 persona)
  extraAdults: number;
  extraChildren: number;
  infants: number;         // Infantes 0-5 años (solo aplica en México, sin costo)
  teens: number;           // Jóvenes 16+ (solo Arte/CDLP, mismo costo que adulto)
}

// Selección detallada de Move In con configuración por tipo de noche
export interface MoveInDetailedSelection {
  n3: { count: number; config: MoveInOccupancy | null };
  n4: { count: number; config: MoveInOccupancy | null };
  n5: { count: number; config: MoveInOccupancy | null };
  n6: { count: number; config: MoveInOccupancy | null };
  // Legacy - mantener para compatibilidad
  nFree?: { nights: number; count: number; config: MoveInOccupancy | null };
  // NUEVO 2026: Arreglo de cuartos individuales con configuración independiente
  freeRooms: FreeNightRoom[];
}

// Legacy alias for backwards compatibility
export type MoveInnDetailedSelection = MoveInDetailedSelection;

// Breakdown de un item de Move In calculado
export interface MoveInBreakdownItem {
  nights: number;
  count: number;
  hotel: string;
  hotelLabel: string;
  dailyRate: number;
  extraAdults: number;
  extraChildren: number;
  totalCost: number;
}

// Legacy alias for backwards compatibility
export type MoveInnBreakdownItem = MoveInBreakdownItem;

// Resultado del cálculo dinámico de Move In
export interface MoveInCalculationResult {
  total: number;
  breakdown: MoveInBreakdownItem[];
}

// Legacy alias for backwards compatibility
export type MoveInnCalculationResult = MoveInCalculationResult;

// === SERVICIOS EXTRA 2026 ===
export interface ExtraServicesSelection {
  cenaHaXaac2pax: number;     // Cantidad de cenas 2 personas
  cenaHaXaac1pax: number;     // Cantidad de cenas 1 persona
  accesoIlimitado: number;    // Certificados acceso ilimitado
  recorrimientoMensualidad: number; // Recorrimientos de mensualidad
  semanaBonusRci: number;     // Semanas bonus RCI
  certificadoCdlp: number;    // Certificados Casa de la Playa
}

export interface MoveInLimits {
  n3: number | null; // null = NA (No Autorizado)
  n4: number | null;
  n5: number | null;
  n6: number | null;
}

// Legacy alias for backwards compatibility
export type MoveInnLimits = MoveInLimits;

export interface PlataformasLimits {
  registry: number | null;
  select: number | null;
  elite: number | null;
}

export interface MembershipLevel {
  id: string;
  nombre: string;
  gema: 'Perla' | 'Plata' | 'Oro' | 'Platino' | 'Diamante' | 'Diamante Azul' | 'Black';
  precio: number;
  años: number;
  topes: {
    moveInn: MoveInnLimits;
    plataformas: PlataformasLimits;
    rci: number;
    cruise: number;
  };
  cc: { min: number; max: number };
  sp: { sp1: number; sp2: number };
}

export interface PremiumLimits {
  total: number;
  max2a1: number;
}

// === INCENTIVOS DE PRIMERA VISITA (Sujetos al Candado de Enganche) ===
export interface FirstVisitIncentives {
  moveInn: {
    n3: number;
    n4: number;
    n5: number;
    n6: number;
  };
  flyback: number;        // Cantidad de Flybacks $500 (costo: $1,353.72 c/u)
  clubCash: number;       // Monto en USD (sin tope fijo, limitado por enganche)
  tourYate: number;       // Cantidad de tours (costo: $1,810 c/u)
}

// === INCENTIVOS PREMIUM (Post-Venta - Liberados por avance de pago) ===
export interface PremiumIncentives {
  certificadosPremium: number;      // Liberación: 50% del capital pagado
  certificadosInternacionales: number; // Liberación proporcional
  cruceros: number;                 // Liberación proporcional
}

// === SELECCIÓN COMPLETA DE INCENTIVOS ===
export interface IncentiveSelection {
  membershipLevel: MembershipLevel;
  // Primera Visita (afectados por Candado de Enganche)
  moveInn: {
    n3: number;
    n4: number;
    n5: number;
    n6: number;
  };
  // Move In Detallado 2026 (nuevo - con hotel y ocupación)
  moveInnDetailed?: MoveInnDetailedSelection;
  flyback: number;
  clubCash: number;
  tourYate: number;
  // Premium (post-venta, liberados por pago)
  certificadosPremium: number;
  certificadosInternacionales: number;
  // Certificados Premium 2026 (con diferenciación de hotel)
  premiumCertificates?: PremiumCertificateSelection;
  // Certificados de Regreso 2026 (Semanas Premium con noches individuales)
  returnCertificates?: ReturnCertificate[];
  // Incluidos sin costo de packeo
  plataformas: {
    registry: number;
    select: number;
    elite: number;
  };
  rciIncluded: boolean;
  cruiseIncluded: boolean;
  // Servicios Extra 2026
  extraServices?: ExtraServicesSelection;
  // RCI Semanas Extra 2026 (resto de base comisionable)
  rciWeeksExtra?: number;
  // NUEVO: Regalos sin costo (solo checkboxes de visibilidad)
  zeroCostGifts?: ZeroCostGifts;
  // Legacy - mantener para compatibilidad
  premium: {
    flyback1a1: number;
    flyback2a1: number;
  };
}

// === RESUMEN DE INCENTIVOS ===
export interface IncentiveSummary {
  // Costos de Primera Visita
  moveInnValue: number;
  moveInnDetail: string;
  flybackValue: number;
  flybackDetail: string;
  clubCashValue: number;
  tourYateValue: number;
  tourYateDetail: string;
  firstVisitTotalCost: number; // MOVE INN + Flyback + ClubCash + TourYate
  
  // Costos Premium (no afectan Candado de Enganche)
  certificadosPremiumValue: number;
  certificadosInternacionalesValue: number;
  premiumTotalCost: number;
  
  // Legacy
  premiumValue: number;
  premiumDetail: string;
  
  // Sin costo de packeo
  plataformasTotal: number;
  plataformasDetail: string;
  rciWeeks: number;
  cruiseCredits: number;
  
  // Servicios Extra 2026
  extraServicesValue: number;
  extraServicesDetail: string;
  
  // Totales
  totalPackeoCost: number; // firstVisitTotalCost + premiumTotalCost + extraServicesValue
  totalValue: number; // Valor percibido por el socio
}

// === VALIDACIÓN FINANCIERA DE PACKEO ===
export interface PackeoValidation {
  // Datos de entrada
  anticipo: number;           // Monto del enganche en USD
  precioMembresia: number;    // Precio total de la membresía en USD
  
  // Costos calculados
  costoFirstVisit: number;    // Suma de costos de primera visita
  costoPremium: number;       // Suma de costos premium
  costoTotal: number;         // Total de todos los incentivos
  
  // Límites
  limiteEnganche: number;     // = anticipo (Candado de Enganche)
  limite30Porciento: number;  // = precioMembresia × 0.30 (Tope 30%)
  
  // Validaciones
  cumpleEnganche: boolean;    // costoFirstVisit ≤ anticipo
  cumple30Porciento: boolean; // costoTotal ≤ limite30Porciento
  
  // Márgenes disponibles
  margenEnganche: number;     // anticipo - costoFirstVisit
  margen30Porciento: number;  // limite30Porciento - costoTotal
  
  // Porcentajes usados
  porcentajeEngancheUsado: number;   // (costoFirstVisit / anticipo) * 100
  porcentaje30Usado: number;         // (costoTotal / limite30Porciento) * 100
  
  // Errores
  errors: string[];
}

// === RESULTADO DE VALIDACIÓN PARA AGREGAR INCENTIVO ===
export interface AddIncentiveResult {
  allowed: boolean;
  reason?: string;
  affectsEnganche: boolean; // true si es incentivo de primera visita
}

// === CERTIFICADOS DE REGRESO (Semanas Premium) - 2026 ===

// Certificado de Regreso Individual
export interface ReturnCertificate {
  id: string;              // UUID único
  nights: number;          // 1-14 noches (hasta 2 semanas por certificado)
  hotel: PremiumCertificateHotel;  // XCARET_MEXICO o XCARET_ARTE
}

// === DEDUCCIÓN POR NOCHES OTORGADAS (2026) ===
// Cada noche que el cerrador otorga RESTA de la base comisionable

// Resultado del cálculo de DEDUCCIÓN por noches otorgadas
export interface NightDeductionResult {
  authorizedNights: number;   // Noches máximas autorizadas para este nivel (para referencia/UI)
  awardedNights: number;      // Noches que el cerrador está otorgando
  nightRate: number;          // $431.03 standard o $1,293.10 elite
  deductionAmount: number;    // awardedNights × rate (se RESTA de la base)
}

// Legacy - mantener para compatibilidad temporal (DEPRECADO)
/** @deprecated Use NightDeductionResult instead */
export interface NightRecoveryResult {
  authorizedNights: number;
  awardedNights: number;
  savedNights: number;
  recoveryRate: number;
  recoveryAmount: number;
  baseFromTable: number;
  adjustedBase: number;
}

// ============================================
// REGALOS SIN COSTO (2026) - Solo checkbox
// Afectan percepción del cliente, NO costos de packeo
// ============================================

// Regalo editable personalizado
export interface RegaloCustom {
  enabled: boolean;
  nombre: string;
  descripcion: string;
  valorPercibido: number;
}

export interface ZeroCostGifts {
  certificadoRenovacion: boolean;      // 50% del precio membresía
  certificadoAccesoCdlp: boolean;      // Sin valor monetario
  regaloCustom: RegaloCustom;          // Regalo editable con nombre, descripción y valor
  bonoRci4Semanas: boolean;            // $16,000 USD (4 × $4,000)
  cruiseRewards: boolean;              // Según topes.cruise (renombrado de dobleCruiseRewards)
  certificadoTurquia: boolean;         // $5,000 (micro-costo $150)
  certificadoAccesoIlimitado: boolean; // $1,000 USD
  preciosCongelados: boolean;          // Sin valor monetario
}

// Valor inicial de todos los checkboxes desactivados
export const INITIAL_ZERO_COST_GIFTS: ZeroCostGifts = {
  certificadoRenovacion: false,
  certificadoAccesoCdlp: false,
  regaloCustom: { enabled: false, nombre: '', descripcion: '', valorPercibido: 0 },
  bonoRci4Semanas: false,
  cruiseRewards: false,
  certificadoTurquia: false,
  certificadoAccesoIlimitado: false,
  preciosCongelados: false,
};
