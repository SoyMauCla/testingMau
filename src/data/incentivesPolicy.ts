// Lógica Oficial de Incentivos / Regalos por Membresía
// Basado en la Lista de Precios MDC 2026

import { 
  MembershipLevel, 
  PremiumLimits, 
  IncentiveSelection, 
  IncentiveSummary,
  PackeoValidation,
  AddIncentiveResult,
  ExtraServicesSelection,
  PackeoUtilidad,
  MoveInHotel,
  MoveInOccupancy,
  MoveInDetailedSelection,
  MoveInCalculationResult,
  MoveInBreakdownItem,
  PremiumCertificateHotel,
  PremiumCertificateCostResult,
  FreeNightRoom,
  NightRecoveryResult,
  NightDeductionResult,
  ReturnCertificate,
} from '@/types/incentives';

// ============================================
// VALORES PERCIBIDOS PARA EL CLIENTE - 2026
// (Valores de mercado que el cliente percibe)
// ============================================

export const PERCEIVED_VALUES = {
  rciWeekPublicPrice: 4000,      // Precio público por semana RCI (hospedaje equivalente)
  rciWeekMemberPrice: 818,       // Precio que el socio paga por semana RCI regular
  rciBonusWeekTax: 339,          // Impuesto local por Semana Bonus RCI (regalo)
  nightXcaret: 1000,             // Valor promedio por noche en Hoteles Xcaret
  flybackFaceValue: 5000,        // Valor facial total del Flyback ($500/año x 10 años)
  tourYateValue: 2500,           // Valor estimado del tour yate
  clubCashMultiplier: 1,         // Club cash es 1:1
  certificadoPremiumNights: 4,   // Cada certificado premium = 4 noches
  cruiseCreditValue: 1,          // Cruise credits son 1:1
} as const;

/**
 * Calcula el valor percibido por el cliente de todos los incentivos
 * Este valor representa lo que el cliente "siente" que recibe, no el costo para el asesor
 */
export interface PerceivedValueItem {
  icon: string;
  label: string;
  quantity: string;
  perceivedValue: number;
  savingsNote?: string;
  microCost?: number; // Costo operativo pequeño (ej: Turquía $150)
}

export interface PerceivedValueResult {
  items: PerceivedValueItem[];
  totalPerceivedValue: number;
}

export function calculatePerceivedValue(selection: IncentiveSelection): PerceivedValueResult {
  const items: PerceivedValueItem[] = [];
  let totalPerceivedValue = 0;

  // Move In: contar noches totales (paquetes + noches libres legacy + freeRooms 2026)
  const moveInn = selection.moveInn;
  let totalMoveInNights = (moveInn.n3 * 3) + (moveInn.n4 * 4) + (moveInn.n5 * 5) + (moveInn.n6 * 6);
  
  // Agregar noches libres legacy si existen
  if (selection.moveInnDetailed?.nFree) {
    const freeNights = selection.moveInnDetailed.nFree.nights * selection.moveInnDetailed.nFree.count;
    totalMoveInNights += freeNights;
  }
  
  // Agregar noches de freeRooms 2026
  if (selection.moveInnDetailed?.freeRooms) {
    for (const room of selection.moveInnDetailed.freeRooms) {
      totalMoveInNights += room.nights;
    }
  }
  
  if (totalMoveInNights > 0) {
    const moveInValue = totalMoveInNights * PERCEIVED_VALUES.nightXcaret;
    items.push({
      icon: '🏨',
      label: 'Move In',
      quantity: `${totalMoveInNights} noches`,
      perceivedValue: moveInValue,
      savingsNote: `$${PERCEIVED_VALUES.nightXcaret.toLocaleString()}/noche valor público`
    });
    totalPerceivedValue += moveInValue;
  }

  // Certificados de Regreso (Semanas Premium) - del sistema 2026
  if (selection.returnCertificates && selection.returnCertificates.length > 0) {
    const totalReturnNights = selection.returnCertificates.reduce((sum, cert) => sum + cert.nights, 0);
    const returnCertValue = totalReturnNights * PERCEIVED_VALUES.nightXcaret;
    const hotelBreakdown = selection.returnCertificates.reduce((acc, cert) => {
      const hotelName = cert.hotel === 'XCARET_MEXICO' ? 'México' : 'Arte';
      acc[hotelName] = (acc[hotelName] || 0) + cert.nights;
      return acc;
    }, {} as Record<string, number>);
    const hotelDetail = Object.entries(hotelBreakdown).map(([h, n]) => `${n} en ${h}`).join(', ');
    
    items.push({
      icon: '🏨',
      label: 'Certificados de Regreso',
      quantity: `${selection.returnCertificates.length} cert. (${totalReturnNights} noches)`,
      perceivedValue: returnCertValue,
      savingsNote: `${hotelDetail} • $${PERCEIVED_VALUES.nightXcaret.toLocaleString()}/noche valor público`
    });
    totalPerceivedValue += returnCertValue;
  }

  // Certificados Premium Legacy: cada certificado = 4 noches en Xcaret
  const certsPremium = selection.certificadosPremium || selection.premiumCertificates?.cantidad || 0;
  if (certsPremium > 0) {
    const certNights = certsPremium * PERCEIVED_VALUES.certificadoPremiumNights;
    const certValue = certNights * PERCEIVED_VALUES.nightXcaret;
    items.push({
      icon: '🎫',
      label: 'Certificados Premium',
      quantity: `${certsPremium} certificados (${certNights} noches)`,
      perceivedValue: certValue,
      savingsNote: 'Para regresar a Hoteles Xcaret'
    });
    totalPerceivedValue += certValue;
  }

  // RCI Semanas: valor percibido basado en precio público
  if (selection.rciIncluded && selection.membershipLevel.topes.rci > 0) {
    const rciWeeks = selection.membershipLevel.topes.rci;
    const rciValue = rciWeeks * PERCEIVED_VALUES.rciWeekPublicPrice;
    items.push({
      icon: '🌍',
      label: 'Semanas RCI',
      quantity: `${rciWeeks} semanas`,
      perceivedValue: rciValue,
      savingsNote: `Precio público $4,000-$6,000 • Tú pagas $${PERCEIVED_VALUES.rciWeekMemberPrice}/semana`
    });
    totalPerceivedValue += rciValue;
  }

  // 4 Semanas Bonus RCI - SOLO se muestra si el checkbox está activado
  // (Movido a la sección de zeroCostGifts más abajo)

  // Semanas Bonus RCI EXTRAS (regalo adicional de primera visita)
  if (selection.extraServices?.semanaBonusRci && selection.extraServices.semanaBonusRci > 0) {
    const extraBonusWeeks = selection.extraServices.semanaBonusRci;
    const extraBonusValue = extraBonusWeeks * PERCEIVED_VALUES.rciWeekPublicPrice;
    items.push({
      icon: '🎁',
      label: 'Semanas Bonus Extra',
      quantity: `+${extraBonusWeeks} semanas adicionales`,
      perceivedValue: extraBonusValue,
      savingsNote: `Solo pagas $${PERCEIVED_VALUES.rciBonusWeekTax}/semana de impuesto local`
    });
    totalPerceivedValue += extraBonusValue;
  }

  // Flyback
  if (selection.flyback > 0) {
    const flybackValue = selection.flyback * PERCEIVED_VALUES.flybackFaceValue;
    items.push({
      icon: '✈️',
      label: 'Flyback',
      quantity: `${selection.flyback} certificados`,
      perceivedValue: flybackValue,
      savingsNote: 'Valor facial $5,000 USD • Uso: $500/año durante 10 años'
    });
    totalPerceivedValue += flybackValue;
  }

  // Club Cash
  if (selection.clubCash > 0) {
    items.push({
      icon: '💵',
      label: 'Club Cash',
      quantity: `$${selection.clubCash.toLocaleString()} USD`,
      perceivedValue: selection.clubCash,
      savingsNote: 'Crédito para usar en experiencias'
    });
    totalPerceivedValue += selection.clubCash;
  }

  // Tour Yate
  if (selection.tourYate > 0) {
    const tourValue = selection.tourYate * PERCEIVED_VALUES.tourYateValue;
    items.push({
      icon: '🛥️',
      label: 'Tour Yate',
      quantity: `${selection.tourYate} tours`,
      perceivedValue: tourValue,
      savingsNote: 'Experiencia exclusiva en yate'
    });
    totalPerceivedValue += tourValue;
  }

  // Cruise Credits
  if (selection.cruiseIncluded && selection.membershipLevel.topes.cruise > 0) {
    const cruiseValue = selection.membershipLevel.topes.cruise;
    items.push({
      icon: '🚢',
      label: 'Cruise Rewards',
      quantity: `$${cruiseValue.toLocaleString()} USD`,
      perceivedValue: cruiseValue,
      savingsNote: 'Renovable anualmente con membresía Xperience 365 • Hasta 60% en cruceros'
    });
    totalPerceivedValue += cruiseValue;
  }

  // ============================================
  // REGALOS SIN COSTO (checkbox activados)
  // ============================================
  if (selection.zeroCostGifts) {
    const zcg = selection.zeroCostGifts;
    const ml = selection.membershipLevel;

    if (zcg.certificadoRenovacion) {
      const value = ml.precio * 0.5;
      items.push({
        icon: '📜',
        label: 'Certificado de Renovación',
        quantity: 'Doble de años',
        perceivedValue: value,
        savingsNote: `50% de $${ml.precio.toLocaleString()} USD`
      });
      totalPerceivedValue += value;
    }

    if (zcg.certificadoAccesoCdlp) {
      items.push({
        icon: '🏝️',
        label: 'Acceso Casa de la Playa',
        quantity: '1 certificado',
        perceivedValue: 0,
        savingsNote: 'Acceso exclusivo sin costo adicional'
      });
    }

    // Regalo Editable Custom - usa los valores configurados por el cerrador
    if (zcg.regaloCustom?.enabled) {
      items.push({
        icon: '🎁',
        label: zcg.regaloCustom.nombre || 'Regalo Especial',
        quantity: zcg.regaloCustom.descripcion || 'Beneficio exclusivo',
        perceivedValue: zcg.regaloCustom.valorPercibido || 0,
        savingsNote: 'Configurado por el asesor'
      });
      totalPerceivedValue += zcg.regaloCustom.valorPercibido || 0;
    }

    if (zcg.bonoRci4Semanas) {
      items.push({
        icon: '🌍',
        label: 'Bono RCI - 4 Semanas',
        quantity: '4 semanas regalo',
        perceivedValue: 16000,
        savingsNote: '$339 USD impuesto/semana • Valor $4,000/semana'
      });
      totalPerceivedValue += 16000;
    }

    // Cruise Rewards - muestra el valor del tope de la membresía
    if (zcg.cruiseRewards && ml.topes.cruise > 0) {
      const cruiseValue = ml.topes.cruise;
      items.push({
        icon: '🚢',
        label: 'Cruise Rewards',
        quantity: `$${cruiseValue.toLocaleString()} USD`,
        perceivedValue: cruiseValue,
        savingsNote: 'Renovable con Xperience 365 • Hasta 60% en cruceros'
      });
      totalPerceivedValue += cruiseValue;
    }

    if (zcg.certificadoTurquia) {
      items.push({
        icon: '🇹🇷',
        label: '6 Noches en Turquía',
        quantity: '1 certificado',
        perceivedValue: 5000,
        savingsNote: 'Experiencia internacional de lujo',
        microCost: 150
      });
      totalPerceivedValue += 5000;
    }

    if (zcg.certificadoAccesoIlimitado) {
      items.push({
        icon: '♾️',
        label: 'Acceso Ilimitado',
        quantity: 'Cualquier hotel, cualquier fecha',
        perceivedValue: 1000,
        savingsNote: 'HXM y HXA sin restricciones'
      });
      totalPerceivedValue += 1000;
    }

    if (zcg.preciosCongelados) {
      items.push({
        icon: '❄️',
        label: 'Precios Congelados',
        quantity: 'Beneficio estratégico',
        perceivedValue: 0,
        savingsNote: 'Tu inversión protegida contra inflación'
      });
    }
  }

  return { items, totalPerceivedValue };
}

