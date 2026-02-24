import { useState, useEffect } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Check, Star, Diamond, X, Edit2, TrendingDown, Sparkles, ChevronDown, ChevronUp, Shield, Users, CalendarCheck, Gem, MinusCircle, Maximize2, Minimize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFullscreen } from '@/hooks/useFullscreen';
import confetti from 'canvas-confetti';

interface MembershipData {
  name: string;
  totalValue: number;
  anticipoHoy: number;
  mensualidad: number;
  years: number;
  braceletImg: string;
  categoryName: string;
}

interface NoSocioData {
  gastoAnual: number;
  totalNoSocio10Anos: number;
  inflacion: number;
}

interface PricingOptionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  membershipA: MembershipData | null;
  membershipB: MembershipData | null;
  exchangeEnabled: boolean;
  exchangeRate: number;
}

// Get years by category name
const getMembershipYears = (categoryName: string): number => {
  const lowerName = categoryName?.toLowerCase() || '';
  if (lowerName.includes('perla')) return 10;
  if (lowerName.includes('plata')) return 20;
  if (lowerName.includes('oro')) return 30;
  if (lowerName.includes('platino')) return 60; // 30+30
  if (lowerName.includes('diamante azul')) return 60;
  if (lowerName.includes('diamante')) return 60; // 30+30
  if (lowerName.includes('black')) return 60;
  return 20; // default
};

// Format years display
const formatYearsDisplay = (categoryName: string): string => {
  const lowerName = categoryName?.toLowerCase() || '';
  if (lowerName.includes('platino') || lowerName.includes('diamante') || lowerName.includes('black')) {
    return '30+30 años';
  }
  return `${getMembershipYears(categoryName)} años`;
};

// Get fixed recovery value by category (in USD)
const getFixedRecoveryValue = (categoryName: string): number | null => {
  const lowerName = categoryName?.toLowerCase() || '';
  
  // Perla o Plata: $129,900 USD
  if (lowerName.includes('perla') || lowerName.includes('plata')) {
    return 129900;
  }
  // Oro: $198,500 USD
  if (lowerName.includes('oro')) {
    return 198500;
  }
  // Platino: $252,900 USD
  if (lowerName.includes('platino')) {
    return 252900;
  }
  // Diamante (pero NO Diamante Azul ni Black): $349,900 USD
  if (lowerName.includes('diamante') && !lowerName.includes('azul')) {
    return 349900;
  }
  
  // Diamante Azul y Black: usar fórmula general
  return null;
};

// Calculate estimated total value: fixed values or (cost / 4) * years for Diamante Azul/Black
const calculateEstimatedValue = (totalValue: number, categoryName: string): number => {
  const fixedValue = getFixedRecoveryValue(categoryName);
  
  // Si hay valor fijo (Perla, Plata, Oro, Platino, Diamante), usarlo
  if (fixedValue !== null) {
    return fixedValue;
  }
  
  // Para Diamante Azul y Black: fórmula (precio ÷ 4) × años
  const years = getMembershipYears(categoryName);
  return (totalValue / 4) * years;
};

