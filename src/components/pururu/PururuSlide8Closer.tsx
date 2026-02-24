import { motion } from 'framer-motion';
import logoPururu from '@/assets/logo-pururu.png';
import logoMDC from '@/assets/logo-mdc-principal.png';

type PururuLanguage = 'es' | 'en';

interface PururuSlide8Props {
  language: PururuLanguage;
  onLanguageChange: (lang: PururuLanguage) => void;
}

const content = {
  es: {
    title: 'Herramientas del Closer · Manager de 4 mesas y 3 caminos',
    subtitle: 'Un solo panel para que el closer maneje hasta cuatro familias a la vez, use las herramientas correctas y lleve al prospecto a uno de tres caminos claros de decisión.',
    panelTitle: 'Vista del Manager · 4 mesas en paralelo',
    pathsTitle: 'Los tres caminos de decisión del prospecto',
    path1Title: '1 · No comprar',
    path1Desc: 'Seguir viajando como huésped y pagar más por lo mismo.',
    path2Title: '2 · Membresía de entrada',
    path2Desc: 'Proteger parte del gasto vacacional con una opción accesible.',
    path3Title: '3 · Membresía de alto valor',
    path3Desc: 'Capitalizar el gasto completo con beneficios y brazalete premium.',
    braceletsNote: 'Visualmente, cada camino se presenta con KPIs grandes y brazaletes (dorado / negro) para que el cerebro lea la decisión más fácil.',
    whatSolvesTitle: 'Qué resuelve esta herramienta para el Closer',
    whatSolves: [
      'Centraliza las principales herramientas de valor: Socio vs No socio, X365, RCI, calculadora vacacional y comparador de dos membresías.',
      'Permite manejar hasta cuatro mesas a la vez, con gasto vacacional, familia y liner visibles en una sola pantalla.',
      'Conecta directamente con la información del Survey: destinos, presupuesto y motivaciones.',
      'Presenta siempre los tres caminos de decisión de forma clara y visual, evitando explicaciones confusas.',
      'Reduce la carga cognitiva del closer: menos cálculo manual, más conversación estratégica con el prospecto.'
    ],
    valueTitle: 'Valor para MDC',
    value: [
      'Estandariza la forma de presentar números y opciones en toda la sala.',
      'Asegura que cada familia vea con claridad el costo de no comprar vs. comprar una membresía.',
      'Facilita que el cierre sea más rápido, más visual y más replicable entre closers.',
      'Prepara la información para la propuesta final y para los análisis de NeuroData.'
    ],
    conclusion: 'El Manager Tool convierte al closer en un estratega: cuatro mesas controladas, tres caminos claros y todas las herramientas en un solo lugar.',
    badge: 'Slide 8 · Closer & Manager'
  },
  en: {
    title: 'Closer tools · 4-table manager and 3 clear paths',
    subtitle: 'A single panel where the closer handles up to four families at once, uses the right tools and drives the prospect into one of three clear decision paths.',
    panelTitle: 'Manager view · 4 tables in parallel',
    pathsTitle: 'The three decision paths for the prospect',
    path1Title: '1 · Don\'t buy',
    path1Desc: 'Keep traveling as a guest and pay more for the same.',
    path2Title: '2 · Entry membership',
    path2Desc: 'Protect part of the vacation spend with an accessible option.',
    path3Title: '3 · High-value membership',
    path3Desc: 'Capitalize the full spend with benefits and a premium bracelet.',
    braceletsNote: 'Visually, each path is shown with large KPIs and bracelets (gold / black) so the brain can read the decision more easily.',
    whatSolvesTitle: 'What this tool solves for the closer',
    whatSolves: [
      'Centralizes all key value tools: Member vs Non-member, X365, RCI, vacation calculator and two-membership comparator.',
      'Lets the closer handle up to four tables at once, with vacation spend, family name and liner in a single view.',
      'Connects directly with Survey information: destinations, budget and motivations.',
      'Always presents the three decision paths clearly and visually, avoiding confusing explanations.',
      'Reduces cognitive load for the closer: less manual calculation, more strategic conversation with the prospect.'
    ],
    valueTitle: 'Value for MDC',
    value: [
      'Standardizes how numbers and options are presented across the room.',
      'Ensures every family clearly sees the cost of not buying vs. buying a membership.',
      'Makes closing faster, more visual and easier to replicate across closers.',
      'Prepares information for the final proposal and NeuroData analytics.'
    ],
    conclusion: 'The Manager Tool turns the closer into a strategist: four tables controlled, three clear paths and all tools in one place.',
    badge: 'Slide 8 · Closer & Manager'
  }
};