// ============================================
// COSTOS DE PACKEO - LISTA DE PRECIOS 2026
// ============================================

// Costos de Contrato Duales por Gema - Lista 2026
export const CONTRACT_COST_OPTIONS: Record<string, { 
  costo1: number; 
  costo2: number; 
  label: string 
}> = {
  'Perla': { costo1: 949, costo2: 1149, label: 'Perla Contract Fee' },
  'Plata': { costo1: 1239, costo2: 1539, label: 'Plata Contract Fee' },
  'Oro': { costo1: 1539, costo2: 1739, label: 'Oro Contract Fee' },
  'Platino': { costo1: 1875, costo2: 2675, label: 'Diamante / Platino Fee' },
  'Diamante': { costo1: 1875, costo2: 2675, label: 'Diamante / Platino Fee' },
  'Diamante Azul': { costo1: 1979, costo2: 2979, label: 'Black / Azul Contract Fee' },
  'Black': { costo1: 1979, costo2: 2979, label: 'Black / Azul Contract Fee' },
};

// Costos fijos LEGACY para MOVE IN (USD) - Mantener para compatibilidad
export const MOVE_IN_COSTS = {
  n3: 1500,
  n4: 2000,
  n5: 2500,
  n6: 3000,
} as const;

// Legacy alias for backwards compatibility
export const MOVE_INN_COSTS = MOVE_IN_COSTS;

// ============================================
// MOTOR DE PRECIOS DINÁMICO MOVE IN 2026
// Tarifas por noche según hotel y ocupación
// ============================================

export interface HotelRateConfig {
  label: string;
  baseDoubleOccupancy: number;  // Tarifa base para ocupación doble
  baseSingleOccupancy: number;  // Tarifa base para ocupación sencilla (1 persona)
  extraAdultCost: number;       // Costo por adulto extra por noche
  extraChildCost: number;       // Costo por niño 6-17 por noche
  infantCost: number;           // Costo por infante 0-5 por noche
  teenCost: number;             // Costo por joven 16+ por noche (igual a adulto)
  allowsChildren: boolean;      // Si permite menores de 16 (niños 6-17)
  allowsInfants: boolean;       // Si permite infantes (0-5 años)
  allowsTeens: boolean;         // Si permite tracking de jóvenes 16+ separado
  minAge: number;               // Edad mínima permitida
}

export const MOVE_IN_HOTEL_RATES: Record<MoveInHotel, HotelRateConfig> = {
  XCARET_MEXICO: {
    label: 'Hotel Xcaret México',
    baseDoubleOccupancy: 443.96,
    baseSingleOccupancy: 332.97,  // Ocupación sencilla (1 persona)
    extraAdultCost: 166.49,
    extraChildCost: 166.49,  // Niños 6-17 años
    infantCost: 0,           // 0-5 años gratis
    teenCost: 166.49,        // No aplica en México (usa niños 6-17)
    allowsChildren: true,
    allowsInfants: true,     // Único hotel que permite infantes
    allowsTeens: false,      // México usa niños 6-17, no tracking 16+ separado
    minAge: 0,
  },
  XCARET_ARTE: {
    label: 'Hotel Xcaret Arte',
    baseDoubleOccupancy: 547.60,
    baseSingleOccupancy: 410.70,  // Ocupación sencilla (1 persona)
    extraAdultCost: 205.35,
    extraChildCost: 0,       // No aplica
    infantCost: 0,           // No aplica
    teenCost: 205.35,        // Mismo costo que adulto
    allowsChildren: false,   // Solo 16+ años
    allowsInfants: false,    // Solo 16+ años
    allowsTeens: true,       // Permite tracking de jóvenes 16+
    minAge: 16,
  },
  CASA_DE_LA_PLAYA: {
    label: 'La Casa de la Playa',
    baseDoubleOccupancy: 1743.95,
    baseSingleOccupancy: 1743.95, // Mismo precio para sencilla
    extraAdultCost: 653.98,
    extraChildCost: 0,       // No aplica
    infantCost: 0,           // No aplica
    teenCost: 653.98,        // Mismo costo que adulto
    allowsChildren: false,   // Solo 16+ años
    allowsInfants: false,    // Solo 16+ años
    allowsTeens: true,       // Permite tracking de jóvenes 16+
    minAge: 16,
  },
} as const;

// Legacy alias for backwards compatibility
export const MOVE_INN_HOTEL_RATES = MOVE_IN_HOTEL_RATES;

/**
 * Calcula el costo por noche basado en hotel y ocupación
 * Fórmula: Base + (Adultos_Extra × Tarifa_Adulto) + (Niños × Tarifa_Niño) + (Jóvenes16+ × Tarifa_Teen)
 * 
 * @param isSingleOccupancy - Si es true, usa tarifa de ocupación sencilla (1 persona)
 */
export function calculateDailyMoveInRate(
  hotel: MoveInHotel,
  extraAdults: number,
  extraChildren: number,
  teens: number = 0,
  isSingleOccupancy: boolean = false
): number {
  const rates = MOVE_IN_HOTEL_RATES[hotel];
  
  // Usar tarifa sencilla o doble según ocupación base
  const baseRate = isSingleOccupancy 
    ? rates.baseSingleOccupancy 
    : rates.baseDoubleOccupancy;
  
  const dailyRate = baseRate 
    + (extraAdults * rates.extraAdultCost)
    + (rates.allowsChildren ? (extraChildren * rates.extraChildCost) : 0)
    + (rates.allowsTeens ? (teens * rates.teenCost) : 0);
  
  return dailyRate;
}

// Legacy alias for backwards compatibility
export const calculateDailyMoveInnRate = calculateDailyMoveInRate;

/**
 * Calcula el costo total dinámico de Move In para un certificado específico
 * Total = Tarifa_Diaria × Número_de_Noches
 */
export function calculateDynamicMoveInCost(
  nights: number,
  hotel: MoveInHotel,
  extraAdults: number,
  extraChildren: number,
  teens: number = 0,
  isSingleOccupancy: boolean = false
): number {
  const dailyRate = calculateDailyMoveInRate(hotel, extraAdults, extraChildren, teens, isSingleOccupancy);
  return dailyRate * nights;
}

// Legacy alias for backwards compatibility
export const calculateDynamicMoveInnCost = calculateDynamicMoveInCost;

/**
 * Calcula el costo total de todos los Move In seleccionados usando el nuevo motor
 * Retorna el total y un breakdown detallado
 */
export function calculateTotalDynamicMoveInCost(
  moveInDetailed: MoveInDetailedSelection
): MoveInCalculationResult {
  const breakdown: MoveInBreakdownItem[] = [];
  let total = 0;

  // Paquetes fijos de noches
  const nightsMap: { key: 'n3' | 'n4' | 'n5' | 'n6'; nights: number }[] = [
    { key: 'n3', nights: 3 },
    { key: 'n4', nights: 4 },
    { key: 'n5', nights: 5 },
    { key: 'n6', nights: 6 },
  ];

  for (const { key, nights } of nightsMap) {
    const data = moveInDetailed[key];
    if (data.count > 0 && data.config) {
      const dailyRate = calculateDailyMoveInRate(
        data.config.hotel,
        data.config.extraAdults,
        data.config.extraChildren,
        data.config.teens || 0,
        data.config.isSingleOccupancy
      );
      const itemTotal = dailyRate * nights * data.count;
      
      total += itemTotal;
      breakdown.push({
        nights,
        count: data.count,
        hotel: data.config.hotel,
        hotelLabel: MOVE_IN_HOTEL_RATES[data.config.hotel].label,
        dailyRate,
        extraAdults: data.config.extraAdults,
        extraChildren: data.config.extraChildren,
        totalCost: itemTotal
      });
    }
  }

  // Noches Libres Legacy (nFree) - mantener compatibilidad
  if (moveInDetailed.nFree && moveInDetailed.nFree.nights > 0 && moveInDetailed.nFree.count > 0 && moveInDetailed.nFree.config) {
    const freeData = moveInDetailed.nFree;
    const dailyRate = calculateDailyMoveInRate(
      freeData.config.hotel,
      freeData.config.extraAdults,
      freeData.config.extraChildren,
      freeData.config.teens || 0,
      freeData.config.isSingleOccupancy
    );
    const itemTotal = dailyRate * freeData.nights * freeData.count;
    
    total += itemTotal;
    breakdown.push({
      nights: freeData.nights,
      count: freeData.count,
      hotel: freeData.config.hotel,
      hotelLabel: MOVE_IN_HOTEL_RATES[freeData.config.hotel].label,
      dailyRate,
      extraAdults: freeData.config.extraAdults,
      extraChildren: freeData.config.extraChildren,
      totalCost: itemTotal
    });
  }

  // Noches Libres 2026: Array de cuartos individuales
  if (moveInDetailed.freeRooms && moveInDetailed.freeRooms.length > 0) {
    for (const room of moveInDetailed.freeRooms) {
      const dailyRate = calculateDailyMoveInRate(
        room.hotel,
        room.extraAdults,
        room.extraChildren,
        room.teens || 0,
        room.isSingleOccupancy
      );
      const itemTotal = dailyRate * room.nights;
      
      total += itemTotal;
      breakdown.push({
        nights: room.nights,
        count: 1,
        hotel: room.hotel,
        hotelLabel: MOVE_IN_HOTEL_RATES[room.hotel].label,
        dailyRate,
        extraAdults: room.extraAdults,
        extraChildren: room.extraChildren,
        totalCost: itemTotal
      });
    }
  }

  return { total, breakdown };
}

