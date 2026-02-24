import { motion } from 'framer-motion';
import logoMDC from '@/assets/logo-mdc-principal.png';
import logoPururu from '@/assets/logo-pururu.png';
import type { PururuLanguage } from '@/pages/PururuPresentation';

interface PururuSlide7Props {
  language: PururuLanguage;
  onLanguageChange: (lang: PururuLanguage) => void;
}

const content = {
  es: {
    title: "MiniBack – La última oportunidad… y la mayor fuente de datos finales",
    subtitle: "Cuando la línea y Exit no lograron la venta, MiniBack revela qué tanto pudimos rescatar, qué perfiles compran paquetes y cómo se comporta realmente el mercado.",
    panelTitle: "Vista del módulo MiniBack",
    panelText: "Nuestro sistema no vende los MiniBacks; mide cuántos se rescatan, quién los rescata, qué compraron, y si el prospecto era inhouse u outhouse, español o inglés.",
    metric1Label: "MiniBacks vendidos hoy",
    metric1Value: "42",
    metric1Foot: "3 noches · 4 noches",
    metric2Label: "Inhouse vs Outhouse",
    metric2Value: "62% / 38%",
    metric2Foot: "Hoy",
    metric3Label: "Idioma",
    metric3Value: "Esp 71% / Eng 29%",
    metric3Foot: "Distribución del día",
    chartTitle: "Tipos de paquete vendidos",
    bars: [
      { label: "3 noches", width: 58 },
      { label: "4 noches", width: 42 }
    ],
    legendItems: [
      "Útil para estimar retornos futuros al complejo.",
      "Mide si MiniBack retiene perfiles de valor.",
      "Indica qué perfiles responden mejor a paquetes."
    ],
    mainBlockTitle: "Qué hace realmente MiniBack en nuestro sistema",
    mainBlockItems: [
      "Registra cada MiniBack vendido, por tipo de paquete.",
      "Indica si el prospecto viene de inhouse o outhouse.",
      "Registra el idioma del tour (Esp / Eng).",
      "Conecta datos del prospecto con su ruta completa (Liner → Closer → Exit → MiniBack).",
      "Permite estimar qué porcentaje del mercado podemos 'rescatar'.",
      "Mide desempeño de cada encuestador MiniBack con precisión.",
      "Expone patrones: quién compra paquetes, cuándo y por qué."
    ],
    valueTitle: "Valor estratégico",
    valueItems: [
      "Saber cuánta pérdida se recupera realmente al final del funnel.",
      "Medir la efectividad de cada sala y locación.",
      "Ver si el perfil Q/CT se comporta distinto en MiniBack.",
      "Evaluar oportunidades de reconversión hacia membresías futuras."
    ],
    conclusion: "MiniBack no es una venta menor. Es información pura del mercado real: quién regresa, quién aún ve valor y qué perfiles están dispuestos a quedarse dentro del ecosistema.",
    footer: "MiniBack convierte la última etapa del tour en información valiosa para entender al mercado real.",
    badge: "Diapositiva 7 · MiniBack"
  },
  en: {
    title: "MiniBack – The last chance… and the strongest source of final data",
    subtitle: "When neither the line nor Exit achieved a sale, MiniBack shows what we recovered, which profiles buy packages, and how the market behaves at the end of the funnel.",
    panelTitle: "MiniBack module view",
    panelText: "Our system does not sell MiniBacks; it measures how many are recovered, who recovered them, what they bought, and whether the prospect was inhouse or outhouse, Spanish or English.",
    metric1Label: "MiniBacks sold today",
    metric1Value: "42",
    metric1Foot: "3 nights · 4 nights",
    metric2Label: "Inhouse vs Outhouse",
    metric2Value: "62% / 38%",
    metric2Foot: "Today",
    metric3Label: "Language",
    metric3Value: "Esp 71% / Eng 29%",
    metric3Foot: "Daily distribution",
    chartTitle: "Packages sold",
    bars: [
      { label: "3 nights", width: 58 },
      { label: "4 nights", width: 42 }
    ],
    legendItems: [
      "Useful to estimate future returns to the resort.",
      "Measures whether MiniBack retains value profiles.",
      "Indicates which profiles respond best to packages."
    ],
    mainBlockTitle: "What MiniBack actually does in our system",
    mainBlockItems: [
      "Logs every MiniBack sold by package type.",
      "Shows whether the prospect was inhouse or outhouse.",
      "Records tour language (Esp / Eng).",
      "Connects the entire route: Liner → Closer → Exit → MiniBack.",
      "Estimates what percentage of the market can be recovered.",
      "Measures each MiniBack agent's performance with precision.",
      "Reveals patterns: who buys packages, when and why."
    ],
    valueTitle: "Strategic value",
    valueItems: [
      "Shows how much loss is actually recovered at the end of the funnel.",
      "Measures effectiveness of each room and location.",
      "Shows how Q/CT profiles behave in MiniBack.",
      "Evaluates future membership reconversion potential."
    ],
    conclusion: "MiniBack is not a small sale. It is raw market intelligence: who will return, who still sees value, and what profiles remain inside the ecosystem.",
    footer: "MiniBack turns the final stage of the tour into valuable insight about the real market.",
    badge: "Slide 7 · MiniBack"
  }
};

const PururuSlide7MiniBack = ({ language, onLanguageChange }: PururuSlide7Props) => {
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

            {/* Metrics Grid - 3 columns */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="bg-slate-900/70 rounded-xl border border-slate-700 p-3">
                <p className="text-[10px] text-gray-400 uppercase tracking-wider">{t.metric1Label}</p>
                <p className="text-xl font-bold text-emerald-400 mt-1">{t.metric1Value}</p>
                <p className="text-[10px] text-gray-500 mt-1">{t.metric1Foot}</p>
              </div>
              <div className="bg-slate-900/70 rounded-xl border border-slate-700 p-3">
                <p className="text-[10px] text-gray-400 uppercase tracking-wider">{t.metric2Label}</p>
                <p className="text-lg font-bold text-white mt-1">{t.metric2Value}</p>
                <p className="text-[10px] text-gray-500 mt-1">{t.metric2Foot}</p>
              </div>
              <div className="bg-slate-900/70 rounded-xl border border-slate-700 p-3">
                <p className="text-[10px] text-gray-400 uppercase tracking-wider">{t.metric3Label}</p>
                <p className="text-sm font-bold text-white mt-1">{t.metric3Value}</p>
                <p className="text-[10px] text-gray-500 mt-1">{t.metric3Foot}</p>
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
                        <span className="text-[10px] text-gray-400 w-20">{bar.label}</span>
                        <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400"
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
                        <span className="text-emerald-400">•</span>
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

export default PururuSlide7MiniBack;
