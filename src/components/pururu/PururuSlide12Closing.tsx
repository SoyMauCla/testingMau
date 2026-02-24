import React from 'react';
import { motion } from 'framer-motion';
import logoPururu from '@/assets/logo-pururu.png';
import logoMDC from '@/assets/logo-mdc-principal.png';

interface PururuSlide12ClosingProps {
  language: 'es' | 'en';
  onLanguageChange: (lang: 'es' | 'en') => void;
}

const PururuSlide12Closing: React.FC<PururuSlide12ClosingProps> = ({ language, onLanguageChange }) => {
  const content = {
    es: {
      title: "MDC + Pururu: de la intuición al",
      titleHighlight: "Neuro-Operational Brain",
      subtitle: "Todo lo que ya está construido, lo que empezamos a medir desde hoy y lo que podremos decidir con datos en los próximos 12 meses.",
      section1Title: "1. Lo que ya tenemos hoy",
      section1Items: [
        { bold: "Presentación PURURU:", text: " estandarizada, visual y con todas las herramientas y videos en un solo lugar." },
        { bold: "Survey digital:", text: " perfil emocional, motivaciones y gasto vacacional estructurados y legibles." },
        { bold: "Herramientas de valor:", text: " comparadores, X365, RCI, calculadora vacacional y cotizador." },
        { bold: "Eye of God:", text: " tiempos, filas y mesas en tiempo real para evitar tours largos y negociaciones frías." },
        { bold: "Exits, MiniBack y encuestas de closer:", text: " radiografía diaria de lo que pasó en la sala." },
        { bold: "Academy:", text: " un solo lugar para producto, manuales, videos y entrenamiento continuo." }
      ],
      section2Title: "2. Lo que empezamos a ganar",
      section2Items: [
        "Menos variación entre presentaciones y discursos.",
        "Más claridad para el prospecto al tomar decisiones.",
        "Datos diarios de in-house vs out-house, razones de no compra y desempeño por rol."
      ],
      section3Title: "3. Lo que buscamos en 12 meses",
      section3Items: [
        { text: "Construir el primer ", bold: "Neuro-Operational Brain", after: " del sector." },
        { text: "Medir tiempos, comportamientos y herramientas que realmente disparan la decisión.", bold: "", after: "" },
        { text: "Hacer la operación predecible, medible y mejorable todos los días.", bold: "", after: "" }
      ],
      pill: "Disciplina digital · 12 meses de datos",
      executiveTitle: "Mensaje ejecutivo",
      executiveP1: "Pasamos de una operación gigante basada en talento individual a un sistema vivo que aprende todos los días.",
      executiveP2: "MDC no solo vende vacaciones: con Pururu construye el primer cerebro operativo y emocional de la industria.",
      footerSlide: "Slide 12 · Cierre ejecutivo y próximos pasos"
    },
    en: {
      title: "MDC + Pururu: from intuition to",
      titleHighlight: "Neuro-Operational Brain",
      subtitle: "Everything we have built, what we start measuring today, and what we will be able to decide with data in the next 12 months.",
      section1Title: "1. What we already have live",
      section1Items: [
        { bold: "PURURU presentation:", text: " standardized, visual, with all tools and videos in one place." },
        { bold: "Digital survey:", text: " emotional profile, motivations and vacation spend structured and readable." },
        { bold: "Value tools:", text: " comparators, X365, RCI, vacation calculator and membership quote." },
        { bold: "Eye of God:", text: " real-time view of timing, queues and tables to avoid cold negotiations." },
        { bold: "Exits, MiniBack and closer surveys:", text: " daily X-ray of what happened in the sales room." },
        { bold: "Academy:", text: " one hub for product, manuals, videos and continuous training." }
      ],
      section2Title: "2. What we start gaining now",
      section2Items: [
        "Less variation between presentations and narratives.",
        "More clarity for prospects when deciding.",
        "Daily data on in-house vs out-house, no-buy reasons and performance by role."
      ],
      section3Title: "3. What we aim for in 12 months",
      section3Items: [
        { text: "Build the first ", bold: "Neuro-Operational Brain", after: " in the sector." },
        { text: "Measure timing, behaviour and tools that truly trigger the decision.", bold: "", after: "" },
        { text: "Make the operation predictable, measurable and improvable every day.", bold: "", after: "" }
      ],
      pill: "Digital discipline · 12 months of data",
      executiveTitle: "Executive message",
      executiveP1: "We moved from a giant operation based on individual talent to a living system that learns every day.",
      executiveP2: "MDC does not just sell vacations: with Pururu it builds the first operational and emotional brain of the industry.",
      footerSlide: "Slide 12 · Executive closing and next steps"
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
            src={logoMDC} 
            alt="MDC" 
            className="h-8 object-contain brightness-0 invert"
          />
          <img 
            src={logoPururu} 
            alt="Pururu" 
            className="h-6 object-contain"
          />
        </div>
        
        {/* Language Toggle */}
        <div className="flex items-center gap-1 text-xs tracking-widest">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onLanguageChange('es');
            }}
            className={`px-2 py-1 rounded transition-colors ${
              language === 'es' ? 'text-pink-400' : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            ES
          </button>
          <span className="text-gray-500">/</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onLanguageChange('en');
            }}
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
        {/* Title Section with background */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-6 bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/10"
        >
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-3 leading-tight">
            {t.title} <span className="text-emerald-400">{t.titleHighlight}</span>
          </h1>
          <p className="text-white/90 text-sm max-w-3xl">
            {t.subtitle}
          </p>
        </motion.div>

        {/* Two Column Layout */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Left Column - Sections */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="space-y-4"
          >
            {/* Section 1 */}
            <div className="bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <h3 className="text-xs uppercase tracking-wider text-pink-400 mb-3 font-medium">
                {t.section1Title}
              </h3>
              <ul className="space-y-2">
                {t.section1Items.map((item, idx) => (
                  <li key={idx} className="text-white/80 text-sm flex items-start gap-2">
                    <span className="text-emerald-400 mt-1">•</span>
                    <span><strong className="text-white">{item.bold}</strong>{item.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Section 2 */}
            <div className="bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <h3 className="text-xs uppercase tracking-wider text-pink-400 mb-3 font-medium">
                {t.section2Title}
              </h3>
              <ul className="space-y-2">
                {t.section2Items.map((item, idx) => (
                  <li key={idx} className="text-white/80 text-sm flex items-start gap-2">
                    <span className="text-emerald-400 mt-1">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Section 3 */}
            <div className="bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <h3 className="text-xs uppercase tracking-wider text-pink-400 mb-3 font-medium">
                {t.section3Title}
              </h3>
              <ul className="space-y-2">
                {t.section3Items.map((item, idx) => (
                  <li key={idx} className="text-white/80 text-sm flex items-start gap-2">
                    <span className="text-emerald-400 mt-1">•</span>
                    <span>{item.text}<strong className="text-emerald-400">{item.bold}</strong>{item.after}</span>
                  </li>
                ))}
              </ul>
              <span className="inline-block mt-3 text-[10px] uppercase tracking-widest text-gray-400 px-3 py-1 rounded-full border border-gray-600">
                {t.pill}
              </span>
            </div>
          </motion.div>

          {/* Right Column - Executive Message */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <div className="bg-gradient-to-b from-emerald-900/40 to-slate-900/60 backdrop-blur-sm rounded-xl p-5 border border-emerald-400/30 h-full">
              <h3 className="text-xs uppercase tracking-wider text-pink-400 mb-4 font-medium">
                {t.executiveTitle}
              </h3>
              <p className="text-white/90 text-sm mb-4 leading-relaxed">
                {t.executiveP1}
              </p>
              <p className="text-white/90 text-sm leading-relaxed">
                {t.executiveP2}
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
          <span className="text-gray-500 text-xs">{t.footerSlide}</span>
          <span className="text-xs uppercase tracking-wider text-gray-400 border border-gray-600 rounded-full px-3 py-1">
            Neuro-Operational Brain by Pururu
          </span>
        </motion.div>
      </div>
    </div>
  );
};

export default PururuSlide12Closing;