// Legacy alias for backwards compatibility
export const calculateTotalDynamicMoveInnCost = calculateTotalDynamicMoveInCost;

/**
 * Crea una selección detallada vacía de Move In
 */
export function createEmptyMoveInDetailed(): MoveInDetailedSelection {
  const defaultConfig: MoveInOccupancy = {
    hotel: 'XCARET_MEXICO',
    isSingleOccupancy: false,
    extraAdults: 0,
    extraChildren: 0,
    infants: 0,
    teens: 0,
  };
  
  return {
    n3: { count: 0, config: defaultConfig },
    n4: { count: 0, config: defaultConfig },
    n5: { count: 0, config: defaultConfig },
    n6: { count: 0, config: defaultConfig },
    nFree: { nights: 0, count: 0, config: defaultConfig },
    freeRooms: [],  // Array vacío para cuartos individuales
  };
}

// Legacy alias for backwards compatibility
export const createEmptyMoveInnDetailed = createEmptyMoveInDetailed;

/**
 * Sincroniza el moveIn legacy con moveInDetailed
 * Útil para mantener compatibilidad
 * Las noches libres se suman al total de noches para propósitos de seguimiento
 */
export function syncMoveInFromDetailed(detailed: MoveInDetailedSelection): { n3: number; n4: number; n5: number; n6: number } {
  return {
    n3: detailed.n3.count,
    n4: detailed.n4.count,
    n5: detailed.n5.count,
    n6: detailed.n6.count,
    // Las noches libres no se mapean a n3-n6 pero su costo ya está incluido en calculateTotalDynamicMoveInCost
  };
}

// Legacy alias for backwards compatibility
export const syncMoveInnFromDetailed = syncMoveInFromDetailed;

/**
 * Calcula el total de noches de Move In incluyendo noches libres
 * Usado para mostrar el valor percibido al cliente
 */
export function calculateTotalMoveInNights(detailed: MoveInDetailedSelection): number {
  const packaged = (detailed.n3.count * 3) + 
                   (detailed.n4.count * 4) + 
                   (detailed.n5.count * 5) + 
                   (detailed.n6.count * 6);
  // Legacy nFree
  const nFreeLegacy = detailed.nFree ? (detailed.nFree.nights * detailed.nFree.count) : 0;
  // Nuevo 2026: freeRooms array
  const freeRoomsNights = (detailed.freeRooms || []).reduce((sum, room) => sum + room.nights, 0);
  return packaged + nFreeLegacy + freeRoomsNights;
}

// Legacy alias for backwards compatibility
export const calculateTotalMoveInnNights = calculateTotalMoveInNights;

// Costos de incentivos de primera visita
export const FIRST_VISIT_COSTS = {
  flyback500: 1353.72,  // Relación 2:1 (Precio/Costo)
  tourYate: 1810.00,    // Relación 1:1, 8 personas
  clubCash: 1.0,        // 1:1 (el monto es el costo)
} as const;

// === NUEVOS COSTOS DE SERVICIOS EXTRA - LISTA DE PRECIOS 2026 ===
export const EXTRA_SERVICES_COSTS = {
  cenaHaXaac2pax: 400,           // Cena HA/XAAC 2 personas
  cenaHaXaac1pax: 200,           // Cena HA/XAAC 1 persona
  accesoIlimitado: 530,          // Certificado acceso ilimitado
  recorrimientoMensualidad: 50,  // Recorrimiento de mensualidad - Corregido Dic 2025 (antes $550)
  semanaBonusRci: 60,            // Semana bonus RCI
  certificadoCdlp: 30,           // Certificado Casa de la Playa
} as const;

// ============================================
// MOTOR DE COMISIONES v2 - GUÍA DICIEMBRE 2025
// Sistema de Recuperación de Base Comisionable
// ============================================

export const COMMISSION_ENGINE_V2 = {
  // Factor IVA para obtener precio neto
  taxDivisor: 1.16,
  
  // Costo por semana premium (7 noches) - TODAS LAS GEMAS
  premiumWeekCost: 3017.24,
  
  // Valor de recuperación por noche ahorrada
  nightRecoveryValue: {
    standard: 431.03,        // Coral a Diamante
    elite: 1293.10,          // Diamante Azul y Black
  },
  
  // Niveles que usan costo Elite
  eliteLevels: ['Diamante Azul', 'Black'],
  
  // Semanas RCI incluidas sin costo
  rciWeeksIncluded: 4,
  
  // Costo administrativo por semana RCI extra
  rciExtraWeekCost: 60.00,
} as const;

// Catálogo de Noches Autorizadas por Nivel de Membresía - Política 2026
// baseCommission = 0 porque el cálculo se hace dinámicamente con calculateNightRecovery()
export const MEMBERSHIP_NIGHT_ALLOWANCES: Record<string, {
  authorizedNights: number;  // Máximo de noches que puede regalar
  baseCommission: number;    // Legacy - ya no se usa (cálculo dinámico)
}> = {
  // PERLA - Todas 1 semana (7 noches)
  'perla_1': { authorizedNights: 7, baseCommission: 0 },
  'perla_2': { authorizedNights: 7, baseCommission: 0 },
  'perla_3': { authorizedNights: 7, baseCommission: 0 },
  'perla_4': { authorizedNights: 7, baseCommission: 0 },
  'perla_5': { authorizedNights: 7, baseCommission: 0 },
  'perla_6': { authorizedNights: 7, baseCommission: 0 },
  
  // PLATA - Escalado de 1 a 3 semanas
  'plata_1': { authorizedNights: 7, baseCommission: 0 },
  'plata_2': { authorizedNights: 14, baseCommission: 0 },
  'plata_3': { authorizedNights: 14, baseCommission: 0 },
  'plata_4': { authorizedNights: 21, baseCommission: 0 },
  
  // ORO - 3 a 4 semanas
  'oro_1': { authorizedNights: 21, baseCommission: 0 },
  'oro_2': { authorizedNights: 21, baseCommission: 0 },
  'oro_3': { authorizedNights: 21, baseCommission: 0 },
  'oro_4': { authorizedNights: 28, baseCommission: 0 },
  'oro_5': { authorizedNights: 28, baseCommission: 0 },
  'oro_6': { authorizedNights: 28, baseCommission: 0 },
  
  // PLATINO - 4 a 5 semanas
  'platino_1': { authorizedNights: 28, baseCommission: 0 },
  'platino_2': { authorizedNights: 35, baseCommission: 0 },
  'platino_3': { authorizedNights: 35, baseCommission: 0 },
  'platino_4': { authorizedNights: 35, baseCommission: 0 },
  'platino_5': { authorizedNights: 35, baseCommission: 0 },
  'platino_6': { authorizedNights: 35, baseCommission: 0 },
  'platino_7': { authorizedNights: 35, baseCommission: 0 },
  
  // DIAMANTE - 6 a 9 semanas
  'diamante_1': { authorizedNights: 42, baseCommission: 0 },
  'diamante_2': { authorizedNights: 42, baseCommission: 0 },
  'diamante_3': { authorizedNights: 42, baseCommission: 0 },
  'diamante_4': { authorizedNights: 49, baseCommission: 0 },
  'diamante_5': { authorizedNights: 63, baseCommission: 0 },
  'diamante_6': { authorizedNights: 63, baseCommission: 0 },
  
  // DIAMANTE AZUL (Elite) - 9 a 12 semanas
  'azul_1': { authorizedNights: 63, baseCommission: 0 },
  'azul_2': { authorizedNights: 63, baseCommission: 0 },
  'azul_3': { authorizedNights: 84, baseCommission: 0 },
  
  // BLACK (Elite) - 27 a 36 semanas
  'black_1': { authorizedNights: 189, baseCommission: 0 },
  'black_2': { authorizedNights: 210, baseCommission: 0 },
  'black_3': { authorizedNights: 252, baseCommission: 0 },
};

/**
 * Calcula la DEDUCCIÓN de base comisionable por noches otorgadas
 * 
 * LÓGICA CORRECTA:
 * - Cada noche que el cerrador otorga RESTA de la base comisionable
 * - Rate Standard: $431.03 por noche
 * - Rate Elite (Diamante Azul, Black): $1,293.10 por noche
 * 
 * Fórmula: Base = (Venta ÷ 1.16) - Costos - (NochesOtorgadas × Rate)
 */
export function calculateNightDeduction(
  levelId: string,
  gema: string,
  awardedNights: number
): NightDeductionResult {
  const allowance = MEMBERSHIP_NIGHT_ALLOWANCES[levelId];
  
  // Verificar si es nivel Elite (Diamante Azul o Black)
  const eliteLevels: readonly string[] = COMMISSION_ENGINE_V2.eliteLevels;
  const isElite = eliteLevels.includes(gema);
  const nightRate = isElite 
    ? COMMISSION_ENGINE_V2.nightRecoveryValue.elite   // $1,293.10
    : COMMISSION_ENGINE_V2.nightRecoveryValue.standard; // $431.03
  
  // Deducción = noches otorgadas × rate (se RESTA de la base)
  const deductionAmount = awardedNights * nightRate;
  
  return {
    authorizedNights: allowance?.authorizedNights || 0,
    awardedNights,
    nightRate,
    deductionAmount: Math.round(deductionAmount * 100) / 100,
  };
}

/** @deprecated Use calculateNightDeduction instead */
export function calculateNightRecovery(
  levelId: string,
  gema: string,
  awardedNights: number
): NightRecoveryResult {
  // Legacy wrapper - convertir a nuevo resultado
  const deduction = calculateNightDeduction(levelId, gema, awardedNights);
  const allowance = MEMBERSHIP_NIGHT_ALLOWANCES[levelId];
  const savedNights = Math.max(0, (allowance?.authorizedNights || 0) - awardedNights);
  
  return {
    authorizedNights: deduction.authorizedNights,
    awardedNights,
    savedNights,
    recoveryRate: deduction.nightRate,
    recoveryAmount: savedNights * deduction.nightRate,
    baseFromTable: allowance?.baseCommission || 0,
    adjustedBase: (allowance?.baseCommission || 0) + (savedNights * deduction.nightRate),
  };
}

/**
 * Obtiene el límite de noches autorizadas para un nivel específico
 * Útil para mostrar en la UI sin tener que buscar en el catálogo
 */
