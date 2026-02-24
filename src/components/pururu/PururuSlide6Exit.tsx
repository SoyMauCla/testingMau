import { motion } from 'framer-motion';
import logoMDC from '@/assets/logo-mdc-principal.png';
import logoPururu from '@/assets/logo-pururu.png';
import type { PururuLanguage } from '@/pages/PururuPresentation';

interface PururuSlide6Props {
  language: PururuLanguage;
  onLanguageChange: (lang: PururuLanguage) => void;
}

const content = {
  es: {
    title: "Exit – Radiografía de la no compra",
    subtitle: "De encuestas en papel a entender exactamente qué pasó en cada tour, quién vendió, por qué no compraron y dónde están las oportunidades.",
    panelTitle: "Vista ejecutiva del módulo Exit",
    panelText: "Exit deja de ser solo 'una segunda oportunidad' y se convierte en el lugar donde entendemos la no compra: quién atendió, qué se explicó, qué faltó y qué sí funcionó.",
    metric1Label: "Encuestas Exit (hoy)",
    metric1Value: "128",
    metric1Foot: "Inhouse · Outhouse · Idioma",
    metric2Label: "Ventas desde Exit",
    metric2Value: "17",
    metric2Foot: "Coral · Coral Plus · Turquesa",
    chartTitle: "Principales razones de no compra",
    bars: [
      { label: "Económica", width: 68 },
      { label: "No entendió valor", width: 54 },
      { label: "Desconfianza", width: 32 },
      { label: "Tiempo", width: 24 }
    ],
    legendItems: [
      "Separa inhouse vs outhouse para ver dónde se está explicando mejor.",
      "Registra quién fue el liner y closer original y quién cerró en Exit.",
      "Mide si se explicaron tarifas, socio / no socio y beneficios clave."
    ],
    mainBlockTitle: "Qué hace realmente el módulo Exit",
    mainBlockIntro: "Nuestro sistema no vende en lugar del equipo: mide, ordena y explica qué pasó con cada prospecto que no compró en la línea y llegó a Exit.",
    mainBlockItems: [
      "Digitaliza encuestas que antes se llenaban en papel y se perdían.",
      "Registra si el tour fue inhouse u outhouse y en qué idioma se dio.",
      "Guarda quién fue el liner, quién fue el closer y quién vendió en Exit.",
      "Clasifica el tipo de pareja (Q, QA, QB, CTA, CTB, CT, NQ).",
      "Registra si se explicaron correctamente tarifas y diferencias socio / no socio.",
      "Captura las razones reales de no compra y comentarios abiertos del prospecto."
    ],
    valueTitle: "Valor para dirección",
    valueItems: [
      "Saber cuántas encuestas se hacen al día, por sala y por locación.",
      "Ver cuántas ventas salen desde Exit y con qué productos (Coral, Coral Plus, Turquesa).",
      "Detectar qué closers y liners están dejando oportunidades que Exit rescata.",
      "Medir si el problema es económico, de explicación o de percepción de confianza."
    ],
    conclusion: "Exit se convierte en la radiografía de la no compra y en el primer filtro para entrenar mejor, ajustar discurso y entender de verdad qué está pasando en cada sala.",
    footer: "Exit transforma cada 'no compró' en información accionable para mejorar discurso, entrenamiento y resultados por sala.",
    badge: "Diapositiva 6 · Exit"
  },
  en: {
    title: "Exit – X-ray of the non-purchase",
    subtitle: "From paper surveys to knowing exactly what happened in every tour, who sold, why they didn't buy and where the opportunities are.",
    panelTitle: "Executive view of the Exit module",
    panelText: "Exit stops being just 'a second chance' and becomes the place where we understand the non-purchase: who attended, what was explained, what was missing and what worked.",
    metric1Label: "Exit surveys (today)",
    metric1Value: "128",
    metric1Foot: "Inhouse · Outhouse · Language",
    metric2Label: "Sales from Exit",
    metric2Value: "17",
    metric2Foot: "Coral · Coral Plus · Turquoise",
    chartTitle: "Top reasons for non-purchase",
    bars: [
      { label: "Economic", width: 68 },
      { label: "Didn't see value", width: 54 },
      { label: "Trust issues", width: 32 },
      { label: "Time", width: 24 }
    ],
    legendItems: [
      "Splits inhouse vs outhouse to see where things are explained better.",
      "Records who were the original liner/closer and who sold at Exit.",
      "Measures if rates, member / non-member and key benefits were explained."
    ],
    mainBlockTitle: "What the Exit module really does",
    mainBlockIntro: "Our system does not sell instead of the team: it measures, orders and explains what happened with every prospect that didn't buy on the line and ended up at Exit.",
    mainBlockItems: [
      "Digitizes surveys that used to be on paper and got lost.",
      "Logs whether the tour was inhouse or outhouse and in which language.",
      "Stores who was the liner, who was the closer and who sold at Exit.",
      "Classifies the couple type (Q, QA, QB, CTA, CTB, CT, NQ).",
      "Records if rates and member / non-member differences were explained.",
      "Captures real non-purchase reasons and open comments from the prospect."
    ],
    valueTitle: "Value for leadership",
    valueItems: [
      "See how many Exit surveys are done per day, per room and per location.",
      "Track how many sales come from Exit and with which products.",
      "Detect which closers and liners are leaving opportunities that Exit rescues.",
      "Measure if the problem is economic, explanatory or about trust perception."
    ],
    conclusion: "Exit becomes the X-ray of the non-purchase and the first filter to train better, adjust the script and truly understand what is happening in each sales room.",
    footer: "Exit turns every 'they didn't buy' into actionable information to improve script, training and room-by-room performance.",
    badge: "Slide 6 · Exit"
  }
};

