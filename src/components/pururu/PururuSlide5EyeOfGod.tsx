import React from 'react';
import { motion } from 'framer-motion';
import logoMDC from '@/assets/logo-mdc-principal.png';
import logoPururu from '@/assets/logo-pururu.png';

type PururuLanguage = 'es' | 'en';

interface PururuSlide5Props {
  language: PururuLanguage;
  onLanguageChange: (lang: PururuLanguage) => void;
}

const content = {
  es: {
    title: "Eye of God – Control total del tiempo en la sala",
    subtitle: "De vender a ciegas, a ver las 50 mesas en tiempo real y decidir al instante.",
    panelTitle: "Vista general del panel Eye of God",
    panelText: "Eye of God es el módulo que pone ojos en toda la operación de ventas. Desde un solo dashboard gerencial se ve qué pasa en cada mesa, cuánto tiempo lleva cada etapa y dónde están los liners.",
    gridTitle: "Matriz de mesas · 50 mesas en tiempo real",
    legendGreen: "Verde: tiempo dentro de parámetros.",
    legendYellow: "Amarillo: se está alargando.",
    legendRed: "Rojo: riesgo de pérdida de 'calor emocional'.",
    stageValue: "VALOR",
    stageValueDesc: "El liner construye valor con la presentación.",
    stageTools: "HERRAMIENTAS",
    stageToolsDesc: "Se usan comparadores y calculadoras.",
    stageInfoPoint: "INFO POINT",
    stageInfoPointDesc: "El closer aclara dudas clave.",
    stageTurnOver: "TURN OVER",
    stageTurnOverDesc: "Cambio de voz y autoridad.",
    stageNegotiation: "NEGOCIACIÓN",
    stageNegotiationDesc: "Números sobre la mesa.",
    stageTimeExceeded: "TIEMPO EXCEDIDO",
    queueTitle: "Control de filas de liners",
    queueQ: "Fila Q",
    queueCT: "Fila CT",
    queueNote: "Cada ficha muestra posición en la fila y a qué hosteo debe moverse el liner.",
    mainBlockTitle: "Bloque principal",
    mainBlockIntro: "Eye of God es el módulo que pone ojos en toda la operación de ventas. Desde un solo dashboard gerencial, se puede ver:",
    mainBlockItems: [
      "Qué está pasando en cada mesa.",
      "Cuánto tiempo lleva cada etapa de la negociación.",
      "En qué punto del proceso está cada tour.",
      "Dónde están los liners, en qué fila y en qué posición van."
    ],
    mainBlockConclusion: "Su objetivo es simple y crítico: que ningún minuto importante de negociación se pierda y que ninguna mesa se quede fría por mala administración de tiempos.",
    controlsTitle: "Qué controla Eye of God",
    controlsItems: [
      "Todas las mesas de venta en tiempo real (≈50 mesas simultáneas).",
      "El tiempo que tarda cada tour en llegar del hosteo a la sala.",
      "El tiempo en VALOR, HERRAMIENTAS, INFO POINT, TURN OVER y NEGOCIACIÓN.",
      "Las filas de liners (Q y CT), su posición y a qué hosteo deben moverse.",
      "Dónde se generan cuellos de botella y dónde sobran recursos."
    ],
    decisionsTitle: "Qué decisiones permite tomar",
    decisionsItems: [
      "Cambiar de closer cuando una mesa ya se alargó demasiado.",
      "Mover liners entre locaciones para evitar salas saturadas o frías.",
      "Cuidar que el tour no se coma la negociación por mala administración del tiempo.",
      "Asegurar que el prospecto llegue a la negociación con la emoción alta y la mente clara."
    ],
    footer: "Eye of God convierte el tiempo —el recurso más caro de la sala— en un dato visible y accionable. Menos improvisación, más decisiones al instante, más mesas que llegan calientes a la negociación.",
    badge: "Diapositiva 5 · Eye of God"
  },
  en: {
    title: "Eye of God – Full time control of the sales floor",
    subtitle: "From selling blind, to seeing all 50 tables in real time and deciding instantly.",
    panelTitle: "Eye of God control room view",
    panelText: "Eye of God is the module that puts eyes on the whole sales operation. From a single management dashboard you see what happens at each table, how long every stage is taking and where liners are.",
    gridTitle: "Table matrix · 50 live tables",
    legendGreen: "Green: time within parameters.",
    legendYellow: "Yellow: getting long.",
    legendRed: "Red: risk of losing emotional heat.",
    stageValue: "VALUE",
    stageValueDesc: "Liner builds value with the presentation.",
    stageTools: "TOOLS",
    stageToolsDesc: "Comparators and calculators are used.",
    stageInfoPoint: "INFO POINT",
    stageInfoPointDesc: "Closer clears key questions.",
    stageTurnOver: "TURN OVER",
    stageTurnOverDesc: "Change of voice and authority.",
    stageNegotiation: "NEGOTIATION",
    stageNegotiationDesc: "Numbers on the table.",
    stageTimeExceeded: "TIME EXCEEDED",
    queueTitle: "Liner queue control",
    queueQ: "Q queue",
    queueCT: "CT queue",
    queueNote: "Each chip shows queue position and which hosting station the liner must move to.",
    mainBlockTitle: "Main block",
    mainBlockIntro: "Eye of God is the module that puts eyes on the whole sales operation. From a single management dashboard you can see:",
    mainBlockItems: [
      "What is happening at each table.",
      "How long each negotiation stage is taking.",
      "Where every tour is in the process.",
      "Where liners are, in which queue and in which position."
    ],
    mainBlockConclusion: "Its goal is simple and critical: no important negotiation minute is lost, and no table goes cold due to poor time management.",
    controlsTitle: "What Eye of God controls",
    controlsItems: [
      "All sales tables in real time (≈50 simultaneous tables).",
      "Time each tour takes to go from hosting to the sales room.",
      "Time in VALUE, TOOLS, INFO POINT, TURN OVER and NEGOTIATION.",
      "Q and CT liner queues, their position and hosting destination.",
      "Where bottlenecks appear and where resources are idle."
    ],
    decisionsTitle: "Decisions it allows",
    decisionsItems: [
      "Switch closers when a table has gone on for too long.",
      "Move liners between locations to avoid overheated or cold rooms.",
      "Prevent the tour from eating negotiation time.",
      "Ensure prospects reach negotiation with high emotion and a clear mind."
    ],
    footer: "Eye of God turns time —the most expensive resource on the floor— into a visible, actionable signal. Less improvisation, more instant decisions, more tables reaching negotiation still hot.",
    badge: "Slide 5 · Eye of God"
  }
};