export function getAuthorizedNights(levelId: string): number {
  return MEMBERSHIP_NIGHT_ALLOWANCES[levelId]?.authorizedNights || 0;
}

// ============================================
// RCI EXTRA WEEKS - DEDUCCIÓN DE BASE
// ============================================

/**
 * Resultado del cálculo de deducción RCI
 */
export interface RCIDeductionResult {
  totalWeeks: number;        // Total de semanas RCI otorgadas
  includedWeeks: number;     // Semanas incluidas (4 por defecto)
  extraWeeks: number;        // Semanas extra (totalWeeks - 4)
  costPerExtra: number;      // $60 USD
  totalDeduction: number;    // extraWeeks × $60 (se resta de base)
}

/**
 * Calcula la deducción de Base Comisionable por semanas RCI extra
 * Las primeras 4 semanas están incluidas sin costo
 * Cada semana adicional descuenta $60 USD de la base
 */
export function calculateRCIDeduction(extraWeeks: number): RCIDeductionResult {
  const { rciWeeksIncluded, rciExtraWeekCost } = COMMISSION_ENGINE_V2;
  const totalDeduction = extraWeeks * rciExtraWeekCost;
  
  return {
    totalWeeks: rciWeeksIncluded + extraWeeks,
    includedWeeks: rciWeeksIncluded,
    extraWeeks,
    costPerExtra: rciExtraWeekCost,
    totalDeduction,
  };
}

// Costos legacy para compatibilidad
export const PREMIUM_COSTS = {
  flyback1a1: 1353.72,
  flyback2a1: 2707.44,
} as const;

// Costos de certificados premium (noches extra) - LEGACY
// $500 USD placeholder según guía - ajustar cuando se tenga dato exacto
export const PREMIUM_CERTIFICATE_COSTS = {
  certificadoPremium: 500,        // $500 USD por noche extra
  certificadoInternacional: 500,  // $500 USD por certificado internacional
} as const;

// ============================================
// CERTIFICADOS PREMIUM 2026 - CON DIFERENCIACIÓN POR HOTEL
// ============================================

// Certificados incluidos por nivel (Costo $0 para el vendedor)
export const PREMIUM_CERTIFICATES_INCLUDED: Record<string, number> = {
  'Perla': 1,
  'Plata': 1,
  'Oro': 2,
  'Platino': 2,
  'Diamante': 3,
  'Diamante Azul': 3,
  'Black': 5,
};

// Costos por hotel para certificados EXTRA (más allá del incluido)
export const PREMIUM_CERTIFICATE_COSTS_BY_HOTEL: Record<PremiumCertificateHotel, number> = {
  XCARET_MEXICO: 500,   // $500 USD por certificado extra
  XCARET_ARTE: 650,     // $650 USD por certificado extra
};

/**
 * Calcula el costo de certificados Premium considerando:
 * 1. Inventario incluido (costo $0)
 * 2. Extras con costo según hotel
 */
export function calculatePremiumCertificateCost(
  gema: string,
  cantidadSeleccionada: number,
  hotel: PremiumCertificateHotel
): PremiumCertificateCostResult {
  const included = PREMIUM_CERTIFICATES_INCLUDED[gema] || 1;
  const extras = Math.max(0, cantidadSeleccionada - included);
  const costPerExtra = PREMIUM_CERTIFICATE_COSTS_BY_HOTEL[hotel];
  const totalCost = extras * costPerExtra;
  
  return { included, extras, costPerExtra, totalCost };
}

// Tope fijo de Club Cash por nivel de membresía
export const CLUB_CASH_LIMITS = {
  default: 2500,   // $2,500 USD máximo para todos los niveles
  black: 5000,     // $5,000 USD máximo para Black
} as const;

// Límites de Premium/Flyback por Gema
export const PREMIUM_LIMITS: Record<string, PremiumLimits> = {
  'Perla': { total: 2, max2a1: 0 },
  'Plata': { total: 2, max2a1: 2 },
  'Oro': { total: 2, max2a1: 2 },
  'Platino': { total: 2, max2a1: 2 },
  'Diamante': { total: 3, max2a1: 3 },
  'Diamante Azul': { total: 4, max2a1: 4 },
  'Black': { total: 10, max2a1: 6 },
};

// === POLÍTICA DE ENGANCHES 2026 ===
export const ENGANCHE_POLICY = {
  // Niveles con 25% mínimo
  perla: { minEnganche: 0.25, maxMensualidades: 48 },
  plata: { minEnganche: 0.25, maxMensualidades: 48 },
  // Niveles con 15% mínimo (PDF 2026)
  oro: { minEnganche: 0.15, maxMensualidades: 48 },
  platino: { minEnganche: 0.15, maxMensualidades: 48 },
  diamante: { minEnganche: 0.15, maxMensualidades: 48 },
  // Niveles premium
  'diamante azul': { minEnganche: 0.15, maxMensualidades: 48 },
  black: { minEnganche: 0.15, maxMensualidades: 48 },
} as const;

// ============================================
// POLÍTICA DE FINANCIAMIENTO 2026 - AUDITADO
// ============================================

export const FINANCING_POLICY = {
  // Tasas de interés anuales según moneda
  interestRateUSD: 0.10,  // 10% anual para plan USD
  interestRateMXN: 0.18,  // 18% anual para plan MXN
  
  // Plazos según porcentaje de enganche
  terms: {
    enganche50: { months: 36, hasInterest: false },  // 50% = MSI (sin intereses)
    enganche25: { months: 48, hasInterest: true },   // 25% = con interés
    enganche15: { months: 48, hasInterest: true },   // 15% = con interés
  },
  
  // Enganches mínimos por gema
  minDownPayment: {
    PERLA: 0.25,
    PLATA: 0.25,
    ORO: 0.15,
    PLATINO: 0.15,
    DIAMANTE: 0.15,
    DIAMANTE_AZUL: 0.15,
    BLACK: 0.15,
  }
} as const;

/**
 * Calcula el pago mensual usando la fórmula PMT estándar
 * PMT = P × [r(1+r)^n] / [(1+r)^n - 1]
 * Donde: P = principal, r = tasa mensual, n = número de pagos
 */
export function calculateMonthlyPaymentPMT(
  principal: number,
  annualRate: number,
  months: number
): number {
  if (principal <= 0 || months <= 0) return 0;
  
  // Sin interés = pago simple
  if (annualRate === 0) {
    return principal / months;
  }
  
  const monthlyRate = annualRate / 12;
  const factor = Math.pow(1 + monthlyRate, months);
  
  return principal * (monthlyRate * factor) / (factor - 1);
}

/**
 * Resultado completo del cálculo de financiamiento
 */
export interface FinancingResult {
  anticipo: number;
  montoAFinanciar: number;
  tasaAnual: number;
  meses: number;
  mensualidad: number;
  totalConInteres: number;
  interesTotal: number;
  tieneInteres: boolean;
}

/**
 * Calcula el financiamiento completo según reglas 2026
 * - 50% enganche: 36 meses SIN intereses
 * - 15%/25% enganche: 48 meses CON interés (10% USD / 18% MXN)
 */
export function calculateFinancing(
  precioVenta: number,
  porcentajeEnganche: 0.15 | 0.25 | 0.50,
  plan: 'USD' | 'MXN'
): FinancingResult {
  const anticipo = precioVenta * porcentajeEnganche;
  const montoAFinanciar = precioVenta - anticipo;
  
  // Determinar plazo e interés según enganche
  const tieneInteres = porcentajeEnganche < 0.50;
  const tasaAnual = tieneInteres 
    ? (plan === 'MXN' ? FINANCING_POLICY.interestRateMXN : FINANCING_POLICY.interestRateUSD)
    : 0;
  const meses = porcentajeEnganche >= 0.50 ? 36 : 48;
  
  // Calcular mensualidad con PMT
  const mensualidad = calculateMonthlyPaymentPMT(
    montoAFinanciar,
    tasaAnual,
    meses
  );
  
  const totalConInteres = mensualidad * meses;
  const interesTotal = totalConInteres - montoAFinanciar;
  
  return {
    anticipo,
    montoAFinanciar,
    tasaAnual,
    meses,
    mensualidad,
    totalConInteres,
    interesTotal,
    tieneInteres,
  };
}

// ============================================
// CONSTANTES DE AUDITORÍA 2026 - REFERENCIA OFICIAL
// ============================================

export const AUDIT_2026 = {
  contractFees: {
    PERLA: [949, 1149],
    PLATA: [1239, 1539],
    ORO: [1539, 1739],
    PLATINO: [1875, 2675],
    DIAMANTE: [1875, 2675],
    AZUL_BLACK: [1979, 2979],
  },
  incentiveCosts: {
    flyback: 1353.72,
    yate: 1810.00,
    extraServices: {
      cena_ha_2pax: 400,
      cena_ha_1pax: 200,
      acceso_ilimitado: 530,
      recorrimiento: 550,
      semana_rci: 60,
    },
  },
  validationRules: {
    minDownPayment: { PERLA_PLATA: 0.25, OTROS: 0.15 },
    maxTotalIncentivePercent: 0.30,
  },
  moveInnRates: {
    XCARET_MEXICO: { base: 443.96, extraAdult: 166.49, extraChild: 166.49 },
    XCARET_ARTE: { base: 547.60, extraAdult: 205.35 },
    CASA_DE_LA_PLAYA: { base: 1743.95, extraAdult: 653.98 },
  },
} as const;

// ============================================
// REGLAS FINANCIERAS DE PACKEO MDC
// ============================================

/**
 * REGLA A: CANDADO DE ENGANCHE
 * El costo total de los 'Incentivos de Primera Visita' (Move In + Flyback + Club Cash + Yates)
 * NUNCA puede ser mayor al monto del Anticipo/Enganche cobrado hoy.
 * Si no se cumple: VENTA NO AUTORIZADA
 */
export const REGLA_CANDADO_ENGANCHE = {
  nombre: 'Candado de Enganche',
  descripcion: 'Costo Primera Visita ≤ Anticipo pagado',
  errorMessage: 'VENTA NO AUTORIZADA: El anticipo no cubre el costo de los regalos otorgados hoy.',
};

/**
 * REGLA B: TOPE DEL 25%
 * La suma de TODOS los costos de incentivos (Primera visita + Certificados Premium + Extras)
 * no puede exceder el 25% del Precio_Venta.
 * Si no se cumple: VENTA NO AUTORIZADA
 */
export const REGLA_TOPE_30 = {
  nombre: 'Tope del 25%',
  porcentaje: 0.25,
  descripcion: 'Total incentivos (Primera Visita + Premium + Extras) ≤ 25% del precio de venta',
  errorMessage: 'VENTA NO AUTORIZADA: Exceso de incentivos - se supera el margen permitido del 25%.',
};

