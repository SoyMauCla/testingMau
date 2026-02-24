export type CurrencyType = 'USD' | 'MXN';

export interface MesaCloser {
  id: number; // 1-4
  numeroMesa: string;
  nombreFamilia: string;
  nombreLiner: string;
  presupuestoAnual: number;
  moneda: CurrencyType;
  destinos: string[]; // 3 destinos
  isConfigured: boolean;
  createdAt: string;
  updatedAt: string;
  
  // Datos capturados por herramientas
  datosUnificado?: {
    socioNoSocio?: {
      precioHuesped: number;
      precioSocio: number;
      noches: number;
      personas: number;
      ahorro: number;
    };
    flybackUsado?: boolean;
    xhareResultado?: {
      personasInvitadas: number;
      nochesGeneradas: number;
      valorTotal: number;
    };
    x365?: {
      gastoAnual: number;
      destinosSeleccionados: string[];
    };
    rci?: {
      semanasUsadas: number;
      ahorroAcumulado: number;
    };
  };
  
  // Datos de calculadora simplificada
  calculadoraSimplificada?: {
    gastoAnual: number;
    inflacion: number;
    anos: number;
    proyeccion10Anos: number;
  };
  
  // Datos de membresías
  membresias?: {
    categoriaSeleccionada?: string;
    precioMembresia?: number;
    anticipoPorcentaje?: number;
    msiMeses?: number;
    costoContrato?: number;
    pagoMensual?: number;
  };
  
  // Resumen ejecutivo
  resumenGenerado?: boolean;
}

export interface CloserMesaState {
  mesas: MesaCloser[];
  mesaActiva: number | null;
}

export const createEmptyMesa = (id: number): MesaCloser => ({
  id,
  numeroMesa: '',
  nombreFamilia: '',
  nombreLiner: '',
  presupuestoAnual: 0,
  moneda: 'USD',
  destinos: ['', '', ''],
  isConfigured: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});
