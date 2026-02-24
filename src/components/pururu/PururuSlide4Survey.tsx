import { motion } from 'framer-motion';
import logoMDC from '@/assets/logo-mdc-principal.png';
import logoPururu from '@/assets/logo-pururu.png';
import type { PururuLanguage } from '@/pages/PururuPresentation';

interface PururuSlide4SurveyProps {
  language: PururuLanguage;
  onLanguageChange: (lang: PururuLanguage) => void;
}

const content = {
  es: {
    title: "Survey inteligente con perfil emocional",
    subtitle: "El primer filtro que organiza la información del prospecto, traduce sus motivaciones en números y prepara la negociación antes de que empiece.",
    pills: [
      { highlight: "Digitaliza", text: "la ficha de perfil" },
      { highlight: "Ordena", text: "gasto, destinos, frecuencia" },
      { highlight: "Entrega", text: "insights emocionales" }
    ],
    leftTitle: "Qué recoge el survey",
    leftItems: [
      "Gasto vacacional actual y cómodo.",
      "Motivaciones de viaje: familia, descanso, aventura, experiencias.",
      "Destinos habituales y destinos soñados a futuro.",
      "Frecuencia de viajes y tipo de planeación (agencia, online, recomendaciones).",
      "Razones de viaje, expectativas y nivel de flexibilidad.",
      "Si ya asistieron a otra presentación: ¿compraron? ¿por qué sí o no?",
      "Si ya tienen membresías: cuáles son y si saben cómo funcionan."
    ],
    rightTitle1: "Capa emocional y numerología",
    rightItems1: [
      "Perfil numerológico por fecha de nacimiento (camino de vida y arquetipos).",
      "Frases que motivan y frases que bloquean según su arquetipo.",
      "Botones de placer y puntos de dolor para la negociación.",
      "Entrega al liner y al closer un resumen claro, legible y ordenado."
    ],
    rightTitle2: "Futuro: pre-rellenado y gamificación",
    rightItems2: [
      "Enviar el survey digital antes del día del tour para que el prospecto lo pre-llene desde su casa.",
      "Optimizar el check-in de hosteo: llegar con la información lista y el perfil emocional ya interpretado.",
      "Convertir el proceso en una experiencia gamificada, con mensajes y micro-videos que expliquen lo que va a pasar.",
      "Cambiar la percepción: de 'carga' o 'compromiso' a experiencia clara, transparente y agradable."
    ],
    tagline: "Todo se captura en digital desde el inicio: sin papel, sin letra difícil, sin pérdida de información. Es la base del <strong>Neuro-Operational Brain</strong> de MDC.",
    footer: "Paso 1: entender al prospecto mejor que nadie, antes de mostrar una sola diapositiva.",
    badge: "Diapositiva 4 · Survey inteligente"
  },
  en: {
    title: "Smart survey with emotional profile",
    subtitle: "The first filter that organizes prospect data, translates motivations into numbers, and prepares the negotiation before it even starts.",
    pills: [
      { highlight: "Digitizes", text: "the profile sheet" },
      { highlight: "Organizes", text: "spending, destinations, frequency" },
      { highlight: "Delivers", text: "emotional insights" }
    ],
    leftTitle: "What the survey captures",
    leftItems: [
      "Current and comfortable vacation spending.",
      "Travel motivations: family, rest, adventure, experiences.",
      "Usual destinations and future dream destinations.",
      "Travel frequency and planning style (agency, online, referrals).",
      "Reasons to travel, expectations, and level of flexibility.",
      "If they attended another presentation: did they buy? why or why not?",
      "If they already have memberships: which ones and do they know how they work."
    ],
    rightTitle1: "Emotional layer and numerology",
    rightItems1: [
      "Numerology profile by birth date (life path and archetypes).",
      "Phrases that motivate and phrases that block, by archetype.",
      "Pleasure buttons and pain points for the negotiation.",
      "Delivers a clear, readable, structured summary to liner and closer."
    ],
    rightTitle2: "Next step: pre-fill and gamification",
    rightItems2: [
      "Send the digital survey before the tour day so the prospect can pre-fill it from home.",
      "Optimize host hospitality check-in: arrive with data ready and emotional profile already interpreted.",
      "Turn the process into a gamified experience, with messages and micro-videos that explain what will happen.",
      "Change perception: from a 'burden' or 'commitment' to a clear, transparent and pleasant experience."
    ],
    tagline: "Everything is captured digitally from the start: no paper, no bad handwriting, no lost information. It is the foundation of MDC's <strong>Neuro-Operational Brain</strong>.",
    footer: "Step 1: understand the prospect better than anyone else, before showing a single slide.",
    badge: "Slide 4 · Smart Survey"
  }
};

const PururuSlide4Survey = ({ language, onLanguageChange }: PururuSlide4SurveyProps) => {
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

        {/* Pills */}
        <motion.div 
          className="flex flex-wrap gap-2 mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          {t.pills.map((pill, i) => (
            <div
              key={i}
              className="text-[10px] uppercase tracking-[0.14em] px-3 py-1.5 rounded-full border border-gray-500/60 text-gray-400 bg-black/60 backdrop-blur-sm"
            >
              <span className="text-pink-500 font-semibold">{pill.highlight}</span> {pill.text}
            </div>
          ))}
        </motion.div>

        {/* Two Column Content */}
        <div className="flex-1 grid md:grid-cols-2 gap-6">
          {/* Left Column */}
          <motion.div
            className="bg-black/60 backdrop-blur-sm rounded-xl p-5 border border-white/10"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            <h2 className="text-sm uppercase tracking-[0.14em] text-white mb-4 font-semibold">
              {t.leftTitle}
            </h2>
            <ul className="space-y-3">
              {t.leftItems.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                  <span className="text-emerald-500 mt-0.5">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Right Column */}
          <motion.div
            className="bg-black/60 backdrop-blur-sm rounded-xl p-5 border border-white/10 flex flex-col gap-5"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
          >
            {/* Emotional Layer Section */}
            <div>
              <h2 className="text-sm uppercase tracking-[0.14em] text-white mb-3 font-semibold">
                {t.rightTitle1}
              </h2>
              <ul className="space-y-2">
                {t.rightItems1.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                    <span className="text-emerald-500 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Future Section */}
            <div>
              <h2 className="text-sm uppercase tracking-[0.14em] text-white mb-3 font-semibold">
                {t.rightTitle2}
              </h2>
              <ul className="space-y-2">
                {t.rightItems2.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                    <span className="text-emerald-500 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tagline */}
            <p 
              className="text-xs text-gray-400 mt-auto pt-3 border-t border-white/10"
              dangerouslySetInnerHTML={{ __html: t.tagline }}
            />
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div 
          className="mt-6 pt-4 border-t border-gray-700/50 flex justify-between items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.4 }}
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

export default PururuSlide4Survey;