const mesasData = [
  { id: 'M01', stage: 'value', color: 'green' },
  { id: 'M02', stage: 'tools', color: 'green' },
  { id: 'M03', stage: 'infopoint', color: 'yellow' },
  { id: 'M04', stage: 'exceeded', color: 'red' },
  ...Array(26).fill(null).map((_, i) => ({ id: `M${String(i + 5).padStart(2, '0')}`, stage: null, color: null }))
];

const queueQ = [
  { id: 'L01', location: 'México' },
  { id: 'L02', location: 'Arte' },
  { id: 'L03', location: 'México' },
  { id: 'L04', location: 'Arte' },
];

const queueCT = [
  { id: 'L10', location: 'México' },
  { id: 'L11', location: 'Arte' },
  { id: 'L12', location: 'México' },
];

export const PururuSlide5EyeOfGod: React.FC<PururuSlide5Props> = ({ language, onLanguageChange }) => {
  const t = content[language];
  const toggleLang = (e: React.MouseEvent) => {
    e.stopPropagation();
    onLanguageChange(language === 'es' ? 'en' : 'es');
  };

  const getStageLabel = (stage: string | null) => {
    if (!stage) return '';
    switch (stage) {
      case 'value': return t.stageValue;
      case 'tools': return t.stageTools;
      case 'infopoint': return t.stageInfoPoint;
      case 'exceeded': return t.stageTimeExceeded;
      default: return '';
    }
  };

  const getMesaColorClass = (color: string | null) => {
    switch (color) {
      case 'green': return 'bg-gradient-to-br from-emerald-900 to-green-500 border-green-400';
      case 'yellow': return 'bg-gradient-to-br from-amber-900 to-amber-500 border-amber-400';
      case 'red': return 'bg-gradient-to-br from-red-900 to-red-600 border-red-400';
      default: return 'bg-slate-900/90 border-slate-700';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="relative z-10 h-full w-full overflow-y-auto"
    >
      <div className="min-h-full flex flex-col p-6 md:p-8 pb-16">
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <img src={logoMDC} alt="México Destination Club" className="h-8 md:h-10 object-contain" />
          <div className="flex items-center gap-3">
            <img src={logoPururu} alt="Pururu" className="h-6 md:h-8 object-contain" />
            <button
              onClick={toggleLang}
              className="rounded-full border border-gray-500/70 bg-slate-900/90 text-gray-200 text-[10px] tracking-[0.16em] uppercase px-3 py-1 cursor-pointer hover:border-pink-500 transition-colors"
            >
              <span className={language === 'es' ? 'text-pink-500' : 'opacity-50'}>ES</span>
              {' / '}
              <span className={language === 'en' ? 'text-pink-500' : 'opacity-50'}>EN</span>
            </button>
          </div>
        </div>

        {/* Title */}
        <motion.div 
          className="mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
        >
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-white mb-2">{t.title}</h1>
          <p className="text-sm md:text-base text-gray-400 max-w-2xl">{t.subtitle}</p>
        </motion.div>

        {/* Two-column content */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Left panel - Visual dashboard (wider) */}
          <motion.div 
            className="lg:col-span-3 bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/10"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <h3 className="text-sm uppercase tracking-[0.14em] text-white mb-2 font-semibold">{t.panelTitle}</h3>
            <p className="text-xs text-gray-300 mb-4 leading-relaxed">{t.panelText}</p>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {/* Mesa Grid */}
              <div className="md:col-span-3 bg-slate-900/50 rounded-xl border border-slate-700 p-3">
                <p className="text-[10px] text-gray-400 mb-2">{t.gridTitle}</p>
                <div className="grid grid-cols-10 gap-1">
                  {mesasData.slice(0, 30).map((mesa, idx) => (
                    <div
                      key={idx}
                      className={`rounded-md p-1 text-center border ${getMesaColorClass(mesa.color)} min-h-[28px]`}
                    >
                      <span className="text-[8px] font-semibold text-white block">{mesa.id}</span>
                      {mesa.stage && (
                        <span className="text-[6px] text-white/80 block leading-tight">{getStageLabel(mesa.stage)}</span>
                      )}
                    </div>
                  ))}
                </div>

                {/* Legend */}
                <div className="flex flex-col gap-1 mt-3 text-[10px] text-gray-400">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span>{t.legendGreen}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-amber-500" />
                    <span>{t.legendYellow}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <span>{t.legendRed}</span>
                  </div>
                </div>

                {/* Stage legend */}
                <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-700 text-[10px]">
                  <div>
                    <span className="font-semibold text-white">{t.stageValue}</span>
                    <p className="text-gray-400">{t.stageValueDesc}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-white">{t.stageTools}</span>
                    <p className="text-gray-400">{t.stageToolsDesc}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-white">{t.stageInfoPoint}</span>
                    <p className="text-gray-400">{t.stageInfoPointDesc}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-white">{t.stageTurnOver}</span>
                    <p className="text-gray-400">{t.stageTurnOverDesc}</p>
                  </div>
                  <div className="col-span-2">
                    <span className="font-semibold text-white">{t.stageNegotiation}</span>
                    <p className="text-gray-400">{t.stageNegotiationDesc}</p>
                  </div>
                </div>
              </div>

              {/* Queues */}
              <div className="md:col-span-2 bg-slate-900/70 rounded-xl border border-slate-700 p-3">
                <p className="text-[10px] font-semibold text-white mb-2">{t.queueTitle}</p>
                
                <p className="text-[10px] text-gray-300 mb-1">{t.queueQ}</p>
                <div className="flex flex-wrap gap-1 mb-3">
                  {queueQ.map((liner) => (
                    <div key={liner.id} className="rounded-full px-2 py-1 bg-slate-900 border border-slate-600 text-[9px] flex items-center gap-1">
                      <span className="font-semibold text-white">{liner.id}</span>
                      <span className="text-gray-400">{liner.location}</span>
                    </div>
                  ))}
                </div>

                <p className="text-[10px] text-gray-300 mb-1">{t.queueCT}</p>
                <div className="flex flex-wrap gap-1 mb-3">
                  {queueCT.map((liner) => (
                    <div key={liner.id} className="rounded-full px-2 py-1 bg-slate-900 border border-slate-600 text-[9px] flex items-center gap-1">
                      <span className="font-semibold text-white">{liner.id}</span>
                      <span className="text-gray-400">{liner.location}</span>
                    </div>
                  ))}
                </div>

                <p className="text-[9px] text-gray-400 mt-2">{t.queueNote}</p>
              </div>
            </div>
          </motion.div>

          {/* Right panel - Text content */}
          <motion.div 
            className="lg:col-span-2 bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/10"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            <div className="space-y-4 text-xs text-gray-300">
              <div>
                <h3 className="text-sm uppercase tracking-[0.14em] text-white mb-2 font-semibold">{t.mainBlockTitle}</h3>
                <p className="mb-2">{t.mainBlockIntro}</p>
                <ul className="space-y-1">
                  {t.mainBlockItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-500">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2">{t.mainBlockConclusion}</p>
              </div>

              <div>
                <h3 className="text-sm uppercase tracking-[0.14em] text-white mb-2 font-semibold">{t.controlsTitle}</h3>
                <ul className="space-y-1">
                  {t.controlsItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-500">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm uppercase tracking-[0.14em] text-white mb-2 font-semibold">{t.decisionsTitle}</h3>
                <ul className="space-y-1">
                  {t.decisionsItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-500">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div 
          className="mt-6 pt-4 border-t border-gray-700/50 flex justify-between items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          <span className="text-xs text-gray-400 max-w-3xl">{t.footer}</span>
          <span className="text-[10px] uppercase tracking-[0.18em] px-3 py-1 rounded-full border border-gray-500/60 text-gray-400">
            {t.badge}
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
};
