export interface PartyMember {
  id: string;
  nombre: string;
  rol: string;
  profesion: string;
  fechaNacimiento: string;
}

export interface StayInfo {
  hotel: string;
  llegada: string;
  salida: string;
  noches: number;
}

export interface PreviousTrip {
  id: string;
  destino: string;
  año: string;
  gastoEstimado: number;
}

export interface FuturePlan {
  id: string;
  destino: string;
  cuando: string;
  estimado: number;
}

export interface CurrentCosts {
  hotelPorNoche: number;
  noches: number;
  vuelosPorPersona: number;
  personas: number;
  parquesToursPorPersona: number;
  comidasExtras: number;
}

export interface MembershipInfo {
  compania: string;
  funcionamiento: string;
  contrato: string;
  cuotaMantenimiento: boolean;
  montoCuota?: string;
  frecuenciaUso: string;
  acceso: string;
}

export interface SurveyFormData {
  // Diapositiva 1
  integrantes: PartyMember[];
  estancia: StayInfo;
  celebracion: string;
  detallesCelebracion?: string;

  // Diapositiva 2
  primeraVezRivieraMaya: boolean | null;
  experienciaXcaret: string;

  // Diapositiva 3
  planificacionVacaciones: string;

  // Diapositiva 4
  tomadorDecisiones: string;

  // Diapositiva 5
  frecuenciaEscapadas: string;

  // Diapositiva 6
  aventurasRecientes: PreviousTrip[];

  // Diapositiva 7
  costosActuales: CurrentCosts;

  // Diapositiva 8
  planesDestinos: FuturePlan[];

  // Diapositiva 9
  ilusionesVacaciones: string[];

  // Diapositiva 10
  valoran: string[];

  // Diapositiva 11
  presupuestoAnual: number;

  // Diapositivas 12-13
  presentacionAnterior: boolean | null;
  resultadoPresentacion?: string;
  infoMembresia?: MembershipInfo;

  // Diapositivas 14-19: Información adicional
  compromiso: string[];
  usoPrograma: string[];
  tiempoDecision: string;
  nivelInteres: string;
  expectativas: string;
  preocupaciones: string;
}

export interface SurveyState {
  currentSlide: number;
  totalSlides: number;
  formData: SurveyFormData;
  isLoading: boolean;
  errors: Record<string, string>;
}

export const CELEBRATION_OPTIONS = [
  'Aniversario',
  'Cumpleaños',
  'Luna de Miel',
  'Graduación',
  'Ninguna'
];

export const XCARET_EXPERIENCE_OPTIONS = [
  'Parques solamente',
  'Hoteles solamente',
  'Ambos',
  'Ninguno'
];

export const PLANNING_METHOD_OPTIONS = [
  'Agencia de viajes',
  'Por internet (Online)',
  'Una combinación de ambas'
];

export const FREQUENCY_OPTIONS = [
  '0', '1', '2', '3', '4', '5', '6', '7', '8+'
];

export const YEAR_OPTIONS = [
  'Este año',
  'Hace 1 año',
  'Hace 2 años',
  'Hace 3 años',
  'Hace más de 4 años'
];

export const WHEN_OPTIONS = [
  'Este año',
  'Dentro de 1 año',
  'Dentro de 2 años',
  'Dentro de 3 años',
  'En 4 años o más'
];

export const VACATION_MOTIVATIONS = [
  'Crear recuerdos en familia',
  'Aventura y naturaleza',
  'Cultura y gastronomía',
  'Desconectar y recargar energía',
  'Celebrar ocasiones especiales',
  'Conocer lugares nuevos',
  'Relajarse y disfrutar el lujo',
  'Vivir experiencias únicas'
];

export const VALUED_FEATURES = [
  'Acceso a Parques y Tours (All-Fun Inclusive®)',
  'Colectivos Gastronómicos',
  'Suites amplias y con vistas',
  'Transporte incluido y sin preocupaciones',
  'Spa & wellness',
  'Flexibilidad real de fechas',
  'Actividades para niños',
  'Acceso preferencial y sin filas',
  'Servicio personalizado',
  'Entretenimiento nocturno'
];

export const COMMITMENT_OPTIONS = [
  'Enamorarnos del programa',
  'Que le vean uso',
  'Y lo más importante: que tenga sentido financiero'
];

export const PROGRAM_USAGE = [
  'Viajar por el mundo',
  'Viajar por México',
  'Regresar a Xcaret'
];

export const MEMBERSHIP_FUNCTIONALITY = [
  'Semanas fijas o flotantes',
  'Sistema de puntos',
  'Propiedad fraccional',
  'Otro / No estoy seguro'
];

export const CONTRACT_DURATION = [
  '10-20 años',
  '20-30 años',
  '40-50 años',
  'Más de 50 o vitalicio',
  'No tiene vigencia definida',
  'No recuerdo'
];

export const USAGE_FREQUENCY = [
  '1 vez',
  '2-3 veces',
  '4 o más veces',
  'Casi no lo hemos usado'
];

export const ACCESS_TYPE = [
  'Un solo resort o cadena',
  'Múltiples destinos en todo el mundo',
  'Principalmente en una región (ej. Caribe)'
];