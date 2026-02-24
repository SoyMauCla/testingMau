import React from 'react';
import { motion } from 'framer-motion';
import logoPururu from '@/assets/logo-pururu.png';
import logoMDC from '@/assets/logo-mdc-principal.png';

interface PururuSlide13IAProps {
  language: 'es' | 'en';
  onLanguageChange: (lang: 'es' | 'en') => void;
}

const PururuSlide13IA: React.FC<PururuSlide13IAProps> = ({ language, onLanguageChange }) => {
  const content = {
    es: {
      title: "Tecnología con alma. Inteligencia con propósito.",
      subtitle: "El neurosistema que une datos, personas y operación para revelar claridad, coherencia y evolución en cada decisión.",
      missionTitle: "Misión",
      missionText: "Llevar al mundo la luz de la tecnología en coherencia con la humanidad, creando sistemas que hagan más fácil entender, decidir y evolucionar.",
      visionTitle: "Visión",
      visionText: "Ser la empresa pionera que une mente, espíritu y negocio, convirtiendo el comportamiento humano en inteligencia viva para las organizaciones.",
      values: [
        { letter: "P", name: "Propósito", desc: "Todo lo que construimos nace con intención humana. Tecnología que sirve, eleva y da dirección." },
        { letter: "U", name: "Unidad", desc: "Integramos datos, personas y herramientas en un solo sistema vivo. Nada aislado, todo conectado." },
        { letter: "R", name: "Responsabilidad", desc: "Actuamos con ética, transparencia y coherencia. La confianza es nuestro activo principal." },
        { letter: "U", name: "Universalidad", desc: "Un sistema adaptable a cualquier cultura, industria o país. Pururu IA aprende, se ajusta y evoluciona." },
        { letter: "R", name: "Resiliencia", desc: "Evolucionamos con cada dato y cada experiencia. Mejoramos sin perder nuestro centro." },
        { letter: "U", name: "Unicidad", desc: "Honramos lo que hace única a cada persona y a cada empresa. Nada genérico, todo personalizado." },
        { letter: "I", name: "Inteligencia", desc: "Unimos intuición humana y análisis tecnológico para convertir datos en claridad y acción." },
        { letter: "A", name: "Armonía", desc: "Equilibrio entre mente, corazón, negocio y tecnología. Innovación sin perder humanidad." }
      ],
      closingMain: "Pururu IA es el primer neurosistema operativo diseñado para iluminar lo invisible, conectar lo fragmentado y acompañar la decisión humana, no reemplazarla.",
      closingSub: "Bienvenidos a una operación donde los datos tienen alma y la tecnología tiene propósito.",
      badge: "Slide 13 · Pururu IA"
    },
    en: {
      title: "Technology with soul. Intelligence with purpose.",
      subtitle: "The neurosystem that connects data, people and operations to bring clarity, coherence and evolution to every decision.",
      missionTitle: "Mission",
      missionText: "Bring the light of technology to the world in coherence with humanity, creating systems that make it easier to understand, decide and evolve.",
      visionTitle: "Vision",
      visionText: "To be the pioneering company that unites mind, spirit and business, turning human behavior into living intelligence for organizations.",
      values: [
        { letter: "P", name: "Purpose", desc: "Everything we build starts with human intention. Technology that serves, uplifts and gives direction." },
        { letter: "U", name: "Unity", desc: "We integrate data, people and tools into a single living system. Nothing isolated, everything connected." },
        { letter: "R", name: "Responsibility", desc: "We act with ethics, transparency and coherence. Trust is our main asset." },
        { letter: "U", name: "Universality", desc: "A system adaptable to any culture, industry or country. Pururu IA learns, adapts and evolves." },
        { letter: "R", name: "Resilience", desc: "We evolve with every data point and experience. We improve without losing our core." },
        { letter: "U", name: "Uniqueness", desc: "We honor what makes each person and company unique. Nothing generic, everything personalized." },
        { letter: "I", name: "Intelligence", desc: "We unite human intuition and technological analysis to turn data into clarity and action." },
        { letter: "A", name: "Harmony", desc: "Balance between mind, heart, business and technology. Innovation without losing humanity." }
      ],
      closingMain: "Pururu IA is the first operational neurosystem designed to illuminate the invisible, connect what is fragmented and support human decisions, not replace them.",
      closingSub: "Welcome to an operation where data has soul and technology has purpose.",
      badge: "Slide 13 · Pururu IA"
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
          <span className="text-lg font-bold tracking-widest uppercase text-white">PURURU IA</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-xs tracking-widest uppercase text-gray-400">
            powered by <span className="text-[#e4007c] font-bold ml-1">PURURU</span>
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
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 px-6 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-black/60 backdrop-blur-sm rounded-2xl p-5 border border-white/10 space-y-5"
        >
          {/* Title */}
          <div className="bg-black/40 rounded-xl p-4 border border-white/10">
            <h1 className="text-xl md:text-2xl font-bold text-white mb-2">{t.title}</h1>
            <p className="text-white/80 text-sm">{t.subtitle}</p>
          </div>

          {/* Mission & Vision */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-black/40 rounded-xl p-4 border border-white/10">
              <h3 className="text-xs uppercase tracking-wider text-pink-400 mb-2 font-medium">{t.missionTitle}</h3>
              <p className="text-white/80 text-sm">{t.missionText}</p>
            </div>
            <div className="bg-black/40 rounded-xl p-4 border border-white/10">
              <h3 className="text-xs uppercase tracking-wider text-pink-400 mb-2 font-medium">{t.visionTitle}</h3>
              <p className="text-white/80 text-sm">{t.visionText}</p>
            </div>
          </div>

          {/* Values Grid - PURURU IA */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {t.values.map((value, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 + idx * 0.05 }}
                className="bg-black/40 rounded-lg p-3 border border-white/10"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-amber-400 font-bold text-lg">{value.letter}</span>
                  <span className="text-gray-400 text-xs">({value.name})</span>
                </div>
                <p className="text-white/70 text-xs leading-relaxed">{value.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* Closing */}
          <div className="border-t border-gray-700/50 pt-4">
            <p className="text-white/90 text-sm mb-2">{t.closingMain}</p>
            <p className="text-gray-400 text-xs">{t.closingSub}</p>
          </div>

          {/* Badge */}
          <div className="flex justify-end">
            <span className="text-[10px] uppercase tracking-widest text-gray-400 px-3 py-1 rounded-full border border-gray-600">
              {t.badge}
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PururuSlide13IA;