// ============================================
// TODOS LOS NIVELES DE MEMBRESÍA (34 niveles)
// ============================================

export const MEMBERSHIP_LEVELS: MembershipLevel[] = [
  // PERLA (Brazalete Perla) - 4 niveles
  {
    id: 'perla_1', nombre: 'PERLA 1', gema: 'Perla', precio: 11000, años: 10,
    topes: {
      moveInn: { n3: 1, n4: null, n5: null, n6: null },
      plataformas: { registry: null, select: null, elite: null },
      rci: 20, cruise: 2000
    },
    cc: { min: 949, max: 1149 }, sp: { sp1: 750, sp2: 1000 }
  },
  {
    id: 'perla_2', nombre: 'PERLA 2', gema: 'Perla', precio: 12500, años: 10,
    topes: {
      moveInn: { n3: 1, n4: null, n5: null, n6: null },
      plataformas: { registry: null, select: null, elite: null },
      rci: 20, cruise: 2000
    },
    cc: { min: 949, max: 1149 }, sp: { sp1: 750, sp2: 1000 }
  },
  {
    id: 'perla_3', nombre: 'PERLA 3', gema: 'Perla', precio: 13500, años: 10,
    topes: {
      moveInn: { n3: 1, n4: null, n5: null, n6: null },
      plataformas: { registry: null, select: null, elite: null },
      rci: 20, cruise: 2000
    },
    cc: { min: 949, max: 1149 }, sp: { sp1: 750, sp2: 1000 }
  },
  {
    id: 'perla_4', nombre: 'PERLA 4', gema: 'Perla', precio: 16000, años: 10,
    topes: {
      moveInn: { n3: 1, n4: null, n5: null, n6: null },
      plataformas: { registry: null, select: null, elite: null },
      rci: 20, cruise: 2000
    },
    cc: { min: 949, max: 1149 }, sp: { sp1: 750, sp2: 1000 }
  },

  // PLATA (Brazalete Plata) - 4 niveles
  {
    id: 'plata_1', nombre: 'PLATA 1', gema: 'Plata', precio: 18500, años: 20,
    topes: {
      moveInn: { n3: 1, n4: 1, n5: 1, n6: null },
      plataformas: { registry: null, select: null, elite: null },
      rci: 40, cruise: 2500
    },
    cc: { min: 1239, max: 1539 }, sp: { sp1: 1000, sp2: 1500 }
  },
  {
    id: 'plata_2', nombre: 'PLATA 2', gema: 'Plata', precio: 20500, años: 20,
    topes: {
      moveInn: { n3: 1, n4: 1, n5: 1, n6: null },
      plataformas: { registry: null, select: null, elite: null },
      rci: 40, cruise: 2500
    },
    cc: { min: 1239, max: 1539 }, sp: { sp1: 1000, sp2: 1500 }
  },
  {
    id: 'plata_3', nombre: 'PLATA 3', gema: 'Plata', precio: 22500, años: 20,
    topes: {
      moveInn: { n3: 2, n4: 1, n5: 1, n6: null },
      plataformas: { registry: 1, select: 1, elite: null },
      rci: 40, cruise: 2500
    },
    cc: { min: 1239, max: 1539 }, sp: { sp1: 1000, sp2: 1500 }
  },
  {
    id: 'plata_4', nombre: 'PLATA 4', gema: 'Plata', precio: 30400, años: 20,
    topes: {
      moveInn: { n3: 2, n4: 1, n5: 1, n6: null },
      plataformas: { registry: 1, select: 1, elite: null },
      rci: 40, cruise: 2500
    },
    cc: { min: 1239, max: 1539 }, sp: { sp1: 1000, sp2: 1500 }
  },

  // ORO (Brazalete Oro) - 5 niveles
  {
    id: 'oro_1', nombre: 'ORO 1', gema: 'Oro', precio: 34900, años: 30,
    topes: {
      moveInn: { n3: 3, n4: 3, n5: 3, n6: 2 },
      plataformas: { registry: 1, select: 1, elite: null },
      rci: 60, cruise: 3000
    },
    cc: { min: 1239, max: 1739 }, sp: { sp1: 1000, sp2: 2000 }
  },
  {
    id: 'oro_2', nombre: 'ORO 2', gema: 'Oro', precio: 36900, años: 30,
    topes: {
      moveInn: { n3: 3, n4: 3, n5: 3, n6: 2 },
      plataformas: { registry: 1, select: 1, elite: null },
      rci: 60, cruise: 3000
    },
    cc: { min: 1239, max: 1739 }, sp: { sp1: 1000, sp2: 2000 }
  },
  {
    id: 'oro_3', nombre: 'ORO 3', gema: 'Oro', precio: 40900, años: 30,
    topes: {
      moveInn: { n3: 3, n4: 3, n5: 3, n6: 2 },
      plataformas: { registry: 1, select: 1, elite: null },
      rci: 60, cruise: 3000
    },
    cc: { min: 1239, max: 1739 }, sp: { sp1: 1000, sp2: 2000 }
  },
  {
    id: 'oro_4', nombre: 'ORO 4', gema: 'Oro', precio: 43400, años: 30,
    topes: {
      moveInn: { n3: 3, n4: 3, n5: 3, n6: 2 },
      plataformas: { registry: 1, select: 1, elite: null },
      rci: 60, cruise: 3000
    },
    cc: { min: 1239, max: 1739 }, sp: { sp1: 1000, sp2: 2000 }
  },
  {
    id: 'oro_5', nombre: 'ORO 5', gema: 'Oro', precio: 46400, años: 30,
    topes: {
      moveInn: { n3: 4, n4: 4, n5: 4, n6: 3 },
      plataformas: { registry: 2, select: 2, elite: 1 },
      rci: 60, cruise: 3000
    },
    cc: { min: 1239, max: 1739 }, sp: { sp1: 1000, sp2: 2000 }
  },

  // PLATINO (Brazalete Platino) - 6 niveles
  {
    id: 'platino_1', nombre: 'PLATINO 1', gema: 'Platino', precio: 50400, años: 30,
    topes: {
      moveInn: { n3: 4, n4: 4, n5: 4, n6: 3 },
      plataformas: { registry: 2, select: 2, elite: 1 },
      rci: 80, cruise: 4000
    },
    cc: { min: 1875, max: 2675 }, sp: { sp1: 2000, sp2: 3000 }
  },
  {
    id: 'platino_2', nombre: 'PLATINO 2', gema: 'Platino', precio: 53400, años: 30,
    topes: {
      moveInn: { n3: 4, n4: 4, n5: 4, n6: 3 },
      plataformas: { registry: 2, select: 2, elite: 1 },
      rci: 80, cruise: 4000
    },
    cc: { min: 1875, max: 2675 }, sp: { sp1: 2000, sp2: 3000 }
  },
  {
    id: 'platino_3', nombre: 'PLATINO 3', gema: 'Platino', precio: 55900, años: 30,
    topes: {
      moveInn: { n3: 4, n4: 4, n5: 4, n6: 3 },
      plataformas: { registry: 2, select: 2, elite: 1 },
      rci: 80, cruise: 4000
    },
    cc: { min: 1875, max: 2675 }, sp: { sp1: 2000, sp2: 3000 }
  },
  {
    id: 'platino_4', nombre: 'PLATINO 4', gema: 'Platino', precio: 58900, años: 30,
    topes: {
      moveInn: { n3: 5, n4: 5, n5: 5, n6: 4 },
      plataformas: { registry: 3, select: 3, elite: 2 },
      rci: 80, cruise: 4000
    },
    cc: { min: 1875, max: 2675 }, sp: { sp1: 2000, sp2: 3000 }
  },
  {
    id: 'platino_5', nombre: 'PLATINO 5', gema: 'Platino', precio: 61900, años: 30,
    topes: {
      moveInn: { n3: 5, n4: 5, n5: 5, n6: 4 },
      plataformas: { registry: 3, select: 3, elite: 2 },
      rci: 80, cruise: 4000
    },
    cc: { min: 1875, max: 2675 }, sp: { sp1: 2000, sp2: 3000 }
  },
  {
    id: 'platino_6', nombre: 'PLATINO 6', gema: 'Platino', precio: 64900, años: 30,
    topes: {
      moveInn: { n3: 5, n4: 5, n5: 5, n6: 4 },
      plataformas: { registry: 3, select: 3, elite: 2 },
      rci: 80, cruise: 4000
    },
    cc: { min: 1875, max: 2675 }, sp: { sp1: 2000, sp2: 3000 }
  },

  // DIAMANTE (Brazalete Diamante) - 7 niveles
  {
    id: 'diamante_1', nombre: 'DIAMANTE 1', gema: 'Diamante', precio: 66400, años: 30,
    topes: {
      moveInn: { n3: 5, n4: 5, n5: 5, n6: 4 },
      plataformas: { registry: 3, select: 3, elite: 2 },
      rci: 100, cruise: 5000
    },
    cc: { min: 1875, max: 2875 }, sp: { sp1: 2000, sp2: 3000 }
  },
  {
    id: 'diamante_2', nombre: 'DIAMANTE 2', gema: 'Diamante', precio: 68400, años: 30,
    topes: {
      moveInn: { n3: 5, n4: 5, n5: 5, n6: 4 },
      plataformas: { registry: 3, select: 3, elite: 2 },
      rci: 100, cruise: 5000
    },
    cc: { min: 1875, max: 2875 }, sp: { sp1: 2000, sp2: 3000 }
  },
  {
    id: 'diamante_3', nombre: 'DIAMANTE 3', gema: 'Diamante', precio: 72400, años: 30,
    topes: {
      moveInn: { n3: 5, n4: 5, n5: 5, n6: 4 },
      plataformas: { registry: 3, select: 3, elite: 2 },
      rci: 100, cruise: 5000
    },
    cc: { min: 1875, max: 2875 }, sp: { sp1: 2000, sp2: 3000 }
  },
  {
    id: 'diamante_4', nombre: 'DIAMANTE 4', gema: 'Diamante', precio: 74400, años: 30,
    topes: {
      moveInn: { n3: 6, n4: 6, n5: 6, n6: 5 },
      plataformas: { registry: 4, select: 4, elite: 3 },
      rci: 100, cruise: 5000
    },
    cc: { min: 1875, max: 2875 }, sp: { sp1: 2000, sp2: 3000 }
  },
  {
    id: 'diamante_5', nombre: 'DIAMANTE 5', gema: 'Diamante', precio: 77900, años: 30,
    topes: {
      moveInn: { n3: 6, n4: 6, n5: 6, n6: 5 },
      plataformas: { registry: 4, select: 4, elite: 3 },
      rci: 100, cruise: 5000
    },
    cc: { min: 1875, max: 2875 }, sp: { sp1: 2000, sp2: 3000 }
  },
  {
    id: 'diamante_6', nombre: 'DIAMANTE 6', gema: 'Diamante', precio: 79900, años: 30,
    topes: {
      moveInn: { n3: 6, n4: 6, n5: 6, n6: 5 },
      plataformas: { registry: 4, select: 4, elite: 3 },
      rci: 100, cruise: 5000
    },
    cc: { min: 1875, max: 2875 }, sp: { sp1: 2000, sp2: 3000 }
  },
  {
    id: 'diamante_7', nombre: 'DIAMANTE 7', gema: 'Diamante', precio: 83900, años: 30,
    topes: {
      moveInn: { n3: 7, n4: 7, n5: 7, n6: 6 },
      plataformas: { registry: 5, select: 5, elite: 3 },
      rci: 100, cruise: 5000
    },
    cc: { min: 1875, max: 2875 }, sp: { sp1: 2000, sp2: 3000 }
  },

  // DIAMANTE AZUL (Brazalete Diamante Azul) - 5 niveles
  {
    id: 'azul_1', nombre: 'AZUL 1', gema: 'Diamante Azul', precio: 168400, años: 30,
    topes: {
      moveInn: { n3: 9, n4: 9, n5: 9, n6: 8 },
      plataformas: { registry: 7, select: 7, elite: 4 },
      rci: 0, cruise: 6000
    },
    cc: { min: 1979, max: 2979 }, sp: { sp1: 2000, sp2: 3000 }
  },
  {
    id: 'azul_2', nombre: 'AZUL 2', gema: 'Diamante Azul', precio: 173900, años: 30,
    topes: {
      moveInn: { n3: 9, n4: 9, n5: 9, n6: 8 },
      plataformas: { registry: 7, select: 7, elite: 4 },
      rci: 0, cruise: 6000
    },
    cc: { min: 1979, max: 2979 }, sp: { sp1: 2000, sp2: 3000 }
  },
  {
    id: 'azul_3', nombre: 'AZUL 3', gema: 'Diamante Azul', precio: 179400, años: 30,
    topes: {
      moveInn: { n3: 9, n4: 9, n5: 9, n6: 8 },
      plataformas: { registry: 7, select: 7, elite: 4 },
      rci: 0, cruise: 6000
    },
    cc: { min: 1979, max: 2979 }, sp: { sp1: 2000, sp2: 3000 }
  },
  {
    id: 'azul_4', nombre: 'AZUL 4', gema: 'Diamante Azul', precio: 184900, años: 30,
    topes: {
      moveInn: { n3: 9, n4: 9, n5: 9, n6: 8 },
      plataformas: { registry: 7, select: 7, elite: 4 },
      rci: 0, cruise: 6000
    },
    cc: { min: 1979, max: 2979 }, sp: { sp1: 2000, sp2: 3000 }
  },
  {
    id: 'azul_5', nombre: 'AZUL 5', gema: 'Diamante Azul', precio: 190400, años: 30,
    topes: {
      moveInn: { n3: 12, n4: 12, n5: 12, n6: 11 },
      plataformas: { registry: 10, select: 10, elite: 5 },
      rci: 0, cruise: 6000
    },
    cc: { min: 1979, max: 2979 }, sp: { sp1: 2000, sp2: 3000 }
  },

  // BLACK (Brazalete Black) - 3 niveles
  {
    id: 'black_1', nombre: 'BLACK 1', gema: 'Black', precio: 450000, años: 30,
    topes: {
      moveInn: { n3: 27, n4: 27, n5: 27, n6: 26 },
      plataformas: { registry: 23, select: 23, elite: 23 },
      rci: 0, cruise: 10000
    },
    cc: { min: 1979, max: 2979 }, sp: { sp1: 2000, sp2: 3002 }
  },
  {
    id: 'black_2', nombre: 'BLACK 2', gema: 'Black', precio: 479900, años: 30,
    topes: {
      moveInn: { n3: 30, n4: 30, n5: 30, n6: 27 },
      plataformas: { registry: 24, select: 24, elite: 24 },
      rci: 0, cruise: 10000
    },
    cc: { min: 1979, max: 2979 }, sp: { sp1: 2000, sp2: 3001 }
  },
  {
    id: 'black_3', nombre: 'BLACK 3', gema: 'Black', precio: 509900, años: 30,
    topes: {
      moveInn: { n3: 36, n4: 36, n5: 36, n6: 30 },
      plataformas: { registry: 26, select: 26, elite: 26 },
      rci: 0, cruise: 10000
    },
    cc: { min: 1979, max: 2979 }, sp: { sp1: 2000, sp2: 3000 }
  },
];