// Bilingual content
const content = {
  es: {
    header: "Elige cómo quieres viajar los próximos años",
    subheader: "Solo cambiamos dónde cae el dinero que ya estás gastando en vacaciones.",
    noChanges: "Sin cambios",
    intermediaries: "Seguirás comprando con intermediarios",
    overprice: "Pagas sobreprecio en cada reservación",
    continueAsToday: "Seguir como hoy",
    noMembership: "(sin membresía)",
    annualSpend: "Gasto anual vacaciones",
    annualInflation: "Inflación anual (%)",
    calculate: "Calcular",
    publicRates: "Cada año pagas todo a tarifas públicas",
    nothingAccumulates: "Nada se acumula, no hay retorno",
    pricesRise: "Los precios suben cada año con inflación",
    valueReceived: "Valor que recibes:",
    moneyGoes: "El dinero se gasta, nada regresa",
    projected10Years: "10 años proyectados en gastos:",
    holdToEdit: "Mantén presionado para editar",
    seeMore: "Ver más",
    ifNoAction: "Si no haces nada, de todas formas estarías gastando:",
    perMonth: "/mes",
    inVacations: "en vacaciones (promedio basado en tu proyección)",
    projected10YearsSpend: "Gasto proyectado 10 años:",
    alreadySpending: "Este dinero ya lo estás gastando, solo que sin acumularse ni generar valor.",
    moneyLeavesNoReturn: "Este dinero se va y NO regresa",
    zeroReturn: "0% retorno",
    continueWithout: "Continuar sin membresía",
    mostChosen: "Más elegido",
    recoverToday: "Recuperas hoy el 100% de tu inversión en valor de incentivos",
    accessBenefits: "Acceso a beneficios premium",
    yearsVacations: "años de vacaciones",
    yourMembership: "Tu Membresía",
    exclusiveBenefits: "Beneficios exclusivos",
    valueRecover: "Valor que Recuperas",
    investmentMultiplied: "Tu inversión regresa multiplicada",
    accumulatedValue: "Valor acumulado a lo largo de tu membresía",
    priceIs: "Su precio es de:",
    yourHorizon: "Tu horizonte:",
    seeMoreDetails: "Ver más detalles",
    initialInvestment: "Inversión inicial:",
    monthly: "Mensualidad:",
    onlyDuring: "Solo durante 48 meses (4 años)",
    afterNoPayments: "Después, tu membresía continúa SIN pagos mensuales — solo disfrutas",
    excellentChoice: "¡Excelente elección!",
    choose: "Elegir",
    highEnd: "Alta gama",
    premiumBenefits: "Beneficios premium",
    exclusiveExperiences: "Experiencias exclusivas",
    accumulatedPremium: "Valor acumulado a lo largo de tu membresía premium",
    forOnly: "Por solo",
    unlockPremium: "más, desbloqueas beneficios premium",
    premiumDecision: "¡Decisión premium!",
    configureSecond: "Configura una segunda membresía para comparar",
    selectionNoSocio: "😔 El dinero se va... las vacaciones también. Sin retorno.",
    selectionA: "🎉 ¡Increíble decisión! Tu familia viajará así por",
    selectionB: "✨ Experiencias de lujo garantizadas. ¡Una decisión premium!",
    closingPhrase: "El dinero se va… la membresía lo convierte en",
    realValue: "valor real",
    benefit1: "Ahorro estimado vs seguir igual",
    benefit2: "Experiencias exclusivas y tarifas preferenciales",
    benefit3: "Proteges tu forma de viajar",
    benefit4: "Tu inversión se convierte en valor real, no se pierde",
    benefit5: "Respaldado por un equipo de especialistas",
    benefit6: "Nunca vas a tener que buscar ofertas",
    benefit7: "Especialistas planearán tus vacaciones buscando el mejor valor",
  },
  en: {
    header: "Choose how you want to travel in the coming years",
    subheader: "We just change where the money you're already spending on vacations goes.",
    noChanges: "No changes",
    intermediaries: "You'll keep buying through intermediaries",
    overprice: "You pay a markup on every booking",
    continueAsToday: "Continue as today",
    noMembership: "(no membership)",
    annualSpend: "Annual vacation spending",
    annualInflation: "Annual inflation (%)",
    calculate: "Calculate",
    publicRates: "Every year you pay full public rates",
    nothingAccumulates: "Nothing accumulates, no return",
    pricesRise: "Prices rise every year with inflation",
    valueReceived: "Value you receive:",
    moneyGoes: "Money is spent, nothing comes back",
    projected10Years: "10-year projected spending:",
    holdToEdit: "Hold to edit",
    seeMore: "See more",
    ifNoAction: "If you do nothing, you'll still be spending:",
    perMonth: "/month",
    inVacations: "on vacations (average based on your projection)",
    projected10YearsSpend: "10-year projected spending:",
    alreadySpending: "You're already spending this money, just without accumulating or generating value.",
    moneyLeavesNoReturn: "This money leaves and DOESN'T come back",
    zeroReturn: "0% return",
    continueWithout: "Continue without membership",
    mostChosen: "Most chosen",
    recoverToday: "Recover 100% of your investment today in incentive value",
    accessBenefits: "Access to premium benefits",
    yearsVacations: "years of vacations",
    yourMembership: "Your Membership",
    exclusiveBenefits: "Exclusive benefits",
    valueRecover: "Value You Recover",
    investmentMultiplied: "Your investment comes back multiplied",
    accumulatedValue: "Accumulated value throughout your membership",
    priceIs: "Its price is:",
    yourHorizon: "Your horizon:",
    seeMoreDetails: "See more details",
    initialInvestment: "Initial investment:",
    monthly: "Monthly payment:",
    onlyDuring: "Only for 48 months (4 years)",
    afterNoPayments: "After that, your membership continues WITHOUT monthly payments — just enjoy",
    excellentChoice: "Excellent choice!",
    choose: "Choose",
    highEnd: "High-end",
    premiumBenefits: "Premium benefits",
    exclusiveExperiences: "Exclusive experiences",
    accumulatedPremium: "Accumulated value throughout your premium membership",
    forOnly: "For only",
    unlockPremium: "more, unlock premium benefits",
    premiumDecision: "Premium decision!",
    configureSecond: "Configure a second membership to compare",
    selectionNoSocio: "😔 The money leaves... vacations too. No return.",
    selectionA: "🎉 Amazing decision! Your family will travel like this for",
    selectionB: "✨ Guaranteed luxury experiences. A premium decision!",
    closingPhrase: "Money leaves… the membership turns it into",
    realValue: "real value",
    benefit1: "Estimated savings vs. continuing as before",
    benefit2: "Exclusive experiences and preferential rates",
    benefit3: "You protect your way of traveling",
    benefit4: "Your investment becomes real value, not lost",
    benefit5: "Backed by a team of specialists",
    benefit6: "You'll never have to search for deals",
    benefit7: "Specialists will plan your vacations seeking the best value",
  }
};

