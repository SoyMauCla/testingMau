import { motion } from 'framer-motion';
import logoPururu from '@/assets/logo-pururu.png';
import logoMDC from '@/assets/logo-mdc-principal.png';

type PururuLanguage = 'es' | 'en';

interface PururuSlide9Props {
  language: PururuLanguage;
  onLanguageChange: (lang: PururuLanguage) => void;
}

const content = {
  es: {
    title: 'The Academy · Conocimiento unificado y medible',
    subtitle: 'Un solo lugar donde liners, closers, Exits y MiniBack acceden al producto, procesos, neuroventas y actualizaciones en tiempo real, con exámenes cortos y gamificación.',
    panelTitle: 'Vista general de The Academy',
    modules: [
      {
        name: 'Manual del producto MDC',
        tag: 'Core',
        items: ['Beneficios, brazaletes, niveles, reglas y ejemplos.', 'Siempre actualizado en un solo lugar.'],
        progress: 72
      },
      {
        name: 'Pasos MDC & Neuroventas',
        tag: 'Playhouse',
        items: ['Guías por etapa: hosteo, valor, herramientas, cierre.', 'Frases, ritmos y micro-hábitos recomendados.'],
        progress: 0
      }
    ],
    shortCards: [
      { title: 'EarthCheck & sustentabilidad', desc: 'Contenido oficial listo para usar en la presentación, sin buscar en WhatsApp.' },
      { title: 'Mapas y herramientas clave', desc: 'Acceso directo a mapas, RCI, X365, videos y comparadores.' },
      { title: 'Exámenes cortos y gamificación', desc: 'Quizzes de 5–7 preguntas para validar conocimiento de forma ligera y divertida.' },
      { title: 'Métricas de formación', desc: 'Quién estudia qué, en qué se atoran y qué temas requieren más training.' }
    ],
    whatSolves: 'Qué resuelve The Academy',
    solvesList: [
      'Reemplaza manuales dispersos, PDFs sueltos y mensajes de WhatsApp por una sola fuente de verdad.',
      'Entrega el mismo contenido a liners, closers, Exits y MiniBack, con acceso inmediato desde cualquier dispositivo.',
      'Permite que los nuevos ingresos se formen más rápido, con rutas claras y contenido priorizado.',
      'Incluye exámenes cortos y elementos de juego para que aprender el producto sea ligero y repetible.',
      'Asegura que cada actualización (precios, reglas, beneficios) se refleje en toda la sala al mismo tiempo.'
    ],
    valueTitle: 'Valor para MDC',
    valueList: [
      'Estandarización real del discurso: todos hablan desde el mismo contenido.',
      'Mejor gobernanza: menos versiones del "verdadero" manual y menos ruido operativo.',
      'Datos de formación que alimentan NeuroData: qué temas dominan y dónde hay oportunidades.',
      'Soporte directo al performance: lo que se enseña en The Academy se refleja en la sala.'
    ],
    footer: 'The Academy convierte el conocimiento en un activo vivo: siempre actualizado, medible y directamente conectado con la venta.',
    badge: 'Slide 9 · The Academy'
  },
  en: {
    title: 'The Academy · Unified and measurable knowledge',
    subtitle: 'A single place where liners, closers, Exits and MiniBack access product, processes, neuro-sales and updates in real time, with short tests and gamification.',
    panelTitle: 'The Academy main view',
    modules: [
      {
        name: 'MDC product manual',
        tag: 'Core',
        items: ['Benefits, bracelets, levels, rules and examples.', 'Always updated in a single source.'],
        progress: 72
      },
      {
        name: 'MDC steps & neuro-sales',
        tag: 'Playhouse',
        items: ['Stage guides: hosting, value, tools, closing.', 'Recommended phrases, rhythm and micro-habits.'],
        progress: 0
      }
    ],
    shortCards: [
      { title: 'EarthCheck & sustainability', desc: 'Official content ready to use in the presentation, no more searching in WhatsApp.' },
      { title: 'Maps and key tools', desc: 'Direct access to maps, RCI, X365, videos and comparators.' },
      { title: 'Short tests and gamification', desc: '5–7 question quizzes to validate knowledge in a light and fun way.' },
      { title: 'Training metrics', desc: 'Who studies what, where they get stuck and which topics need more training.' }
    ],
    whatSolves: 'What The Academy solves',
    solvesList: [
      'Replaces scattered manuals, loose PDFs and WhatsApp messages with a single source of truth.',
      'Delivers the same content to liners, closers, Exits and MiniBack, with instant access from any device.',
      'Helps new hires ramp up faster, with clear paths and prioritized content.',
      'Includes short quizzes and game elements so learning the product is light and repeatable.',
      'Ensures every update (prices, rules, benefits) appears across the room at the same time.'
    ],
    valueTitle: 'Value for MDC',
    valueList: [
      'Real standardization of the message: everyone speaks from the same content.',
      'Better governance: fewer "versions" of the true manual and less operational noise.',
      'Training data feeding NeuroData: what topics are mastered and where there are opportunities.',
      'Direct support to performance: what is taught in The Academy is reflected in the room.'
    ],
    footer: 'The Academy turns knowledge into a living asset: always updated, measurable and directly connected to sales.',
    badge: 'Slide 9 · The Academy'
  }
};

