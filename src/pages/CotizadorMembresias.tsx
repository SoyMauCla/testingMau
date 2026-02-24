import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Gift } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import PricingOptionsDialog from '@/components/cotizador/PricingOptionsDialog';
import { WorksheetDialog } from '@/components/cotizador/WorksheetDialog';
import { IncentiveValueKPIs } from '@/components/cotizador/IncentiveValueKPIs';
import { detectMembershipLevel, calculateIncentiveSummary } from '@/data/incentivesPolicy';
import type { MembershipLevel, IncentiveSelection, IncentiveSummary } from '@/types/incentives';
import { useTipoCambioGlobal } from '@/hooks/useTipoCambioGlobal';

interface PanelState {
  membershipName: string;
  badge: string;
  tagline: string;
  braceletImg: string;
  price: string;
  contract: string;
  contractManuallyEdited: boolean;
  anticipo: 50 | 25 | 15 | null;
  plan: 'MXN' | 'USD' | null;
  msiEnabled: boolean;
  msi: 3 | 6 | 9 | 12 | null;
  startMonth: string;
  categoryName: string;
  badgeColor: string;
  activaFinanciada: boolean;
  segundoPago: string;
  segundoPagoMes: string;
  exchangeRate?: string;
  exchangeEnabled?: boolean;
}

// Función que detecta si el nivel de membresía permite 15% de anticipo
const levelSupports15PercentDownPayment = (categoryName: string): boolean => {
  const levelsWithMinimum15 = ['Oro', 'Platino', 'Diamante', 'Diamante Azul', 'Black'];
  return levelsWithMinimum15.includes(categoryName);
};

interface Category {
  name: string;
  min: number;
  max: number;
  contractUSD: number;
  bracelet: string;
  badgeColor: string;
  tagline: string;
}

interface FirstVisitGift {
  id: string;
  name: string;
  shortDescription: string;
  detailedDescription: string;
  baseValue?: number;
  isPercentageBased?: boolean;
  percentage?: number;
  activationCost?: number;
  icon: string;
  appliesRealDiscount?: boolean;
  isEditable?: boolean;
  minPercentage?: number;
  maxPercentage?: number;
}

// Clasificación automática por rangos de precio en USD
const CATEGORIES: Category[] = [
  { 
    name: 'Perla', 
    min: 11000, 
    max: 18499, 
    contractUSD: 949, 
    bracelet: '/img/brazalete_vip.png', 
    badgeColor: '#f4c542',
    tagline: 'El privilegio de ser una Persona Muy Importante.'
  },
  { 
    name: 'Plata', 
    min: 18500, 
    max: 34899, 
    contractUSD: 1239, 
    bracelet: '/img/brazalete_vip.png', 
    badgeColor: '#c0c0c0',
    tagline: 'El privilegio de ser una Persona Muy Importante.'
  },
  { 
    name: 'Oro', 
    min: 34900, 
    max: 50399, 
    contractUSD: 1239, 
    bracelet: '/img/brazalete_vip.png', 
    badgeColor: '#d4af37',
    tagline: 'El privilegio de ser una Persona Muy Importante.'
  },
  { 
    name: 'Platino', 
    min: 50400, 
    max: 65999, 
    contractUSD: 1875, 
    bracelet: '/img/brazalete_mip.png', 
    badgeColor: '#a4a4a4',
    tagline: 'La decisión de nuestras Personas Más Importantes.'
  },
  { 
    name: 'Diamante', 
    min: 66400, 
    max: 167999, 
    contractUSD: 1875, 
    bracelet: '/img/brazalete_mip.png', 
    badgeColor: '#b0bec5',
    tagline: 'La decisión de nuestras Personas Más Importantes.'
  },
  { 
    name: 'Diamante Azul', 
    min: 168400, 
    max: 449999, 
    contractUSD: 1979, 
    bracelet: '/img/brazalete_diamante_azul.png', 
    badgeColor: '#1976d2',
    tagline: 'Un nivel superior para los más exigentes.'
  },
  { 
    name: 'Black', 
    min: 450000, 
    max: 509900, 
    contractUSD: 1979, 
    bracelet: '/img/brazalete_black.png', 
    badgeColor: '#424242',
    tagline: 'La membresía más exclusiva de todas.'
  }
];

const classifyCategory = (priceUSD: number): Category | null => {
  for (const cat of CATEGORIES) {
    if (priceUSD >= cat.min && priceUSD <= cat.max) {
      return cat;
    }
  }
  return null;
};

const FIRST_VISIT_GIFTS: FirstVisitGift[] = [
  {
    id: 'bonus_weeks',
    name: '4 Semanas de Bono',
    shortDescription: 'Solo pagando el costo de activación $399 USD',
    detailedDescription: '4 semanas adicionales para disfrutar de todos los beneficios de tu membresía',
    baseValue: 16000,
    activationCost: 399,
    icon: '📅'
  },
  {
    id: 'move_in_hxa',
    name: 'Move in HXA',
    shortDescription: 'Acceso especial a Hotel Xcaret Arte',
    detailedDescription: 'Experiencia exclusiva en Hotel Xcaret Arte',
    baseValue: 6000,
    icon: '🏨'
  },
  {
    id: 'move_in_hxm',
    name: 'Move in HXM',
    shortDescription: 'Acceso especial a Hotel Xcaret México',
    detailedDescription: 'Disfruta de una estadía premium en Hotel Xcaret México',
    baseValue: 6000,
    icon: '🏨'
  },
  {
    id: 'premium_certificate',
    name: 'Certificado Premium',
    shortDescription: 'Para volver a Hoteles Xcaret',
    detailedDescription: 'Certificado de cortesía para una experiencia adicional',
    baseValue: 6000,
    icon: '🎫'
  },
  {
    id: 'cruces_reward',
    name: 'Cruces Reward',
    shortDescription: 'Dinero para utilizar hasta el 60% en cruceros por el mundo',
    detailedDescription: 'Créditos para experiencias de cruceros alrededor del mundo',
    baseValue: 6000,
    icon: '🚢'
  },
  {
    id: 'double_renewal',
    name: 'Carta de Renovación Doble',
    shortDescription: 'Doble de años de membresía',
    detailedDescription: 'Duplica el tiempo de tu membresía sin costo adicional',
    isPercentageBased: true,
    percentage: 50,
    icon: '📜'
  },
  {
    id: 'freeze_price',
    name: 'Congelar Precio de Membresía',
    shortDescription: 'Por 1 año para subir a categoría superior',
    detailedDescription: 'Garantiza el precio actual por un año completo',
    baseValue: 1000,
    icon: '🔒'
  },
  {
    id: 'turkey_trip',
    name: 'Viaje a Turquía',
    shortDescription: 'Estancias con desayuno y cena, costo de activación $150 USD',
    detailedDescription: 'Experiencia internacional inolvidable en Turquía',
    baseValue: 5000,
    activationCost: 150,
    icon: '✈️'
  },
  {
    id: 'double_rci_weeks',
    name: 'Doble de Semanas RCI',
    shortDescription: 'El 30% del valor de la membresía escogida',
    detailedDescription: 'Duplica tus semanas disponibles en la red RCI',
    isPercentageBased: true,
    percentage: 30,
    icon: '🌍'
  },
  {
    id: 'discount_40',
    name: 'Descuento del 30% sobre el valor de la membresía',
    shortDescription: 'Ahorra 30% en el precio total de tu membresía',
    detailedDescription: 'Este descuento reduce el precio final de tu membresía. El valor del descuento se mantiene fijo. Mantén presionado para ajustar entre 30% y 50%.',
    isPercentageBased: true,
    percentage: 30,
    icon: '💰',
    appliesRealDiscount: true,
    isEditable: true,
    minPercentage: 30,
    maxPercentage: 50
  }
];

