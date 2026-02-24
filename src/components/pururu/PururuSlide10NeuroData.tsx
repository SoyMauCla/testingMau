import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { X } from 'lucide-react';
import logoPururu from '@/assets/logo-pururu.png';
import logoMDC from '@/assets/logo-mdc-principal.png';

type PururuLanguage = 'es' | 'en';

interface PururuSlide10Props {
  language: PururuLanguage;
  onLanguageChange: (lang: PururuLanguage) => void;
}

const content = {
  es: {
    title: 'NeuroData – De operación diaria a',
    titleHighlight: 'inteligencia ejecutiva',
    subtitle: 'Pururu convierte cada tour, cada encuesta y cada movimiento en datos estructurados que permiten entender mejor el mercado, la operación y el potencial de MDC.',
    chips: [
      { label: 'Unifica', desc: 'survey, sala, exits y minibacks' },
      { label: 'Hace visible', desc: 'tiempos, razones y desempeño' },
      { label: 'Prepara', desc: 'el primer Neuro-Operational Brain' }
    ],
    modulesTitle: 'Módulos que alimentan NeuroData',
    differenceTitle: 'Qué hace diferente a NeuroData',
    differenceIntro: 'Antes, la información se perdía en papeles, chats y memoria humana. Hoy, cada tour genera datos comparables, accionables y visibles en tiempo real.',
    differenceList: [
      'Une lo emocional, lo operativo y lo financiero en un mismo sistema.',
      'Permite ver qué funciona, dónde se rompe y quién está sobresaliendo.',
      'Da claridad sobre in-house vs out-house, idiomas, perfiles y tiempos.',
      'Prepara a MDC para entrenar, decidir y crecer con base en evidencia.'
    ],
    conclusion: 'NeuroData convierte la operación diaria de MDC en el primer',
    conclusionHighlight: 'Neuro-Operational Brain',
    conclusionEnd: 'del sector.',
    badge: 'Slide 10 · NeuroData'
  },
  en: {
    title: 'NeuroData – From daily operation to',
    titleHighlight: 'executive intelligence',
    subtitle: 'Pururu turns every tour, survey and movement into structured data that helps MDC understand its market, operation and growth potential.',
    chips: [
      { label: 'Unifies', desc: 'survey, room, exits and minibacks' },
      { label: 'Makes visible', desc: 'timing, reasons and performance' },
      { label: 'Prepares', desc: 'the first Neuro-Operational Brain' }
    ],
    modulesTitle: 'Modules feeding NeuroData',
    differenceTitle: 'What makes NeuroData different',
    differenceIntro: 'Previously, information got lost in paper, chats and individual memory. Now, every tour generates comparable, actionable and real-time data.',
    differenceList: [
      'Connects emotional, operational and financial layers in one system.',
      'Shows what works, where things break and who is performing best.',
      'Clarifies in-house vs out-house, languages, profiles and timings.',
      'Prepares MDC to train, decide and grow based on real evidence.'
    ],
    conclusion: 'NeuroData turns MDC\'s daily operation into the first sector-wide',
    conclusionHighlight: 'Neuro-Operational Brain',
    conclusionEnd: '.',
    badge: 'Slide 10 · NeuroData'
  }
};

const modules = [
  { id: 'survey', label: 'Survey', tagEs: 'Perfil y motivaciones', tagEn: 'Profile & motivations', color: 'green' },
  { id: 'presentation', label: 'Presentación PURURU', tagEs: 'Flujo cognitivo', tagEn: 'Cognitive flow', color: 'default' },
  { id: 'eye', label: 'Eye of God', tagEs: 'Tiempo y movimiento', tagEn: 'Time & movement', color: 'blue' },
  { id: 'closer', label: 'Encuesta Closer', tagEs: 'Desempeño', tagEn: 'Performance', color: 'default' },
  { id: 'exits', label: 'Exits', tagEs: 'Segunda lectura', tagEn: 'Second reading', color: 'default' },
  { id: 'miniback', label: 'MiniBack', tagEs: 'Recuperación', tagEn: 'Recovery', color: 'default' },
  { id: 'manager', label: 'Manager Tool', tagEs: '4 mesas', tagEn: '4 tables', color: 'default' },
  { id: 'academy', label: 'The Academy', tagEs: 'Capacitación', tagEn: 'Training', color: 'default' },
  { id: 'kpis', label: 'KPIs Clave', tagEs: 'Preguntas de negocio', tagEn: 'Business questions', color: 'gold' },
  { id: 'future', label: 'Evolución', tagEs: 'Modelos futuros', tagEn: 'Future models', color: 'default' }
];