const PururuSlide9Academy = ({ language, onLanguageChange }: PururuSlide9Props) => {
  const t = content[language];

  const toggleLang = (e: React.MouseEvent) => {
    e.stopPropagation();
    onLanguageChange(language === 'es' ? 'en' : 'es');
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
          {/* Left panel - Academy Mockup */}
          <motion.div 
            className="bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/10"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <h3 className="text-sm uppercase tracking-[0.14em] text-white mb-4 font-semibold">{t.panelTitle}</h3>
            
            {/* Pills Header */}
            <div className="flex justify-between items-center mb-4">
              <div className="flex gap-2">
                <span className="px-2 py-0.5 rounded-full border border-pink-500/60 text-pink-400 text-[10px] uppercase tracking-wider">MDC Product</span>
                <span className="px-2 py-0.5 rounded-full border border-emerald-500/60 text-emerald-400 text-[10px] uppercase tracking-wider">Training</span>
              </div>
              <span className="px-2 py-0.5 rounded-full border border-yellow-500/60 text-yellow-400 text-[10px] uppercase tracking-wider">Quizzes</span>
            </div>

            {/* Module Cards */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              {t.modules.map((mod, idx) => (
                <div key={idx} className="bg-slate-900/70 rounded-lg border border-slate-700 p-3">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold text-white">{mod.name}</span>
                    <span className="px-1.5 py-0.5 rounded-full bg-slate-800 border border-slate-600 text-[9px] text-gray-400">{mod.tag}</span>
                  </div>
                  <div className="text-[10px] text-gray-400 space-y-1 mb-2">
                    {mod.items.map((item, i) => (
                      <p key={i}>• {item}</p>
                    ))}
                  </div>
                  {mod.progress > 0 && (
                    <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-emerald-500 to-green-400 rounded-full"
                        style={{ width: `${mod.progress}%` }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Short Cards */}
            <div className="grid grid-cols-2 gap-2">
              {t.shortCards.map((card, idx) => (
                <div key={idx} className="bg-slate-900/70 rounded-lg border border-slate-700 p-2.5">
                  <p className="text-[10px] font-semibold text-white mb-1">{card.title}</p>
                  <p className="text-[9px] text-gray-400 leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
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
                <h3 className="text-sm uppercase tracking-[0.14em] text-white mb-3 font-semibold">{t.whatSolves}</h3>
                <ul className="space-y-2">
                  {t.solvesList.map((item, idx) => (
                    <li key={idx} className="text-xs text-gray-300 leading-relaxed flex gap-2">
                      <span className="text-emerald-400">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Value for MDC */}
              <div>
                <h3 className="text-sm uppercase tracking-[0.14em] text-white mb-3 font-semibold">{t.valueTitle}</h3>
                <ul className="space-y-2">
                  {t.valueList.map((item, idx) => (
                    <li key={idx} className="text-xs text-gray-300 leading-relaxed flex gap-2">
                      <span className="text-cyan-400">•</span>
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
          <p className="max-w-2xl italic">{t.footer}</p>
          <span className="px-3 py-1 rounded-full bg-black/60 border border-white/10 text-gray-400 whitespace-nowrap">
            {t.badge}
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default PururuSlide9Academy;