// ============================================
// FUNCIONES DE DETECCIÓN Y LÍMITES
// ============================================

/**
 * Detecta el nivel de membresía exacto basándose en el precio
 * Encuentra el nivel más cercano por debajo o igual al precio dado
 */
export function detectMembershipLevel(priceUSD: number): MembershipLevel | null {
  if (priceUSD < 11000) return null;
  
  // Ordenar por precio descendente y encontrar el primero <= priceUSD
  const sorted = [...MEMBERSHIP_LEVELS].sort((a, b) => b.precio - a.precio);
  
  for (const level of sorted) {
    if (priceUSD >= level.precio) {
      return level;
    }
  }
  
  return MEMBERSHIP_LEVELS[0]; // Retorna el nivel más bajo si no hay match
}

/**
 * Obtiene el límite de Premium según la gema
 */
export function getPremiumLimits(gema: string): PremiumLimits {
  return PREMIUM_LIMITS[gema] || { total: 0, max2a1: 0 };
}

// ============================================
// FUNCIONES DE CÁLCULO DE COSTOS
// ============================================

/**
 * @deprecated Use calculateTotalDynamicMoveInnCost() instead
 * Calcula el costo total de MOVE INN usando tarifas legacy fijas
 * Solo para compatibilidad - el motor 2026 requiere cálculo dinámico obligatorio
 */
export function calculateMoveInnCost(moveInn: { n3: number; n4: number; n5: number; n6: number }): number {
  console.warn('[DEPRECATED] calculateMoveInnCost: Use calculateTotalDynamicMoveInnCost for accurate 2026 pricing');
  return (
    (moveInn.n3 * MOVE_INN_COSTS.n3) +
    (moveInn.n4 * MOVE_INN_COSTS.n4) +
    (moveInn.n5 * MOVE_INN_COSTS.n5) +
    (moveInn.n6 * MOVE_INN_COSTS.n6)
  );
}

/**
 * Calcula el costo total de incentivos de PRIMERA VISITA
 * (Estos son los que afectan el Candado de Enganche)
 * Usa el motor dinámico si moveInnDetailed está disponible
 */
export function calculateFirstVisitCost(selection: IncentiveSelection): number {
  // Usar cálculo dinámico si moveInnDetailed está configurado
  let moveInnCost: number;
  if (selection.moveInnDetailed) {
    moveInnCost = calculateTotalDynamicMoveInnCost(selection.moveInnDetailed).total;
  } else {
    // Fallback al cálculo legacy
    moveInnCost = calculateMoveInnCost(selection.moveInn);
  }
  
  const flybackCost = (selection.flyback || 0) * FIRST_VISIT_COSTS.flyback500;
  const clubCashCost = selection.clubCash || 0;
  const tourYateCost = (selection.tourYate || 0) * FIRST_VISIT_COSTS.tourYate;
  
  return moveInnCost + flybackCost + clubCashCost + tourYateCost;
}

/**
 * Calcula el costo total de incentivos PREMIUM
 * (Estos NO afectan el Candado de Enganche, se liberan por avance de pago)
 * NOTA: Los certificados "incluidos" en el nivel no cuestan. Solo los EXTRA.
 * Usa el motor 2026 con diferenciación por hotel si premiumCertificates está configurado.
 */
export function calculatePremiumCost(selection: IncentiveSelection): number {
  // Usar nuevo motor 2026 si premiumCertificates está configurado
  if (selection.premiumCertificates && selection.membershipLevel) {
    const result = calculatePremiumCertificateCost(
      selection.membershipLevel.gema,
      selection.premiumCertificates.cantidad,
      selection.premiumCertificates.hotel
    );
    // Solo los EXTRAS tienen costo
    const certIntlCost = (selection.certificadosInternacionales || 0) * PREMIUM_CERTIFICATE_COSTS.certificadoInternacional;
    return result.totalCost + certIntlCost;
  }
  
  // Fallback legacy
  const certPremiumCost = (selection.certificadosPremium || 0) * PREMIUM_CERTIFICATE_COSTS.certificadoPremium;
  const certIntlCost = (selection.certificadosInternacionales || 0) * PREMIUM_CERTIFICATE_COSTS.certificadoInternacional;
  return certPremiumCost + certIntlCost;
}

/**
 * Obtiene el límite de Club Cash según la gema de la membresía
 */
export function getClubCashLimit(gema: string, margenEnganche: number): number {
  const topeNivel = gema === 'Black' ? CLUB_CASH_LIMITS.black : CLUB_CASH_LIMITS.default;
  // El límite real es el menor entre: tope de nivel Y margen disponible del enganche
  return Math.min(topeNivel, Math.max(0, margenEnganche));
}

/**
 * Calcula el costo de servicios extra 2026
 */
export function calculateExtraServicesCost(extras?: ExtraServicesSelection): number {
  if (!extras) return 0;
  return (
    (extras.cenaHaXaac2pax * EXTRA_SERVICES_COSTS.cenaHaXaac2pax) +
    (extras.cenaHaXaac1pax * EXTRA_SERVICES_COSTS.cenaHaXaac1pax) +
    (extras.accesoIlimitado * EXTRA_SERVICES_COSTS.accesoIlimitado) +
    (extras.recorrimientoMensualidad * EXTRA_SERVICES_COSTS.recorrimientoMensualidad) +
    (extras.semanaBonusRci * EXTRA_SERVICES_COSTS.semanaBonusRci) +
    (extras.certificadoCdlp * EXTRA_SERVICES_COSTS.certificadoCdlp)
  );
}

/**
 * Calcula el costo TOTAL de packeo (Primera Visita + Premium + Extras)
 */
export function calculateTotalPackeoCost(selection: IncentiveSelection): number {
  return calculateFirstVisitCost(selection) + calculatePremiumCost(selection) + calculateExtraServicesCost(selection.extraServices);
}

// ============================================
// PACKEO DE UTILIDAD - INGENIERÍA FINANCIERA
// ============================================