const modalContent = {
  es: {
    survey: {
      title: 'Survey – Perfil emocional y racional',
      intro: 'El Survey será la puerta de entrada digital: puede llenarlo el prospecto o el liner. Reúne la primera fotografía completa de la pareja:',
      list: [
        'Gasto vacacional, destinos, frecuencia y motivos de viaje.',
        'Motivaciones, miedos y aspiraciones clave.',
        'Numerología aplicada para frases que motivan y desmotivan.',
        'Idioma, origen del tour y contexto del viaje.'
      ],
      outro: 'Todo llega estructurado al sistema, listo para que liner y closer trabajen con claridad.'
    },
    presentation: {
      title: 'Presentación PURURU – Núcleo cognitivo de la venta',
      intro: 'La presentación organiza visualmente toda la historia de MDC: herramientas, videos, comparadores y rutas de decisión.',
      list: [
        'Estandariza el discurso, pero permite flexibilidad por familia.',
        'Hace que liner y closer vean lo mismo, en el mismo orden.',
        'Reduce tiempos muertos buscando materiales sueltos.',
        'Aumenta comprensión y percepción de valor en los prospectos.'
      ]
    },
    eye: {
      title: 'Eye of God – Tiempo y movimiento en la sala',
      intro: 'Eye of God controla la variable más crítica de la industria: el tiempo. Desde un solo panel gerencial se ven las ≈50 mesas en vivo:',
      list: [
        'Etapa de cada tour: VALOR, HERRAMIENTAS, INFO POINT, TURN OVER, NEGOCIACIÓN.',
        'Cuánto tarda cada fase y dónde se están alargando los tours.',
        'Fila Q y CT de liners, locaciones de hosteo y movimientos necesarios.',
        'Semáforo por mesa para decidir cambios de closer y movimientos de equipo.'
      ],
      outro: 'Convierte el tiempo en un dato visible, no en una intuición.'
    },
    closer: {
      title: 'Encuesta de Closer – Percepción del equipo',
      intro: 'La encuesta de closer la llenan los liners para medir cómo está siendo percibido cada closer dentro de la sala:',
      list: [
        'Si llega rápido a las mesas y respeta tiempos.',
        'Si explica con claridad tarifas, beneficios y caminos.',
        'Si cuida la experiencia del prospecto.',
        'Qué closers necesitan coaching inmediato.'
      ]
    },
    exits: {
      title: 'Exits – Segunda lectura y radiografía de la sala',
      intro: 'El exit toma al prospecto después de que la línea no logró la venta. Nuestro sistema analiza:',
      list: [
        'Razones reales de no compra.',
        'Dónde se quedó corta la línea (explicación, tarifas, claridad de valor).',
        'Quién vendió en exit, qué membresía y por qué.',
        'Diferencias entre in-house y out-house.',
        'Percepción final del proceso completo.'
      ]
    },
    miniback: {
      title: 'MiniBack – Recuperación y segundas oportunidades',
      intro: 'Cuando no hubo membresía, MiniBack permite rescatar valor con paquetes vacacionales de 3 y 4 noches, y mantener al prospecto dentro del ecosistema.',
      list: [
        'Cuántos paquetes se venden al día.',
        'Si provienen de tours in-house u out-house.',
        'Idioma de la venta y tipo de paquete contratado.',
        'Cuántas segundas oportunidades reales se están generando.'
      ]
    },
    manager: {
      title: 'Manager Tool – 4 mesas, 3 caminos, una vista',
      intro: 'Herramienta pensada para el closer: permite manejar hasta cuatro mesas al mismo tiempo con comparadores, cotizaciones y rutas de decisión muy visuales.',
      list: [
        'Compara venir como socio vs no socio vs mercado abierto.',
        'Integra X365, RCI y otras herramientas en una sola vista.',
        'Simula escenarios de pagos, plazos y tipos de membresía.',
        'Presenta los tres caminos del prospecto como grandes KPIs visuales.'
      ]
    },
    academy: {
      title: 'The Academy – Conocimiento vivo, medible y divertido',
      intro: 'The Academy concentra manuales, información del producto, Earthcheck, pasos MDC y micro-exámenes que gamifican el aprendizaje.',
      list: [
        'Toda la información en un solo lugar, siempre actualizada.',
        'Menos dependencia de chats y documentos sueltos.',
        'Mejor gobernanza del conocimiento.',
        'Base para entrenamientos personalizados según resultados.'
      ]
    },
    kpis: {
      title: 'KPIs y preguntas que hoy podemos responder',
      list: [
        '¿Quién vende más y por qué (perfil, idioma, locación, tiempos)?',
        '¿Qué razones de no compra son realmente frecuentes y evitables?',
        '¿Qué tipo de pareja compra más y en qué condiciones?',
        '¿Qué impacto tienen los tiempos muertos en la conversión?',
        '¿Cuántas ventas se rescatan en Exit y cuántas en MiniBack?',
        '¿Qué entrenamiento necesita cada persona y cada sala?'
      ]
    },
    future: {
      title: 'Evolución – Hacia un Neuro-Operational Brain completo',
      intro: 'Con la base de datos que se está construyendo, MDC podrá avanzar hacia:',
      list: [
        'Modelos predictivos de cierre por perfil y configuración del tour.',
        'Alertas tempranas de riesgo en tiempo real (tiempo, discurso, calor emocional).',
        'Simuladores de impacto al cambiar tiempos, equipos o rutas de presentación.',
        'Entrenamientos inteligentes enfocados en el mayor retorno por minuto invertido.'
      ]
    }
  },
  en: {
    survey: {
      title: 'Survey – Emotional and rational profile',
      intro: 'The digital Survey can be filled by the prospect or the liner. It builds the first complete picture of the couple:',
      list: [
        'Vacation spend, destinations, frequency and reasons to travel.',
        'Key motivations, fears and aspirations.',
        'Numerology-based phrases that motivate or demotivate.',
        'Language, tour origin and travel context.'
      ],
      outro: 'Everything arrives structured, ready for liner and closer to work with clarity.'
    },
    presentation: {
      title: 'PURURU Presentation – Cognitive core of the sale',
      intro: 'The presentation visually organizes MDC\'s full story: tools, videos, comparators and decision paths.',
      list: [
        'Standardizes the script while keeping flexibility per family.',
        'Makes liner and closer see the same content in the same order.',
        'Reduces dead time searching for scattered materials.',
        'Increases understanding and perceived value for prospects.'
      ]
    },
    eye: {
      title: 'Eye of God – Time and movement in the sales room',
      intro: 'Eye of God controls the most critical variable in the industry: time. From a single management dashboard, ≈50 tables are visible live:',
      list: [
        'Tour stage: VALUE, TOOLS, INFO POINT, TURN OVER, NEGOTIATION.',
        'How long each phase takes and where tours are getting too long.',
        'Q and CT liner queues, host locations and required movements.',
        'Traffic-light per table to decide closer changes and team moves.'
      ],
      outro: 'It turns time into a visible, actionable data point.'
    },
    closer: {
      title: 'Closer Survey – Team perception',
      intro: 'Liners fill the closer survey to measure how each closer is perceived:',
      list: [
        'Whether they arrive quickly to their tables and respect timings.',
        'If they explain rates, benefits and paths clearly.',
        'If they protect the overall experience.',
        'Which closers need immediate coaching.'
      ]
    },
    exits: {
      title: 'Exits – Second reading and full room X-ray',
      intro: 'Exit steps in after the main line doesn\'t close the sale. The system analyzes:',
      list: [
        'Real reasons for not buying.',
        'Where the line fell short (explanation, rates, value clarity).',
        'Who sold in exit, which membership and why.',
        'Differences between in-house and out-house.',
        'Prospect\'s final perception of the whole process.'
      ]
    },
    miniback: {
      title: 'MiniBack – Recovery and second chances',
      intro: 'When there is no membership sale, MiniBack rescues value with 3–4 night vacation packages and keeps the prospect within the ecosystem.',
      list: [
        'How many packages are sold per day.',
        'If they come from in-house or out-house tours.',
        'Language of the sale and package type.',
        'How many real second chances are being created.'
      ]
    },
    manager: {
      title: 'Manager Tool – 4 tables, 3 paths, one view',
      intro: 'A tool designed for closers: it lets them manage up to four tables at once with comparators, quotes and highly visual decision paths.',
      list: [
        'Compares member vs non-member vs open market.',
        'Brings X365, RCI and other tools into a single screen.',
        'Simulates payment, term and membership scenarios.',
        'Displays the three client paths as large KPI blocks.'
      ]
    },
    academy: {
      title: 'The Academy – Live, measurable and fun knowledge',
      intro: 'The Academy centralizes manuals, product info, Earthcheck, MDC steps and micro-exams that gamify learning.',
      list: [
        'All information in one place, always updated.',
        'Less dependence on chats and scattered documents.',
        'Better knowledge governance.',
        'Foundation for personalized training by results.'
      ]
    },
    kpis: {
      title: 'KPIs and questions we can now answer',
      list: [
        'Who sells more and why (profile, language, location, timing)?',
        'Which "no-buy" reasons are frequent and avoidable?',
        'Which couple types buy more and under what conditions?',
        'What impact do dead times have on conversion?',
        'How many sales are rescued in Exit and in MiniBack?',
        'What training does each person and room actually need?'
      ]
    },
    future: {
      title: 'Evolution – Towards a full Neuro-Operational Brain',
      intro: 'With the dataset being built, MDC can move towards:',
      list: [
        'Predictive closing models by profile and tour configuration.',
        'Real-time early-warning systems (time, script, emotional heat).',
        'Impact simulators for changes in timing, teams or presentation routes.',
        'Smart training focused on highest return per minute invested.'
      ]
    }
  }
};