const PururuSlide6Exit = ({ language, onLanguageChange }: PururuSlide6Props) => {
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

        {/* Title Block */}
        <motion.div 
          className="mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
        >
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-white mb-3">
            {t.title}
          </h1>
          <p className="text-sm md:text-base text-gray-400 max-w-2xl">
            {t.subtitle}
          </p>
        </motion.div>

        {/* Two Column Content */}
        <div className="flex-1 grid md:grid-cols-2 gap-6">
          {/* Left Column - Dashboard Visual */}
          <motion.div
            className="bg-black/60 backdrop-blur-sm rounded-xl p-5 border border-white/10"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <h2 className="text-sm uppercase tracking-[0.14em] text-white mb-3 font-semibold">
              {t.panelTitle}
            </h2>
            <p className="text-xs text-gray-300 mb-4">{t.panelText}</p>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-slate-900/70 rounded-xl border border-slate-700 p-3">
                <p className="text-[10px] text-gray-400 uppercase tracking-wider">{t.metric1Label}</p>
                <p className="text-2xl font-bold text-white mt-1">{t.metric1Value}</p>
                <p className="text-[10px] text-gray-500 mt-1">{t.metric1Foot}</p>
              </div>
              <div className="bg-slate-900/70 rounded-xl border border-slate-700 p-3">
                <p className="text-[10px] text-gray-400 uppercase tracking-wider">{t.metric2Label}</p>
                <p className="text-2xl font-bold text-emerald-400 mt-1">{t.metric2Value}</p>
                <p className="text-[10px] text-gray-500 mt-1">{t.metric2Foot}</p>
              </div>
            </div>

            {/* Chart Card */}
            <div className="bg-slate-900/50 rounded-xl border border-slate-700 p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-xs font-semibold text-white mb-3">{t.chartTitle}</h3>
                  <div className="space-y-2">
                    {t.bars.map((bar, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-[10px] text-gray-400 w-24 truncate">{bar.label}</span>
                        <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500"
                            style={{ width: `${bar.width}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <ul className="space-y-2">
                    {t.legendItems.map((item, idx) => (
                      <li key={idx} className="text-[10px] text-gray-400 flex items-start gap-2">
                        <span className="text-cyan-400">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column - Text Content */}
          <motion.div
            className="bg-black/60 backdrop-blur-sm rounded-xl p-5 border border-white/10 flex flex-col gap-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            <div>
              <h2 className="text-sm uppercase tracking-[0.14em] text-white mb-3 font-semibold">
                {t.mainBlockTitle}
              </h2>
              <p className="text-xs text-gray-300 mb-3">{t.mainBlockIntro}</p>
              <ul className="space-y-2">
                {t.mainBlockItems.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-gray-300">
                    <span className="text-emerald-500 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-sm uppercase tracking-[0.14em] text-white mb-3 font-semibold">
                {t.valueTitle}
              </h2>
              <ul className="space-y-2">
                {t.valueItems.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-gray-300">
                    <span className="text-emerald-500 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-xs text-gray-400 mt-auto pt-3 border-t border-white/10">
              {t.conclusion}
            </p>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div 
          className="mt-6 pt-4 border-t border-gray-700/50 flex justify-between items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          <span className="text-xs text-gray-400">
            {t.footer}
          </span>
          <span className="text-[10px] uppercase tracking-[0.18em] px-3 py-1 rounded-full border border-gray-500/60 text-gray-400">
            {t.badge}
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default PururuSlide6Exit;