export default function PricingOptionsDialog({
  open,
  onOpenChange,
  membershipA,
  membershipB,
  exchangeEnabled,
  exchangeRate,
}: PricingOptionsDialogProps) {
  const [selectedOption, setSelectedOption] = useState<'noSocio' | 'membershipA' | 'membershipB' | null>(null);
  const [showDetailsA, setShowDetailsA] = useState(false);
  const [showDetailsB, setShowDetailsB] = useState(false);
  const [showDetailsNoSocio, setShowDetailsNoSocio] = useState(false);
  const [editingNoSocio, setEditingNoSocio] = useState(false);
  const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null);
  const [language, setLanguage] = useState<'es' | 'en'>('es');
  
  // No Socio data from localStorage or defaults
  const [noSocioData, setNoSocioData] = useState<NoSocioData>({
    gastoAnual: 5000,
    totalNoSocio10Anos: 0,
    inflacion: 5,
  });

  const t = content[language];

  // Load vacation projection data
  useEffect(() => {
    if (open) {
      let gastoAnual = 5000;
      let inflacion = 5;
      let foundData = false;
      
      // PRIMERO: Verificar contexto de mesa para presupuesto
      const mesaContext = localStorage.getItem('closer_mesa_context');
      if (mesaContext) {
        try {
          const mesa = JSON.parse(mesaContext);
          if (mesa.presupuestoAnual && mesa.presupuestoAnual > 0) {
            gastoAnual = mesa.presupuestoAnual;
            foundData = true;
          }
        } catch (e) { /* ignorar */ }
      }
      
      // SEGUNDO: Si no hay mesa context, intentar cargar de mdc_vacation_projection
      if (!foundData) {
        const stored = localStorage.getItem('mdc_vacation_projection');
        if (stored) {
          try {
            const data = JSON.parse(stored);
            gastoAnual = data.spendToday || 5000;
            inflacion = data.inflationRate || 5;
          } catch (e) { /* ignorar */ }
        }
      }
      
      // Calcular total con inflación
      const total = calculateTotal10Years(gastoAnual, inflacion);
      setNoSocioData({
        gastoAnual,
        totalNoSocio10Anos: total,
        inflacion,
      });
      
      // Reset states
      setSelectedOption(null);
      setShowDetailsA(false);
      setShowDetailsB(false);
      setShowDetailsNoSocio(false);
      setEditingNoSocio(false);
    }
  }, [open]);

  const calculateTotal10Years = (gastoAnual: number, inflacion: number): number => {
    let total = 0;
    for (let i = 0; i < 10; i++) {
      total += gastoAnual * Math.pow(1 + inflacion / 100, i);
    }
    return total;
  };

  const calculateAndSetNoSocio = (gastoAnual: number, inflacion: number) => {
    const total = calculateTotal10Years(gastoAnual, inflacion);
    setNoSocioData({
      gastoAnual,
      totalNoSocio10Anos: total,
      inflacion,
    });
  };

  // Format with exchange rate conversion (for memberships)
  const formatCurrency = (value: number): string => {
    const displayValue = exchangeEnabled ? value * exchangeRate : value;
    const currency = exchangeEnabled ? 'MXN' : 'USD';
    return new Intl.NumberFormat(exchangeEnabled ? 'es-MX' : 'en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(displayValue);
  };

  // Format WITHOUT exchange rate conversion (for No Socio - data already in user's currency)
  const formatCurrencyNoConversion = (value: number): string => {
    const currency = exchangeEnabled ? 'MXN' : 'USD';
    return new Intl.NumberFormat(exchangeEnabled ? 'es-MX' : 'en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const handleNoSocioEdit = () => {
    setEditingNoSocio(true);
  };

  const handleNoSocioSave = () => {
    calculateAndSetNoSocio(noSocioData.gastoAnual, noSocioData.inflacion);
    setEditingNoSocio(false);
  };

  // Long press handlers for No Socio card
  const handleNoSocioTouchStart = () => {
    const timer = setTimeout(() => {
      handleNoSocioEdit();
    }, 500);
    setLongPressTimer(timer);
  };

  const handleNoSocioTouchEnd = () => {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      setLongPressTimer(null);
    }
  };

  // Trigger confetti on membership selection
  const handleSelectMembership = (option: 'noSocio' | 'membershipA' | 'membershipB') => {
    setSelectedOption(option);
    
    if (option !== 'noSocio') {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: option === 'membershipA' 
          ? ['#10b981', '#34d399', '#6ee7b7', '#fbbf24'] 
          : ['#3b82f6', '#60a5fa', '#93c5fd', '#fbbf24']
      });
    }
  };

  // Determine which membership is A (cheaper - center) and B (more expensive - right)
  const sortedMemberships = () => {
    if (!membershipA && !membershipB) return { centerMembership: null, rightMembership: null };
    if (!membershipB) return { centerMembership: membershipA, rightMembership: null };
    if (!membershipA) return { centerMembership: membershipB, rightMembership: null };
    
    if (membershipA.totalValue <= membershipB.totalValue) {
      return { centerMembership: membershipA, rightMembership: membershipB };
    }
    return { centerMembership: membershipB, rightMembership: membershipA };
  };

  const { centerMembership, rightMembership } = sortedMemberships();

  // Calculate price difference between memberships
  const calculatePriceDifference = () => {
    if (!centerMembership || !rightMembership) return 0;
    const diff = rightMembership.totalValue - centerMembership.totalValue;
    return exchangeEnabled ? diff * exchangeRate : diff;
  };

  // Emotional messages based on selection
  const getSelectionMessage = () => {
    switch (selectedOption) {
      case 'noSocio':
        return t.selectionNoSocio;
      case 'membershipA':
        return `${t.selectionA} ${formatYearsDisplay(centerMembership?.categoryName || '')}`;
      case 'membershipB':
        return t.selectionB;
      default:
        return null;
    }
  };

  // Progress bar percentage (max 30 years)
  const getHorizonProgress = (years: number) => Math.min((years / 30) * 100, 100);

  // Benefits list for membership cards (localized)
  const membershipBenefits = [
    { icon: <Check className="h-4 w-4" />, text: t.benefit1 },
    { icon: <Gem className="h-4 w-4" />, text: t.benefit2 },
    { icon: <Shield className="h-4 w-4" />, text: t.benefit3 },
    { icon: <Sparkles className="h-4 w-4" />, text: t.benefit4 },
    { icon: <Users className="h-4 w-4" />, text: t.benefit5 },
    { icon: <CalendarCheck className="h-4 w-4" />, text: t.benefit6 },
    { icon: <Star className="h-4 w-4" />, text: t.benefit7 },
  ];

  const { isFullscreen, isFullscreenSupported, toggleFullscreen } = useFullscreen();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`${isFullscreen ? 'max-w-full w-full h-full max-h-full rounded-none' : 'max-w-6xl w-[95vw] max-h-[95vh]'} overflow-y-auto p-0 bg-gradient-to-b from-slate-50 to-white transition-all duration-300`}>
        {/* Top action buttons */}
        <div className="absolute right-4 top-4 z-50 flex items-center gap-2">
          {/* Language toggle button */}
          <button
            onClick={() => setLanguage(language === 'es' ? 'en' : 'es')}
            className="rounded-full px-3 py-2 bg-white/80 hover:bg-white shadow-lg transition-all hover:scale-105 font-bold text-sm text-gray-700"
            title={language === 'es' ? 'Switch to English' : 'Cambiar a Español'}
          >
            {language === 'es' ? 'EN' : 'ES'}
          </button>
          {/* Fullscreen toggle button */}
          {isFullscreenSupported && (
            <button
              onClick={toggleFullscreen}
              className="rounded-full p-2 bg-white/80 hover:bg-white shadow-lg transition-all hover:scale-105"
              title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
            >
              {isFullscreen ? (
                <Minimize2 className="h-5 w-5 text-gray-600" />
              ) : (
                <Maximize2 className="h-5 w-5 text-gray-600" />
              )}
            </button>
          )}
          {/* Close button */}
          <button
            onClick={() => onOpenChange(false)}
            className="rounded-full p-2 bg-white/80 hover:bg-white shadow-lg transition-all hover:scale-105"
          >
            <X className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        <div className="p-6 md:p-8">
          {/* Header with animation */}
          <motion.div 
            className="text-center mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <img 
              src="/assets/logos/logo-mdc-principal.png" 
              alt="Mexico Destination Club" 
              className="h-16 mx-auto mb-6"
            />
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
              {t.header}
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {t.subheader}
            </p>
          </motion.div>

          {/* Cards Container */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-8">
            {/* Card 1: No Socio (Left) - Gray, represents LOSS */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className={`relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 ${
                selectedOption === 'noSocio'
                  ? 'ring-2 ring-slate-400 shadow-xl scale-[1.02] opacity-100 grayscale-0'
                  : 'hover:shadow-lg opacity-70 grayscale-[30%]'
              } bg-slate-100 border border-slate-200`}
              onClick={() => handleSelectMembership('noSocio')}
              onMouseDown={handleNoSocioTouchStart}
              onMouseUp={handleNoSocioTouchEnd}
              onMouseLeave={handleNoSocioTouchEnd}
              onTouchStart={handleNoSocioTouchStart}
              onTouchEnd={handleNoSocioTouchEnd}
            >
              {/* Badge - TOP of column (same structure as memberships) */}
              <div className="bg-gradient-to-r from-gray-400 to-slate-400 px-4 py-2 text-center">
                <Badge className="bg-white/20 text-white px-3 py-1 shadow-lg border border-white/30">
                  <MinusCircle className="h-3 w-3 mr-1" />
                  {t.noChanges}
                </Badge>
              </div>

              {/* Value Header (same height as memberships) */}
              <div className="bg-gradient-to-r from-gray-500 to-slate-500 px-4 py-3 text-white text-center">
                <div className="flex flex-col gap-1 text-sm">
                  <span className="flex items-center justify-center gap-1">
                    🏷️ {t.intermediaries}
                  </span>
                  <span className="text-gray-200 text-xs">{t.overprice}</span>
                </div>
              </div>

              <div className="p-6 text-center">
                <div className="h-24 flex items-center justify-center mb-3">
                  <img 
                    src="/img/agencias-de-viaje.png" 
                    alt="Agencia de Viajes"
                    className="h-20 object-contain opacity-70"
                  />
                </div>
                
                <h3 className="text-lg font-semibold text-gray-600 mb-1">
                  {t.continueAsToday}
                </h3>
                <p className="text-xs text-gray-400 mb-4">{t.noMembership}</p>
                
                {editingNoSocio ? (
                  <div className="space-y-3 text-left">
                    <div>
                      <Label className="text-xs text-gray-500">{t.annualSpend}</Label>
                      <Input
                        type="number"
                        value={noSocioData.gastoAnual}
                        onChange={(e) => setNoSocioData(prev => ({
                          ...prev,
                          gastoAnual: parseFloat(e.target.value) || 0
                        }))}
                        className="text-center"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">{t.annualInflation}</Label>
                      <Input
                        type="number"
                        value={noSocioData.inflacion}
                        onChange={(e) => setNoSocioData(prev => ({
                          ...prev,
                          inflacion: parseFloat(e.target.value) || 0
                        }))}
                        className="text-center"
                      />
                    </div>
                    <Button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNoSocioSave();
                      }}
                      className="w-full bg-gray-600 hover:bg-gray-700"
                      size="sm"
                    >
                      {t.calculate}
                    </Button>
                  </div>
                ) : (
                  <>
                    {/* Explanation of loss */}
                    <ul className="text-xs text-gray-500 space-y-1.5 mb-4 text-left">
                      <li className="flex items-start gap-2">
                        <span className="text-gray-400">•</span>
                        {t.publicRates}
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-gray-400">•</span>
                        {t.nothingAccumulates}
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-gray-400">•</span>
                        {t.pricesRise}
                      </li>
                    </ul>

                    {/* Valor recibido = $0 - CONTRASTE con membresías */}
                    <div className="bg-gray-200 rounded-xl p-4 mb-4 border border-gray-300">
                      <div className="text-xs text-gray-500 font-medium mb-1 uppercase tracking-wide">
                        💔 {t.valueReceived}
                      </div>
                      <div className="text-4xl font-bold text-gray-600 mb-1">
                        $0
                      </div>
                      <div className="text-xs text-gray-500">
                        {t.moneyGoes}
                      </div>
                    </div>

                    {/* 10 year projection */}
                    <div className="my-4">
                      <div className="text-xs text-gray-400 mb-1">{t.projected10Years}</div>
                      <div className="text-2xl font-bold text-gray-500 mb-1">
                        {formatCurrencyNoConversion(noSocioData.totalNoSocio10Anos)}
                      </div>
                      <div className="text-xs text-gray-400 flex items-center justify-center gap-1">
                        <Edit2 className="h-3 w-3" />
                        <span>{t.holdToEdit}</span>
                      </div>
                    </div>

                    {/* Ver más button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-gray-500 hover:text-gray-600 hover:bg-gray-200 mb-3"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowDetailsNoSocio(!showDetailsNoSocio);
                      }}
                    >
                      {showDetailsNoSocio ? <ChevronUp className="h-4 w-4 mr-1" /> : <ChevronDown className="h-4 w-4 mr-1" />}
                      {t.seeMore}
                    </Button>

                    {/* Panel expandido con desglose mensual */}
                    <AnimatePresence>
                      {showDetailsNoSocio && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="bg-slate-100 rounded-xl p-4 mb-4 space-y-3 overflow-hidden border border-slate-300"
                        >
                          <div className="text-center">
                            <div className="text-xs text-gray-500 mb-2">
                              📊 {t.ifNoAction}
                            </div>
                            
                            {/* Promedio mensual - número grande */}
                            <div className="text-3xl font-bold text-gray-600 mb-1">
                              {formatCurrencyNoConversion(noSocioData.totalNoSocio10Anos / 10 / 12)}{t.perMonth}
                            </div>
                            
                            <div className="text-xs text-gray-400 mb-3">
                              {t.inVacations}
                            </div>

                            {/* Cálculo explicado */}
                            <div className="bg-white rounded-lg p-3 border border-gray-200 text-xs text-gray-500 text-left">
                              <div className="flex justify-between mb-1">
                                <span>{t.projected10YearsSpend}</span>
                                <span className="font-medium">{formatCurrencyNoConversion(noSocioData.totalNoSocio10Anos)}</span>
                              </div>
                              <div className="flex justify-between mb-1">
                                <span>÷ 10 {language === 'es' ? 'años' : 'years'} ÷ 12 {language === 'es' ? 'meses' : 'months'} =</span>
                                <span className="font-bold text-gray-700">{formatCurrencyNoConversion(noSocioData.totalNoSocio10Anos / 10 / 12)}{t.perMonth}</span>
                              </div>
                            </div>

                            {/* Mensaje de concientización */}
                            <div className="mt-3 text-xs text-gray-500 italic">
                              💡 {t.alreadySpending}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Loss aversion message - RED soft */}
                    <div className="bg-red-50 rounded-lg p-3 mb-4 border border-red-200">
                      <div className="flex flex-col items-center gap-1 text-red-500 text-sm">
                        <TrendingDown className="h-5 w-5" />
                        <span className="font-semibold">{t.moneyLeavesNoReturn}</span>
                        <span className="text-xs text-red-400">{t.zeroReturn}</span>
                      </div>
                    </div>
                    
                    <Button 
                      variant="outline" 
                      className="w-full border-gray-300 text-gray-500 hover:bg-gray-200 hover:text-gray-600"
                    >
                      {t.continueWithout}
                    </Button>
                  </>
                )}
              </div>
            </motion.div>

            {/* Card 2: Membership A - Center (VALUE FOCUSED, Highlighted with GLOW) */}
            {centerMembership && (
              <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2, type: "spring", bounce: 0.3 }}
                className={`relative rounded-2xl cursor-pointer transition-all duration-300 transform ${
                  selectedOption === 'membershipA'
                    ? 'ring-4 ring-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.5)] scale-[1.08]'
                    : 'hover:shadow-xl hover:scale-[1.02] shadow-[0_0_25px_rgba(16,185,129,0.25)]'
                } bg-gradient-to-b from-emerald-50 via-white to-emerald-50/30 border-2 border-emerald-300 md:scale-110 md:-mt-4 md:mb-4 overflow-hidden`}
                onClick={() => handleSelectMembership('membershipA')}
                style={{
                  animation: selectedOption !== 'membershipA' ? 'pulse-glow 2s infinite' : 'none'
                }}
              >
                {/* Pulsating glow effect */}
                <style>{`
                  @keyframes pulse-glow {
                    0%, 100% { box-shadow: 0 0 20px rgba(16, 185, 129, 0.2); }
                    50% { box-shadow: 0 0 35px rgba(16, 185, 129, 0.4); }
                  }
                `}</style>

                {/* Badge - TOP of column */}
                <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-center">
                  <Badge className="bg-white/20 text-white px-3 py-1 shadow-lg border border-white/30 animate-bounce">
                    <Star className="h-3 w-3 mr-1" />
                    {t.mostChosen}
                  </Badge>
                </div>

                {/* Value Header */}
                <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-3 text-white text-center">
                  <div className="flex flex-col gap-1 text-sm">
                    <span className="flex items-center justify-center gap-1">
                      <Sparkles className="h-4 w-4" />
                      {t.recoverToday}
                    </span>
                    <span className="text-emerald-100 text-xs">🎁 {t.accessBenefits} • 🗓️ {formatYearsDisplay(centerMembership.categoryName)} {language === 'es' ? 'de vacaciones' : 'of vacations'}</span>
                  </div>
                </div>

                <div className="p-6 text-center">
                  {/* Bracelet with glow */}
                  <div className="h-24 flex items-center justify-center mb-3">
                    {centerMembership.braceletImg ? (
                      <motion.img 
                        src={centerMembership.braceletImg} 
                        alt={centerMembership.name}
                        className="h-20 object-contain drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]"
                        whileHover={{ scale: 1.1, rotate: 2 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
                        <span className="text-3xl">🏅</span>
                      </div>
                    )}
                  </div>
                  
                  <h3 className="text-xl font-bold text-emerald-700 mb-0">
                    {t.yourMembership} {centerMembership.categoryName}
                  </h3>
                  <p className="text-sm text-gray-500 mb-4">
                    {formatYearsDisplay(centerMembership.categoryName)} {language === 'es' ? 'de vacaciones' : 'of vacations'} • {t.exclusiveBenefits}
                  </p>
                  
                  {/* VALOR QUE RECUPERAS - PROTAGONISTA */}
                  <div className="bg-gradient-to-br from-emerald-100 to-teal-100 rounded-xl p-4 mb-4 border border-emerald-200">
                    <div className="text-xs text-emerald-600 font-medium mb-1 uppercase tracking-wide flex items-center justify-center gap-1">
                      💰 {t.valueRecover}
                    </div>
                    <div className="text-4xl font-bold text-emerald-700 mb-1">
                      {formatCurrency(calculateEstimatedValue(centerMembership.totalValue, centerMembership.categoryName))}
                    </div>
                    <div className="text-xs text-emerald-600 font-medium">
                      {t.investmentMultiplied}
                    </div>
                    <div className="text-xs text-emerald-500 mt-1">
                      ✨ {t.accumulatedValue}
                    </div>
                  </div>

                  {/* Precio en color positivo verde */}
                  <div className="bg-emerald-50 rounded-lg px-3 py-2 mb-4 border border-emerald-200">
                    <span className="text-sm text-emerald-600">📋 {t.priceIs} </span>
                    <span className="text-sm font-bold text-emerald-700">{formatCurrency(centerMembership.totalValue)}</span>
                  </div>

                  {/* Visual horizon progress bar */}
                  <div className="mb-4">
                    <div className="text-sm text-gray-500 font-medium mb-1">
                      🗓️ {t.yourHorizon} <span className="text-emerald-600 font-bold">{formatYearsDisplay(centerMembership.categoryName)}</span>
                    </div>
                    <div className="w-full bg-emerald-100 rounded-full h-2.5">
                      <motion.div 
                        className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-2.5 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${getHorizonProgress(getMembershipYears(centerMembership.categoryName))}%` }}
                        transition={{ duration: 1, delay: 0.5 }}
                      />
                    </div>
                  </div>
                  
                  {/* Ver más button */}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-100 mb-3"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowDetailsA(!showDetailsA);
                    }}
                  >
                    {showDetailsA ? <ChevronUp className="h-4 w-4 mr-1" /> : <ChevronDown className="h-4 w-4 mr-1" />}
                    {t.seeMoreDetails}
                  </Button>

                  {/* Details revealed on click */}
                  <AnimatePresence>
                    {showDetailsA && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-emerald-50 rounded-xl p-4 mb-4 space-y-2 overflow-hidden border border-emerald-200 text-left"
                      >
                        {/* Payment info */}
                        <div className="flex justify-between text-sm border-b border-emerald-200 pb-2 mb-2">
                          <span className="text-emerald-700">{t.initialInvestment}</span>
                          <span className="font-semibold text-emerald-800">
                            {formatCurrency(centerMembership.anticipoHoy)}
                          </span>
                        </div>
                        <div className="border-b border-emerald-200 pb-3 mb-3">
                          <div className="flex justify-between text-sm">
                            <span className="text-emerald-700">💳 {t.monthly}</span>
                            <span className="font-semibold text-emerald-800">
                              {formatCurrency(centerMembership.mensualidad)}{t.perMonth}
                            </span>
                          </div>
                          <div className="text-xs text-emerald-600 mt-1 bg-emerald-50 rounded px-2 py-1">
                            {t.onlyDuring}
                          </div>
                          <div className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
                            <Sparkles className="h-3 w-3" />
                            <span>{t.afterNoPayments}</span>
                          </div>
                        </div>
                        
                        {/* Benefits list */}
                        <div className="space-y-2">
                          {membershipBenefits.map((benefit, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-xs text-emerald-700">
                              <span className="text-emerald-500 mt-0.5">{benefit.icon}</span>
                              <span>{benefit.text}</span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  <Button 
                    className={`w-full shadow-lg transition-all ${
                      selectedOption === 'membershipA'
                        ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white scale-105'
                        : 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white'
                    }`}
                  >
                    <Check className="h-4 w-4 mr-2" />
                    {selectedOption === 'membershipA' ? `✓ ${t.excellentChoice}` : `${t.choose} ${centerMembership.categoryName}`}
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Card 3: Membership B - Right (Premium, VALUE FOCUSED) */}
            {rightMembership && (
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className={`relative rounded-2xl cursor-pointer transition-all duration-300 overflow-hidden ${
                  selectedOption === 'membershipB'
                    ? 'shadow-[0_0_30px_rgba(212,175,55,0.5)] scale-[1.02]'
                    : 'hover:shadow-xl'
                }`}
                onClick={() => handleSelectMembership('membershipB')}
              >
                {/* Double border effect: Black outside, Gold inside, Light blue interior */}
                <div className="absolute inset-0 rounded-2xl bg-gray-900 p-[3px]">
                  <div className="absolute inset-[3px] rounded-xl bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 p-[2px]">
                    <div className="h-full w-full rounded-lg bg-gradient-to-b from-blue-100 via-blue-50 to-slate-50" />
                  </div>
                </div>

                {/* Badge - TOP of column */}
                <div className="relative z-10 bg-gradient-to-r from-gray-900 via-amber-500 to-gray-900 px-4 py-2 text-center border-b border-amber-400/50">
                  <Badge className="bg-white/20 text-white px-3 py-1 shadow-lg border border-amber-400/50">
                    <Diamond className="h-3 w-3 mr-1" />
                    {t.highEnd}
                  </Badge>
                </div>

                {/* Value Header */}
                <div className="relative z-10 bg-gradient-to-r from-blue-700 to-indigo-800 px-4 py-3 text-white text-center border-b border-amber-400/50">
                  <div className="flex flex-col gap-1 text-sm">
                    <span className="flex items-center justify-center gap-1">
                      <Diamond className="h-4 w-4 text-amber-400" />
                      {t.recoverToday}
                    </span>
                    <span className="text-blue-200 text-xs">🎁 {t.premiumBenefits} • 🗓️ {formatYearsDisplay(rightMembership.categoryName)} {language === 'es' ? 'de vacaciones' : 'of vacations'}</span>
                  </div>
                </div>

                {/* Content container */}
                <div className="relative p-6 z-10">
                  
                  <div className="text-center">
                    {/* Bracelet */}
                    <div className="h-24 flex items-center justify-center mb-3">
                      {rightMembership.braceletImg ? (
                        <motion.img 
                          src={rightMembership.braceletImg} 
                          alt={rightMembership.name}
                          className="h-20 object-contain drop-shadow-[0_0_15px_rgba(212,175,55,0.4)]"
                          whileHover={{ scale: 1.1 }}
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-blue-200 flex items-center justify-center border border-amber-500/30">
                          <span className="text-3xl">💎</span>
                        </div>
                      )}
                    </div>
                    
                    <h3 className="text-xl font-bold text-blue-800 mb-0">
                      {t.yourMembership} {rightMembership.categoryName}
                    </h3>
                    <p className="text-sm text-gray-500 mb-4">
                      {formatYearsDisplay(rightMembership.categoryName)} {language === 'es' ? 'de vacaciones' : 'of vacations'} • {t.exclusiveExperiences}
                    </p>
                    
                    {/* VALOR QUE RECUPERAS - PROTAGONISTA */}
                    <div className="bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl p-4 mb-4 border border-blue-200">
                      <div className="text-xs text-blue-600 font-medium mb-1 uppercase tracking-wide flex items-center justify-center gap-1">
                        💰 {t.valueRecover}
                      </div>
                      <div className="text-4xl font-bold text-blue-800 mb-1">
                        {formatCurrency(calculateEstimatedValue(rightMembership.totalValue, rightMembership.categoryName))}
                      </div>
                      <div className="text-xs text-blue-600 font-medium">
                        {t.investmentMultiplied}
                      </div>
                      <div className="text-xs text-blue-500 mt-1">
                        ✨ {t.accumulatedPremium}
                      </div>
                    </div>

                    {/* Precio en color positivo azul */}
                    <div className="bg-blue-50 rounded-lg px-3 py-2 mb-2 border border-blue-200">
                      <span className="text-sm text-blue-600">📋 {t.priceIs} </span>
                      <span className="text-sm font-bold text-blue-700">{formatCurrency(rightMembership.totalValue)}</span>
                    </div>

                    {/* Difference message */}
                    {centerMembership && (
                      <div className="text-sm text-blue-600 font-medium mb-4 bg-blue-50 rounded-lg px-3 py-2 border border-blue-200">
                        ✨ {t.forOnly} <span className="font-bold">{formatCurrencyNoConversion(calculatePriceDifference())}</span> {t.unlockPremium}
                      </div>
                    )}

                    {/* Visual horizon progress bar */}
                    <div className="mb-4">
                      <div className="text-sm text-gray-500 font-medium mb-1">
                        🗓️ {t.yourHorizon} <span className="text-blue-700 font-bold">{formatYearsDisplay(rightMembership.categoryName)}</span>
                      </div>
                      <div className="w-full bg-blue-200 rounded-full h-2.5 border border-amber-500/20">
                        <motion.div 
                          className="bg-gradient-to-r from-blue-600 to-blue-800 h-2.5 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${getHorizonProgress(getMembershipYears(rightMembership.categoryName))}%` }}
                          transition={{ duration: 1, delay: 0.6 }}
                        />
                      </div>
                    </div>
                    
                    {/* Ver más button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-blue-600 hover:text-blue-700 hover:bg-blue-100 mb-3"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowDetailsB(!showDetailsB);
                      }}
                    >
                      {showDetailsB ? <ChevronUp className="h-4 w-4 mr-1" /> : <ChevronDown className="h-4 w-4 mr-1" />}
                      {t.seeMoreDetails}
                    </Button>

                    {/* Details revealed on click */}
                    <AnimatePresence>
                      {showDetailsB && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="bg-blue-50 rounded-xl p-4 mb-4 space-y-2 overflow-hidden border border-blue-200 text-left"
                        >
                          {/* Payment info */}
                          <div className="flex justify-between text-sm border-b border-blue-200 pb-2 mb-2">
                            <span className="text-blue-700">{t.initialInvestment}</span>
                            <span className="font-semibold text-blue-800">
                              {formatCurrency(rightMembership.anticipoHoy)}
                            </span>
                          </div>
                          <div className="border-b border-blue-200 pb-3 mb-3">
                            <div className="flex justify-between text-sm">
                              <span className="text-blue-700">💳 {t.monthly}</span>
                              <span className="font-semibold text-blue-800">
                                {formatCurrency(rightMembership.mensualidad)}{t.perMonth}
                              </span>
                            </div>
                            <div className="text-xs text-blue-600 mt-1 bg-blue-50 rounded px-2 py-1">
                              {t.onlyDuring}
                            </div>
                            <div className="text-xs text-blue-500 mt-1 flex items-center gap-1">
                              <Sparkles className="h-3 w-3" />
                              <span>{t.afterNoPayments}</span>
                            </div>
                          </div>
                          
                          {/* Benefits list */}
                          <div className="space-y-2">
                            {membershipBenefits.map((benefit, idx) => (
                              <div key={idx} className="flex items-start gap-2 text-xs text-blue-700">
                                <span className="text-blue-500 mt-0.5">{benefit.icon}</span>
                                <span>{benefit.text}</span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    <Button 
                      className={`w-full shadow-lg transition-all border border-amber-500/50 ${
                        selectedOption === 'membershipB'
                          ? 'bg-gradient-to-r from-blue-700 via-blue-600 to-blue-700 text-white scale-105'
                          : 'bg-gradient-to-r from-blue-800 to-blue-700 hover:from-blue-700 hover:to-blue-600 text-white'
                      }`}
                    >
                      <Check className="h-4 w-4 mr-2" />
                      {selectedOption === 'membershipB' ? `✓ ${t.premiumDecision}` : `${t.choose} ${rightMembership.categoryName}`}
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Placeholder if only one membership */}
            {!rightMembership && centerMembership && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="rounded-2xl p-6 bg-gray-50 border-2 border-dashed border-gray-200 flex items-center justify-center"
              >
                <p className="text-gray-400 text-center">
                  {t.configureSecond}
                </p>
              </motion.div>
            )}
          </div>

          {/* Dynamic selection message with animation */}
          {selectedOption && (
            <motion.div 
              className="text-center mb-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <motion.div 
                key={selectedOption}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
                className={`inline-block px-6 py-4 rounded-2xl transition-all duration-300 ${
                  selectedOption === 'membershipA' 
                    ? 'bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-800 shadow-lg' 
                    : selectedOption === 'membershipB'
                    ? 'bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 shadow-lg'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                <p className="font-semibold text-lg">
                  {getSelectionMessage()}
                </p>
              </motion.div>
            </motion.div>
          )}

          {/* Emotional closing phrase */}
          <motion.div
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <p className="text-lg text-gray-600 italic">
              "{t.closingPhrase} <span className="font-bold text-emerald-600">{t.realValue}</span>." 💎
            </p>
          </motion.div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