export default function CotizadorMembresias() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const isEmbed = searchParams.get('embed') === 'true';
  const fromWorksheet = searchParams.get('fromWorksheet') === 'true';
  
  const [exchangeEnabled, setExchangeEnabled] = useState(false);
  const [exchangeRate, setExchangeRate] = useState('20.0000');
  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | null>(null);
  
  // Sincronizar con tipo de cambio global
  const { tipoCambio: tipoCambioGlobal, isLoading: isLoadingTipoCambio } = useTipoCambioGlobal();
  
  useEffect(() => {
    if (!isLoadingTipoCambio && tipoCambioGlobal) {
      setExchangeRate(tipoCambioGlobal.toFixed(4));
    }
  }, [tipoCambioGlobal, isLoadingTipoCambio]);
  
  // Estados para el sistema de regalos
  const [showGiftSelection, setShowGiftSelection] = useState(false);
  const [selectedGifts, setSelectedGifts] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [showFinalSummary, setShowFinalSummary] = useState(false);
  const [finalPanel, setFinalPanel] = useState<PanelState | null>(null);
  const [finalPriceAfterDiscount, setFinalPriceAfterDiscount] = useState<number | null>(null);
  const [newCategoryAfterDiscount, setNewCategoryAfterDiscount] = useState<Category | null>(null);
  const [showTotalValue, setShowTotalValue] = useState(false); // Toggle entre inversión inicial y valor total
  const [showGiftsBreakdown, setShowGiftsBreakdown] = useState(false); // Modal para desglose de regalos
  const [showValueExplanation, setShowValueExplanation] = useState(false); // Modal para explicación de valor adicional
  
  // Estados para el sistema de descuento personalizable
  const [discountPercentage, setDiscountPercentage] = useState(30);
  const [showDiscountEditor, setShowDiscountEditor] = useState(false);
  const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null);
  const [tempDiscountValue, setTempDiscountValue] = useState<string>('');
  const [showFinalCalculator, setShowFinalCalculator] = useState(false);
  
  // Estados para el selector de membresías
  const [showMembershipSelector, setShowMembershipSelector] = useState(false);
  const [membershipSelectorPanel, setMembershipSelectorPanel] = useState<'A' | 'B'>('A');
  const [membershipLongPressTimer, setMembershipLongPressTimer] = useState<NodeJS.Timeout | null>(null);
  
  // Estado para el pricing options dialog
  const [showPricingOptions, setShowPricingOptions] = useState(false);
  
  // Estados para la calculadora oficial de incentivos
  const [showIncentivesCalculator, setShowIncentivesCalculator] = useState(false);
  const [selectedIncentives, setSelectedIncentives] = useState<IncentiveSelection | null>(null);
  const [incentivesSummary, setIncentivesSummary] = useState<IncentiveSummary | null>(null);
  const [incentivesPanel, setIncentivesPanel] = useState<'A' | 'B'>('A');
  
  // Sincronizar tempDiscountValue cuando se abre el editor
  useEffect(() => {
    if (showDiscountEditor) {
      setTempDiscountValue(discountPercentage.toString());
    }
  }, [showDiscountEditor, discountPercentage]);
  
  // Cargar datos desde Worksheet si viene con fromWorksheet=true
  useEffect(() => {
    if (fromWorksheet) {
      const worksheetDataStr = localStorage.getItem('mdc_worksheet_data');
      if (worksheetDataStr) {
        try {
          const worksheetData = JSON.parse(worksheetDataStr);
          const { level, precioVenta, anticipoPorcentaje, costoContrato, selection, summary } = worksheetData;
          
          // Poblar Panel A con los datos del Worksheet
          if (level && precioVenta) {
            // Determinar categoría basada en la gema
            const category = CATEGORIES.find(c => c.name === level.gema);
            
            setPanelA(prev => ({
              ...prev,
              membershipName: `Tu Membresía ${level.gema}`,
              badge: level.gema,
              tagline: category?.tagline || level.nombre,
              braceletImg: category?.bracelet || '/img/brazalete_vip.png',
              price: precioVenta.toString(),
              contract: costoContrato.toString(),
              contractManuallyEdited: true,
              anticipo: anticipoPorcentaje as 15 | 25 | 50,
              categoryName: level.gema,
              badgeColor: category?.badgeColor || '#e1007a',
            }));
            
            // Cargar incentivos si existen
            if (selection) {
              setSelectedIncentives(selection);
              setIncentivesPanel('A');
            }
            if (summary) {
              setIncentivesSummary(summary);
            }
          }
          
          // Limpiar datos del localStorage
          localStorage.removeItem('mdc_worksheet_data');
          
        } catch (e) {
          console.error('Error al cargar datos del Worksheet:', e);
        }
      }
    }
  }, [fromWorksheet]);
  
  const getCurrentMonth = () => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  };

  const getNextMonth = () => {
    const date = new Date();
    date.setMonth(date.getMonth() + 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  };

  const getNextThreeMonths = () => {
    const months = [];
    const currentDate = new Date();
    
    for (let i = 1; i <= 3; i++) {
      const date = new Date(currentDate);
      date.setMonth(date.getMonth() + i);
      const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = date.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
      months.push({ value, label });
    }
    
    return months;
  };

  const [panelA, setPanelA] = useState<PanelState>({
    membershipName: 'Membresía A',
    badge: 'Categoría',
    tagline: 'Selecciona una membresía para comenzar.',
    braceletImg: '',
    price: '',
    contract: '',
    contractManuallyEdited: false,
    anticipo: null,
    plan: null,
    msiEnabled: false,
    msi: null,
    startMonth: getCurrentMonth(),
    categoryName: '',
    badgeColor: '#e1007a',
    activaFinanciada: false,
    segundoPago: '',
    segundoPagoMes: getNextMonth(),
  });

  const [panelB, setPanelB] = useState<PanelState>({
    membershipName: 'Membresía B',
    badge: 'Categoría',
    tagline: 'Selecciona una membresía para comenzar.',
    braceletImg: '',
    price: '',
    contract: '',
    contractManuallyEdited: false,
    anticipo: null,
    plan: null,
    msiEnabled: false,
    msi: null,
    startMonth: getCurrentMonth(),
    categoryName: '',
    badgeColor: '#e1007a',
    activaFinanciada: false,
    segundoPago: '',
    segundoPagoMes: getNextMonth(),
  });

  const [showTableA, setShowTableA] = useState(false);
  const [showTableB, setShowTableB] = useState(false);
  const [showPanelB, setShowPanelB] = useState(false);

  // Detectar nivel de membresía para la calculadora de incentivos
  const detectedMembershipA = useMemo(() => {
    const priceNum = parseFloat(panelA.price) || 0;
    return detectMembershipLevel(priceNum);
  }, [panelA.price]);
  
  const detectedMembershipB = useMemo(() => {
    const priceNum = parseFloat(panelB.price) || 0;
    return detectMembershipLevel(priceNum);
  }, [panelB.price]);
  
  // Handler para abrir la calculadora de incentivos (ahora usa WorksheetDialog)
  const handleOpenIncentivesCalculator = (panel: 'A' | 'B') => {
    setIncentivesPanel(panel);
    setShowIncentivesCalculator(true);
  };
  
  // Handler para aplicar la selección de incentivos desde el WorksheetDialog
  const handleApplyWorksheet = (data: {
    level: MembershipLevel;
    precioVenta: number;
    anticipoPorcentaje: 15 | 25 | 50;
    anticipo: number;
    costoContrato: number;
    selection: IncentiveSelection;
    summary: IncentiveSummary;
    plan: 'USD' | 'MXN';
    tipoCambio: number;
    startMonth: string;
  }) => {
    setSelectedIncentives(data.selection);
    setIncentivesSummary(data.summary);
    
    // Actualizar el panel correspondiente con todos los datos del Worksheet
    const setPanelFn = incentivesPanel === 'A' ? setPanelA : setPanelB;
    
    setPanelFn(prev => ({
      ...prev,
      price: data.precioVenta.toString(),
      contract: data.costoContrato.toString(),
      contractManuallyEdited: true,
      anticipo: data.anticipoPorcentaje,
      plan: data.plan,
      startMonth: data.startMonth,
      exchangeRate: data.tipoCambio.toString(),
      exchangeEnabled: data.plan === 'MXN',
      membershipName: `Tu Membresía ${data.level.gema}`,
      badge: data.level.gema,
      categoryName: data.level.gema,
      tagline: data.level.nombre,
    }));
    
    // Actualizar tipo de cambio global si es MXN
    if (data.plan === 'MXN') {
      setExchangeEnabled(true);
      setExchangeRate(data.tipoCambio.toString());
    }
  };

  // Generar opciones de meses
  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  
  // Generar opciones de fecha en formato YYYY-MM para el selector
  const monthOptions = [];
  for (let i = 0; i < 24; i++) {
    const date = new Date(currentYear, currentMonth + i, 1);
    const monthName = months[date.getMonth()];
    const year = date.getFullYear();
    const value = `${year}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    monthOptions.push({ label: `${monthName} ${year}`, value });
  }

  // Clasificar y auto-llenar cuando cambia el precio
  const classifyAndUpdatePanel = (price: string, setPanel: React.Dispatch<React.SetStateAction<PanelState>>, panel: PanelState) => {
    const priceNum = parseFloat(price) || 0;
    
    if (priceNum <= 0) {
      // Resetear si no hay precio válido
      setPanel(prev => ({
        ...prev,
        price,
        membershipName: prev === panelA ? 'Membresía A' : 'Membresía B',
        badge: 'Categoría',
        tagline: 'Selecciona una membresía para comenzar.',
        braceletImg: '',
        contract: panel.contractManuallyEdited ? prev.contract : '',
        categoryName: '',
        badgeColor: '#e1007a'
      }));
      return;
    }

    // Clasificar según el precio en USD
    const category = classifyCategory(priceNum);
    
    if (category) {
      setPanel(prev => ({
        ...prev,
        price,
        membershipName: `Tu Membresía ${category.name}`,
        badge: category.name,
        tagline: category.tagline,
        braceletImg: category.bracelet,
        categoryName: category.name,
        badgeColor: category.badgeColor,
        // Auto-llenar contrato solo si no ha sido editado manualmente
        contract: prev.contractManuallyEdited ? prev.contract : category.contractUSD.toString()
      }));
    } else {
      // Precio fuera de rango
      setPanel(prev => ({
        ...prev,
        price,
        membershipName: 'Membresía',
        badge: 'Sin clasificar',
        tagline: 'Precio fuera de rango',
        braceletImg: '',
        categoryName: '',
        badgeColor: '#gray'
      }));
    }
  };

  // Revisar si hay precio sugerido en URL
  useEffect(() => {
    const suggestedPrice = searchParams.get('price');
    
    if (suggestedPrice) {
      classifyAndUpdatePanel(suggestedPrice, setPanelA, panelA);
    }
  }, [searchParams]);

  // Aplicar tipo de cambio a un valor
  const applyExchangeRate = (valueUSD: number): number => {
    if (!exchangeEnabled) return valueUSD;
    const rate = parseFloat(exchangeRate) || 1;
    return valueUSD * rate;
  };


  // Formatear mes y año de cadena 'YYYY-MM' sin problemas de zona horaria
  const formatMonthYear = (ym?: string) => {
    if (!ym) return '';
    const [y, m] = ym.split('-').map(Number);
    if (!y || !m) return '';
    const d = new Date(y, m - 1, 1); // Local time, evita desfasar al mes anterior
    return d.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
  };

  // Formatear moneda aplicando tipo de cambio si procede
  const formatCurrency = (value: number) => {
    const displayValue = applyExchangeRate(value);
    const currency = exchangeEnabled ? 'MXN' : 'USD';

    return new Intl.NumberFormat(exchangeEnabled ? 'es-MX' : 'en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(displayValue);
  };
  const calculateSummary = (panel: PanelState) => {
    const price = parseFloat(panel.price) || 0;
    const contract = parseFloat(panel.contract) || 0;
    const anticipoPercentage = panel.anticipo || 50;
    
    const anticipo = price * (anticipoPercentage / 100);
    let pagoHoy = anticipo + contract;
    const principal = price - anticipo;
    
    // Calcular primer pago y segundo pago si es activa financiada
    let primerPago = pagoHoy;
    let segundoPago = parseFloat(panel.segundoPago) || 0;
    
    if (panel.activaFinanciada && segundoPago > 0) {
      primerPago = pagoHoy - segundoPago;
    }
    
    let mensualidad = 0;
    let totalMeses = 0;
    
    if (anticipoPercentage === 50) {
      // 50% anticipo: 36 meses sin intereses
      totalMeses = 36;
      mensualidad = principal / totalMeses;
    } else if (anticipoPercentage === 25 || anticipoPercentage === 15) {
      // 25% o 15% anticipo: 48 meses con intereses
      totalMeses = 48;
      const tasaAnual = panel.plan === 'MXN' ? 0.18 : 0.10;
      const r = tasaAnual / 12;
      mensualidad = principal * r / (1 - Math.pow(1 + r, -totalMeses));
    }

    return {
      price,
      contract,
      anticipo,
      pagoHoy,
      primerPago,
      segundoPago,
      mensualidad,
      principal,
      totalMeses
    };
  };


  type FinalCalculatorDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    basePanel: PanelState;
    finalPriceAfterDiscount: number | null;
    onApply: (panel: PanelState) => void;
  };

  const FinalCalculatorDialog = ({ open, onOpenChange, basePanel, finalPriceAfterDiscount, onApply }: FinalCalculatorDialogProps) => {
    const [panel, setPanel] = useState<PanelState>({
      ...basePanel,
      price: (finalPriceAfterDiscount || parseFloat(basePanel.price) || 0).toString(),
    });

    const [localExchangeRate, setLocalExchangeRate] = useState(panel.exchangeRate || '20.00');
    const [localExchangeEnabled, setLocalExchangeEnabled] = useState(panel.exchangeEnabled || false);

    const comparison = useMemo(() => {
      const precio = parseFloat(panel.price) || 0;
      const costoContrato = parseFloat(panel.contract) || 0;
      const anticipoPct = panel.anticipo || 25;
      const downPayment = precio * (anticipoPct / 100);
      const downPaymentTotal = downPayment + costoContrato;
      return { downPayment, downPaymentTotal, costoContrato };
    }, [panel]);

    const summary = calculateSummary(panel);
    
    const exchangeRateNum = parseFloat(localExchangeRate) || 20;
    const formatCurrency = (value: number) => {
      const displayValue = localExchangeEnabled ? value * exchangeRateNum : value;
      const curr = localExchangeEnabled ? 'MXN' : 'USD';
      return `$${displayValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${curr}`;
    };

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-green-50 to-emerald-50">
          <DialogHeader>
            <DialogTitle className="text-3xl font-bold text-green-800 text-center mb-2">
              Análisis Final de Costos de Membresía
            </DialogTitle>
            <p className="text-center text-muted-foreground">
              Precio con descuento aplicado • Configura tu plan de pago ideal
            </p>
          </DialogHeader>

          <div className="grid md:grid-cols-2 gap-6 py-4">
            {/* Columna Izquierda - Brazalete y Detalles */}
            <div className="space-y-4">
              {/* Card del Brazalete */}
              <div className="bg-white p-6 rounded-2xl shadow-lg border-2 border-green-200">
                <div className="flex flex-col items-center space-y-4">
                  <img
                    src={panel.braceletImg}
                    alt={panel.categoryName}
                    className="w-48 h-48 object-contain"
                  />
                  <div className="text-center">
                    <h3 className="text-2xl font-bold text-green-800 mb-2">
                      {panel.categoryName}
                    </h3>
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 rounded-full">
                      <span className="text-sm font-medium text-green-700">{panel.badge}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Toggle Moneda */}
              <div className="bg-white p-4 rounded-xl shadow-md border-2 border-green-200">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-green-800">Mostrar en Pesos (MXN)</span>
                  <button
                    onClick={() => setLocalExchangeEnabled(!localExchangeEnabled)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      localExchangeEnabled ? 'bg-green-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        localExchangeEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                {localExchangeEnabled && (
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Tipo de Cambio</label>
                    <input
                      type="number"
                      step="0.01"
                      value={localExchangeRate}
                      onChange={(e) => setLocalExchangeRate(e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                    />
                  </div>
                )}
              </div>

              {/* Precio Final Display */}
              <div className="bg-gradient-to-br from-green-600 to-emerald-600 p-6 rounded-2xl shadow-xl text-white">
                <div className="text-center">
                  <div className="text-sm font-medium opacity-90 mb-2">Precio Total de Membresía</div>
                  <div className="text-4xl font-bold mb-1">
                    {formatCurrency(parseFloat(panel.price))}
                  </div>
                  <div className="text-xs font-medium opacity-90 mt-2">✓ Con descuento aplicado</div>
                </div>
              </div>
            </div>

            {/* Columna Derecha - Opciones de Financiamiento */}
            <div className="space-y-4">
              {/* Selección de Anticipo */}
              <div className="bg-white p-6 rounded-xl shadow-md border-2 border-green-200">
                <h3 className="text-lg font-semibold text-green-800 mb-4">Selecciona tu Anticipo</h3>
                <div className={`grid gap-4 ${levelSupports15PercentDownPayment(panel.categoryName) ? 'grid-cols-3' : 'grid-cols-2'}`}>
                  {/* Mostrar opción de 15% solo para Oro, Platino, Diamante, Diamante Azul, Black */}
                  {levelSupports15PercentDownPayment(panel.categoryName) && (
                    <button
                      onClick={() => setPanel({ ...panel, anticipo: 15 })}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        panel.anticipo === 15
                          ? 'border-emerald-600 bg-emerald-50 shadow-lg'
                          : 'border-gray-300 hover:border-emerald-400'
                      }`}
                    >
                      <div className="text-2xl font-bold text-emerald-700 mb-1">🏆 15%</div>
                      <div className="text-sm font-medium text-muted-foreground">
                        {formatCurrency(parseFloat(panel.price) * 0.15)}
                      </div>
                      <div className="text-xs text-emerald-600 mt-1">Enganche mínimo</div>
                    </button>
                  )}
                  <button
                    onClick={() => setPanel({ ...panel, anticipo: 25 })}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      (panel.anticipo ?? 25) === 25
                        ? 'border-green-600 bg-green-50 shadow-lg'
                        : 'border-gray-300 hover:border-green-400'
                    }`}
                  >
                    <div className="text-2xl font-bold text-green-700 mb-1">25%</div>
                    <div className="text-sm font-medium text-muted-foreground">
                      {formatCurrency(parseFloat(panel.price) * 0.25)}
                    </div>
                  </button>
                  <button
                    onClick={() => setPanel({ ...panel, anticipo: 50 })}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      panel.anticipo === 50
                        ? 'border-green-600 bg-green-50 shadow-lg'
                        : 'border-gray-300 hover:border-green-400'
                    }`}
                  >
                    <div className="text-2xl font-bold text-green-700 mb-1">⭐ 50%</div>
                    <div className="text-sm font-medium text-muted-foreground">
                      {formatCurrency(parseFloat(panel.price) * 0.5)}
                    </div>
                    <div className="text-xs text-green-600 mt-1">Sin intereses</div>
                  </button>
                </div>
              </div>

              {/* Costo de Contrato */}
              <div className="bg-white p-6 rounded-xl shadow-md border-2 border-green-200">
                <h3 className="text-lg font-semibold text-green-800 mb-4">Costo de Contrato</h3>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <input
                    type="number"
                    step="0.01"
                    value={panel.contract}
                    onChange={(e) => setPanel({ ...panel, contract: e.target.value, contractManuallyEdited: true })}
                    className="pl-8 w-full px-3 py-3 border border-border rounded-lg bg-background text-foreground text-lg"
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* MSI Section */}
              <div className="bg-white p-6 rounded-xl shadow-md border-2 border-green-200">
                <label className="flex items-center gap-2 cursor-pointer mb-3">
                  <input
                    type="checkbox"
                    checked={panel.msiEnabled}
                    onChange={(e) =>
                      setPanel({
                        ...panel,
                        msiEnabled: e.target.checked,
                        msi: e.target.checked ? panel.msi || 3 : null,
                      })
                    }
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-semibold text-green-800">Meses Sin Intereses (MSI)</span>
                </label>
                {panel.msiEnabled && (
                  <select
                    value={panel.msi || 3}
                    onChange={(e) => setPanel({ ...panel, msi: parseInt(e.target.value) as 3 | 6 | 9 | 12 })}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground text-sm"
                  >
                    <option value="3">3 meses</option>
                    <option value="6">6 meses</option>
                    <option value="9">9 meses</option>
                    <option value="12">12 meses</option>
                  </select>
                )}
              </div>

              {/* Fechas y Activas Financiadas */}
              <div className="bg-white p-6 rounded-xl shadow-md border-2 border-green-200 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-green-800 mb-2">
                    Mes de Inicio de Mensualidades
                  </label>
                  <select
                    value={panel.startMonth}
                    onChange={(e) => setPanel({ ...panel, startMonth: e.target.value })}
                    className="w-full px-3 py-3 border border-border rounded-lg bg-background text-foreground text-base"
                  >
                    <option value="">Selecciona un mes</option>
                    {(() => {
                      const months = [];
                      const currentDate = new Date();
                      for (let i = 0; i < 24; i++) {
                        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() + i, 1);
                        const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                        const label = date.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
                        months.push(
                          <option key={value} value={value}>
                            {label.charAt(0).toUpperCase() + label.slice(1)}
                          </option>
                        );
                      }
                      return months;
                    })()}
                  </select>
                  {panel.startMonth && (
                    <div className="mt-2 text-sm text-green-700 font-medium">
                      ✓ {(() => {
                        const [year, month] = panel.startMonth.split('-');
                        const date = new Date(parseInt(year), parseInt(month) - 1, 15);
                        const formatted = date.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
                        return formatted.charAt(0).toUpperCase() + formatted.slice(1);
                      })()}
                    </div>
                  )}
                </div>

                <div>
                  <label className="flex items-center gap-2 cursor-pointer mb-2">
                    <input
                      type="checkbox"
                      checked={panel.activaFinanciada}
                      onChange={(e) => setPanel({ ...panel, activaFinanciada: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <span className="text-sm font-semibold text-green-800">Activación Financiada</span>
                  </label>
                  {panel.activaFinanciada && (
                    <div className="space-y-3 mt-3">
                      <div>
                        <label className="block text-xs text-muted-foreground mb-1">Segundo Pago ($)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={panel.segundoPago}
                          onChange={(e) => setPanel({ ...panel, segundoPago: e.target.value })}
                          className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground text-sm"
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-muted-foreground mb-1">Mes del Segundo Pago</label>
                        <select
                          value={panel.segundoPagoMes}
                          onChange={(e) => setPanel({ ...panel, segundoPagoMes: e.target.value })}
                          className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground text-sm"
                        >
                          <option value="">Selecciona un mes</option>
                          {(() => {
                            const months = [];
                            const currentDate = new Date();
                            for (let i = 0; i < 24; i++) {
                              const date = new Date(currentDate.getFullYear(), currentDate.getMonth() + i, 1);
                              const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                              const label = date.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
                              months.push(
                                <option key={value} value={value}>
                                  {label.charAt(0).toUpperCase() + label.slice(1)}
                                </option>
                              );
                            }
                            return months;
                          })()}
                        </select>
                        {panel.segundoPagoMes && (
                          <div className="mt-2 text-xs text-green-700 font-medium">
                            ✓ {(() => {
                              const [year, month] = panel.segundoPagoMes.split('-');
                              const date = new Date(parseInt(year), parseInt(month) - 1, 15);
                              const formatted = date.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
                              return formatted.charAt(0).toUpperCase() + formatted.slice(1);
                            })()}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Resumen de Inversión */}
          <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6 mt-4">
            <h3 className="text-lg font-bold text-green-800 mb-4 text-center">Inversión Inicial</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-green-700">Anticipo ({panel.anticipo ?? 25}%):</span>
                <span className="font-bold text-green-800">{formatCurrency(comparison.downPayment)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-green-700">Costo del Contrato:</span>
                <span className="font-bold text-green-800">{formatCurrency(comparison.costoContrato)}</span>
              </div>
              <div className="flex justify-between text-lg pt-3 border-t-2 border-green-300">
                <span className="font-bold text-green-800">Total a Pagar Hoy:</span>
                <span className="font-bold text-2xl text-green-700">{formatCurrency(comparison.downPaymentTotal)}</span>
              </div>
            </div>
          </div>

          {/* Plan de Pagos */}
          <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6 mt-4">
            <h3 className="text-lg font-bold text-green-800 mb-4 text-center">Plan de Pagos</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-green-700">Mensualidad:</span>
                <span className="font-bold text-xl text-green-800">{formatCurrency(summary.mensualidad)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-green-700">Plazo:</span>
                <span className="font-bold text-green-800">{summary.totalMeses} meses</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-green-700">Inicio de Mensualidades:</span>
                <span className="font-bold text-green-800">
                  {panel.startMonth 
                    ? new Date(panel.startMonth + '-01').toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })
                    : 'Por definir'}
                </span>
              </div>

              {panel.activaFinanciada && summary.segundoPago > 0 && (
                <div className="mt-4 pt-4 border-t border-green-300 space-y-2">
                  <div className="text-xs font-semibold text-green-700 mb-2">Primeros Pagos (Activas Financiadas):</div>
                  <div className="flex justify-between text-sm">
                    <span className="text-green-700">Primer Pago:</span>
                    <span className="font-bold text-green-800">{formatCurrency(summary.primerPago)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-green-700">
                      Segundo Pago {panel.segundoPagoMes ? `(${new Date(panel.segundoPagoMes + '-01').toLocaleDateString('es-MX', { month: 'short', year: 'numeric' })})` : ''}:
                    </span>
                    <span className="font-bold text-green-800">{formatCurrency(summary.segundoPago)}</span>
                  </div>
                </div>
              )}

              {panel.msiEnabled && panel.msi && (
                <div className="mt-3 p-3 bg-green-100 rounded-lg">
                  <p className="text-sm font-semibold text-green-800">✓ Primer pago dividido en {panel.msi} meses sin intereses</p>
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-green-300">
                <div className="flex justify-between text-sm">
                  <span className="text-green-700">Total a Financiar:</span>
                  <span className="font-bold text-green-800">{formatCurrency(summary.principal)}</span>
                </div>
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-green-700">{summary.totalMeses} pagos de:</span>
                  <span className="font-bold text-lg text-green-800">{formatCurrency(summary.mensualidad)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Botones de Acción */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={() => {
                const updatedPanel = {
                  ...panel,
                  exchangeRate: localExchangeRate,
                  exchangeEnabled: localExchangeEnabled,
                };
                onApply(updatedPanel);
                onOpenChange(false);
              }}
              className="flex-1 h-12 text-lg bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg font-semibold transition-all shadow-lg"
            >
              Aplicar Configuración
            </button>
            <button
              onClick={() => onOpenChange(false)}
              className="flex-1 h-12 text-lg border-2 border-green-300 text-green-700 hover:bg-green-50 rounded-lg font-semibold transition-all"
            >
              Cancelar
            </button>
          </div>
        </DialogContent>
      </Dialog>
    );
  };

  const summaryA = calculateSummary(panelA);
  const summaryB = calculateSummary(panelB);

  const handleReset = () => {
    setPanelA({
      membershipName: 'Membresía A',
      badge: 'Categoría',
      tagline: 'Selecciona una membresía para comenzar.',
      braceletImg: '',
      price: '',
      contract: '',
      contractManuallyEdited: false,
      anticipo: null,
      plan: null,
      msiEnabled: false,
      msi: null,
      startMonth: getCurrentMonth(),
      categoryName: '',
      badgeColor: '#e1007a',
      activaFinanciada: false,
      segundoPago: '',
      segundoPagoMes: getNextMonth(),
    });
    setPanelB({
      membershipName: 'Membresía B',
      badge: 'Categoría',
      tagline: 'Selecciona una membresía para comenzar.',
      braceletImg: '',
      price: '',
      contract: '',
      contractManuallyEdited: false,
      anticipo: null,
      plan: null,
      msiEnabled: false,
      msi: null,
      startMonth: getCurrentMonth(),
      categoryName: '',
      badgeColor: '#e1007a',
      activaFinanciada: false,
      segundoPago: '',
      segundoPagoMes: getNextMonth(),
    });
    setSelectedOption(null);
    setShowTableA(false);
    setShowTableB(false);
    setShowPanelB(false);
    setShowGiftSelection(false);
    setSelectedGifts([]);
    setShowComparison(false);
    setShowFinalSummary(false);
    setFinalPanel(null);
    setFinalPriceAfterDiscount(null);
    setNewCategoryAfterDiscount(null);
  };

  // Funciones para el selector de membresías
  const handleMembershipLongPressStart = (panel: 'A' | 'B') => {
    const timer = setTimeout(() => {
      setMembershipSelectorPanel(panel);
      setShowMembershipSelector(true);
    }, 500); // 500ms para activar el long press
    setMembershipLongPressTimer(timer);
  };

  const handleMembershipLongPressEnd = () => {
    if (membershipLongPressTimer) {
      clearTimeout(membershipLongPressTimer);
      setMembershipLongPressTimer(null);
    }
  };

  const handleMembershipChange = (category: Category) => {
    const setPanel = membershipSelectorPanel === 'A' ? setPanelA : setPanelB;
    const currentPanel = membershipSelectorPanel === 'A' ? panelA : panelB;
    
    setPanel({
      ...currentPanel,
      membershipName: category.name,
      badge: category.name,
      tagline: category.tagline,
      braceletImg: category.bracelet,
      categoryName: category.name,
      badgeColor: category.badgeColor
    });
    
    setShowMembershipSelector(false);
  };

  // Funciones para el sistema de regalos
  const calculateGiftValue = (gift: FirstVisitGift, membershipPrice: number): number => {
    if (gift.isPercentageBased && gift.percentage) {
      // Si el regalo aplica descuento real, SIEMPRE usar el precio ORIGINAL (membershipPrice)
      // NO usar finalPriceAfterDiscount, para mantener el valor del descuento congelado
      if (gift.appliesRealDiscount) {
        // Usar el porcentaje personalizado si es editable
        const percentageToUse = gift.id === 'discount_40' ? discountPercentage : gift.percentage;
        return (membershipPrice * percentageToUse) / 100;
      }
      // Para otros regalos basados en porcentaje, usar el comportamiento anterior
      const priceToUse = finalPriceAfterDiscount || membershipPrice;
      return (priceToUse * gift.percentage) / 100;
    }
    return gift.baseValue || 0;
  };

  const calculateNewCategoryAfterDiscount = (originalPrice: number): Category | null => {
    // Usar el porcentaje personalizado
    const discountedPrice = originalPrice * ((100 - discountPercentage) / 100);
    return classifyCategory(discountedPrice);
  };

  const handleGiftToggle = (giftId: string) => {
    setSelectedGifts(prev => {
      if (prev.includes(giftId)) {
        if (giftId === 'discount_40') {
          setFinalPriceAfterDiscount(null);
          setNewCategoryAfterDiscount(null);
        }
        return prev.filter(id => id !== giftId);
      }
      
      if (prev.length >= 3) {
        return prev;
      }

      if (giftId === 'discount_40' && finalPanel) {
        const originalPrice = parseFloat(finalPanel.price);
        // Usar el porcentaje personalizado
        const newPrice = originalPrice * ((100 - discountPercentage) / 100);
        const newCat = calculateNewCategoryAfterDiscount(originalPrice);
        setFinalPriceAfterDiscount(newPrice);
        setNewCategoryAfterDiscount(newCat);
      }
      
      return [...prev, giftId];
    });
  };

  const calculateComparison = () => {
    if (!finalPanel) return null;
    
    const originalPrice = parseFloat(finalPanel.price);
    const priceToUse = finalPriceAfterDiscount || originalPrice;
    
    const downPayment = finalPanel.anticipo === 50 
      ? priceToUse * 0.5 
      : priceToUse * 0.25;
    
    const contractCost = parseFloat(finalPanel.contract) || 0;
    const downPaymentTotal = downPayment + contractCost;
    
    const totalGiftsValue = selectedGifts.reduce((acc, giftId) => {
      const gift = FIRST_VISIT_GIFTS.find(g => g.id === giftId);
      if (!gift) return acc;
      
      if (gift.appliesRealDiscount && gift.percentage) {
        return acc + (originalPrice * gift.percentage / 100);
      }
      
      const value = calculateGiftValue(gift, originalPrice);
      return acc + value;
    }, 0);
    
    const extraValue = totalGiftsValue - downPaymentTotal;
    const multiplier = downPaymentTotal > 0 ? totalGiftsValue / downPaymentTotal : 0;
    
    const total = downPaymentTotal + totalGiftsValue;
    const enganchePercentage = total > 0 ? (downPaymentTotal / total) * 100 : 0;
    const benefitsPercentage = total > 0 ? (totalGiftsValue / total) * 100 : 0;
    
    return {
      downPayment,
      contractCost,
      downPaymentTotal,
      totalGiftsValue,
      extraValue,
      multiplier,
      enganchePercentage,
      benefitsPercentage,
      priceToUse
    };
  };

  const handleContinueToIncentives = () => {
    const panel = selectedOption === 'A' ? panelA : panelB;
    setFinalPanel(panel);
    setShowComparison(false);
    setShowGiftSelection(true);
    
    setTimeout(() => {
      document.getElementById('gift-selection')?.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }, 100);
  };

  // Generar tabla de corrida financiera (primeros 15 meses)
  const generatePaymentTable = (panel: PanelState) => {
    const summary = calculateSummary(panel);
    if (!panel.startMonth || !panel.price || !panel.anticipo) return [];

    const [yearStr, monthStr] = panel.startMonth.split('-');
    const startYear = parseInt(yearStr);
    const startMonth = parseInt(monthStr) - 1;

    const today = new Date();
    const currentMonthIndex = today.getMonth();
    const currentYearIndex = today.getFullYear();

    const rows = [];
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

    // Cuotas MSI para primer pago
    const cuotaMSIPrimerPago = panel.msiEnabled && panel.msi ? summary.primerPago / panel.msi : 0;

    // Calcular mes de inicio del segundo pago
    let segundoPagoMonthOffset = 0;
    if (panel.activaFinanciada && panel.segundoPagoMes) {
      const [seg2Year, seg2Month] = panel.segundoPagoMes.split('-');
      const segundoPagoDate = new Date(parseInt(seg2Year), parseInt(seg2Month) - 1, 1);
      const currentDate = new Date(currentYearIndex, currentMonthIndex, 1);
      segundoPagoMonthOffset = Math.round((segundoPagoDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24 * 30));
    }

    // Calcular mes de inicio de mensualidad
    const startDate = new Date(startYear, startMonth, 1);
    const currentMonthDate = new Date(currentYearIndex, currentMonthIndex, 1);
    const monthsUntilStart = Math.round((startDate.getTime() - currentMonthDate.getTime()) / (1000 * 60 * 60 * 24 * 30));

    for (let i = 0; i < 15; i++) {
      const rowDate = new Date(currentYearIndex, currentMonthIndex + i, 1);
      const mesLabel = `${monthNames[rowDate.getMonth()]} ${rowDate.getFullYear()}`;

      let primerPago = 0;
      let msiPrimerPago = 0;
      let segundoPago = 0;
      let pagoMensual = 0;

      // Primer pago (mes actual i=0)
      if (i === 0 && !panel.msiEnabled && !panel.activaFinanciada) {
        // Pago completo hoy sin MSI ni activa financiada
        primerPago = summary.pagoHoy;
      } else if (i === 0 && !panel.msiEnabled && panel.activaFinanciada) {
        // Primer pago de activa financiada sin MSI
        primerPago = summary.primerPago;
      }

      // MSI para primer pago (desde mes actual)
      if (panel.msiEnabled && panel.msi && i >= 0 && i < panel.msi) {
        msiPrimerPago = cuotaMSIPrimerPago;
      }

      // Segundo pago (activa financiada) - SIEMPRE en un solo mes
      if (panel.activaFinanciada && summary.segundoPago > 0 && i === segundoPagoMonthOffset) {
        segundoPago = summary.segundoPago;
      }

      // Mensualidad desde el mes seleccionado
      if (i >= monthsUntilStart && i < monthsUntilStart + summary.totalMeses) {
        pagoMensual = summary.mensualidad;
      }

      const total = primerPago + msiPrimerPago + segundoPago + pagoMensual;

      rows.push({
        mes: mesLabel,
        primerPago,
        msiPrimerPago,
        segundoPago,
        pagoMensual,
        total
      });
    }

    return rows;
  };

  // Detectar contexto de mesa - leer directo de localStorage para evitar problemas de timing
  // Detectar contexto de mesa - leer directo de localStorage para evitar problemas de timing
  const getMesaContext = () => {
    try {
      const stored = localStorage.getItem('closer_mesa_context');
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  };
  
  const mesaContext = useMemo(() => getMesaContext(), []);

  const handleBackToMesa = () => {
    // Leer fresco de localStorage para evitar stale state
    const context = getMesaContext();
    if (context?.internalId) {
      sessionStorage.setItem('restore_mesa_activa', context.internalId.toString());
      navigate('/closer');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header - Optimizado para móvil */}
      {!isEmbed && (
        <header className="bg-white py-3 sm:py-6 px-3 sm:px-5 shadow-md border-b border-border">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <button
              onClick={handleBackToMesa}
              className="flex items-center gap-1 sm:gap-2 bg-slate-800 hover:bg-slate-900 text-white transition-colors px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium shadow-md"
            >
              <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden xs:inline">{mesaContext?.mesaId ? `Mesa ${mesaContext.mesaId}` : 'Dashboard'}</span>
              <span className="xs:hidden">←</span>
            </button>
            <div className="w-8 sm:w-20" />
          </div>
          <div className="flex flex-col items-center gap-2 sm:gap-3">
            <img src="/assets/logos/logo-mdc-principal.png" alt="Mexico Destination Club" className="h-10 sm:h-16" />
            <h1 className="text-sm sm:text-xl text-muted-foreground text-center max-w-3xl px-2">
              Viajar como socio significa que MDC cuida tus vacaciones <span className="font-semibold text-foreground">desde hoy</span>
            </h1>
          </div>
        </header>
      )}

      <main className="container mx-auto px-2 sm:px-4 py-3 sm:py-6 max-w-7xl">
        {/* Tipo de cambio global y botón de opciones - Optimizado para móvil */}
        <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 sm:gap-4">
          {/* Primera fila en móvil: botones principales */}
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setExchangeEnabled(!exchangeEnabled)}
              className={`flex-1 sm:flex-none px-3 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold text-xs sm:text-base transition-all shadow-md hover:shadow-lg ${
                exchangeEnabled 
                  ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white' 
                  : 'bg-gradient-to-r from-slate-600 to-slate-700 text-white hover:from-emerald-600 hover:to-emerald-700'
              }`}
            >
              💱 <span className="hidden sm:inline">Usar </span>T.C.
            </button>
            
            {/* Botón Quiero conocer mis opciones */}
            <button
              type="button"
              onClick={() => setShowPricingOptions(true)}
              className="flex-1 sm:flex-none px-3 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold text-xs sm:text-base transition-all shadow-md hover:shadow-lg bg-gradient-to-r from-teal-500 to-emerald-500 text-white"
            >
              🎯 <span className="hidden sm:inline">Quiero conocer mis </span>Opciones
            </button>
          </div>
          
          {/* Segunda fila en móvil: botones de cálculo */}
          <div className="flex gap-2 w-full sm:w-auto">
            {detectedMembershipA && (
              <button
                type="button"
                onClick={() => handleOpenIncentivesCalculator('A')}
                className="flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-lg font-medium transition-all shadow-sm hover:shadow-md bg-purple-100 text-purple-700 hover:bg-purple-200 flex items-center justify-center gap-1 text-xs sm:text-sm"
              >
                <Gift className="w-3 h-3 sm:w-4 sm:h-4" />
                Cálculo A
              </button>
            )}
            {detectedMembershipB && showPanelB && (
              <button
                type="button"
                onClick={() => handleOpenIncentivesCalculator('B')}
                className="flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-lg font-medium transition-all shadow-sm hover:shadow-md bg-pink-100 text-pink-700 hover:bg-pink-200 flex items-center justify-center gap-1 text-xs sm:text-sm"
              >
                <Gift className="w-3 h-3 sm:w-4 sm:h-4" />
                Cálculo B
              </button>
            )}
          </div>
          
          {/* Tipo de cambio input - Tercera fila en móvil */}
          {exchangeEnabled && (
            <div className="flex items-center gap-2 w-full sm:w-auto bg-emerald-50 p-2 rounded-lg border border-emerald-200">
              <label htmlFor="globalExchangeRate" className="text-xs sm:text-sm font-medium whitespace-nowrap">
                T.C. MXN/USD
              </label>
              <input
                type="number"
                id="globalExchangeRate"
                value={exchangeRate}
                onChange={(e) => setExchangeRate(e.target.value)}
                placeholder="18.00"
                min="0"
                step="0.0001"
                className="flex-1 sm:w-28 px-2 sm:px-3 py-1.5 sm:py-2 border rounded-lg text-sm"
              />
            </div>
          )}
        </div>

        {/* Toggle para mostrar Panel B */}
        {!showPanelB && (
          <div className="mb-6 flex justify-center">
            <button
              onClick={() => setShowPanelB(true)}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
            >
              ⚖️ Comparar con otra membresía
            </button>
          </div>
        )}

        {/* Paneles de comparación */}
        <div className={`grid grid-cols-1 ${showPanelB ? 'lg:grid-cols-2' : ''} gap-6 mb-6`}>
          {/* Panel A - Optimizado para móvil */}
          <div className={`bg-white rounded-xl sm:rounded-2xl shadow-xl p-3 sm:p-6 border-4 ${selectedOption === 'A' ? 'border-green-500' : 'border-transparent'}`}>
            {/* Header */}
            <div className="flex justify-between items-start mb-3 sm:mb-4">
              <div>
                <h2
                  className="text-lg sm:text-2xl font-bold cursor-pointer select-none"
                  style={{ color: panelA.badgeColor }}
                  onMouseDown={() => handleMembershipLongPressStart('A')}
                  onMouseUp={handleMembershipLongPressEnd}
                  onMouseLeave={handleMembershipLongPressEnd}
                  onTouchStart={() => handleMembershipLongPressStart('A')}
                  onTouchEnd={handleMembershipLongPressEnd}
                  title="Mantén presionado para cambiar la membresía"
                >
                  {panelA.membershipName}
                </h2>
                <span 
                  className="inline-block mt-1 px-2 sm:px-3 py-0.5 sm:py-1 text-white text-xs font-semibold rounded-full"
                  style={{ backgroundColor: panelA.badgeColor }}
                >
                  {panelA.badge}
                </span>
              </div>
            </div>
            
            <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">{panelA.tagline}</p>
            
            {/* Layout mejorado cuando solo hay un panel - Optimizado para móvil */}
            {!showPanelB ? (
              <div className="grid lg:grid-cols-2 gap-4 sm:gap-8">
                {/* Columna izquierda: Inputs y KPIs */}
                <div className="space-y-4 sm:space-y-6">
                  {/* Inputs */}
                  <div className="space-y-3 sm:space-y-4">
                    <div>
                      <label className="block text-xs sm:text-sm font-medium mb-1">
                        Valor de la Membresía ({exchangeEnabled ? 'MXN' : 'USD'})
                        {exchangeEnabled && <span className="ml-1 sm:ml-2 text-[10px] sm:text-xs text-blue-600">× {exchangeRate}</span>}
                      </label>
                      <input
                        type="number"
                        inputMode="decimal"
                        value={panelA.price}
                        onChange={(e) => classifyAndUpdatePanel(e.target.value, setPanelA, panelA)}
                        placeholder="0.00"
                        className="w-full px-3 sm:px-4 py-2.5 sm:py-2 border-2 rounded-lg focus:border-[#e1007a] focus:ring-2 focus:ring-[#e1007a]/20 transition-all text-base sm:text-sm"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs sm:text-sm font-medium mb-1">
                        Costo de Contrato ({exchangeEnabled ? 'MXN' : 'USD'})
                        {exchangeEnabled && <span className="ml-1 sm:ml-2 text-[10px] sm:text-xs text-blue-600">× {exchangeRate}</span>}
                        {!panelA.contractManuallyEdited && panelA.contract && (
                          <span className="ml-1 sm:ml-2 text-[10px] sm:text-xs text-green-600 font-normal">✓ Auto</span>
                        )}
                      </label>
                      <input
                        type="number"
                        inputMode="decimal"
                        value={panelA.contract}
                        onChange={(e) => setPanelA({...panelA, contract: e.target.value, contractManuallyEdited: true})}
                        placeholder="0.00"
                        className="w-full px-3 sm:px-4 py-2.5 sm:py-2 border-2 rounded-lg focus:border-[#e1007a] focus:ring-2 focus:ring-[#e1007a]/20 transition-all text-base sm:text-sm"
                      />
                    </div>
                  </div>

                  {/* Anticipo */}
                  <div>
                    <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">Anticipo</label>
                    <div className="flex gap-1.5 sm:gap-2">
                      <button
                        onClick={() => setPanelA({...panelA, anticipo: 50})}
                        className={`flex-1 py-2 px-2 sm:px-4 rounded-lg font-medium text-xs sm:text-base transition-colors ${
                          panelA.anticipo === 50
                            ? 'bg-yellow-500 text-white'
                            : 'bg-gray-100 hover:bg-gray-200'
                        }`}
                      >
                        ⭐ 50%
                      </button>
                      <button
                        onClick={() => setPanelA({...panelA, anticipo: 25})}
                        className={`flex-1 py-2 px-2 sm:px-4 rounded-lg font-medium text-xs sm:text-base transition-colors ${
                          panelA.anticipo === 25
                            ? 'bg-yellow-500 text-white'
                            : 'bg-gray-100 hover:bg-gray-200'
                        }`}
                      >
                        25%
                      </button>
                      {/* Mostrar opción de 15% solo para Oro, Platino, Diamante, Diamante Azul, Black */}
                      {levelSupports15PercentDownPayment(panelA.categoryName) && (
                        <button
                          onClick={() => setPanelA({...panelA, anticipo: 15})}
                          className={`flex-1 py-2 px-2 sm:px-4 rounded-lg font-medium text-xs sm:text-base transition-colors ${
                            panelA.anticipo === 15
                              ? 'bg-emerald-600 text-white'
                              : 'bg-gray-100 hover:bg-gray-200'
                          }`}
                        >
                          🏆 15%
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Plan (solo si anticipo = 25 o 15) */}
                  {(panelA.anticipo === 25 || panelA.anticipo === 15) && (
                    <div>
                      <label className="block text-sm font-medium mb-2">Plan de Pago</label>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setPanelA({...panelA, plan: 'MXN'})}
                          className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                            panelA.plan === 'MXN'
                              ? 'bg-[#e1007a] text-white'
                              : 'bg-gray-100 hover:bg-gray-200'
                          }`}
                        >
                          Plan MXN
                        </button>
                        <button
                          onClick={() => setPanelA({...panelA, plan: 'USD'})}
                          className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                            panelA.plan === 'USD'
                              ? 'bg-[#e1007a] text-white'
                              : 'bg-gray-100 hover:bg-gray-200'
                          }`}
                        >
                          Plan USD
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Activa Financiada */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium mb-2">
                      <input
                        type="checkbox"
                        checked={panelA.activaFinanciada}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setPanelA({ 
                            ...panelA, 
                            activaFinanciada: checked,
                            segundoPago: checked ? (summaryA.pagoHoy * 0.3).toFixed(2) : ''
                          });
                        }}
                        className="w-4 h-4"
                      />
                      Activa Financiada
                    </label>
                    
                    {panelA.activaFinanciada && (
                      <div className="space-y-3 pl-6 border-l-2 border-blue-200 mt-2">
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">
                            Segundo pago ({exchangeEnabled ? 'MXN' : 'USD'})
                            {exchangeEnabled && <span className="ml-2 text-xs text-blue-600">× {exchangeRate}</span>}
                          </label>
                          <input
                            type="number"
                            value={panelA.segundoPago}
                            onChange={(e) => setPanelA({ ...panelA, segundoPago: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg text-sm"
                            placeholder="Monto del segundo pago"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Mes del segundo pago (hasta 60 días)</label>
                          <select
                            value={panelA.segundoPagoMes}
                            onChange={(e) => setPanelA({ ...panelA, segundoPagoMes: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg text-sm"
                          >
                            {getNextThreeMonths().map((month) => (
                              <option key={month.value} value={month.value}>
                                {month.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* MSI para primer pago */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium mb-2">
                      <input
                        type="checkbox"
                        checked={panelA.msiEnabled}
                        onChange={(e) => setPanelA({...panelA, msiEnabled: e.target.checked, msi: null})}
                        className="w-4 h-4"
                      />
                      {panelA.activaFinanciada ? 'Dividir primer pago a MSI' : 'Pagar hoy en MSI'}
                    </label>
                    {panelA.msiEnabled && (
                      <div className="flex gap-2">
                        {[3, 6, 9, 12].map(meses => (
                          <button
                            key={meses}
                            onClick={() => setPanelA({...panelA, msi: meses as 3 | 6 | 9 | 12})}
                            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                              panelA.msi === meses
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 hover:bg-gray-200'
                            }`}
                          >
                            {meses}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Inicio de mensualidad */}
                  <div>
                    <label className="block text-sm font-medium mb-1">Inicio de Mensualidad</label>
                    <select
                      value={panelA.startMonth}
                      onChange={(e) => setPanelA({...panelA, startMonth: e.target.value})}
                      className="w-full px-4 py-2 border rounded-lg"
                    >
                      <option value="">Seleccionar mes</option>
                      {monthOptions.map((option, idx) => (
                        <option key={idx} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* KPIs */}
                  {panelA.price && panelA.anticipo && (
                    <div className="space-y-4">
                      {/* Total a pagar hoy, Primer pago, o Cuota MSI */}
                      {panelA.msiEnabled && panelA.msi ? (
                        <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-6 border-2 border-green-300">
                          <div className="text-sm text-green-800 mb-1">💳 Cuota MSI mensual</div>
                          <div className="text-4xl font-black text-green-700">{formatCurrency(summaryA.primerPago / panelA.msi)}</div>
                          <div className="text-xs text-green-600 mt-2">
                            {panelA.msi} meses sin intereses · Total: {formatCurrency(summaryA.primerPago)}
                          </div>
                        </div>
                      ) : panelA.activaFinanciada ? (
                        <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-6 border-2 border-blue-300">
                          <div className="text-sm text-blue-800 mb-1">💰 Primer pago hoy</div>
                          <div className="text-4xl font-black text-blue-700">{formatCurrency(summaryA.primerPago)}</div>
                          <div className="text-xs text-blue-600 mt-2">
                            Activa financiada
                          </div>
                        </div>
                      ) : (
                        <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-6 border-2 border-green-300">
                          <div className="text-sm text-green-800 mb-1">💰 Total a pagar hoy</div>
                          <div className="text-4xl font-black text-green-700">{formatCurrency(summaryA.pagoHoy)}</div>
                          <div className="text-xs text-green-600 mt-2">
                            Anticipo ({panelA.anticipo}%) + Contrato
                          </div>
                        </div>
                      )}

                      {/* Segundo pago */}
                      {panelA.activaFinanciada && summaryA.segundoPago > 0 && (
                        <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-6 border-2 border-purple-300">
                          <div className="text-sm text-purple-800 mb-1">💰 Segundo pago</div>
                          <div className="text-4xl font-black text-purple-700">{formatCurrency(summaryA.segundoPago)}</div>
                          <div className="text-xs text-purple-600 mt-2">
                            Pago en {formatMonthYear(panelA.segundoPagoMes)}
                          </div>
                        </div>
                      )}

                      {/* Mensualidad */}
                      <div className="bg-gradient-to-r from-cyan-50 to-cyan-100 rounded-xl p-6 border-2 border-cyan-300">
                        <div className="text-sm text-cyan-800 mb-1">📅 Mensualidad</div>
                        <div className="text-4xl font-black text-cyan-700">{formatCurrency(summaryA.mensualidad)}</div>
                        <div className="text-xs text-cyan-600 mt-2">
                          {summaryA.totalMeses} meses · Inicia en {formatMonthYear(panelA.startMonth)}
                          {panelA.anticipo === 25 && ` · ${panelA.plan === 'MXN' ? '18%' : '10%'} anual`}
                          {panelA.anticipo === 50 && ' · Sin intereses'}
                        </div>
                      </div>

                      {/* Detalles adicionales - Datos para contrato */}
                      <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
                        <div className="text-xs text-gray-500 font-medium mb-2 uppercase tracking-wide">
                          Datos para contrato
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Costo membresía</span>
                          <span className="font-bold">{formatCurrency(summaryA.price)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Anticipo ({panelA.anticipo}%)</span>
                          <span className="font-bold">{formatCurrency(summaryA.anticipo)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Costo contrato</span>
                          <span className="font-bold">{formatCurrency(summaryA.contract)}</span>
                        </div>
                        <div className="flex justify-between border-t pt-2 mt-2">
                          <span className="text-gray-600">{panelA.activaFinanciada ? 'Primer pago hoy' : 'Total a pagar hoy'}</span>
                          <span className="font-bold text-green-700">{formatCurrency(panelA.activaFinanciada ? summaryA.primerPago : summaryA.pagoHoy)}</span>
                        </div>
                        {panelA.activaFinanciada && summaryA.segundoPago > 0 && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Segundo pago ({formatMonthYear(panelA.segundoPagoMes)})</span>
                            <span className="font-bold text-purple-700">{formatCurrency(summaryA.segundoPago)}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-gray-600">Monto a financiar</span>
                          <span className="font-bold text-blue-700">{formatCurrency(summaryA.principal)}</span>
                        </div>
                        <div className="flex justify-between border-t pt-2 mt-2">
                          <span className="text-gray-600">Mensualidad</span>
                          <span className="font-bold">{formatCurrency(summaryA.mensualidad)}</span>
                        </div>
                        {panelA.startMonth && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Primera mensualidad</span>
                            <span className="font-semibold">{panelA.startMonth}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* KPIs de Valor Percibido - Regalos del Worksheet */}
                  {selectedIncentives && incentivesPanel === 'A' && (
                    <IncentiveValueKPIs 
                      selection={selectedIncentives}
                      summary={incentivesSummary || undefined}
                      exchangeEnabled={exchangeEnabled}
                      exchangeRate={parseFloat(exchangeRate) || 1}
                    />
                  )}
                </div>

                {/* Columna derecha: Brazalete aspiracional grande */}
                <div className="flex items-center justify-center">
                  {panelA.braceletImg && (
                    <div className="relative w-full h-full min-h-[500px] flex items-center justify-center p-8 bg-gradient-to-br from-slate-50 via-white to-slate-100 rounded-2xl shadow-inner">
                      <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/30 to-transparent blur-3xl"></div>
                      <div className="absolute inset-0 opacity-20" style={{ 
                        background: `radial-gradient(circle at center, ${panelA.badgeColor}, transparent 70%)` 
                      }}></div>
                      <img 
                        src={panelA.braceletImg} 
                        alt="Brazalete" 
                        className="relative z-10 w-full max-w-[17rem] object-contain drop-shadow-2xl transition-transform hover:scale-105" 
                      />
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Layout original cuando hay comparación */
              <>
                {panelA.braceletImg && (
                  <div className="flex justify-center mb-6 p-6 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/20 to-transparent blur-xl"></div>
                      <img 
                        src={panelA.braceletImg} 
                        alt="Brazalete" 
                        className="h-48 object-contain drop-shadow-2xl relative z-10 transition-transform hover:scale-110" 
                      />
                    </div>
                  </div>
                )}

                {/* Inputs */}
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Valor de la Membresía ({exchangeEnabled ? 'MXN' : 'USD'})
                  {exchangeEnabled && <span className="ml-2 text-xs text-blue-600">× {exchangeRate}</span>}
                </label>
                <input
                  type="number"
                  value={panelA.price}
                  onChange={(e) => classifyAndUpdatePanel(e.target.value, setPanelA, panelA)}
                  placeholder="0.00"
                  className="w-full px-4 py-2 border-2 rounded-lg focus:border-[#e1007a] focus:ring-2 focus:ring-[#e1007a]/20 transition-all"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">
                  Costo de Contrato ({exchangeEnabled ? 'MXN' : 'USD'})
                  {exchangeEnabled && <span className="ml-2 text-xs text-blue-600">× {exchangeRate}</span>}
                  {!panelA.contractManuallyEdited && panelA.contract && (
                    <span className="ml-2 text-xs text-green-600 font-normal">✓ Auto-llenado</span>
                  )}
                </label>
                <input
                  type="number"
                  value={panelA.contract}
                  onChange={(e) => setPanelA({...panelA, contract: e.target.value, contractManuallyEdited: true})}
                  placeholder="0.00"
                  className="w-full px-4 py-2 border-2 rounded-lg focus:border-[#e1007a] focus:ring-2 focus:ring-[#e1007a]/20 transition-all"
                />
              </div>
            </div>

            {/* Anticipo */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Anticipo</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setPanelA({...panelA, anticipo: 50})}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                    panelA.anticipo === 50
                      ? 'bg-yellow-500 text-white'
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  ⭐ 50%
                </button>
                <button
                  onClick={() => setPanelA({...panelA, anticipo: 25})}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                    panelA.anticipo === 25
                      ? 'bg-yellow-500 text-white'
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  25%
                </button>
                {/* Mostrar opción de 15% solo para Oro, Platino, Diamante, Diamante Azul, Black */}
                {levelSupports15PercentDownPayment(panelA.categoryName) && (
                  <button
                    onClick={() => setPanelA({...panelA, anticipo: 15})}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                      panelA.anticipo === 15
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    🏆 15%
                  </button>
                )}
              </div>
            </div>

            {/* Plan (solo si anticipo = 25 o 15) */}
            {(panelA.anticipo === 25 || panelA.anticipo === 15) && (
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Plan de Pago</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPanelA({...panelA, plan: 'MXN'})}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                      panelA.plan === 'MXN'
                        ? 'bg-[#e1007a] text-white'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    Plan MXN
                  </button>
                  <button
                    onClick={() => setPanelA({...panelA, plan: 'USD'})}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                      panelA.plan === 'USD'
                        ? 'bg-[#e1007a] text-white'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    Plan USD
                  </button>
                </div>
              </div>
            )}

            {/* Activa Financiada */}
            <div className="mb-4">
              <label className="flex items-center gap-2 text-sm font-medium mb-2">
                <input
                  type="checkbox"
                  checked={panelA.activaFinanciada}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setPanelA({ 
                      ...panelA, 
                      activaFinanciada: checked,
                      segundoPago: checked ? (summaryA.pagoHoy * 0.3).toFixed(2) : ''
                    });
                  }}
                  className="w-4 h-4"
                />
                Activa Financiada
              </label>
              
              {panelA.activaFinanciada && (
                <div className="space-y-3 pl-6 border-l-2 border-blue-200 mt-2">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Segundo pago (USD)</label>
                    <input
                      type="number"
                      value={panelA.segundoPago}
                      onChange={(e) => setPanelA({ ...panelA, segundoPago: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                      placeholder="Monto del segundo pago"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Mes del segundo pago (hasta 60 días)</label>
                    <select
                      value={panelA.segundoPagoMes}
                      onChange={(e) => setPanelA({ ...panelA, segundoPagoMes: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    >
                      {getNextThreeMonths().map((month) => (
                        <option key={month.value} value={month.value}>
                          {month.label}
                        </option>
                      ))}
                    </select>
                  </div>

                </div>
              )}
            </div>

            {/* MSI para primer pago */}
            {(!panelA.activaFinanciada || panelA.activaFinanciada) && (
              <div className="mb-4">
                <label className="flex items-center gap-2 text-sm font-medium mb-2">
                  <input
                    type="checkbox"
                    checked={panelA.msiEnabled}
                    onChange={(e) => setPanelA({...panelA, msiEnabled: e.target.checked, msi: null})}
                    className="w-4 h-4"
                  />
                  {panelA.activaFinanciada ? 'Dividir primer pago a MSI' : 'Pagar hoy en MSI'}
                </label>
                {panelA.msiEnabled && (
                  <div className="flex gap-2">
                    {[3, 6, 9, 12].map(meses => (
                      <button
                        key={meses}
                        onClick={() => setPanelA({...panelA, msi: meses as 3 | 6 | 9 | 12})}
                        className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                          panelA.msi === meses
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 hover:bg-gray-200'
                        }`}
                      >
                        {meses}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Inicio de mensualidad */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-1">Inicio de Mensualidad</label>
              <select
                value={panelA.startMonth}
                onChange={(e) => setPanelA({...panelA, startMonth: e.target.value})}
                className="w-full px-4 py-2 border rounded-lg"
              >
                <option value="">Seleccionar mes</option>
                {monthOptions.map((option, idx) => (
                  <option key={idx} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>

            {/* Resumen con mejor neurociencia visual - Optimizado para móvil */}
            {panelA.price && panelA.anticipo && (
              <div className="space-y-3 sm:space-y-4 mb-3 sm:mb-4">
                {/* Total a pagar hoy, Primer pago, o Cuota MSI - destacado */}
                {panelA.msiEnabled && panelA.msi ? (
                  <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg sm:rounded-xl p-4 sm:p-6 border-2 border-green-300">
                    <div className="text-xs sm:text-sm text-green-800 mb-1">💳 Cuota MSI mensual</div>
                    <div className="text-2xl sm:text-4xl font-black text-green-700">{formatCurrency(summaryA.primerPago / panelA.msi)}</div>
                    <div className="text-xs text-green-600 mt-1 sm:mt-2">
                      {panelA.msi} meses sin intereses · Total: {formatCurrency(summaryA.primerPago)}
                    </div>
                  </div>
                ) : panelA.activaFinanciada ? (
                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg sm:rounded-xl p-4 sm:p-6 border-2 border-blue-300">
                    <div className="text-xs sm:text-sm text-blue-800 mb-1">💰 Primer pago hoy</div>
                    <div className="text-2xl sm:text-4xl font-black text-blue-700">{formatCurrency(summaryA.primerPago)}</div>
                    <div className="text-xs text-blue-600 mt-1 sm:mt-2">
                      Activa financiada
                    </div>
                  </div>
                ) : (
                  <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg sm:rounded-xl p-4 sm:p-6 border-2 border-green-300">
                    <div className="text-xs sm:text-sm text-green-800 mb-1">💰 Total a pagar hoy</div>
                    <div className="text-2xl sm:text-4xl font-black text-green-700">{formatCurrency(summaryA.pagoHoy)}</div>
                    <div className="text-xs text-green-600 mt-1 sm:mt-2">
                      Anticipo ({panelA.anticipo}%) + Contrato
                    </div>
                  </div>
                )}

                {/* Segundo pago (Activa Financiada) */}
                {panelA.activaFinanciada && summaryA.segundoPago > 0 && (
                  <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg sm:rounded-xl p-4 sm:p-6 border-2 border-purple-300">
                    <div className="text-xs sm:text-sm text-purple-800 mb-1">💰 Segundo pago</div>
                    <div className="text-2xl sm:text-4xl font-black text-purple-700">{formatCurrency(summaryA.segundoPago)}</div>
                    <div className="text-xs text-purple-600 mt-1 sm:mt-2">
                      Pago en {formatMonthYear(panelA.segundoPagoMes)}
                    </div>
                  </div>
                )}

                {/* Mensualidad - destacado */}
                <div className="bg-gradient-to-r from-cyan-50 to-cyan-100 rounded-lg sm:rounded-xl p-4 sm:p-6 border-2 border-cyan-300">
                  <div className="text-xs sm:text-sm text-cyan-800 mb-1">📅 Mensualidad</div>
                  <div className="text-2xl sm:text-4xl font-black text-cyan-700">{formatCurrency(summaryA.mensualidad)}</div>
                  <div className="text-xs text-cyan-600 mt-1 sm:mt-2">
                    {summaryA.totalMeses} meses · Inicia en {formatMonthYear(panelA.startMonth)}
                    {panelA.anticipo === 25 && ` · ${panelA.plan === 'MXN' ? '18%' : '10%'} anual`}
                    {panelA.anticipo === 50 && ' · Sin intereses'}
                  </div>
                </div>

                {/* Detalles adicionales - Datos para contrato */}
                <div className="bg-gray-50 rounded-lg sm:rounded-xl p-3 sm:p-4 space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                  <div className="text-xs text-gray-500 font-medium mb-2 uppercase tracking-wide">
                    Datos para contrato
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Costo membresía</span>
                    <span className="font-bold">{formatCurrency(summaryA.price)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Anticipo ({panelA.anticipo}%)</span>
                    <span className="font-bold">{formatCurrency(summaryA.anticipo)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Costo contrato</span>
                    <span className="font-bold">{formatCurrency(summaryA.contract)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2 mt-2">
                    <span className="text-gray-600">{panelA.activaFinanciada ? 'Primer pago hoy' : 'Total a pagar hoy'}</span>
                    <span className="font-bold text-green-700">{formatCurrency(panelA.activaFinanciada ? summaryA.primerPago : summaryA.pagoHoy)}</span>
                  </div>
                  {panelA.activaFinanciada && summaryA.segundoPago > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Segundo pago ({formatMonthYear(panelA.segundoPagoMes)})</span>
                      <span className="font-bold text-purple-700">{formatCurrency(summaryA.segundoPago)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Monto a financiar</span>
                    <span className="font-bold text-blue-700">{formatCurrency(summaryA.principal)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2 mt-2">
                    <span className="text-gray-600">Mensualidad</span>
                    <span className="font-bold">{formatCurrency(summaryA.mensualidad)}</span>
                  </div>
                  {panelA.startMonth && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Primera mensualidad</span>
                      <span className="font-semibold">{panelA.startMonth}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
              </>
            )}

            {/* Botón de corrida financiera */}
            {panelA.price && panelA.anticipo && panelA.startMonth && (
              <button
                onClick={() => setShowTableA(!showTableA)}
                className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg font-medium hover:from-purple-700 hover:to-purple-800 transition-all shadow-md mb-4"
              >
                {showTableA ? '🔼 Ocultar' : '📊 Ver'} primeros 15 meses
              </button>
            )}

            {/* Tabla de corrida financiera */}
            {showTableA && (
              <div className="mb-4 overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-purple-100">
                      <th className="border border-purple-300 px-2 py-2 text-left text-xs">Mes</th>
                      <th className="border border-purple-300 px-2 py-2 text-right text-xs">1er Pago</th>
                      <th className="border border-purple-300 px-2 py-2 text-right text-xs">MSI 1er</th>
                      <th className="border border-purple-300 px-2 py-2 text-right text-xs">2do Pago</th>
                      <th className="border border-purple-300 px-2 py-2 text-right text-xs">Mensualidad</th>
                      <th className="border border-purple-300 px-2 py-2 text-right text-xs font-bold">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {generatePaymentTable(panelA).map((row, idx) => (
                      <tr key={idx} className="hover:bg-purple-50">
                        <td className="border border-purple-200 px-2 py-1 text-xs font-medium">{row.mes}</td>
                        <td className="border border-purple-200 px-2 py-1 text-right text-xs">
                          {row.primerPago > 0 ? <span className="font-bold text-blue-700">{formatCurrency(row.primerPago)}</span> : '—'}
                        </td>
                        <td className="border border-purple-200 px-2 py-1 text-right text-xs">
                          {row.msiPrimerPago > 0 ? <span className="font-semibold text-green-600">{formatCurrency(row.msiPrimerPago)}</span> : '—'}
                        </td>
                        <td className="border border-purple-200 px-2 py-1 text-right text-xs">
                          {row.segundoPago > 0 ? <span className="font-bold text-purple-700">{formatCurrency(row.segundoPago)}</span> : '—'}
                        </td>
                        <td className="border border-purple-200 px-2 py-1 text-right text-xs">
                          {row.pagoMensual > 0 ? <span className="font-semibold text-cyan-600">{formatCurrency(row.pagoMensual)}</span> : '—'}
                        </td>
                        <td className="border border-purple-200 px-2 py-1 text-right text-xs font-bold">
                          {row.total > 0 ? formatCurrency(row.total) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <button
              onClick={() => setSelectedOption('A')}
              className={`w-full py-3 px-4 rounded-lg font-bold transition-colors ${
                selectedOption === 'A'
                  ? 'bg-green-600 text-white'
                  : 'bg-[#e1007a] text-white hover:bg-[#e1007a]/90'
              }`}
            >
              {selectedOption === 'A' ? '✓ Opción seleccionada' : 'Elegir esta opción'}
            </button>
          </div>

          {/* Panel B - Solo visible si el usuario lo solicita */}
          {showPanelB && (
          <div className={`bg-white rounded-2xl shadow-xl p-6 border-4 ${selectedOption === 'B' ? 'border-green-500' : 'border-transparent'}`}>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 
                  className="text-2xl font-bold cursor-pointer select-none"
                  style={{ color: panelB.badgeColor }}
                  onMouseDown={() => handleMembershipLongPressStart('B')}
                  onMouseUp={handleMembershipLongPressEnd}
                  onMouseLeave={handleMembershipLongPressEnd}
                  onTouchStart={() => handleMembershipLongPressStart('B')}
                  onTouchEnd={handleMembershipLongPressEnd}
                  title="Mantén presionado para cambiar la membresía"
                >
                  {panelB.membershipName}
                </h2>
                <span 
                  className="inline-block mt-1 px-3 py-1 text-white text-xs font-semibold rounded-full"
                  style={{ backgroundColor: panelB.badgeColor }}
                >
                  {panelB.badge}
                </span>
              </div>
            </div>
            
            <p className="text-sm text-gray-600 mb-4">{panelB.tagline}</p>
            
            {panelB.braceletImg && (
              <div className="flex justify-center mb-6 p-6 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/20 to-transparent blur-xl"></div>
                  <img 
                    src={panelB.braceletImg} 
                    alt="Brazalete" 
                    className="h-48 object-contain drop-shadow-2xl relative z-10 transition-transform hover:scale-110" 
                  />
                </div>
              </div>
            )}

            {/* Inputs */}
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Valor de la Membresía ({exchangeEnabled ? 'MXN' : 'USD'})
                  {exchangeEnabled && <span className="ml-2 text-xs text-blue-600">× {exchangeRate}</span>}
                </label>
                <input
                  type="number"
                  value={panelB.price}
                  onChange={(e) => classifyAndUpdatePanel(e.target.value, setPanelB, panelB)}
                  placeholder="0.00"
                  className="w-full px-4 py-2 border-2 rounded-lg focus:border-[#e1007a] focus:ring-2 focus:ring-[#e1007a]/20 transition-all"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">
                  Costo de Contrato ({exchangeEnabled ? 'MXN' : 'USD'})
                  {exchangeEnabled && <span className="ml-2 text-xs text-blue-600">× {exchangeRate}</span>}
                  {!panelB.contractManuallyEdited && panelB.contract && (
                    <span className="ml-2 text-xs text-green-600 font-normal">✓ Auto-llenado</span>
                  )}
                </label>
                <input
                  type="number"
                  value={panelB.contract}
                  onChange={(e) => setPanelB({...panelB, contract: e.target.value, contractManuallyEdited: true})}
                  placeholder="0.00"
                  className="w-full px-4 py-2 border-2 rounded-lg focus:border-[#e1007a] focus:ring-2 focus:ring-[#e1007a]/20 transition-all"
                />
              </div>
            </div>

            {/* Anticipo */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Anticipo</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setPanelB({...panelB, anticipo: 50})}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                    panelB.anticipo === 50
                      ? 'bg-yellow-500 text-white'
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  ⭐ 50%
                </button>
                <button
                  onClick={() => setPanelB({...panelB, anticipo: 25})}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                    panelB.anticipo === 25
                      ? 'bg-yellow-500 text-white'
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  25%
                </button>
                {/* Mostrar opción de 15% solo para Oro, Platino, Diamante, Diamante Azul, Black */}
                {levelSupports15PercentDownPayment(panelB.categoryName) && (
                  <button
                    onClick={() => setPanelB({...panelB, anticipo: 15})}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                      panelB.anticipo === 15
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    🏆 15%
                  </button>
                )}
              </div>
            </div>

            {/* Plan (solo si anticipo = 25 o 15) */}
            {(panelB.anticipo === 25 || panelB.anticipo === 15) && (
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Plan de Pago</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPanelB({...panelB, plan: 'MXN'})}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                      panelB.plan === 'MXN'
                        ? 'bg-[#e1007a] text-white'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    Plan MXN
                  </button>
                  <button
                    onClick={() => setPanelB({...panelB, plan: 'USD'})}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                      panelB.plan === 'USD'
                        ? 'bg-[#e1007a] text-white'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    Plan USD
                  </button>
                </div>
              </div>
            )}

            {/* Activa Financiada */}
            <div className="mb-4">
              <label className="flex items-center gap-2 text-sm font-medium mb-2">
                <input
                  type="checkbox"
                  checked={panelB.activaFinanciada}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setPanelB({ 
                      ...panelB, 
                      activaFinanciada: checked,
                      segundoPago: checked ? (summaryB.pagoHoy * 0.3).toFixed(2) : ''
                    });
                  }}
                  className="w-4 h-4"
                />
                Activa Financiada
              </label>
              
              {panelB.activaFinanciada && (
                <div className="space-y-3 pl-6 border-l-2 border-blue-200 mt-2">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      Segundo pago ({exchangeEnabled ? 'MXN' : 'USD'})
                      {exchangeEnabled && <span className="ml-2 text-xs text-blue-600">× {exchangeRate}</span>}
                    </label>
                    <input
                      type="number"
                      value={panelB.segundoPago}
                      onChange={(e) => setPanelB({ ...panelB, segundoPago: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                      placeholder="Monto del segundo pago"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Mes del segundo pago (hasta 60 días)</label>
                    <select
                      value={panelB.segundoPagoMes}
                      onChange={(e) => setPanelB({ ...panelB, segundoPagoMes: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    >
                      {getNextThreeMonths().map((month) => (
                        <option key={month.value} value={month.value}>
                          {month.label}
                        </option>
                      ))}
                    </select>
                  </div>

                </div>
              )}
            </div>

            {/* MSI para primer pago */}
            {(!panelB.activaFinanciada || panelB.activaFinanciada) && (
              <div className="mb-4">
                <label className="flex items-center gap-2 text-sm font-medium mb-2">
                  <input
                    type="checkbox"
                    checked={panelB.msiEnabled}
                    onChange={(e) => setPanelB({...panelB, msiEnabled: e.target.checked, msi: null})}
                    className="w-4 h-4"
                  />
                  {panelB.activaFinanciada ? 'Dividir primer pago a MSI' : 'Pagar hoy en MSI'}
                </label>
                {panelB.msiEnabled && (
                  <div className="flex gap-2">
                    {[3, 6, 9, 12].map(meses => (
                      <button
                        key={meses}
                        onClick={() => setPanelB({...panelB, msi: meses as 3 | 6 | 9 | 12})}
                        className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                          panelB.msi === meses
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 hover:bg-gray-200'
                        }`}
                      >
                        {meses}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Inicio de mensualidad */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-1">Inicio de Mensualidad</label>
              <select
                value={panelB.startMonth}
                onChange={(e) => setPanelB({...panelB, startMonth: e.target.value})}
                className="w-full px-4 py-2 border rounded-lg"
              >
                <option value="">Seleccionar mes</option>
                {monthOptions.map((option, idx) => (
                  <option key={idx} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>

            {/* Resumen con mejor neurociencia visual */}
            {panelB.price && panelB.anticipo && (
              <div className="space-y-4 mb-4">
                {/* Total a pagar hoy, Primer pago, o Cuota MSI - destacado */}
                {panelB.msiEnabled && panelB.msi ? (
                  <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-6 border-2 border-green-300">
                    <div className="text-sm text-green-800 mb-1">💳 Cuota MSI mensual</div>
                    <div className="text-4xl font-black text-green-700">{formatCurrency(summaryB.primerPago / panelB.msi)}</div>
                    <div className="text-xs text-green-600 mt-2">
                      {panelB.msi} meses sin intereses · Total: {formatCurrency(summaryB.primerPago)}
                    </div>
                  </div>
                ) : panelB.activaFinanciada ? (
                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-6 border-2 border-blue-300">
                    <div className="text-sm text-blue-800 mb-1">💰 Primer pago hoy</div>
                    <div className="text-4xl font-black text-blue-700">{formatCurrency(summaryB.primerPago)}</div>
                    <div className="text-xs text-blue-600 mt-2">
                      Activa financiada
                    </div>
                  </div>
                ) : (
                  <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-6 border-2 border-green-300">
                    <div className="text-sm text-green-800 mb-1">💰 Total a pagar hoy</div>
                    <div className="text-4xl font-black text-green-700">{formatCurrency(summaryB.pagoHoy)}</div>
                    <div className="text-xs text-green-600 mt-2">
                      Anticipo ({panelB.anticipo}%) + Contrato
                    </div>
                  </div>
                )}

                {/* Segundo pago (Activa Financiada) */}
                {panelB.activaFinanciada && summaryB.segundoPago > 0 && (
                  <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-6 border-2 border-purple-300">
                    <div className="text-sm text-purple-800 mb-1">💰 Segundo pago</div>
                    <div className="text-4xl font-black text-purple-700">{formatCurrency(summaryB.segundoPago)}</div>
                    <div className="text-xs text-purple-600 mt-2">
                      Pago en {formatMonthYear(panelB.segundoPagoMes)}
                    </div>
                  </div>
                )}

                {/* Mensualidad - destacado */}
                <div className="bg-gradient-to-r from-cyan-50 to-cyan-100 rounded-xl p-6 border-2 border-cyan-300">
                  <div className="text-sm text-cyan-800 mb-1">📅 Mensualidad</div>
                  <div className="text-4xl font-black text-cyan-700">{formatCurrency(summaryB.mensualidad)}</div>
                  <div className="text-xs text-cyan-600 mt-2">
                    {summaryB.totalMeses} meses · Inicia en {formatMonthYear(panelB.startMonth)}
                    {panelB.anticipo === 25 && ` · ${panelB.plan === 'MXN' ? '18%' : '10%'} anual`}
                    {panelB.anticipo === 50 && ' · Sin intereses'}
                  </div>
                </div>

                {/* Detalles adicionales - Datos para contrato */}
                <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
                  <div className="text-xs text-gray-500 font-medium mb-2 uppercase tracking-wide">
                    Datos para contrato
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Costo membresía</span>
                    <span className="font-bold">{formatCurrency(summaryB.price)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Anticipo ({panelB.anticipo}%)</span>
                    <span className="font-bold">{formatCurrency(summaryB.anticipo)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Costo contrato</span>
                    <span className="font-bold">{formatCurrency(summaryB.contract)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2 mt-2">
                    <span className="text-gray-600">{panelB.activaFinanciada ? 'Primer pago hoy' : 'Total a pagar hoy'}</span>
                    <span className="font-bold text-green-700">{formatCurrency(panelB.activaFinanciada ? summaryB.primerPago : summaryB.pagoHoy)}</span>
                  </div>
                  {panelB.activaFinanciada && summaryB.segundoPago > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Segundo pago ({formatMonthYear(panelB.segundoPagoMes)})</span>
                      <span className="font-bold text-purple-700">{formatCurrency(summaryB.segundoPago)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Monto a financiar</span>
                    <span className="font-bold text-blue-700">{formatCurrency(summaryB.principal)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2 mt-2">
                    <span className="text-gray-600">Mensualidad</span>
                    <span className="font-bold">{formatCurrency(summaryB.mensualidad)}</span>
                  </div>
                  {panelB.startMonth && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Primera mensualidad</span>
                      <span className="font-semibold">{panelB.startMonth}</span>
                    </div>
                  )}
                </div>
                
                {/* KPIs de Valor Percibido - Regalos del Worksheet para Panel B */}
                {selectedIncentives && incentivesPanel === 'B' && (
                  <IncentiveValueKPIs 
                    selection={selectedIncentives}
                    summary={incentivesSummary || undefined}
                    exchangeEnabled={exchangeEnabled}
                    exchangeRate={parseFloat(exchangeRate) || 1}
                  />
                )}
              </div>
            )}

            {/* Botón de corrida financiera */}
            {panelB.price && panelB.anticipo && panelB.startMonth && (
              <button
                onClick={() => setShowTableB(!showTableB)}
                className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg font-medium hover:from-purple-700 hover:to-purple-800 transition-all shadow-md mb-4"
              >
                {showTableB ? '🔼 Ocultar' : '📊 Ver'} primeros 15 meses
              </button>
            )}

            {/* Tabla de corrida financiera */}
            {showTableB && (
              <div className="mb-4 overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-purple-100">
                      <th className="border border-purple-300 px-2 py-2 text-left text-xs">Mes</th>
                      <th className="border border-purple-300 px-2 py-2 text-right text-xs">1er Pago</th>
                      <th className="border border-purple-300 px-2 py-2 text-right text-xs">MSI 1er</th>
                      <th className="border border-purple-300 px-2 py-2 text-right text-xs">2do Pago</th>
                      <th className="border border-purple-300 px-2 py-2 text-right text-xs">Mensualidad</th>
                      <th className="border border-purple-300 px-2 py-2 text-right text-xs font-bold">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {generatePaymentTable(panelB).map((row, idx) => (
                      <tr key={idx} className="hover:bg-purple-50">
                        <td className="border border-purple-200 px-2 py-1 text-xs font-medium">{row.mes}</td>
                        <td className="border border-purple-200 px-2 py-1 text-right text-xs">
                          {row.primerPago > 0 ? <span className="font-bold text-blue-700">{formatCurrency(row.primerPago)}</span> : '—'}
                        </td>
                        <td className="border border-purple-200 px-2 py-1 text-right text-xs">
                          {row.msiPrimerPago > 0 ? <span className="font-semibold text-green-600">{formatCurrency(row.msiPrimerPago)}</span> : '—'}
                        </td>
                        <td className="border border-purple-200 px-2 py-1 text-right text-xs">
                          {row.segundoPago > 0 ? <span className="font-bold text-purple-700">{formatCurrency(row.segundoPago)}</span> : '—'}
                        </td>
                        <td className="border border-purple-200 px-2 py-1 text-right text-xs">
                          {row.pagoMensual > 0 ? <span className="font-semibold text-cyan-600">{formatCurrency(row.pagoMensual)}</span> : '—'}
                        </td>
                        <td className="border border-purple-200 px-2 py-1 text-right text-xs font-bold">
                          {row.total > 0 ? formatCurrency(row.total) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <button
              onClick={() => setSelectedOption('B')}
              className={`w-full py-3 px-4 rounded-lg font-bold transition-colors ${
                selectedOption === 'B'
                  ? 'bg-green-600 text-white'
                  : 'bg-[#e1007a] text-white hover:bg-[#e1007a]/90'
              }`}
            >
              {selectedOption === 'B' ? '✓ Opción seleccionada' : 'Elegir esta opción'}
            </button>
          </div>
          )}
        </div>

        {/* Botones de acción - Optimizados para móvil */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 justify-center">
          <button
            onClick={handleReset}
            className="px-4 sm:px-8 py-2.5 sm:py-3 bg-gray-600 text-white rounded-lg font-medium text-sm sm:text-base hover:bg-gray-700 transition-colors"
          >
            Reiniciar todo
          </button>
          <button
            disabled={!selectedOption}
            onClick={handleContinueToIncentives}
            className={`px-4 sm:px-8 py-2.5 sm:py-3 rounded-lg font-medium text-sm sm:text-base transition-colors ${
              selectedOption
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            Continuar a carta de incentivos
          </button>
        </div>

{/* Sección de Selección de Regalos - Optimizada para móvil */}
{showGiftSelection && !showComparison && !showFinalSummary && finalPanel && (
  <div id="gift-selection" className="mt-4 sm:mt-8 bg-white/95 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-8 shadow-xl border border-border">
    {/* Header Elegante */}
    <div className="text-center mb-4 sm:mb-8 max-w-3xl mx-auto">
      <h2 className="text-xl sm:text-3xl font-bold mb-2 sm:mb-3 text-foreground">
        Beneficios de Primera Visita
      </h2>
      <p className="text-sm sm:text-lg text-muted-foreground">
        Selecciona tres beneficios para tu estilo de viaje
      </p>
      <div className="mt-3 sm:mt-4 inline-flex items-center gap-2 sm:gap-3 bg-muted/50 px-3 sm:px-5 py-1.5 sm:py-2 rounded-full border border-border">
        <span className="text-xs sm:text-sm font-medium text-muted-foreground">Seleccionados:</span>
        <span className="text-lg sm:text-xl font-bold text-primary">
          {selectedGifts.length} / 3
        </span>
      </div>
    </div>

    {/* Grid de Regalos - Optimizado para móvil */}
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4 mb-4 sm:mb-6 max-w-6xl mx-auto">
      {FIRST_VISIT_GIFTS.map(gift => {
        const isSelected = selectedGifts.includes(gift.id);
        const membershipPrice = parseFloat(finalPanel.price);
        const calculatedValue = calculateGiftValue(gift, membershipPrice);
        const displayValue = exchangeEnabled 
          ? calculatedValue * parseFloat(exchangeRate) 
          : calculatedValue;
        const currency = exchangeEnabled ? 'MXN' : 'USD';
        const isDisabled = !isSelected && selectedGifts.length >= 3;
        const isDiscount = gift.id === 'discount_40';
        
        return (
          <div
            key={gift.id}
            onClick={isDisabled ? undefined : () => handleGiftToggle(gift.id)}
            onMouseDown={() => {
              if (isDiscount) {
                const timer = setTimeout(() => {
                  setShowDiscountEditor(true);
                }, 800);
                setLongPressTimer(timer);
              }
            }}
            onMouseUp={() => {
              if (longPressTimer) {
                clearTimeout(longPressTimer);
                setLongPressTimer(null);
              }
            }}
            onMouseLeave={() => {
              if (longPressTimer) {
                clearTimeout(longPressTimer);
                setLongPressTimer(null);
              }
            }}
            onTouchStart={() => {
              if (isDiscount) {
                const timer = setTimeout(() => {
                  setShowDiscountEditor(true);
                }, 800);
                setLongPressTimer(timer);
              }
            }}
            onTouchEnd={() => {
              if (longPressTimer) {
                clearTimeout(longPressTimer);
                setLongPressTimer(null);
              }
            }}
            className={`
              relative p-3 sm:p-5 rounded-lg sm:rounded-xl border-2 cursor-pointer transition-all
              ${isSelected 
                ? 'bg-primary/5 border-primary shadow-lg' 
                : isDisabled
                  ? 'bg-muted/30 border-border/50 opacity-40 cursor-not-allowed'
                  : 'bg-background border-border hover:border-primary/50 hover:shadow-md'
              }
            `}
          >
            {isSelected && (
              <div className="absolute -top-1.5 -right-1.5 sm:-top-2 sm:-right-2 bg-primary text-primary-foreground rounded-full w-5 h-5 sm:w-8 sm:h-8 flex items-center justify-center shadow-md text-xs sm:text-sm font-bold">
                ✓
              </div>
            )}
            
            {isDiscount && (
              <div className="absolute top-1 right-1 sm:top-2 sm:right-2 bg-white/90 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-bold text-primary shadow-sm">
                {discountPercentage}%
              </div>
            )}
            
            <div className="text-2xl sm:text-4xl mb-2 sm:mb-3 text-center">{gift.icon}</div>
            
            <h3 className="text-xs sm:text-sm font-bold mb-1 sm:mb-2 text-foreground text-center min-h-[2rem] sm:min-h-[2.5rem] leading-tight">
              {isDiscount 
                ? `Descuento ${discountPercentage}%`
                : gift.name
              }
            </h3>
            
            <p className="text-[10px] sm:text-xs text-muted-foreground mb-2 sm:mb-3 text-center min-h-[1.5rem] sm:min-h-[2rem] leading-snug hidden sm:block">
              {isDiscount
                ? `Ahorra ${discountPercentage}% en el precio total`
                : gift.shortDescription
              }
            </p>
            
            <div className="text-center">
              <div className="text-base sm:text-2xl font-bold mb-0.5 sm:mb-1 text-primary">
                ${displayValue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </div>
              <div className="text-[10px] sm:text-xs font-medium text-muted-foreground">{currency}</div>
            </div>
            
            {gift.activationCost && (
              <div className="text-[10px] sm:text-xs text-center text-muted-foreground mt-1 sm:mt-2 hidden sm:block">
                + Activación: ${gift.activationCost} USD
              </div>
            )}
          </div>
        );
      })}
    </div>

    {/* Modal Editor de Porcentaje de Descuento */}
    {showDiscountEditor && (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-background rounded-2xl p-6 max-w-md w-full shadow-2xl border border-border">
          <h3 className="text-2xl font-bold mb-2 text-foreground">Ajustar Descuento</h3>
          <p className="text-muted-foreground mb-6">Selecciona el porcentaje de descuento que deseas aplicar</p>
          
          <div className="mb-6">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm font-medium text-muted-foreground">Porcentaje</span>
              <span className="text-3xl font-bold text-primary">{discountPercentage}%</span>
            </div>
            
            <input
              type="number"
              value={tempDiscountValue}
              onChange={(e) => setTempDiscountValue(e.target.value)}
              onBlur={() => {
                const value = parseInt(tempDiscountValue);
                if (!isNaN(value) && value >= 30 && value <= 50) {
                  setDiscountPercentage(value);
                }
              }}
              className="w-full px-4 py-3 text-center text-2xl font-bold border-2 border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-background text-foreground"
              placeholder="30-50"
            />
          </div>
          
          {finalPanel && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <div className="text-sm text-muted-foreground mb-1">Valor del descuento:</div>
              <div className="text-2xl font-bold text-green-700">
                {formatCurrency((parseFloat(finalPanel.price) * discountPercentage) / 100)}
              </div>
            </div>
          )}
          
          <div className="flex gap-3">
            <button
              onClick={() => setShowDiscountEditor(false)}
              className="flex-1 py-3 bg-muted text-foreground rounded-lg font-medium hover:bg-muted/80 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={() => {
                const value = parseInt(tempDiscountValue);
                if (isNaN(value) || value < 30 || value > 50) {
                  alert('El descuento debe estar entre 30% y 50%');
                  return;
                }
                setDiscountPercentage(value);
                setShowDiscountEditor(false);
                // Si el descuento ya está seleccionado, recalcular con el nuevo porcentaje
                if (selectedGifts.includes('discount_40') && finalPanel) {
                  const originalPrice = parseFloat(finalPanel.price);
                  const newPrice = originalPrice * ((100 - value) / 100);
                  const newCat = calculateNewCategoryAfterDiscount(originalPrice);
                  setFinalPriceAfterDiscount(newPrice);
                  setNewCategoryAfterDiscount(newCat);
                }
              }}
              className="flex-1 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
            >
              Aplicar
            </button>
          </div>
        </div>
      </div>
    )}

    {/* Aviso de cambio de categoría - Más sutil y neutro */}
    {selectedGifts.includes('discount_40') && newCategoryAfterDiscount && finalPanel && (
      <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-5 max-w-4xl mx-auto">
        <div className="flex items-start gap-4">
          <div className="text-3xl">ℹ️</div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-foreground mb-2">
              Actualización de Categoría
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Con este beneficio, tu membresía cambiará de{' '}
              <span className="font-semibold text-foreground">
                ${parseFloat(finalPanel.price).toLocaleString('en-US')} USD
              </span>
              {' '}a{' '}
              <span className="font-semibold text-green-700">
                ${(finalPriceAfterDiscount || 0).toLocaleString('en-US')} USD
              </span>
            </p>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              Tu categoría será{' '}
              <span 
                className="font-bold text-sm px-3 py-1 rounded-md text-white ml-1"
                style={{ 
                  backgroundColor: newCategoryAfterDiscount.name === 'Perla' 
                    ? '#64748b' // slate-500 - gris elegante
                    : newCategoryAfterDiscount.badgeColor 
                }}
              >
                {newCategoryAfterDiscount.name}
              </span>
            </p>
          </div>
        </div>
      </div>
    )}


    {/* Botón Continuar */}
    <div className="text-center">
      <button
        disabled={selectedGifts.length !== 3}
        onClick={() => setShowComparison(true)}
        className={`px-12 py-3 rounded-xl font-semibold text-base transition-all ${
          selectedGifts.length === 3
            ? 'bg-primary text-primary-foreground hover:opacity-90 shadow-lg'
            : 'bg-muted text-muted-foreground cursor-not-allowed'
        }`}
      >
        {selectedGifts.length === 3 
          ? 'Continuar' 
          : `Selecciona ${3 - selectedGifts.length} beneficio${3 - selectedGifts.length > 1 ? 's' : ''} más`
        }
      </button>
    </div>
  </div>
)}

{/* Sección Comparativa */}
{showComparison && !showFinalSummary && finalPanel && (() => {
  const comparison = calculateComparison();
  if (!comparison) return null;
  
  const currency = exchangeEnabled ? 'MXN' : 'USD';
  const displayInitialInvestment = exchangeEnabled 
    ? comparison.downPaymentTotal * parseFloat(exchangeRate)
    : comparison.downPaymentTotal;
  const displayTotalGifts = exchangeEnabled
    ? comparison.totalGiftsValue * parseFloat(exchangeRate)
    : comparison.totalGiftsValue;
  const displayExtraValue = exchangeEnabled
    ? comparison.extraValue * parseFloat(exchangeRate)
    : comparison.extraValue;
  
  // Calcular el valor total de la membresía
  const totalMembershipValue = finalPriceAfterDiscount || parseFloat(finalPanel.price);
  const displayTotalMembershipValue = exchangeEnabled
    ? totalMembershipValue * parseFloat(exchangeRate)
    : totalMembershipValue;
  
  // Determinar qué valor usar en la gráfica (inversión inicial o valor total)
  const displayComparisonValue = showTotalValue ? displayTotalMembershipValue : displayInitialInvestment;
  const comparisonValue = showTotalValue ? totalMembershipValue : comparison.downPaymentTotal;
  const comparisonLabel = showTotalValue ? 'Valor Total de Membresía' : 'Inversión Inicial';
  
  return (
    <div className="mt-4 sm:mt-8 bg-white/95 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-8 shadow-xl border border-border max-w-5xl mx-auto">
      {/* Header */}
      <h2 className="text-lg sm:text-2xl font-bold text-center mb-4 sm:mb-6 text-foreground">
        Valor de tu Inversión
      </h2>
      
      {/* Comparación visual elegante - 3 KPIs optimizados para móvil */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4 sm:mb-8">
        {/* Tu inversión inicial */}
        <div 
          className={`text-center bg-muted/30 rounded-lg sm:rounded-xl p-2 sm:p-6 border-2 transition-all cursor-pointer hover:shadow-md ${
            !showTotalValue ? 'border-blue-500 ring-1 sm:ring-2 ring-blue-200' : 'border-border'
          }`}
          onClick={() => setShowTotalValue(false)}
        >
          <div className="text-[10px] sm:text-sm font-medium text-muted-foreground mb-1 sm:mb-2">
            Inversión Inicial
          </div>
          <div className="text-sm sm:text-3xl font-bold mb-0.5 sm:mb-1 text-foreground">
            ${(displayInitialInvestment / 1000).toFixed(0)}<span className="text-[10px] sm:text-lg">k</span>
          </div>
          <div className="text-[10px] sm:text-sm font-medium text-muted-foreground hidden sm:block">{currency}</div>
        </div>
        
        {/* Valor total de la membresía - CLICKEABLE */}
        <div 
          className={`text-center bg-purple-50 rounded-lg sm:rounded-xl p-2 sm:p-6 border-2 transition-all cursor-pointer hover:shadow-md ${
            showTotalValue ? 'border-purple-500 ring-1 sm:ring-2 ring-purple-200' : 'border-purple-300'
          }`}
          onClick={() => setShowTotalValue(!showTotalValue)}
        >
          <div className="text-[10px] sm:text-sm font-medium text-muted-foreground mb-1 sm:mb-2">
            Valor Membresía
          </div>
          <div className="text-sm sm:text-3xl font-bold mb-0.5 sm:mb-1 text-purple-700">
            ${(displayTotalMembershipValue / 1000).toFixed(0)}<span className="text-[10px] sm:text-lg">k</span>
          </div>
          <div className="text-[10px] sm:text-sm font-medium text-muted-foreground hidden sm:block">{currency}</div>
        </div>
        
        {/* Tus beneficios - CLICKEABLE */}
        <div 
          className="text-center bg-primary/5 rounded-lg sm:rounded-xl p-2 sm:p-6 border-2 border-primary/30 cursor-pointer hover:shadow-md hover:border-primary/50 transition-all"
          onClick={() => setShowGiftsBreakdown(true)}
        >
          <div className="text-[10px] sm:text-sm font-medium text-muted-foreground mb-1 sm:mb-2">
            Beneficios
          </div>
          <div className="text-sm sm:text-3xl font-bold mb-0.5 sm:mb-1 text-green-700">
            ${(displayTotalGifts / 1000).toFixed(0)}<span className="text-[10px] sm:text-lg">k</span>
          </div>
          <div className="text-[10px] sm:text-xs text-primary mt-0.5 sm:mt-2 font-medium">
            👆 <span className="hidden sm:inline">Click para ver</span> desglose
          </div>
        </div>
      </div>
      
      {/* Dos gráficas horizontales separadas proporcionales */}
      <div className="space-y-4 sm:space-y-6 mb-4 sm:mb-8">
        {/* Gráfica 1: Inversión Inicial o Valor Total (Dinámico) */}
        <div>
          <div className="flex justify-between items-center mb-2 sm:mb-3">
            <span className="text-xs sm:text-sm font-semibold text-muted-foreground">{comparisonLabel}</span>
            <span className={`text-sm sm:text-lg font-bold ${showTotalValue ? 'text-purple-700' : 'text-blue-700'}`}>
              ${displayComparisonValue.toLocaleString('en-US', { maximumFractionDigits: 0 })} {currency}
            </span>
          </div>
          <div className={`relative h-10 sm:h-14 ${showTotalValue ? 'bg-purple-100 border-purple-200' : 'bg-blue-100 border-blue-200'} rounded-lg sm:rounded-xl overflow-hidden border-2`}>
            <div 
              className={`absolute inset-y-0 left-0 ${showTotalValue ? 'bg-gradient-to-r from-purple-500 to-purple-600' : 'bg-gradient-to-r from-blue-500 to-blue-600'} rounded-lg sm:rounded-xl shadow-lg flex items-center justify-center transition-all`}
              style={{ width: `${(comparisonValue / comparison.totalGiftsValue * 100).toFixed(1)}%` }}
            >
              <span className="text-white font-semibold text-[10px] sm:text-sm px-1">{comparisonLabel}</span>
            </div>
          </div>
        </div>
        
        {/* Gráfica 2: Beneficios Totales (Verde) - 100% */}
        <div>
          <div className="flex justify-between items-center mb-2 sm:mb-3">
            <span className="text-xs sm:text-sm font-semibold text-muted-foreground">Tus Beneficios Totales</span>
            <span className="text-sm sm:text-lg font-bold text-green-700">
              ${displayTotalGifts.toLocaleString('en-US', { maximumFractionDigits: 0 })} {currency}
            </span>
          </div>
          <div className="relative h-10 sm:h-14 bg-green-100 rounded-lg sm:rounded-xl overflow-hidden border-2 border-green-200">
            <div
              className="h-full bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-lg flex items-center justify-center transition-all"
              style={{ width: '100%' }}
            >
              <span className="text-white font-semibold">Beneficios ({comparison.multiplier.toFixed(1)}x más)</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* KPI destacado pero elegante - En Verde para neurociencia positiva */}
      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 text-center border-2 border-green-200">
        <div className="text-base font-medium text-green-800 mb-2">
          {showTotalValue ? 'Ahorro total en beneficios' : 'Valor adicional por tu confianza'}
        </div>
        <div className="text-5xl font-bold mb-3 text-green-700">
          ${(showTotalValue 
            ? (displayTotalGifts - displayTotalMembershipValue) 
            : displayExtraValue
          ).toLocaleString('en-US', { maximumFractionDigits: 2 })} {currency}
        </div>
        <div className="text-lg font-semibold text-green-800">
          {showTotalValue 
            ? `Recibes ${(comparison.totalGiftsValue / totalMembershipValue).toFixed(2)}x el valor de tu membresía`
            : `Retorno de ${comparison.multiplier.toFixed(2)}x tu inversión inicial`
          }
        </div>
      </div>
      
      {/* Mensaje final elegante */}
      <div className="mt-6 text-center">
        <p className="text-base text-muted-foreground italic">
          Experiencias que transforman viajes en recuerdos invaluables
        </p>
      </div>
      
      {/* Botón continuar */}
      <div className="text-center mt-6">
        <button
          onClick={() => setShowFinalSummary(true)}
          className="px-12 py-3 bg-primary text-primary-foreground rounded-xl font-semibold text-base hover:opacity-90 transition-all shadow-lg"
        >
          Ver Resumen Completo
        </button>
      </div>
    </div>
  );
})()}

{/* Pantalla de Resumen Final */}
{showFinalSummary && finalPanel && (() => {
  const comparison = calculateComparison();
  if (!comparison) return null;
  
  const currency = exchangeEnabled ? 'MXN' : 'USD';
  const exchangeRateNum = parseFloat(exchangeRate);
  
  const finalPrice = finalPriceAfterDiscount || parseFloat(finalPanel.price);
  const displayFinalPrice = exchangeEnabled ? finalPrice * exchangeRateNum : finalPrice;
  
  const displayInitialInvestment = exchangeEnabled 
    ? comparison.downPaymentTotal * exchangeRateNum 
    : comparison.downPaymentTotal;
  
  const currentCategory = newCategoryAfterDiscount || {
    name: finalPanel.categoryName,
    badgeColor: finalPanel.badgeColor,
    bracelet: finalPanel.braceletImg,
    tagline: finalPanel.tagline
  };
  
  return (
    <div className="fixed inset-0 bg-black/70 z-50 overflow-y-auto backdrop-blur-sm">
      <div className="min-h-screen py-8 px-4">
        <div className="max-w-7xl mx-auto bg-background rounded-2xl shadow-2xl overflow-hidden border border-border">
          
          {/* Header Premium */}
          <div className="bg-gradient-to-r from-green-600 to-green-700 p-8 text-center text-white relative">
            <h1 className="text-4xl font-bold mb-3">
              Tu Experiencia Exclusiva
            </h1>
            <p className="text-lg font-light opacity-90">
              Resumen de tu membresía y beneficios seleccionados
            </p>
          </div>
          
          {/* Layout Principal: 2 Columnas */}
          <div className="grid lg:grid-cols-3 gap-8 p-8">
            
            {/* COLUMNA IZQUIERDA (2/3) - Detalles */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Card: Tu Membresía */}
              <div 
                className="rounded-xl p-6 border-2"
                style={{ 
                  backgroundColor: currentCategory.name === 'Perla'
                    ? '#f8fafc' // slate-50 - fondo gris claro
                    : `${currentCategory.badgeColor}10`,
                  borderColor: currentCategory.name === 'Perla'
                    ? '#64748b' // slate-500 - borde gris elegante
                    : currentCategory.badgeColor
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-foreground">
                    Tu Membresía
                  </h3>
                  <span 
                    className="px-4 py-2 rounded-lg text-white font-bold text-lg shadow-md"
                    style={{ 
                      backgroundColor: currentCategory.name === 'Perla'
                        ? '#64748b' // slate-500 - gris elegante
                        : currentCategory.badgeColor 
                    }}
                  >
                    {currentCategory.name}
                  </span>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Valor Total</div>
                    <div className="text-3xl font-bold text-foreground">
                      ${displayFinalPrice.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                    </div>
                    <div className="text-sm font-medium text-muted-foreground">{currency}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Inversión Inicial</div>
                    <div className="text-3xl font-bold text-green-700">
                      ${displayInitialInvestment.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                    </div>
                    <div className="text-sm font-medium text-muted-foreground">{currency}</div>
                  </div>
                </div>
                
                {selectedGifts.includes('discount_40') && (
                  <div className="mt-4 bg-green-50 border-2 border-green-400 rounded-lg p-3">
                    <p className="text-sm font-semibold text-green-700">
                      ✓ Beneficio especial aplicado - {discountPercentage}% de ahorro
                    </p>
                  </div>
                )}
              </div>
              
              {/* Card: Tus Beneficios Seleccionados */}
              <div className="bg-muted/30 rounded-xl p-6 border border-border">
                <h3 className="text-xl font-bold text-foreground mb-4">
                  Beneficios de Primera Visita
                </h3>
                
                <div className="space-y-3">
                  {selectedGifts.map(giftId => {
                    const gift = FIRST_VISIT_GIFTS.find(g => g.id === giftId);
                    if (!gift) return null;
                    
                    const value = calculateGiftValue(gift, parseFloat(finalPanel.price));
                    const displayValue = exchangeEnabled ? value * exchangeRateNum : value;
                    
                    return (
                      <div 
                        key={giftId} 
                        className="flex items-center gap-4 bg-background rounded-lg p-4 border border-border"
                      >
                        <span className="text-3xl">{gift.icon}</span>
                        <div className="flex-1">
                          <div className="font-semibold text-foreground text-sm">
                            {gift.id === 'discount_40' 
                              ? `Descuento del ${discountPercentage}% sobre el valor de la membresía`
                              : gift.name
                            }
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {gift.id === 'discount_40'
                              ? `Ahorra ${discountPercentage}% en el precio total de tu membresía`
                              : gift.shortDescription
                            }
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-green-700 text-lg">
                            ${displayValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                          </div>
                          <div className="text-xs text-muted-foreground">{currency}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                <div className="border-t border-border pt-4 mt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-base font-bold text-foreground">
                      Valor Total:
                    </span>
                    <span className="text-3xl font-bold text-green-700">
                      ${(exchangeEnabled ? comparison.totalGiftsValue * exchangeRateNum : comparison.totalGiftsValue).toLocaleString('en-US', { maximumFractionDigits: 2 })} {currency}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Card: Plan de Pago */}
              <div className="bg-white rounded-xl p-6 border-2 border-border shadow-sm">
                <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                  <span className="text-2xl">💳</span>
                  Plan de Pago
                </h3>
                
                <div className="space-y-4">
                  {/* Precio de Membresía */}
                  <div className="pb-4 border-b border-border">
                    <div className="text-xs text-muted-foreground mb-1">Precio de Membresía</div>
                    <div className="text-2xl font-bold text-foreground">
                      {formatCurrency(finalPriceAfterDiscount || parseFloat(finalPanel.price))}
                    </div>
                  </div>

                  {/* Inversión Inicial Detallada */}
                  {(() => {
                    const costoContrato = parseFloat(finalPanel.contract);
                    const downPaymentTotal = comparison.downPayment + costoContrato;
                    
                    return (
                      <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                        <div className="text-sm font-semibold text-foreground mb-2">Inversión Inicial</div>
                        
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Anticipo ({finalPanel.anticipo}%):</span>
                          <span className="font-bold text-foreground">
                            {formatCurrency(comparison.downPayment)}
                          </span>
                        </div>
                        
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Costo del Contrato:</span>
                          <span className="font-bold text-foreground">
                            {formatCurrency(costoContrato)}
                          </span>
                        </div>
                        
                        <div className="flex justify-between text-base pt-2 border-t border-border">
                          <span className="font-semibold text-foreground">Total Inversión Inicial:</span>
                          <span className="font-bold text-xl text-green-700">
                            {formatCurrency(downPaymentTotal)}
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                  
                  {/* Mensualidad y Plazo */}
                  {(() => {
                    // Usar el precio con descuento si existe
                    const panelToCalculate = finalPriceAfterDiscount 
                      ? { ...finalPanel, price: finalPriceAfterDiscount.toString() }
                      : finalPanel;
                    const summary = calculateSummary(panelToCalculate);
                    return (
                      <>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <div className="text-xs text-muted-foreground mb-1">Mensualidad</div>
                            <div className="text-2xl font-bold text-green-700">
                              {formatCurrency(summary.mensualidad)}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-muted-foreground mb-1">Plazo</div>
                            <div className="text-2xl font-bold text-foreground">
                              {summary.totalMeses} meses
                            </div>
                          </div>
                        </div>
                        
                        {/* Desglose de pagos */}
                        <div className="bg-muted/30 rounded-lg p-4 space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Pago de Hoy:</span>
                            <span className="font-bold text-foreground">
                              {formatCurrency(summary.pagoHoy)}
                            </span>
                          </div>
                          
                          {finalPanel.activaFinanciada && summary.segundoPago > 0 && (
                            <>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Primer Pago:</span>
                                <span className="font-bold text-foreground">
                                  {formatCurrency(summary.primerPago)}
                                </span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Segundo Pago:</span>
                                <span className="font-bold text-foreground">
                                  {formatCurrency(summary.segundoPago)}
                                </span>
                              </div>
                            </>
                          )}
                          
                          <div className="flex justify-between text-sm pt-2 border-t border-border">
                            <span className="text-muted-foreground">Total a Financiar:</span>
                            <span className="font-bold text-foreground">
                              {formatCurrency(summary.principal)}
                            </span>
                          </div>
                          
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">
                              {summary.totalMeses} pagos de:
                            </span>
                            <span className="font-bold text-green-700">
                              {formatCurrency(summary.mensualidad)}
                            </span>
                          </div>
                        </div>
                        
                        {/* MSI si aplica */}
                        {finalPanel.msiEnabled && finalPanel.msi && (
                          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                            <p className="text-sm font-semibold text-green-700">
                              ✓ Primer pago en {finalPanel.msi} meses sin intereses
                            </p>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>

                {/* Botón para Análisis Final */}
                <div className="mt-4 pt-4 border-t border-border">
                  <button
                    onClick={() => setShowFinalCalculator(true)}
                    className="w-full px-6 py-4 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                  >
                    <span className="text-xl">🧮</span>
                    Realizar Análisis de Costo de Membresía
                  </button>
                  <p className="text-xs text-muted-foreground text-center mt-2">
                    Verifica los cálculos y explora opciones de financiamiento
                  </p>
                </div>
              </div>
            </div>
            
            {/* COLUMNA DERECHA (1/3) - Brazalete y KPIs compactos */}
            <div className="lg:col-span-1 space-y-6">
              
              {/* Brazalete */}
              <div className="bg-white rounded-xl p-6 shadow-lg border-2" style={{ borderColor: currentCategory.badgeColor }}>
                <img 
                  src={currentCategory.bracelet} 
                  alt={`Brazalete ${currentCategory.name}`}
                  className="w-full h-auto object-contain"
                />
              </div>
              
              {/* KPIs Compactos */}
              <div className="space-y-3">
                <div className="bg-green-50 rounded-lg p-4 border border-green-200 text-center">
                  <div className="text-xs text-muted-foreground mb-1">Retorno</div>
                  <div className="text-3xl font-bold text-green-700">
                    {comparison.multiplier.toFixed(1)}x
                  </div>
                </div>
                
                <div className="bg-muted/50 rounded-lg p-4 border border-border text-center">
                  <div className="text-xs text-muted-foreground mb-1">Categoría</div>
                  <div className="text-xl font-bold text-slate-700">
                    {currentCategory.name}
                  </div>
                </div>
                
                <div 
                  className="bg-green-50 rounded-lg p-4 border-2 border-green-200 text-center cursor-pointer hover:shadow-md hover:border-green-400 transition-all"
                  onClick={() => setShowValueExplanation(true)}
                >
                  <div className="text-xs text-muted-foreground mb-1">Valor Adicional</div>
                  <div className="text-2xl font-bold text-green-700">
                    ${(exchangeEnabled ? comparison.extraValue * exchangeRateNum : comparison.extraValue).toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </div>
                  <div className="text-xs text-primary mt-1 font-medium">
                    👆 Click para explicación
                  </div>
                </div>
              </div>
              
              {/* Mensaje aspiracional */}
              <div className="bg-gradient-to-br from-primary/5 to-accent/5 rounded-lg p-4 text-center border border-border">
                <p className="text-sm font-medium text-muted-foreground italic">
                  Una inversión en experiencias inolvidables
                </p>
              </div>
            </div>
          </div>
          
          {/* Footer con botones */}
          <div className="bg-muted/30 p-6 flex flex-wrap justify-center gap-4 border-t border-border">
            <button
              onClick={() => {
                setShowFinalSummary(false);
                setShowComparison(false);
              }}
              className="px-8 py-3 bg-background text-foreground rounded-lg font-semibold text-sm hover:bg-muted transition-all border border-border"
            >
              ← Volver
            </button>
            
            <button
              onClick={() => {
                alert('¡Propuesta guardada exitosamente!');
              }}
              className="px-12 py-3 bg-primary text-primary-foreground rounded-lg font-bold text-base hover:opacity-90 transition-all shadow-lg"
            >
              Confirmar Propuesta
            </button>
          </div>
          
        </div>
      </div>
    </div>
  );
})()}
      </main>

      {/* Footer */}
      {!isEmbed && (
        <footer className="bg-slate-800 text-white py-4 text-center mt-8">
          <p className="text-sm">
            Desarrollado por <strong>Mauricio Trachtman</strong> y <strong>Lindha Morgado</strong>
          </p>
        </footer>
      )}

      {/* Dialog de Calculadora Final */}
      {finalPanel && (
        <FinalCalculatorDialog
          open={showFinalCalculator}
          onOpenChange={setShowFinalCalculator}
          basePanel={finalPanel}
          finalPriceAfterDiscount={finalPriceAfterDiscount}
          onApply={(updatedPanel) => {
            setFinalPanel(updatedPanel);
            setShowFinalCalculator(false);
          }}
        />
      )}

      {/* Dialog de Desglose de Regalos */}
      {finalPanel && (
        <Dialog open={showGiftsBreakdown} onOpenChange={setShowGiftsBreakdown}>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-green-800">
                Desglose de Beneficios Seleccionados
              </DialogTitle>
              <DialogDescription>
                Estos son los beneficios que recibirás con tu inversión
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {selectedGifts.map((giftId) => {
                const gift = FIRST_VISIT_GIFTS.find(g => g.id === giftId);
                if (!gift) return null;

                const basePrice = finalPriceAfterDiscount || parseFloat(finalPanel.price);
                let giftValue = 0;

                if (gift.isPercentageBased && gift.percentage) {
                  giftValue = basePrice * (gift.percentage / 100);
                } else if (gift.baseValue) {
                  giftValue = gift.baseValue;
                }

                const displayValue = exchangeEnabled 
                  ? giftValue * parseFloat(exchangeRate)
                  : giftValue;
                const currency = exchangeEnabled ? 'MXN' : 'USD';

                return (
                  <div 
                    key={gift.id}
                    className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-4 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start gap-4">
                      <div className="text-4xl">{gift.icon}</div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-green-800 mb-1">
                          {gift.name}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          {gift.detailedDescription}
                        </p>
                        {gift.activationCost && gift.activationCost > 0 && (
                          <p className="text-xs text-orange-600 font-medium">
                            Costo de activación: ${gift.activationCost.toLocaleString('en-US', { maximumFractionDigits: 2 })} USD
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-green-700">
                          ${displayValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                        </div>
                        <div className="text-xs text-muted-foreground">{currency}</div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Total */}
              <div className="bg-gradient-to-br from-green-600 to-emerald-600 text-white rounded-xl p-6 mt-6">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-sm font-medium opacity-90 mb-1">Valor Total de Beneficios</div>
                    <div className="text-xs opacity-75">
                      {selectedGifts.length} beneficio{selectedGifts.length !== 1 ? 's' : ''} seleccionado{selectedGifts.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-bold">
                      ${(() => {
                        const comparison = calculateComparison();
                        if (!comparison) return '0.00';
                        const displayTotal = exchangeEnabled 
                          ? comparison.totalGiftsValue * parseFloat(exchangeRate)
                          : comparison.totalGiftsValue;
                        return displayTotal.toLocaleString('en-US', { maximumFractionDigits: 2 });
                      })()}
                    </div>
                    <div className="text-sm font-medium opacity-90">
                      {exchangeEnabled ? 'MXN' : 'USD'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Nota explicativa */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                <p className="text-sm text-blue-800">
                  💡 <strong>Estos beneficios</strong> representan el valor real que recibirás con tu membresía, 
                  calculado según los precios de mercado de cada experiencia y servicio incluido.
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-border">
              <button
                onClick={() => setShowGiftsBreakdown(false)}
                className="px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-all"
              >
                Cerrar
              </button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Dialog de Explicación de Valor Adicional */}
      <Dialog open={showValueExplanation} onOpenChange={setShowValueExplanation}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-green-800">
              ¿Qué es el Valor Adicional?
            </DialogTitle>
            <DialogDescription>
              Entendiendo el beneficio de tu inversión
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Explicación Principal */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6">
              <h3 className="text-lg font-bold text-green-800 mb-3">
                💎 Definición
              </h3>
              <p className="text-base text-foreground leading-relaxed">
                El <strong className="text-green-700">Valor Adicional</strong> representa el beneficio extra que obtienes 
                por encima de tu inversión inicial. Es la diferencia entre el valor total de los beneficios 
                que recibes y lo que pagas como anticipo + costo de contrato.
              </p>
            </div>

            {/* Ejemplo Visual */}
            {finalPanel && (() => {
              const comparison = calculateComparison();
              if (!comparison) return null;

              const currency = exchangeEnabled ? 'MXN' : 'USD';
              const exchangeRateNum = parseFloat(exchangeRate);
              
              const displayDownPayment = exchangeEnabled 
                ? comparison.downPaymentTotal * exchangeRateNum 
                : comparison.downPaymentTotal;
              
              const displayTotalGifts = exchangeEnabled
                ? comparison.totalGiftsValue * exchangeRateNum
                : comparison.totalGiftsValue;
              
              const displayExtraValue = exchangeEnabled
                ? comparison.extraValue * exchangeRateNum
                : comparison.extraValue;

              return (
                <div className="bg-white border-2 border-green-200 rounded-xl p-6">
                  <h3 className="text-lg font-bold text-green-800 mb-4">
                    📊 Cálculo en tu caso
                  </h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <span className="text-sm font-medium text-blue-800">
                        Tu Inversión Inicial (Anticipo + Contrato)
                      </span>
                      <span className="text-lg font-bold text-blue-700">
                        ${displayDownPayment.toLocaleString('en-US', { maximumFractionDigits: 2 })} {currency}
                      </span>
                    </div>

                    <div className="text-center text-2xl font-bold text-muted-foreground">
                      −
                    </div>

                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <span className="text-sm font-medium text-green-800">
                        Valor Total de tus Beneficios
                      </span>
                      <span className="text-lg font-bold text-green-700">
                        ${displayTotalGifts.toLocaleString('en-US', { maximumFractionDigits: 2 })} {currency}
                      </span>
                    </div>

                    <div className="text-center text-2xl font-bold text-muted-foreground">
                      =
                    </div>

                    <div className="flex justify-between items-center p-4 bg-gradient-to-br from-green-600 to-emerald-600 rounded-lg text-white">
                      <span className="text-sm font-bold">
                        🎁 Valor Adicional (Tu Ganancia)
                      </span>
                      <span className="text-2xl font-bold">
                        ${displayExtraValue.toLocaleString('en-US', { maximumFractionDigits: 2 })} {currency}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Beneficio Clave */}
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl p-6">
              <h3 className="text-lg font-bold text-amber-800 mb-3">
                ✨ ¿Por qué es importante?
              </h3>
              <ul className="space-y-2 text-sm text-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>
                    <strong>Mayor valor por tu dinero:</strong> Recibes beneficios que valen mucho más de lo que pagas inicialmente
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>
                    <strong>Retorno inmediato:</strong> Desde tu primera visita comienzas a disfrutar experiencias que superan tu inversión
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>
                    <strong>Confianza en tu decisión:</strong> Sabes exactamente cuánto valor estás recibiendo por tu membresía
                  </span>
                </li>
              </ul>
            </div>

            {/* Nota Final */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                💡 <strong>Recuerda:</strong> Este valor adicional es solo el comienzo. Durante toda tu membresía, 
                seguirás disfrutando de beneficios exclusivos, descuentos y experiencias inolvidables.
              </p>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-border">
            <button
              onClick={() => setShowValueExplanation(false)}
              className="px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-all"
            >
              Entendido
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Diálogo selector de membresías */}
      <Dialog open={showMembershipSelector} onOpenChange={setShowMembershipSelector}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">
              Selecciona el Tipo de Membresía
            </DialogTitle>
            <DialogDescription className="text-center">
              Elige la membresía que deseas para Panel {membershipSelectorPanel}
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 py-6">
            {CATEGORIES.map((category) => (
              <button
                key={category.name}
                onClick={() => handleMembershipChange(category)}
                className="group relative bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-primary hover:shadow-xl transition-all transform hover:scale-105"
              >
                {/* Badge */}
                <div 
                  className="absolute top-3 right-3 px-3 py-1 text-white text-xs font-semibold rounded-full"
                  style={{ backgroundColor: category.badgeColor }}
                >
                  {category.name}
                </div>

                {/* Brazalete */}
                <div className="flex justify-center items-center h-40 mb-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg">
                  <img 
                    src={category.bracelet} 
                    alt={category.name}
                    className="h-32 object-contain drop-shadow-lg group-hover:scale-110 transition-transform"
                  />
                </div>

                {/* Información */}
                <div className="text-center">
                  <h3 
                    className="text-xl font-bold mb-2"
                    style={{ color: category.badgeColor }}
                  >
                    {category.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    {category.tagline}
                  </p>
                  <div className="text-xs text-gray-500 space-y-1">
                    <p>Rango: ${category.min.toLocaleString()} - ${category.max.toLocaleString()} USD</p>
                    <p>Contrato: ${category.contractUSD.toLocaleString()} USD</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="flex justify-center pt-4 border-t border-border">
            <button
              onClick={() => setShowMembershipSelector(false)}
              className="px-6 py-3 bg-gray-500 text-white rounded-lg font-semibold hover:bg-gray-600 transition-all"
            >
              Cancelar
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Pricing Options Dialog */}
      <PricingOptionsDialog
        open={showPricingOptions}
        onOpenChange={setShowPricingOptions}
        membershipA={panelA.price ? {
          name: panelA.membershipName,
          totalValue: parseFloat(panelA.price) || 0,
          anticipoHoy: ((parseFloat(panelA.price) || 0) * ((panelA.anticipo || 50) / 100)) + (parseFloat(panelA.contract) || 0),
          mensualidad: calculateSummary(panelA).mensualidad,
          years: panelA.anticipo === 50 ? 3 : 4,
          braceletImg: panelA.braceletImg,
          categoryName: panelA.categoryName,
        } : null}
        membershipB={showPanelB && panelB.price ? {
          name: panelB.membershipName,
          totalValue: parseFloat(panelB.price) || 0,
          anticipoHoy: ((parseFloat(panelB.price) || 0) * ((panelB.anticipo || 50) / 100)) + (parseFloat(panelB.contract) || 0),
          mensualidad: calculateSummary(panelB).mensualidad,
          years: panelB.anticipo === 50 ? 3 : 4,
          braceletImg: panelB.braceletImg,
          categoryName: panelB.categoryName,
        } : null}
        exchangeEnabled={exchangeEnabled}
        exchangeRate={parseFloat(exchangeRate) || 18}
      />

      {/* Worksheet Dialog - Unified Incentives Calculator */}
      {/* Worksheet Dialog - Unified Incentives Calculator with Bidirectional Persistence */}
      <WorksheetDialog
        open={showIncentivesCalculator}
        onOpenChange={setShowIncentivesCalculator}
        panel={incentivesPanel}
        initialData={{
          price: parseFloat((incentivesPanel === 'A' ? panelA : panelB).price) || 0,
          anticipoPorcentaje: (incentivesPanel === 'A' ? panelA : panelB).anticipo || 25,
          costoContrato: parseFloat((incentivesPanel === 'A' ? panelA : panelB).contract) || 0,
          plan: (incentivesPanel === 'A' ? panelA : panelB).plan || 'USD',
          tipoCambio: parseFloat(exchangeRate) || 20,
          startMonth: (incentivesPanel === 'A' ? panelA : panelB).startMonth,
          gema: (incentivesPanel === 'A' ? panelA : panelB).categoryName || undefined,
          // Pasar incentivos previos para no perder el trabajo configurado
          selection: selectedIncentives || undefined
        }}
        onApply={handleApplyWorksheet}
      />
    </div>
  );
}
