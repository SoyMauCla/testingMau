import React from 'react';
import { motion } from 'framer-motion';

interface PururuSlide11FutureProps {
  language: 'es' | 'en';
  onLanguageChange: (lang: 'es' | 'en') => void;
}

const PururuSlide11Future: React.FC<PururuSlide11FutureProps> = ({ language, onLanguageChange }) => {
  const content = {
    es: {
      title: "En 12 meses, MDC operará con el sistema de datos más avanzado de la industria.",
      subtitle: "De información perdida en papel, a un modelo predictivo que entiende tiempos, comportamiento, perfiles, ventas y valor real de cada tour.",
      whatWeBuilt: "¿Qué ya hicimos?",
      whatWeBuiltText: "Pururu ya ordena la presentación, centraliza herramientas, digitaliza encuestas, controla tiempos con Eye of God, organiza filas, mide percepciones y permite tomar mejores decisiones operativas día con día.",
      whatWeCanAnswer: "¿Qué podremos responder en un año?",
      answers: [
        "Qué tipo de pareja compra más (perfil emocional, gasto, motivaciones).",
        "Qué etapas del tour generan mayor probabilidad de cierre.",
        "Cuánto influye el tiempo en cada mesa y dónde se enfría la negociación.",
        "Diferencias reales entre In-House y Out-House en conversión y ticket.",
        "Quién está vendiendo de verdad: línea, closer o exit, y por qué.",
        "Qué herramientas dan más claridad (Socio vs No socio, X365, RCI, etc.).",
        "Dónde se pierden oportunidades por tiempos, filas o saturación."
      ],
      strategyTitle: "Estrategia para directivos",
      strategyIntro: "No cambiamos la forma en la que MDC vende. Lo que ya funciona, sigue funcionando.",
      strategyPoints: [
        "Digitalizamos lo que hoy se hace en papel o de memoria.",
        "Unificamos todas las herramientas en un solo lugar autorizado.",
        "Recuperamos datos que hoy se pierden después de cada tour.",
        "Hacemos visible lo invisible: tiempos, patrones y comportamiento."
      ],
      strategyConclusion: "El equipo mantiene su libertad para negociar. Pururu suma orden, claridad y datos para potenciar lo que ya hacen bien.",
      closing: "En 12 meses, MDC tendrá su primer",
      closingHighlight: "Neuro-Operational Brain",
      closingEnd: ": un sistema que no solo mide qué herramientas se abren, sino cómo sucede realmente una venta, mesa por mesa.",
      footer: "Slide 11 · Proyección de datos a 12 meses"
    },
    en: {
      title: "In 12 months, MDC will operate with the most advanced data system in the industry.",
      subtitle: "From information lost on paper, to a predictive model that understands timing, behavior, profiles, sales and the real value of every tour.",
      whatWeBuilt: "What have we already built?",
      whatWeBuiltText: "Pururu already organizes the presentation, centralizes tools, digitizes surveys, controls timing with Eye of God, manages queues, measures perceptions and enables better day-to-day operational decisions.",
      whatWeCanAnswer: "What will we be able to answer in one year?",
      answers: [
        "Which type of couple buys more (emotional profile, spend, motivations).",
        "Which stages of the tour create the highest closing probability.",
        "How timing impacts each table and when a negotiation cools down.",
        "Real differences between In-House and Out-House in conversion and ticket.",
        "Who is truly selling: line, closer or exit – and why.",
        "Which tools create more clarity (Member vs Non-member, X365, RCI, etc.).",
        "Where opportunities are lost due to timing, queues or overload."
      ],
      strategyTitle: "Executive strategy",
      strategyIntro: "We are not changing the way MDC sells. What already works, keeps working.",
      strategyPoints: [
        "We digitize what today is done on paper or from memory.",
        "We unify all tools in a single, management-approved space.",
        "We recover data that is currently lost after every tour.",
        "We make the invisible visible: timing, patterns and behavior."
      ],
      strategyConclusion: "The team keeps full freedom to negotiate. Pururu adds structure, clarity and data to amplify what they already do well.",
      closing: "In 12 months, MDC will have its first",
      closingHighlight: "Neuro-Operational Brain",
      closingEnd: ": a system that doesn't just track which tools are opened, but how a sale actually happens, table by table.",
      footer: "Slide 11 · 12-Month Data Projection"
    }
  };

  const t = content[language];

  return (
    <div className="relative w-full h-full flex flex-col overflow-y-auto">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex justify-between items-center px-6 pt-6 pb-4"
      >
        <div className="flex items-center gap-4">
          <img 
            src="/assets/logos/logo-mdc-principal.png" 
            alt="MDC" 
            className="h-8 object-contain brightness-0 invert"
          />
          <img 
            src="/src/assets/logo-pururu.png" 
            alt="Pururu" 
            className="h-6 object-contain"
          />
        </div>
        
        {/* Language Toggle */}
        <div className="flex items-center gap-1 text-xs tracking-widest">
          <button
            onClick={() => onLanguageChange('es')}
            className={`px-2 py-1 rounded transition-colors ${
              language === 'es' ? 'text-pink-400' : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            ES
          </button>
          <span className="text-gray-500">/</span>
          <button
            onClick={() => onLanguageChange('en')}
            className={`px-2 py-1 rounded transition-colors ${
              language === 'en' ? 'text-pink-400' : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            EN
          </button>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 px-6 pb-6">
        {/* Title Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-6"
        >
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-3 leading-tight">
            {t.title}
          </h1>
          <p className="text-gray-400 text-sm max-w-3xl">
            {t.subtitle}
          </p>
        </motion.div>

        {/* Two Column Layout */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="space-y-5"
          >
            {/* What We Built */}
            <div className="bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <h3 className="text-xs uppercase tracking-wider text-pink-400 mb-2 font-medium">
                {t.whatWeBuilt}
              </h3>
              <p className="text-gray-300 text-sm leading-relaxed">
                {t.whatWeBuiltText}
              </p>
            </div>

            {/* What We Can Answer */}
            <div className="bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <h3 className="text-xs uppercase tracking-wider text-pink-400 mb-3 font-medium">
                {t.whatWeCanAnswer}
              </h3>
              <ul className="space-y-2">
                {t.answers.map((answer, index) => (
                  <li key={index} className="text-gray-400 text-sm flex items-start gap-2">
                    <span className="text-pink-400 mt-1">•</span>
                    <span>{answer}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* Right Column */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="space-y-5"
          >
            {/* Strategy Box */}
            <div className="bg-gradient-to-b from-blue-900/40 to-slate-900/60 backdrop-blur-sm rounded-xl p-5 border border-blue-400/30">
              <h3 className="text-xs uppercase tracking-wider text-pink-400 mb-3 font-medium">
                {t.strategyTitle}
              </h3>
              <p className="text-gray-200 text-sm mb-4">
                {t.strategyIntro}
              </p>
              <ul className="space-y-2 mb-4">
                {t.strategyPoints.map((point, index) => (
                  <li key={index} className="text-gray-300 text-sm flex items-start gap-2">
                    <span className="text-emerald-400 mt-1">•</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <p className="text-gray-200 text-sm">
                {t.strategyConclusion}
              </p>
            </div>

            {/* Closing Statement */}
            <div className="bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <p className="text-gray-200 text-sm leading-relaxed">
                {t.closing}{' '}
                <span className="text-emerald-400 font-semibold">{t.closingHighlight}</span>
                {t.closingEnd}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="flex justify-between items-center mt-6 pt-4 border-t border-gray-700/50"
        >
          <span className="text-gray-500 text-xs">{t.footer}</span>
          <span className="text-xs uppercase tracking-wider text-gray-400 border border-gray-600 rounded-full px-3 py-1">
            Neuro-Operational System
          </span>
        </motion.div>
      </div>
    </div>
  );
};

export default PururuSlide11Future;
