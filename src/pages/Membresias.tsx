import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const COLORS = {
  mdcPink: '#E4007C',
  gold: '#AD884A',
  black: '#0B0B0C',
  ring: '#E5E7EB',
  ink: '#1F2328',
  muted: '#6B7280'
};

const IMG = {
  'plata-thumb': '/img/circulo-plata.png',
  'oro-thumb': '/img/circulo-oro.png',
  'platino-thumb': '/img/circulo-platino.png',
  'diamante-thumb': '/img/circulo-diamante.png',
  'plata-division': '/img/division-plata.png',
  'oro-division': '/img/division-oro.png',
  'platino-division': '/img/division-platino.png',
  'diamante-division': '/img/division-diamante.png',
  'diamante-azul-thumb': '/img/circulo-diamante.png', // temporal
  'diamante-azul-division': '/img/division-diamante.png', // temporal
  'black-thumb': '/img/circulo-diamante.png', // temporal
  'black-division': '/img/division-diamante.png', // temporal
  dorado: '/img/brazalete_vip.png',
  negro: '/img/brazalete_mip.png',
  esmeralda: '/img/brazalete_diamante_azul.png',
  camuflaje: '/img/brazalete_black.png',
};

const BENEFITS_RAW = {
  dorado: `BENEFICIOS BRAZALETE DORADO

• 25% sobre la Mejor Tarifa Pública (Hoteles Xcaret).
• Upgrade de habitación al siguiente nivel al check-in (sujeto a disponibilidad; no aplica en Junior, Family, Master, Presidencial).
• Early check-in & Late check-out (sujeto a disponibilidad).

GASTRONOMÍA
• 25% en restaurantes no incluidos en All-Fun Inclusive.
• 25% en cenas románticas y temáticas (con reservación).

SPA & BIENESTAR
• 25% en servicios de SPA.
• 25% en productos del SPA.

TIENDAS & FOTO
• 10% en tiendas de Parques, Hoteles, Embarcadero y Xailing (no aplica en productos en promoción).
• 20% en fotografía digital en Parques y Hoteles.
• 20% en sesión fotográfica producida (1 por estadía; con reservación previa).

ACTIVIDADES OPCIONALES
• 10% a 40% de descuento según parque/actividad (ver políticas y restricciones vigentes).

TRANSPORTE
• 25% en transporte privado Aeropuerto ↔ Hoteles Xcaret (según disponibilidad y políticas).`,
  negro: `BENEFICIOS BRAZALETE NEGRO (PLATINO / DIAMANTE)

ACTIVIDADES OPCIONALES & EXPERIENCIAS
• 50% de descuento en actividades opcionales (con reserva en Salesforce donde aplique; sujeto a políticas).

FOTOGRAFÍA & XAILING
• 100% fotografía digital Xailing Veleros (My Memory / Premium).
• 40% sesión con delfines INTERAX (con reservación).
• 50% nado con delfines PRIMAX (con reservación).

YACHTS & ACCESOS
• Xcaret Yachts Club: 50% si está en contrato / 10% si no está en contrato.
• Accesos preferenciales y trato VIP en experiencias señaladas por política vigente.

NOTAS
• Beneficios aplican sobre Mejor Tarifa Pública Disponible.
• Pueden requerir reservación y están sujetos a disponibilidad.
• Ver políticas específicas de cada experiencia y fechas de restricción.`
};