/**
 * Calcula el Packeo de Utilidad para maximizar la Base Comisionable
 * REGLA IVA 2026: Siempre depurar IVA PRIMERO antes de cualquier cálculo
 * 
 * Fórmulas actualizadas:
 * - Venta Neta = Precio_Venta ÷ 1.16 (sin IVA)
 * - Base Comisionable = Venta_Neta - Costos_Incentivos
 * - Utilidad Final = Venta_Neta - Base_Comisionable
 */
const IVA_FACTOR = 1.16;

export function calculatePackeoUtilidad(
  precioLista: number,
  precioVenta: number,
  costoIncentivos: number
): PackeoUtilidad {
  // PASO 1: Depurar IVA del precio de venta
  const ventaNeta = precioVenta / IVA_FACTOR;
  
  // PASO 2: Calcular base comisionable (venta neta menos costos de incentivos)
  const baseComisionable = ventaNeta - costoIncentivos;
  
  // Utilidad inicial (sobreprecio sobre lista sin considerar incentivos)
  const utilidadInicial = Math.max(0, precioVenta - precioLista);
  
  // Utilidad final después de packeo
  const utilidadFinal = Math.max(0, baseComisionable);
  
  return {
    precioLista,
    precioVenta,
    utilidadInicial,
    costoIncentivos,
    baseComisionable: Math.max(0, baseComisionable),
    utilidadFinal,
    porcentajeUtilidad: ventaNeta > 0 
      ? (utilidadFinal / ventaNeta) * 100 
      : 0,
  };
}

// ============================================
// VALIDACIÓN FINANCIERA DE PACKEO
// ============================================

/**
 * Valida si una selección de incentivos cumple con las reglas del Playhouse
 * Retorna un objeto con toda la información de validación
 */
export function validatePackeo(
  selection: IncentiveSelection,
  anticipo: number,
  precioMembresia: number
): PackeoValidation {
  const costoFirstVisit = calculateFirstVisitCost(selection);
  const costoPremium = calculatePremiumCost(selection);
  // CORRECCIÓN 2026: Incluir extraServices en el cálculo del tope 30%
  const costoExtraServices = calculateExtraServicesCost(selection.extraServices);
  const costoTotal = costoFirstVisit + costoPremium + costoExtraServices;
  
  const limiteEnganche = anticipo;
  const limite30Porciento = precioMembresia * REGLA_TOPE_30.porcentaje;
  
  // REGLA A: Candado de Enganche - Primera visita ≤ Anticipo
  const cumpleEnganche = costoFirstVisit <= limiteEnganche;
  // REGLA B: Tope 30% - Total incentivos ≤ 30% del precio
  const cumple30Porciento = costoTotal <= limite30Porciento;
  
  const margenEnganche = limiteEnganche - costoFirstVisit;
  const margen30Porciento = limite30Porciento - costoTotal;
  
  const porcentajeEngancheUsado = limiteEnganche > 0 
    ? (costoFirstVisit / limiteEnganche) * 100 
    : 0;
  const porcentaje30Usado = limite30Porciento > 0 
    ? (costoTotal / limite30Porciento) * 100 
    : 0;
  
  const errors: string[] = [];
  if (!cumpleEnganche) {
    errors.push(REGLA_CANDADO_ENGANCHE.errorMessage);
  }
  if (!cumple30Porciento) {
    errors.push(REGLA_TOPE_30.errorMessage);
  }
  
  return {
    anticipo,
    precioMembresia,
    costoFirstVisit,
    costoPremium,
    costoTotal,
    limiteEnganche,
    limite30Porciento,
    cumpleEnganche,
    cumple30Porciento,
    margenEnganche,
    margen30Porciento,
    porcentajeEngancheUsado,
    porcentaje30Usado,
    errors,
  };
}

/**
 * Verifica si se puede agregar un incentivo específico
 */
export function canAddIncentive(
  currentFirstVisitCost: number,
  currentTotalCost: number,
  newItemCost: number,
  anticipo: number,
  precioMembresia: number,
  isFirstVisitItem: boolean
): AddIncentiveResult {
  const newTotal = currentTotalCost + newItemCost;
  const limite30 = precioMembresia * REGLA_TOPE_30.porcentaje;
  
  // Verificar Tope 30%
  if (newTotal > limite30) {
    return {
      allowed: false,
      reason: `Excede el límite del 30% ($${limite30.toLocaleString()} USD)`,
      affectsEnganche: isFirstVisitItem,
    };
  }
  
  // Si es item de primera visita, verificar Candado de Enganche
  if (isFirstVisitItem) {
    const newFirstVisit = currentFirstVisitCost + newItemCost;
    if (newFirstVisit > anticipo) {
      return {
        allowed: false,
        reason: `El anticipo ($${anticipo.toLocaleString()} USD) no cubre el costo de los regalos`,
        affectsEnganche: true,
      };
    }
  }
  
  return {
    allowed: true,
    affectsEnganche: isFirstVisitItem,
  };
}

// ============================================
// CÁLCULO DE RESUMEN DE INCENTIVOS
// ============================================

/**
 * Calcula el resumen completo de incentivos seleccionados
 */
export function calculateIncentiveSummary(selection: IncentiveSelection): IncentiveSummary {
  const { moveInn, plataformas, flyback = 0, clubCash = 0, tourYate = 0, membershipLevel } = selection;
  
  // CORRECCIÓN 2026: Usar motor dinámico obligatorio si moveInnDetailed está disponible
  let moveInnValue: number;
  if (selection.moveInnDetailed) {
    moveInnValue = calculateTotalDynamicMoveInnCost(selection.moveInnDetailed).total;
  } else {
    // Fallback legacy solo si no hay configuración detallada (compatibilidad)
    moveInnValue = calculateMoveInnCost(moveInn);
  }
  
  const moveInnDetails: string[] = [];
  if (moveInn.n3 > 0) moveInnDetails.push(`${moveInn.n3}x 3N`);
  if (moveInn.n4 > 0) moveInnDetails.push(`${moveInn.n4}x 4N`);
  if (moveInn.n5 > 0) moveInnDetails.push(`${moveInn.n5}x 5N`);
  if (moveInn.n6 > 0) moveInnDetails.push(`${moveInn.n6}x 6N`);
  
  // Flyback
  const flybackValue = flyback * FIRST_VISIT_COSTS.flyback500;
  const flybackDetail = flyback > 0 ? `${flyback}x Flyback $500` : 'Ninguno';
  
  // Club Cash
  const clubCashValue = clubCash;
  
  // Tour Yate
  const tourYateValue = tourYate * FIRST_VISIT_COSTS.tourYate;
  const tourYateDetail = tourYate > 0 ? `${tourYate}x Tour Yate` : 'Ninguno';
  
  // Total Primera Visita
  const firstVisitTotalCost = moveInnValue + flybackValue + clubCashValue + tourYateValue;
  
  // Plataformas (sin costo de packeo)
  const plataformasTotal = plataformas.registry + plataformas.select + plataformas.elite;
  const plataformasDetails: string[] = [];
  if (plataformas.registry > 0) plataformasDetails.push(`${plataformas.registry} Registry`);
  if (plataformas.select > 0) plataformasDetails.push(`${plataformas.select} Select`);
  if (plataformas.elite > 0) plataformasDetails.push(`${plataformas.elite} Elite`);
  
  // RCI y Cruise (incluidos)
  const rciWeeks = selection.rciIncluded ? membershipLevel.topes.rci : 0;
  const cruiseCredits = selection.cruiseIncluded ? membershipLevel.topes.cruise : 0;
  
  // Premium (legacy compatibility)
  const premiumValue = 
    ((selection.premium?.flyback1a1 || 0) * PREMIUM_COSTS.flyback1a1) +
    ((selection.premium?.flyback2a1 || 0) * PREMIUM_COSTS.flyback2a1);
  
  const premiumDetails: string[] = [];
  if (selection.premium?.flyback1a1 > 0) premiumDetails.push(`${selection.premium.flyback1a1}x 1a1`);
  if (selection.premium?.flyback2a1 > 0) premiumDetails.push(`${selection.premium.flyback2a1}x 2a1`);
  
  // Premium costs (certificados) - CORREGIDO: $500 USD por certificado extra
  const certificadosPremiumValue = (selection.certificadosPremium || 0) * PREMIUM_CERTIFICATE_COSTS.certificadoPremium;
  const certificadosInternacionalesValue = (selection.certificadosInternacionales || 0) * PREMIUM_CERTIFICATE_COSTS.certificadoInternacional;
  const premiumTotalCost = certificadosPremiumValue + certificadosInternacionalesValue;
  
  // Servicios Extra 2026
  const extraServicesValue = calculateExtraServicesCost(selection.extraServices);
  const extraDetails: string[] = [];
  if (selection.extraServices) {
    if (selection.extraServices.cenaHaXaac2pax > 0) extraDetails.push(`${selection.extraServices.cenaHaXaac2pax}x Cena 2pax`);
    if (selection.extraServices.cenaHaXaac1pax > 0) extraDetails.push(`${selection.extraServices.cenaHaXaac1pax}x Cena 1pax`);
    if (selection.extraServices.accesoIlimitado > 0) extraDetails.push(`${selection.extraServices.accesoIlimitado}x Acceso Ilimitado`);
    if (selection.extraServices.recorrimientoMensualidad > 0) extraDetails.push(`${selection.extraServices.recorrimientoMensualidad}x Recorrimiento`);
    if (selection.extraServices.semanaBonusRci > 0) extraDetails.push(`${selection.extraServices.semanaBonusRci}x Sem. RCI`);
    if (selection.extraServices.certificadoCdlp > 0) extraDetails.push(`${selection.extraServices.certificadoCdlp}x Cert. CDLP`);
  }
  
  // Totales (incluye extras)
  const totalPackeoCost = firstVisitTotalCost + premiumTotalCost + extraServicesValue;
  const totalValue = moveInnValue + cruiseCredits + premiumValue + flybackValue + tourYateValue + extraServicesValue;
  
  return {
    moveInnValue,
    moveInnDetail: moveInnDetails.join(', ') || 'Ninguno',
    flybackValue,
    flybackDetail,
    clubCashValue,
    tourYateValue,
    tourYateDetail,
    firstVisitTotalCost,
    certificadosPremiumValue,
    certificadosInternacionalesValue,
    premiumTotalCost,
    premiumValue,
    premiumDetail: premiumDetails.join(', ') || 'Ninguno',
    plataformasTotal,
    plataformasDetail: plataformasDetails.join(', ') || 'Ninguna',
    rciWeeks,
    cruiseCredits,
    extraServicesValue,
    extraServicesDetail: extraDetails.join(', ') || 'Ninguno',
    totalPackeoCost,
    totalValue,
  };
}