const PururuSlide10NeuroData = ({ language, onLanguageChange }: PururuSlide10Props) => {
  const t = content[language];
  const [selectedModule, setSelectedModule] = useState<string | null>(null);

  const toggleLang = (e: React.MouseEvent) => {
    e.stopPropagation();
    onLanguageChange(language === 'es' ? 'en' : 'es');
  };

  const getModuleBorderColor = (color: string) => {
    switch (color) {
      case 'green': return 'border-emerald-500/70';
      case 'blue': return 'border-blue-500/70';
      case 'gold': return 'border-amber-400/70';
      default: return 'border-slate-500/70';
    }
  };

  const currentModalContent = selectedModule ? modalContent[language][selectedModule as keyof typeof modalContent['es']] : null;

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
          className="mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
        >
          <h1 className="text-2xl md:text-3xl font-semibold text-white mb-1">
            {t.title} <span className="text-pink-500">{t.titleHighlight}</span>
          </h1>
          <p className="text-sm text-gray-400 max-w-2xl">{t.subtitle}</p>
          
          {/* Chips */}
          <div className="flex flex-wrap gap-2 mt-3">
            {t.chips.map((chip, idx) => (
              <div key={idx} className="text-[10px] px-3 py-1 rounded-full border border-slate-500/60 text-gray-400 uppercase tracking-wider">
                <span className="text-emerald-400 font-semibold">{chip.label}</span> {chip.desc}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Two-column content */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Left panel - Modules Grid (3/5) */}
          <motion.div 
            className="lg:col-span-3 bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/10"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <h3 className="text-xs uppercase tracking-[0.14em] text-gray-400 mb-3">{t.modulesTitle}</h3>
            
            {/* Modules Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2">
              {modules.map((module) => (
                <button
                  key={module.id}
                  onClick={(e) => { e.stopPropagation(); setSelectedModule(module.id); }}
                  className={`text-left bg-slate-900/70 rounded-xl border ${getModuleBorderColor(module.color)} p-2.5 hover:shadow-lg hover:-translate-y-0.5 transition-all`}
                >
                  <span className="text-[11px] font-semibold text-gray-200 block mb-1">{module.label}</span>
                  <span className="text-[9px] uppercase tracking-wider text-gray-500">
                    {language === 'es' ? module.tagEs : module.tagEn}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Right panel - Difference (2/5) */}
          <motion.div 
            className="lg:col-span-2 bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/10"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            <h3 className="text-sm font-semibold text-white mb-2">{t.differenceTitle}</h3>
            <p className="text-xs text-gray-400 mb-3 leading-relaxed">{t.differenceIntro}</p>
            <ul className="space-y-2">
              {t.differenceList.map((item, idx) => (
                <li key={idx} className="text-xs text-gray-300 leading-relaxed flex gap-2">
                  <span className="text-emerald-400">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          className="flex justify-between items-center mt-4 text-xs text-gray-500"
        >
          <p className="italic">
            {t.conclusion} <strong className="text-white">{t.conclusionHighlight}</strong>{t.conclusionEnd}
          </p>
          <span className="px-3 py-1 rounded-full bg-black/60 border border-white/10 text-gray-400 whitespace-nowrap">
            {t.badge}
          </span>
        </motion.div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {selectedModule && currentModalContent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/85 p-4"
            onClick={(e) => { e.stopPropagation(); setSelectedModule(null); }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-950 rounded-2xl border border-slate-700 p-5 max-w-2xl max-h-[80vh] overflow-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-base font-semibold text-white">{currentModalContent.title}</h4>
                <button 
                  onClick={() => setSelectedModule(null)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="text-sm text-gray-400 leading-relaxed space-y-3">
                {'intro' in currentModalContent && currentModalContent.intro && (
                  <p>{String(currentModalContent.intro)}</p>
                )}
                <ul className="space-y-1.5 ml-4">
                  {currentModalContent.list.map((item, idx) => (
                    <li key={idx} className="list-disc">{String(item)}</li>
                  ))}
                </ul>
                {'outro' in currentModalContent && currentModalContent.outro && (
                  <p>{String(currentModalContent.outro)}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default PururuSlide10NeuroData;