const MEMBERSHIP_DETAILS = {
  perla: {
    casas: 'Xpiral, Viento, Tierra, Música, Diseño, Pirámide',
    tiposSuite: '2',
    nochesUso: '14 noches',
    xperiences365: true,
    rci: '20 semanas',
    rciPlatino: false,
    flyBack: false,
    registrySignature: false,
    golf: false,
    titulares: '2 + 0',
    xhare: false,
    primeVacations: false,
    yachtClub: false,
    termino: '10 años',
    semanasRestringidas: 'No incluye 6 semanas al año (Navidad, Año Nuevo, Semana de los Presidentes, Semana de Pascua, Semana de Acción de Gracias, última semana de julio)'
  },
  plata: {
    casas: 'Xpiral, Viento, Tierra, Vida, Cielo, Luna, Música, Diseño, Pirámide',
    tiposSuite: '7',
    nochesUso: '21 noches',
    xperiences365: true,
    rci: '40 semanas',
    rciPlatino: false,
    flyBack: false,
    registrySignature: false,
    golf: false,
    titulares: '2 + 2',
    xhare: '7 noches',
    primeVacations: false,
    yachtClub: false,
    termino: '20 años',
    semanasRestringidas: 'No incluye 6 semanas al año (Navidad, Año Nuevo, Semana de los Presidentes, Semana de Pascua, Semana de Acción de Gracias, última semana de julio)'
  },
  oro: {
    casas: 'Xpiral, Viento, Tierra, Fuego, Agua, Vida, Cielo, Luna, Sol, Eclipse, Música, Diseño, Pirámide, Artistas, Paz',
    tiposSuite: '10',
    nochesUso: '42 noches',
    xperiences365: true,
    rci: '60 semanas Platino',
    rciPlatino: true,
    flyBack: '1',
    registrySignature: true,
    golf: true,
    titulares: '2 + 3',
    xhare: '14 noches',
    primeVacations: true,
    yachtClub: true,
    termino: '30 años',
    semanasRestringidas: undefined
  },
  platino: {
    casas: 'Xpiral, Viento, Tierra, Fuego, Agua, Vida, Cielo, Luna, Sol, Eclipse, Música, Diseño, Pirámide, Artistas, Paz',
    tiposSuite: '20',
    nochesUso: '42 noches',
    xperiences365: true,
    rci: '65 semanas Platino',
    rciPlatino: true,
    flyBack: '2',
    registrySignature: true,
    golf: true,
    titulares: '2 + 4',
    xhare: 'Ilimitado',
    primeVacations: true,
    yachtClub: true,
    termino: '30 años',
    semanasRestringidas: undefined
  },
  diamante: {
    casas: 'Xpiral, Viento, Tierra, Fuego, Agua, Vida, Cielo, Luna, Sol, Eclipse, Música, Diseño, Pirámide, Artistas, Paz',
    tiposSuite: '20',
    nochesUso: 'Uso ilimitado',
    xperiences365: true,
    rci: '65 semanas Platino (puede llegar a 80–100 según incentivo)',
    rciPlatino: true,
    flyBack: '2 (hasta 4 según incentivo)',
    registrySignature: true,
    golf: true,
    titulares: '2 + 6',
    xhare: 'Ilimitado',
    primeVacations: true,
    yachtClub: true,
    termino: '30 años',
    semanasRestringidas: undefined
  },
  'diamante-azul': {
    casas: 'Casa de la Playa – 63 suites frente al mar',
    tiposSuite: '29 (frente al mar)',
    nochesUso: 'Uso ilimitado',
    xperiences365: true,
    rci: 'Semanaje según plan',
    rciPlatino: true,
    flyBack: 'Según plan',
    registrySignature: true,
    golf: true,
    titulares: 'Según plan',
    xhare: 'Ilimitado',
    primeVacations: true,
    yachtClub: true,
    termino: '30 + 30 años (según plan)',
    semanasRestringidas: undefined
  },
  black: {
    casas: 'Casa de la Playa – 63 suites frente al mar',
    tiposSuite: '29 (frente al mar)',
    nochesUso: 'Uso ilimitado',
    xperiences365: true,
    rci: 'Semanaje según plan',
    rciPlatino: true,
    flyBack: 'Según plan',
    registrySignature: true,
    golf: true,
    titulares: 'Según plan',
    xhare: 'Ilimitado',
    primeVacations: true,
    yachtClub: true,
    termino: '30 + 30 años (según plan)',
    semanasRestringidas: undefined
  }
};

interface Variant {
  priceUSD: number;
  nightsLabel: string;
  bullets: string[];
}

interface MembershipData {
  id: string;
  title: string;
  bracelet: 'dorado' | 'negro' | 'esmeralda' | 'camuflaje';
  hidden?: boolean;
  invitationOnly?: boolean;
  base: {
    priceUSD: number;
    cc: string | null;
    nightsLabel: string;
  };
  variants: Variant[];
  images: {
    thumb: string;
    division: string;
  };
}