const mesas = [
  { id: 'M12', family: 'López', status: 'Activa', statusColor: 'green', budget: '$8,000 USD/año', liner: 'García', tools: ['Socio vs No socio', 'X365', 'RCI'] },
  { id: 'M27', family: 'Smith', status: 'Herramientas', statusColor: 'blue', budget: '$12,000 USD/año', liner: 'Rodríguez', tools: ['RCI', 'Signature', 'Calculadora'] },
  { id: 'M33', family: 'Pérez', status: 'Propuesta', statusColor: 'gold', budget: '$6,000 USD/año', liner: 'Martínez', tools: ['2 Membresías', '3 caminos'] },
  { id: 'M41', family: 'Hernández', status: 'En espera', statusColor: 'gray', budget: '$10,500 USD/año', liner: 'Gómez', tools: ['Pre-cálculo'] }
];

const PururuSlide8Closer = ({ language, onLanguageChange }: PururuSlide8Props) => {
  const t = content[language];

  const toggleLang = (e: React.MouseEvent) => {
    e.stopPropagation();
    onLanguageChange(language === 'es' ? 'en' : 'es');
  };

  const getStatusStyles = (color: string) => {
    switch (color) {
      case 'green': return 'border-emerald-500/70 text-emerald-300';
      case 'blue': return 'border-blue-500/70 text-blue-300';
      case 'gold': return 'border-amber-400/70 text-amber-300';
      default: return 'border-slate-400/70 text-slate-300';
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
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left panel - Manager View */}
          <motion.div 
            className="bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/10"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <h3 className="text-sm uppercase tracking-[0.14em] text-white mb-3 font-semibold">{t.panelTitle}</h3>
            
            {/* 4 Mesa Grid */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              {mesas.map((mesa, idx) => (
                <div key={idx} className="bg-slate-900/70 rounded-lg border border-slate-700 p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-300">Mesa {mesa.id} · {mesa.family}</span>
                    <span className={`text-[9px] tracking-wider uppercase px-2 py-0.5 rounded-full border ${getStatusStyles(mesa.statusColor)}`}>
                      {mesa.status}
                    </span>
                  </div>
                  <div className="space-y-1 text-[10px] text-gray-400">
                    <div className="flex justify-between">
                      <span>{language === 'es' ? 'Gasto:' : 'Spend:'}</span>
                      <span className="text-gray-300">{mesa.budget}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Liner:</span>
                      <span className="text-gray-300">{mesa.liner}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {mesa.tools.map((tool, tidx) => (
                      <span key={tidx} className="text-[8px] px-1.5 py-0.5 rounded-full bg-slate-800 border border-slate-600 text-gray-400">
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* 3 Paths */}
            <h4 className="text-xs uppercase tracking-[0.12em] text-gray-400 mb-2">{t.pathsTitle}</h4>
            <div className="grid grid-cols-3 gap-2 mb-3">
              <div className="bg-slate-900/70 rounded-lg border border-slate-600 p-2">
                <p className="text-[10px] font-semibold text-gray-200 mb-1">{t.path1Title}</p>
                <p className="text-[9px] text-gray-400 leading-relaxed">{t.path1Desc}</p>
              </div>
              <div className="bg-emerald-900/40 rounded-lg border border-emerald-500/50 p-2">
                <p className="text-[10px] font-semibold text-emerald-200 mb-1">{t.path2Title}</p>
                <p className="text-[9px] text-emerald-300/80 leading-relaxed">{t.path2Desc}</p>
              </div>
              <div className="bg-cyan-900/40 rounded-lg border border-cyan-500/50 p-2">
                <p className="text-[10px] font-semibold text-cyan-200 mb-1">{t.path3Title}</p>
                <p className="text-[9px] text-cyan-300/80 leading-relaxed">{t.path3Desc}</p>
              </div>
            </div>
            <p className="text-[10px] text-gray-400 leading-relaxed">{t.braceletsNote}</p>
          </motion.div>

          {/* Right panel - Text Content */}
          <motion.div 
            className="bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/10"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            <div className="space-y-5">
              {/* What Solves */}
              <div>
                <h3 className="text-sm uppercase tracking-[0.14em] text-white mb-3 font-semibold">{t.whatSolvesTitle}</h3>
                <ul className="space-y-2">
                  {t.whatSolves.map((item, idx) => (
                    <li key={idx} className="text-xs text-gray-300 leading-relaxed flex gap-2">
                      <span className="text-cyan-400">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Value for MDC */}
              <div>
                <h3 className="text-sm uppercase tracking-[0.14em] text-white mb-3 font-semibold">{t.valueTitle}</h3>
                <ul className="space-y-2">
                  {t.value.map((item, idx) => (
                    <li key={idx} className="text-xs text-gray-300 leading-relaxed flex gap-2">
                      <span className="text-emerald-400">•</span>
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
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          className="flex justify-between items-center mt-5 text-xs text-gray-500"
        >
          <p className="max-w-2xl italic">{t.conclusion}</p>
          <span className="px-3 py-1 rounded-full bg-black/60 border border-white/10 text-gray-400 whitespace-nowrap">
            {t.badge}
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default PururuSlide8Closer;