// ============================================
// FUNCIONES DE CREACIÓN Y VALIDACIÓN
// ============================================

/**
 * Crea una selección inicial vacía para una membresía
 * Incluye moveInnDetailed con configuración por defecto
 */
export function createEmptySelection(membershipLevel: MembershipLevel): IncentiveSelection {
  return {
    membershipLevel,
    moveInn: { n3: 0, n4: 0, n5: 0, n6: 0 },
    moveInnDetailed: createEmptyMoveInnDetailed(),
    flyback: 0,
    clubCash: 0,
    tourYate: 0,
    certificadosPremium: 0,
    certificadosInternacionales: 0,
    // Certificados Premium 2026 con diferenciación por hotel
    premiumCertificates: {
      hotel: 'XCARET_MEXICO',
      cantidad: 0,
    },
    plataformas: { registry: 0, select: 0, elite: 0 },
    rciIncluded: membershipLevel.topes.rci > 0,
    cruiseIncluded: true,
    extraServices: {
      cenaHaXaac2pax: 0,
      cenaHaXaac1pax: 0,
      accesoIlimitado: 0,
      recorrimientoMensualidad: 0,
      semanaBonusRci: 0,
      certificadoCdlp: 0,
    },
    premium: { flyback1a1: 0, flyback2a1: 0 },
  };
}

/**
 * Valida si una selección de incentivos es válida según los topes de la membresía
 * (Validación de límites por nivel, NO reglas financieras)
 */
export function validateIncentiveSelection(selection: IncentiveSelection): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const { membershipLevel, moveInn, plataformas } = selection;
  const { topes } = membershipLevel;
  const premiumLimits = getPremiumLimits(membershipLevel.gema);
  
  // Validar MOVE INN por topes de membresía
  if (topes.moveInn.n3 !== null && moveInn.n3 > topes.moveInn.n3) {
    errors.push(`3N excede el máximo (${topes.moveInn.n3})`);
  }
  if (topes.moveInn.n4 !== null && moveInn.n4 > topes.moveInn.n4) {
    errors.push(`4N excede el máximo (${topes.moveInn.n4})`);
  }
  if (topes.moveInn.n5 !== null && moveInn.n5 > topes.moveInn.n5) {
    errors.push(`5N excede el máximo (${topes.moveInn.n5})`);
  }
  if (topes.moveInn.n6 !== null && moveInn.n6 > topes.moveInn.n6) {
    errors.push(`6N excede el máximo (${topes.moveInn.n6})`);
  }
  if (topes.moveInn.n3 === null && moveInn.n3 > 0) {
    errors.push('3N no está autorizado para esta membresía');
  }
  if (topes.moveInn.n4 === null && moveInn.n4 > 0) {
    errors.push('4N no está autorizado para esta membresía');
  }
  if (topes.moveInn.n5 === null && moveInn.n5 > 0) {
    errors.push('5N no está autorizado para esta membresía');
  }
  if (topes.moveInn.n6 === null && moveInn.n6 > 0) {
    errors.push('6N no está autorizado para esta membresía');
  }
  
  // Validar Plataformas
  if (topes.plataformas.registry !== null && plataformas.registry > topes.plataformas.registry) {
    errors.push(`Registry excede el máximo (${topes.plataformas.registry})`);
  }
  if (topes.plataformas.select !== null && plataformas.select > topes.plataformas.select) {
    errors.push(`Select excede el máximo (${topes.plataformas.select})`);
  }
  if (topes.plataformas.elite !== null && plataformas.elite > topes.plataformas.elite) {
    errors.push(`Elite excede el máximo (${topes.plataformas.elite})`);
  }
  if (topes.plataformas.registry === null && plataformas.registry > 0) {
    errors.push('Registry no está autorizado para esta membresía');
  }
  if (topes.plataformas.select === null && plataformas.select > 0) {
    errors.push('Select no está autorizado para esta membresía');
  }
  if (topes.plataformas.elite === null && plataformas.elite > 0) {
    errors.push('Elite no está autorizado para esta membresía');
  }
  
  // Validar Premium/Flyback
  const totalPremium = (selection.premium?.flyback1a1 || 0) + (selection.premium?.flyback2a1 || 0);
  if (totalPremium > premiumLimits.total) {
    errors.push(`Premium total (${totalPremium}) excede el máximo (${premiumLimits.total})`);
  }
  if ((selection.premium?.flyback2a1 || 0) > premiumLimits.max2a1) {
    errors.push(`Flyback 2a1 (${selection.premium?.flyback2a1}) excede el máximo (${premiumLimits.max2a1})`);
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}

// ============================================
// PASO 3: LIBERACIÓN POR HITOS DE PAGO
// ============================================

export interface LiberationMilestone {
  certificadoNumero: number;
  porcentajeRequerido: number;
  descripcion: string;
  tipo: string;        // Tipo de certificado (MOVE INN 3N, Flyback, etc.)
  detalle: string;     // Descripción específica de lo que incluye
}

// Descripción detallada de cada tipo de certificado
export const CERTIFICATE_DETAILS: Record<string, string> = {
  'MOVE INN 3N': 'Certificado de regreso: 3 noches en Xcaret pagadas',
  'MOVE INN 4N': 'Certificado de regreso: 4 noches en Xcaret pagadas',
  'MOVE INN 5N': 'Certificado de regreso: 5 noches en Xcaret pagadas',
  'MOVE INN 6N': 'Certificado de regreso: 6 noches en Xcaret pagadas',
  'Premium': 'Noches adicionales en Hoteles Xcaret All-Fun Inclusive®',
  'Internacional': 'Semana en resort 5★ internacional vía RCI',
};

/**
 * Calcula los hitos de liberación para certificados premium
 * Fórmula: (100% - %Enganche) / N = Tramos de avance requerido
 * 
 * Ejemplo: Enganche 25%, 2 certificados
 * - Restante: 75%
 * - Tramo por certificado: 37.5%
 * - Certificado 1 se libera al 62.5% (25% + 37.5%)
 * - Certificado 2 se libera al 100% (25% + 75%)
 */
export function calculateLiberationMilestones(
  porcentajeEnganche: number,
  numeroCertificados: number
): LiberationMilestone[] {
  if (numeroCertificados <= 0) return [];
  
  const restante = 100 - porcentajeEnganche;
  const tramoPorCertificado = restante / numeroCertificados;
  
  const milestones: LiberationMilestone[] = [];
  
  for (let i = 1; i <= numeroCertificados; i++) {
    const porcentajeRequerido = porcentajeEnganche + (tramoPorCertificado * i);
    milestones.push({
      certificadoNumero: i,
      porcentajeRequerido: Math.min(100, porcentajeRequerido),
      descripcion: `Tu ${i === 1 ? '1er' : i === 2 ? '2do' : i === 3 ? '3er' : `${i}to`} Certificado se desbloquea al pagar el ${Math.min(100, porcentajeRequerido).toFixed(1)}% del total de tu membresía.`,
      tipo: 'Certificado',
      detalle: 'Certificado de regalo'
    });
  }
  
  return milestones;
}

/**
 * Versión mejorada que calcula hitos con información detallada de cada certificado
 * Recibe la selección completa para identificar qué tipo de certificado es cada uno
 */
export function calculateDetailedLiberationMilestones(
  porcentajeEnganche: number,
  selection: {
    moveInn: { n3: number; n4: number; n5: number; n6: number };
    certificadosPremium?: number;
    certificadosInternacionales?: number;
  }
): LiberationMilestone[] {
  // Construir lista ordenada de certificados con sus tipos
  const certificados: { tipo: string; detalle: string }[] = [];
  
  // MOVE INN en orden
  for (let i = 0; i < selection.moveInn.n3; i++) {
    certificados.push({ tipo: 'MOVE INN 3N', detalle: CERTIFICATE_DETAILS['MOVE INN 3N'] });
  }
  for (let i = 0; i < selection.moveInn.n4; i++) {
    certificados.push({ tipo: 'MOVE INN 4N', detalle: CERTIFICATE_DETAILS['MOVE INN 4N'] });
  }
  for (let i = 0; i < selection.moveInn.n5; i++) {
    certificados.push({ tipo: 'MOVE INN 5N', detalle: CERTIFICATE_DETAILS['MOVE INN 5N'] });
  }
  for (let i = 0; i < selection.moveInn.n6; i++) {
    certificados.push({ tipo: 'MOVE INN 6N', detalle: CERTIFICATE_DETAILS['MOVE INN 6N'] });
  }
  
  // Certificados Premium
  for (let i = 0; i < (selection.certificadosPremium || 0); i++) {
    certificados.push({ tipo: 'Premium', detalle: CERTIFICATE_DETAILS['Premium'] });
  }
  
  // Certificados Internacionales
  for (let i = 0; i < (selection.certificadosInternacionales || 0); i++) {
    certificados.push({ tipo: 'Internacional', detalle: CERTIFICATE_DETAILS['Internacional'] });
  }
  
  if (certificados.length === 0) return [];
  
  const restante = 100 - porcentajeEnganche;
  const tramoPorCertificado = restante / certificados.length;
  
  return certificados.map((cert, index) => {
    const porcentajeRequerido = porcentajeEnganche + (tramoPorCertificado * (index + 1));
    return {
      certificadoNumero: index + 1,
      porcentajeRequerido: Math.min(100, porcentajeRequerido),
      descripcion: `Se desbloquea al ${Math.min(100, porcentajeRequerido).toFixed(0)}% del capital`,
      tipo: cert.tipo,
      detalle: cert.detalle
    };
  });
}

// ============================================
// MENSAJE DE ERROR CONSOLIDADO
// ============================================

/**
 * Genera el mensaje de error consolidado para mostrar al vendedor
 * Formato solicitado: "Lo siento, no puedo procesar esta oferta..."
 */
export function getPackeoErrorMessage(validation: PackeoValidation): string | null {
  if (validation.cumpleEnganche && validation.cumple30Porciento) {
    return null; // Sin errores
  }
  
  const problemas: string[] = [];
  
  if (!validation.cumpleEnganche) {
    problemas.push(`supera el enganche entregado ($${validation.anticipo.toLocaleString()} USD)`);
  }
  
  if (!validation.cumple30Porciento) {
    problemas.push(`excede el límite del 30% de la membresía ($${validation.limite30Porciento.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD)`);
  }
  
  return `Lo siento, no puedo procesar esta oferta. El costo de los regalos ($${validation.costoTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD) ${problemas.join(' y ')}. Por favor, aumenta el enganche o reduce los certificados de regalo.`;
}