export default function Membresias() {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showPerla, setShowPerla] = useState(false);
  const [showDivision, setShowDivision] = useState(true);
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const [expandedBenefits, setExpandedBenefits] = useState<Set<string>>(new Set());
  const [showDiscountedPrices, setShowDiscountedPrices] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [folio, setFolio] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  const toggleBenefits = (id: string) => {
    setExpandedBenefits(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handlePriceClick = (membership: string, priceUSD: number) => {
    const membershipData = data.find(d => d.id === membership);
    if (!membershipData) return;
    
    // Redirigir al cotizador con los valores
    navigate(`/cotizador-membresias?price=${priceUSD}&membership=${membership}&embed=true`);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (folio.length !== 6) return;
    
    setIsValidating(true);
    // Simular validación por 1 segundo
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsValidating(false);
    setShowAuthModal(false);
    setShowDiscountedPrices(true);
    setFolio('');
  };

  const handleAuthClick = () => {
    if (showDiscountedPrices) {
      setShowDiscountedPrices(false);
    } else {
      setShowAuthModal(true);
    }
  };

  const data: MembershipData[] = [
    {
      id: 'perla', title: 'Perla', bracelet: 'dorado', hidden: true,
      base: { priceUSD: 39750, cc: null, nightsLabel: '14 noches/año' },
      variants: [
        { priceUSD: 26450, nightsLabel: '14 noches/año', bullets: ['Lifestyle Xperiences 365','RCI 20 semanas','Xhare Program'] }
      ],
      images: { thumb: IMG['plata-thumb'], division: IMG['plata-division'] }
    },
    {
      id: 'plata', title: 'Plata', bracelet: 'dorado',
      base: { priceUSD: 129900, cc: '+ $1,539 USD C.C.', nightsLabel: '21 noches/año' },
      variants: [
        { priceUSD: 97425, nightsLabel: '35 noches/año', bullets: ['Lifestyle Xperiences 365','RCI 60 semanas','Xhare Program','1 certificado 3N/4D ($5,000) – NO aplica en semanas festivas'] },
        { priceUSD: 39750, nightsLabel: '21 noches/año', bullets: ['Lifestyle Xperiences 365','RCI 40 semanas','Xhare Program'] },
        { priceUSD: 26450, nightsLabel: '14 noches/año', bullets: ['Lifestyle Xperiences 365','RCI 20 semanas','Xhare Program'] }
      ],
      images: { thumb: IMG['plata-thumb'], division: IMG['plata-division'] }
    },
    {
      id: 'oro', title: 'Oro', bracelet: 'dorado',
      base: { priceUSD: 198500, cc: '+ $1,739 USD C.C.', nightsLabel: '28 noches/año' },
      variants: [
        { priceUSD: 148875, nightsLabel: '42 noches/año', bullets: ['Xcaret Yachts Club','Golf (El Camaleón Mayakoba)','Prime Vacations (6 reservas/año)','Lifestyle Xperiences 365','RCI 60 semanas Platino','Xhare Program'] },
        { priceUSD: 74437, nightsLabel: '21 noches/año', bullets: ['Xcaret Yachts Club','Prime Vacations (3 reservas/año)','Lifestyle Xperiences 365','RCI 50 semanas Platino','Xhare Program'] },
        { priceUSD: 43850, nightsLabel: '14 noches/año', bullets: ['Prime Vacations (2 reservas/año)','Lifestyle Xperiences 365','RCI 30 semanas Platino','Xhare Program'] }
      ],
      images: { thumb: IMG['oro-thumb'], division: IMG['oro-division'] }
    },
    {
      id: 'platino', title: 'Platino', bracelet: 'negro',
      base: { priceUSD: 252900, cc: '+ $2,675 USD C.C.', nightsLabel: '28 noches/año' },
      variants: [
        { priceUSD: 189675, nightsLabel: '42 noches/año', bullets: ['Signature Selections (2 sem/año)','Xcaret Yachts Club','Golf','4 Fly Back','Prime Vacations (6 reservas/año)','Lifestyle Xperiences 365','RCI 60 semanas Platino','Platinum One Yacht Club','Xhare Program'] },
        { priceUSD: 94837, nightsLabel: '21 noches/año', bullets: ['Signature Selections (2 sem/año)','Golf','2 Fly Back','Prime Vacations (3 reservas/año)','Lifestyle Xperiences 365','RCI 40 semanas Platino','Platinum One Yacht Club','Xhare Program'] },
        { priceUSD: 63224, nightsLabel: '14 noches/año', bullets: ['Prime Vacations (2 reservas/año)','Lifestyle Xperiences 365','RCI 30 semanas Platino','Platinum One Yacht Club','Xhare Program'] }
      ],
      images: { thumb: IMG['platino-thumb'], division: IMG['platino-division'] }
    },
    {
      id: 'diamante', title: 'Diamante', bracelet: 'negro',
      base: { priceUSD: 349900, cc: '+ $2,875 USD C.C.', nightsLabel: 'Uso ilimitado' },
      variants: [
        { priceUSD: 262425, nightsLabel: 'Uso ilimitado', bullets: ['Signature Selections (2 sem/año)','Xcaret Yachts Club','Golf','4 Fly Back ($5,414.88 activación)','Lifestyle Xperiences 365','RCI 100 semanas Platino','Prime Vacations','Xhare Program','1 invitación exclusiva CDLP','Transferencia de capital a Diamante Azul CDLP'] },
        { priceUSD: 131212, nightsLabel: 'Uso ilimitado (15 años)', bullets: ['Signature Selections (1 sem/año)','Xcaret Yachts Club','2 Fly Back ($2,707.44 activación)','Lifestyle Xperiences 365','RCI 80 semanas Platino','Prime Vacations','Xhare Program','1 invitación exclusiva CDLP'] }
      ],
      images: { thumb: IMG['diamante-thumb'], division: IMG['diamante-division'] }
    },
    {
      id: 'diamante-azul', title: 'Diamante Azul', bracelet: 'esmeralda',
      invitationOnly: true,
      base: { priceUSD: 0, cc: null, nightsLabel: 'Uso ilimitado' },
      variants: [],
      images: { thumb: IMG['diamante-azul-thumb'], division: IMG['diamante-azul-division'] }
    },
    {
      id: 'black', title: 'Black', bracelet: 'camuflaje',
      invitationOnly: true,
      base: { priceUSD: 0, cc: null, nightsLabel: 'Uso ilimitado' },
      variants: [],
      images: { thumb: IMG['black-thumb'], division: IMG['black-division'] }
    }
  ];

  const fmtUSD = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
  const sel = useMemo(() => data.find(d => d.id === selectedId) || null, [selectedId]);
  const transition = { duration: 0.45, type: 'tween' as const };
  const benefitsText = sel ? (BENEFITS_RAW?.[sel.bracelet] || '') : '';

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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div style={{ background: COLORS.mdcPink }} className="text-white py-4 px-5 flex items-center justify-between shadow-lg">
        <button
          onClick={handleBackToMesa}
          className="flex items-center gap-2 bg-white/20 hover:bg-white/30 transition-colors px-3 py-1.5 rounded-lg text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          {mesaContext?.mesaId ? `Mesa ${mesaContext.mesaId}` : 'Dashboard'}
        </button>
        <div className="text-center flex-1">
          <div className="font-extrabold tracking-wide">Membresías México Destination Club</div>
          <div className="opacity-90 text-xs">Explora las membresías disponibles</div>
        </div>
        <div className="w-20" /> {/* Spacer for balance */}
      </div>

      <div className="p-5 max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          {!sel && (
            <motion.div 
              key="dash" 
              initial={{ opacity: 0, y: 24 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -24 }} 
              transition={transition}
            >
              <div className="flex items-center justify-center gap-6 mt-6 mb-8">
                <img src="/assets/logos/logo-mdc-principal.png" alt="MDC" className="w-[180px] h-auto object-contain" />
                <div>
                  <h2 className="text-3xl font-bold mb-1">Selecciona tu nivel</h2>
                  <p className="text-muted-foreground text-sm">
                    Elige una membresía para conocer sus beneficios y opciones disponibles
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {data.filter(d => showPerla || !d.hidden).map(d => (
                  <motion.div
                    key={d.id}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedId(d.id)}
                    className="cursor-pointer bg-card border rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="mb-3">
                      <h3 className="text-xl font-bold m-0">{d.title}</h3>
                      <div className="text-xs text-muted-foreground">{d.base.nightsLabel}</div>
                      {d.invitationOnly && (
                        <div className="mt-2 inline-block px-3 py-1 bg-primary/10 border border-primary/20 rounded-md text-xs font-semibold text-primary">
                          Solo con invitación
                        </div>
                      )}
                    </div>
                    {/* Brazalete en lugar de círculo */}
                    <div className="h-[160px] rounded-xl bg-accent/20 flex items-center justify-center my-3">
                      <img src={IMG[d.bracelet]} alt={`Brazalete ${d.bracelet}`} className="max-h-full max-w-[80px] object-contain" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-center">
                        <span 
                          className="text-xs py-1 px-3 rounded-md"
                          style={{ 
                            background: d.bracelet === 'negro' || d.bracelet === 'esmeralda' || d.bracelet === 'camuflaje' ? '#111' : '#F0E6D6',
                            color: d.bracelet === 'negro' || d.bracelet === 'esmeralda' || d.bracelet === 'camuflaje' ? '#fff' : '#614f28'
                          }}
                        >
                          Brazalete {d.bracelet}
                        </span>
                        <button 
                          className="rounded-xl px-4 py-2 text-white text-sm font-medium"
                          style={{ background: d.bracelet === 'negro' || d.bracelet === 'esmeralda' || d.bracelet === 'camuflaje' ? COLORS.black : COLORS.gold }}
                        >
                          Ver
                        </button>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBenefits(d.id);
                        }}
                        className="w-full text-xs py-2 px-3 rounded-md border hover:bg-accent transition-colors"
                      >
                        {expandedBenefits.has(d.id) ? 'Ocultar beneficios' : 'Mostrar beneficios de la membresía'}
                      </button>
                      <AnimatePresence>
                        {expandedBenefits.has(d.id) && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="bg-accent/30 rounded-lg p-3 space-y-2 text-xs">
                              {MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS] && (
                                <>
                                  <div><strong>Casas:</strong> {MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].casas}</div>
                                  <div><strong>Tipos de suite:</strong> {MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].tiposSuite}</div>
                                  <div><strong>Noches por año / Uso:</strong> {MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].nochesUso}</div>
                                  <div className="flex items-center gap-2">
                                    <strong>Xperiences 365:</strong>
                                    {MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].xperiences365 ? (
                                      <span className="text-green-600 font-semibold">✓ Incluye</span>
                                    ) : (
                                      <span className="text-red-600">✗ No incluye</span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <strong>RCI:</strong>
                                    {typeof MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].rci === 'string' ? (
                                      <span className="text-green-600 font-semibold">✓ Incluye ({MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].rci})</span>
                                    ) : (
                                      <span className="text-red-600">✗ No incluye</span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <strong>Fly Back:</strong>
                                    {MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].flyBack ? (
                                      <span className="text-green-600 font-semibold">✓ Incluye ({MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].flyBack})</span>
                                    ) : (
                                      <span className="text-red-600">✗ No incluye</span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <strong>Registry / Signature:</strong>
                                    {MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].registrySignature ? (
                                      <span className="text-green-600 font-semibold">✓ Incluye</span>
                                    ) : (
                                      <span className="text-red-600">✗ No incluye</span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <strong>Golf:</strong>
                                    {MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].golf ? (
                                      <span className="text-green-600 font-semibold">✓ Incluye</span>
                                    ) : (
                                      <span className="text-red-600">✗ No incluye</span>
                                    )}
                                  </div>
                                  <div><strong>Titulares + Beneficiarios:</strong> {MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].titulares}</div>
                                  <div className="flex items-center gap-2">
                                    <strong>Xhare Program:</strong>
                                    {MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].xhare ? (
                                      <span className="text-green-600 font-semibold">✓ Incluye ({MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].xhare})</span>
                                    ) : (
                                      <span className="text-red-600">✗ No incluye</span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <strong>Prime Vacations:</strong>
                                    {MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].primeVacations ? (
                                      <span className="text-green-600 font-semibold">✓ Incluye</span>
                                    ) : (
                                      <span className="text-red-600">✗ No incluye</span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <strong>Yacht Club:</strong>
                                    {MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].yachtClub ? (
                                      <span className="text-green-600 font-semibold">✓ Incluye</span>
                                    ) : (
                                      <span className="text-red-600">✗ No incluye</span>
                                    )}
                                  </div>
                                  <div><strong>Término de contrato:</strong> {MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].termino}</div>
                                  {MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].semanasRestringidas && (
                                    <div className="mt-2 p-2 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded text-red-700 dark:text-red-300">
                                      <strong>⚠️ Restricción:</strong> {MEMBERSHIP_DETAILS[d.id as keyof typeof MEMBERSHIP_DETAILS].semanasRestringidas}
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                ))}
              </div>
              
              {!showPerla && (
                <div className="text-center mt-6">
                  <button 
                    onClick={() => setShowPerla(true)} 
                    className="text-muted-foreground hover:text-foreground transition-colors underline"
                  >
                    Mostrar Membresía Descontinuada
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {sel && (
            <motion.div 
              key="detail" 
              initial={{ opacity: 0, x: 36 }} 
              animate={{ opacity: 1, x: 0 }} 
              exit={{ opacity: 0, x: -36 }} 
              transition={transition}
              className="mt-6"
            >
              <button 
                onClick={() => {
                  setSelectedId(null);
                  setShowDiscountedPrices(false);
                }} 
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver
              </button>
              
              {/* Layout tipo producto: Brazalete grande + Info */}
              <div className="bg-card border rounded-2xl overflow-hidden shadow-lg max-w-6xl mx-auto mb-6">
                <div className="grid md:grid-cols-2 gap-0">
                  {/* IZQUIERDA: Brazalete como producto hero */}
                  <div className="relative bg-gradient-to-br from-accent/30 via-accent/10 to-background p-12 flex flex-col items-center justify-center min-h-[500px]">
                    <div className="absolute top-6 left-6">
                      <span 
                        className="inline-block text-xs py-2 px-4 rounded-lg font-semibold shadow-md"
                        style={{ 
                          background: sel.bracelet === 'negro' || sel.bracelet === 'esmeralda' || sel.bracelet === 'camuflaje' ? '#111' : '#F0E6D6',
                          color: sel.bracelet === 'negro' || sel.bracelet === 'esmeralda' || sel.bracelet === 'camuflaje' ? '#fff' : '#614f28'
                        }}
                      >
                        Brazalete {sel.bracelet}
                      </span>
                    </div>
                    
                    {/* Brazalete grande - objeto de deseo */}
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.5 }}
                      className="relative"
                    >
                      <img 
                        src={IMG[sel.bracelet]} 
                        alt={`Brazalete ${sel.bracelet}`}
                        className="w-[280px] h-[400px] object-contain drop-shadow-2xl cursor-pointer hover:scale-105 transition-transform"
                        onClick={() => setZoomImage(IMG[sel.bracelet])}
                      />
                      {/* Efecto de brillo sutil */}
                      <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/5 to-transparent pointer-events-none" />
                    </motion.div>
                  </div>

                  {/* DERECHA: Información del producto */}
                  <div className="p-8 flex flex-col justify-center">
                    {/* Título */}
                    <div className="mb-6">
                      <h1 className="text-4xl font-extrabold mb-2">{sel.title}</h1>
                      <p className="text-lg text-muted-foreground">{sel.base.nightsLabel}</p>
                    </div>

                    {/* Precio + Costo de Contrato */}
                    {sel.invitationOnly ? (
                      <div className="mb-6 p-6 bg-primary/10 rounded-xl border-2 border-primary/20 text-center">
                        <div className="inline-flex items-center gap-3 px-6 py-3 bg-primary/20 rounded-lg">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                          <span className="text-xl font-bold">Solo con invitación</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-3">Membresía exclusiva no disponible para venta directa</p>
                      </div>
                    ) : sel.id === 'perla' ? (
                      <div className="mb-6 p-6 bg-accent/20 rounded-xl border-2 relative">
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                          <div className="bg-red-600 text-white px-5 py-3 rounded-lg transform -rotate-12 font-bold text-xl shadow-xl">
                            DESCONTINUADA
                          </div>
                        </div>
                        <div style={{ filter: 'blur(3px)' }}>
                          <div className="text-sm font-medium text-muted-foreground mb-1">Precio de membresía</div>
                          <div className="text-4xl font-extrabold line-through opacity-50 mb-2">
                            {fmtUSD(sel.base.priceUSD)}
                          </div>
                          {sel.base.cc && (
                            <div className="text-base text-muted-foreground font-medium">{sel.base.cc}</div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div 
                        onClick={() => handlePriceClick(sel.id, sel.base.priceUSD)}
                        className="mb-6 p-6 bg-gradient-to-br from-primary/5 to-primary/10 rounded-xl border-2 border-primary/20 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all hover:border-primary/40"
                      >
                        <div className="text-sm font-semibold text-muted-foreground mb-1">Inversión de membresía</div>
                        <div className={`text-5xl font-extrabold mb-2 transition-all ${showDiscountedPrices ? 'line-through opacity-50' : ''}`}>
                          {fmtUSD(sel.base.priceUSD)}
                        </div>
                        {sel.base.cc && (
                          <div className="flex items-center gap-2 text-base font-medium text-muted-foreground">
                            <span className="inline-block w-2 h-2 rounded-full bg-primary/60" />
                            {sel.base.cc}
                          </div>
                        )}
                        <div className="mt-3 pt-3 border-t flex items-center justify-center gap-2 text-primary font-medium">
                          <span>Cotizar este precio</span>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Sección expandida de beneficios completos */}
                <div id="all-benefits" className="border-t bg-background/50 p-8">
                  <h3 className="text-2xl font-bold mb-6">Beneficios</h3>
                  <div className="grid md:grid-cols-2 gap-x-8 gap-y-3 text-sm">
                    {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS] && (
                      <>
                        <div><strong>Casas disponibles:</strong> {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].casas}</div>
                        <div><strong>Tipos de suite:</strong> {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].tiposSuite}</div>
                        <div><strong>Noches por año / Uso:</strong> {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].nochesUso}</div>
                        <div className="flex items-center gap-2">
                          <strong>Xperiences 365:</strong>
                          {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].xperiences365 ? (
                            <span className="text-green-600 font-semibold">✓ Incluye</span>
                          ) : (
                            <span className="text-red-600">✗ No incluye</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <strong>RCI:</strong>
                          {typeof MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].rci === 'string' ? (
                            <span className="text-green-600 font-semibold">✓ {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].rci}</span>
                          ) : (
                            <span className="text-red-600">✗ No incluye</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <strong>Fly Back:</strong>
                          {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].flyBack ? (
                            <span className="text-green-600 font-semibold">✓ {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].flyBack}</span>
                          ) : (
                            <span className="text-red-600">✗ No incluye</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <strong>Registry / Signature:</strong>
                          {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].registrySignature ? (
                            <span className="text-green-600 font-semibold">✓ Incluye</span>
                          ) : (
                            <span className="text-red-600">✗ No incluye</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <strong>Golf:</strong>
                          {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].golf ? (
                            <span className="text-green-600 font-semibold">✓ Incluye</span>
                          ) : (
                            <span className="text-red-600">✗ No incluye</span>
                          )}
                        </div>
                        <div><strong>Titulares + Beneficiarios:</strong> {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].titulares}</div>
                        <div className="flex items-center gap-2">
                          <strong>Xhare Program:</strong>
                          {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].xhare ? (
                            <span className="text-green-600 font-semibold">✓ {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].xhare}</span>
                          ) : (
                            <span className="text-red-600">✗ No incluye</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <strong>Prime Vacations:</strong>
                          {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].primeVacations ? (
                            <span className="text-green-600 font-semibold">✓ Incluye</span>
                          ) : (
                            <span className="text-red-600">✗ No incluye</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <strong>Yacht Club:</strong>
                          {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].yachtClub ? (
                            <span className="text-green-600 font-semibold">✓ Incluye</span>
                          ) : (
                            <span className="text-red-600">✗ No incluye</span>
                          )}
                        </div>
                        <div><strong>Término de contrato:</strong> {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].termino}</div>
                        {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].semanasRestringidas && (
                          <div className="md:col-span-2 mt-2 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300">
                            <strong>⚠️ Restricción:</strong> {MEMBERSHIP_DETAILS[sel.id as keyof typeof MEMBERSHIP_DETAILS].semanasRestringidas}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Sección de precios con descuento */}
              {!sel.invitationOnly && (
                <div className="bg-card border rounded-2xl p-6 shadow-lg max-w-6xl mx-auto mb-6">
                  <button
                    onClick={handleAuthClick}
                    className="w-full py-3 px-4 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-colors"
                  >
                    {showDiscountedPrices ? 'Ocultar precios con carta de incentivos' : 'Conoce tus beneficios con la carta de incentivos de primera visita'}
                  </button>

                  <AnimatePresence>
                    {showDiscountedPrices && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="mt-6"
                      >
                        <h3 className="text-xl font-bold mb-4">Precios con incentivos (según noches)</h3>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {sel.variants.map((v, idx) => (
                            <motion.div 
                              key={idx}
                              initial={{ opacity: 0, y: 14 }} 
                              animate={{ opacity: 1, y: 0 }} 
                              transition={{ delay: 0.05 * idx }}
                              onClick={() => handlePriceClick(sel.id, v.priceUSD)}
                              className="bg-background border-2 border-primary/20 rounded-xl p-4 cursor-pointer hover:shadow-lg hover:scale-105 transition-all hover:border-primary/40"
                            >
                              <div className="flex justify-between items-baseline mb-2">
                                <div className="font-extrabold text-lg">
                                  {fmtUSD(v.priceUSD)} 
                                  <span className="text-xs text-muted-foreground font-normal"> USD + C.C.</span>
                                </div>
                                <span className="text-xs border px-2 py-1 rounded-full whitespace-nowrap bg-primary/10 text-primary font-medium">{v.nightsLabel}</span>
                              </div>
                              <ul className="list-disc ml-5 space-y-1 mb-3">
                                {v.bullets.map((b, i) => (
                                  <li key={i} className="text-sm leading-relaxed">{b}</li>
                                ))}
                              </ul>
                              <div className="mt-3 pt-3 border-t flex items-center justify-center gap-2 text-primary font-medium text-sm">
                                <span>Cotizar esta opción</span>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Imagen de círculo principal */}
              <div className="bg-card border rounded-2xl p-6 shadow-lg max-w-6xl mx-auto mb-6">
                <div 
                  onClick={() => !sel.invitationOnly && setZoomImage(sel.images?.thumb)}
                  className={`h-[280px] bg-accent/20 rounded-xl flex items-center justify-center border relative ${!sel.invitationOnly ? 'cursor-pointer hover:bg-accent/30 transition-colors group' : ''}`}
                >
                  <img 
                    src={sel.images?.thumb} 
                    alt={`${sel.title} círculo`} 
                    className={`max-h-full max-w-full object-contain ${!sel.invitationOnly ? 'group-hover:scale-105 transition-transform' : ''}`}
                    style={sel.invitationOnly ? { filter: 'blur(8px)' } : {}}
                  />
                  {sel.invitationOnly && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="bg-black/70 backdrop-blur-sm px-6 py-3 rounded-xl border-2 border-white/30">
                        <div className="text-white text-xl font-bold flex items-center gap-2">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                          Solo con invitación
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                {!sel.invitationOnly && <p className="text-xs text-center text-muted-foreground mt-2">Click para ampliar</p>}
              </div>

              {/* División de suites */}
              <div className="bg-card border rounded-2xl p-6 shadow-lg max-w-6xl mx-auto mb-6">
                <button
                  onClick={() => setShowDivision(!showDivision)}
                  className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-3"
                >
                  {showDivision ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  {showDivision ? 'Ocultar' : 'Mostrar'} división de suites
                </button>
                <AnimatePresence>
                  {showDivision && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div 
                        onClick={() => !sel.invitationOnly && setZoomImage(sel.images?.division)}
                        className={`h-[240px] bg-accent/20 rounded-xl flex items-center justify-center border relative ${!sel.invitationOnly ? 'cursor-pointer hover:bg-accent/30 transition-colors group' : ''}`}
                      >
                        <img 
                          src={sel.images?.division} 
                          alt={`División ${sel.title}`} 
                          className={`max-h-full max-w-full object-contain ${!sel.invitationOnly ? 'group-hover:scale-105 transition-transform' : ''}`}
                          style={sel.invitationOnly ? { filter: 'blur(8px)' } : {}}
                        />
                        {sel.invitationOnly && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="bg-black/70 backdrop-blur-sm px-6 py-3 rounded-xl border-2 border-white/30">
                              <div className="text-white text-xl font-bold flex items-center gap-2">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                                Solo con invitación
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      {!sel.invitationOnly && <p className="text-xs text-center text-muted-foreground mt-2">Click para ampliar</p>}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Beneficios del brazalete */}
              <div className="bg-card border rounded-2xl p-6 shadow-lg max-w-6xl mx-auto">
                {!sel.invitationOnly ? (
                  <div className="border-2 border-dashed rounded-xl p-4">
                    <div className="flex justify-between items-center gap-4 mb-3">
                      <div>
                        <div className="font-bold">Beneficios del Brazalete</div>
                        <div className="text-muted-foreground text-xs">Detalles exclusivos para socios activos</div>
                      </div>
                    </div>
                    <div className="bg-accent/30 border rounded-lg p-4 whitespace-pre-wrap leading-relaxed text-sm">
                      {benefitsText}
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed rounded-xl p-4 bg-accent/20">
                    <div className="flex items-center justify-center gap-3 py-8">
                      <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      <div className="text-center">
                        <div className="font-bold text-lg mb-1">Beneficios Exclusivos</div>
                        <div className="text-muted-foreground text-sm">Información reservada para socios selectos</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modal de Zoom */}
        <AnimatePresence>
          {zoomImage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setZoomImage(null)}
              className="fixed inset-0 bg-white/95 z-50 flex items-center justify-center p-4 cursor-zoom-out"
            >
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.8 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-7xl max-h-[90vh] cursor-auto"
              >
                <button
                  onClick={() => setZoomImage(null)}
                  className="absolute -top-12 right-0 text-foreground hover:text-muted-foreground transition-colors"
                >
                  <span className="text-4xl">&times;</span>
                </button>
                <img 
                  src={zoomImage} 
                  alt="Zoom" 
                  className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
                />
                <p className="text-foreground text-center mt-4 text-sm">Usa la rueda del mouse para hacer zoom • Click fuera para cerrar</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modal de Autorización */}
        <Dialog open={showAuthModal} onOpenChange={setShowAuthModal}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <div className="flex justify-center mb-4">
                <img 
                  src="/assets/logos/logo-mdc-principal.png" 
                  alt="México Destination Club" 
                  className="h-16"
                />
              </div>
              <DialogTitle className="text-center text-2xl">
                Autorización requerida
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAuthSubmit} className="space-y-6">
              <div className="space-y-2">
                <label htmlFor="folio" className="text-sm font-medium text-center block">
                  Ingresa el folio de tu carta de incentivos
                </label>
                <Input
                  id="folio"
                  type="password"
                  maxLength={6}
                  value={folio}
                  onChange={(e) => setFolio(e.target.value.replace(/\D/g, ''))}
                  placeholder="● ● ● ● ● ●"
                  className="text-center text-2xl tracking-widest"
                  disabled={isValidating}
                />
                <p className="text-xs text-muted-foreground text-center">
                  Ingresa 6 dígitos numéricos
                </p>
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={folio.length !== 6 || isValidating}
              >
                {isValidating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Validando...
                  </>
                ) : (
                  'Desbloquear beneficios'
                )}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
