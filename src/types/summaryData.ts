export interface MDCSummaryData {
  // Socio vs No Socio
  hotelesXcaret: {
    precioNoSocio: number;
    precioSocio: number;
    noches: number;
    personas: number;
    totalNoSocio: number;
    totalSocio: number;
    ahorro: number;
    moneda: 'USD' | 'MXN';
  } | null;
  
  // X365
  xperience365: {
    gastoAnual: number;
    porcentajeAhorro: number;
    ahorro: number;
    moneda: 'USD' | 'MXN';
  } | null;
  
  // RCI
  rci: {
    semanas: number;
    precioPublico: number; // 4000 USD por semana
    precioSocio: number;   // 818 USD por semana
    totalNoSocio: number;
    totalSocio: number;
    ahorro: number;
  } | null;
  
  // Signature
  signature: {
    semanas: number;
    precioPublico: number; // 12500 USD por semana
    precioSocio: number;   // 1970 USD por semana
    totalNoSocio: number;
    totalSocio: number;
    ahorro: number;
  } | null;
  
  // Proyección Vacacional
  proyeccion: {
    gastoActual: number;
    años: number;
    inflacion: number;
    gastoAcumulado: number;
    beneficiarios: number;
    nochesDistribucion: {
      xcaret: number;
      x365: number;
      rci: number; // semanas
      signature: number; // semanas
    };
  } | null;
  
  // FlyBack
  flyback: {
    activo: boolean;
    retornoPorAño: number; // $500
    añosAplicables: number; // típicamente 10
    retornoTotal: number; // $5,000
  } | null;
  
  // XHARE
  xhare: {
    hospedados: number;
    sociosEstimados: number;
    nochesInvitacion: number;
    nochesSocios: number;
    nochesGratis: number;
    valorNoches: number;
  } | null;
  
  // Configuración de moneda
  tipoCambio: number | null;
  monedaDetectada: 'USD' | 'MXN';
}

export const getEmptySummaryData = (): MDCSummaryData => ({
  hotelesXcaret: null,
  xperience365: null,
  rci: null,
  signature: null,
  proyeccion: null,
  flyback: null,
  xhare: null,
  tipoCambio: null,
  monedaDetectada: 'USD'
});
