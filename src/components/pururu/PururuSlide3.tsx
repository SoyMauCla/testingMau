import { motion } from 'framer-motion';
import logoMDC from '@/assets/logo-mdc-principal.png';
import logoPururu from '@/assets/logo-pururu.png';
import type { PururuLanguage } from '@/pages/PururuPresentation';

interface PururuSlide3Props {
  language: PururuLanguage;
  onLanguageChange: (lang: PururuLanguage) => void;
}

const content = {
  es: {
    title: "La Presentación",
    titleHighlight: "PURURU",
    subtitle: "El corazón de la venta · Centro operativo",
    description: 'Una "navaja suiza" que usa solo lo necesario para cada familia, estandariza el discurso y hace la presentación más rápida, clara y visual.',
    pillars: [
      { title: "ESTANDARIZA", subtitle: "LA HISTORIA", icon: "📋" },
      { title: "SINCRONIZA", subtitle: "LINER Y CLOSER", icon: "🔗" },
      { title: "ACELERA", subtitle: "TIEMPOS", icon: "⚡" }
    ],
    featuresTitle: "Todo en una sola pantalla",
    features: [
      "Videos aspiracionales",
      "Mapa interactivo avanzado",
      "Socio vs No Socio",
      "X365 · RCI · Signature",
      "Cotizador visual de 3 caminos"
    ],
    benefits: [
      {
        number: "1",
        title: "Un solo estándar para toda la sala",
        description: "La gerencia define el orden, las imágenes y los mensajes clave. Todos muestran la misma película."
      },
      {
        number: "2",
        title: "Flexible según cada familia",
        description: "Funciona como navaja suiza: el asesor abre solo las herramientas que esa familia necesita ver."
      },
      {
        number: "3",
        title: "Conecta con los datos del Survey",
        description: "Se alimenta del Survey: gasto vacacional, destinos, motivaciones y perfil emocional."
      },
      {
        number: "4",
        title: "Mejores tiempos, mejor negociación",
        description: "Todo integrado reduce tiempo muerto y libera más tiempo para negociar."
      },
      {
        number: "5",
        title: "El centro del ecosistema Pururu",
        description: "De aquí nace el uso de Manager, Eye of God, Exits y MiniBack."
      }
    ],
    badge: "Diapositiva 3 · Presentación PURURU como centro operativo"
  },
  en: {
    title: "The",
    titleHighlight: "PURURU",
    titleSuffix: " Presentation",
    subtitle: "The heart of the sale · Operating core",
    description: 'A "Swiss army knife" that uses only what\'s needed for each family, standardizes the pitch and makes the presentation faster, clearer and more visual.',
    pillars: [
      { title: "STANDARDIZE", subtitle: "THE STORY", icon: "📋" },
      { title: "SYNCHRONIZE", subtitle: "LINER & CLOSER", icon: "🔗" },
      { title: "ACCELERATE", subtitle: "TIMING", icon: "⚡" }
    ],
    featuresTitle: "Everything in one screen",
    features: [
      "Aspirational videos",
      "Advanced interactive map",
      "Member vs Non-member",
      "X365 · RCI · Signature",
      "3-path visual quoter"
    ],
    benefits: [
      {
        number: "1",
        title: "One standard for the entire room",
        description: "Management defines order, images, and key messages. Everyone shows the same movie."
      },
      {
        number: "2",
        title: "Flexible for each family",
        description: "Works like a Swiss army knife: the advisor opens only the tools that family needs."
      },
      {
        number: "3",
        title: "Connects with Survey data",
        description: "Feeds from Survey: vacation spending, destinations, motivations, and emotional profile."
      },
      {
        number: "4",
        title: "Better timing, better negotiation",
        description: "Everything integrated reduces downtime and frees more time to negotiate."
      },
      {
        number: "5",
        title: "The center of the Pururu ecosystem",
        description: "From here comes the use of Manager, Eye of God, Exits, and MiniBack."
      }
    ],
    badge: "Slide 3 · PURURU Presentation as operating core"
  }
};

const PururuSlide3 = ({ language, onLanguageChange }: PururuSlide3Props) => {
  const t = content[language];

  const toggleLang = (e: React.MouseEvent) => {
    e.stopPropagation();
    onLanguageChange(language === 'es' ? 'en' : 'es');
  };

  return (
    <div className="relative w-full h-full overflow-y-auto">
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

        {/* Title Section */}
        <motion.div 
          className="text-center mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-2xl md:text-4xl font-bold text-white mb-2">
            {t.title} <span className="text-pink-500">{t.titleHighlight}</span>
            {language === 'en' && ' Presentation'}
          </h1>
          <p className="text-sm md:text-base text-gray-300 tracking-wide">
            {t.subtitle}
          </p>
        </motion.div>

        {/* Main Description */}
        <motion.div 
          className="bg-black/60 backdrop-blur-sm rounded-xl p-4 mb-6 border border-white/10"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <p className="text-sm md:text-base text-gray-200 text-center leading-relaxed">
            {t.description.split('"').map((part, idx) => 
              idx === 1 ? <span key={idx} className="text-pink-400 font-semibold">"{part}"</span> : part
            )}
          </p>
        </motion.div>

        {/* Three Pillars */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {t.pillars.map((pillar, idx) => (
            <motion.div
              key={idx}
              className="bg-gradient-to-b from-pink-500/30 to-purple-600/40 backdrop-blur-sm rounded-lg p-3 text-center border border-pink-500/30"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + idx * 0.1, duration: 0.4 }}
            >
              <div className="text-2xl mb-1">{pillar.icon}</div>
              <div className="text-xs md:text-sm font-bold text-white tracking-wider">{pillar.title}</div>
              <div className="text-[10px] md:text-xs text-pink-300">{pillar.subtitle}</div>
            </motion.div>
          ))}
        </div>

        {/* Features List */}
        <motion.div 
          className="bg-black/60 backdrop-blur-sm rounded-xl p-4 mb-6 border border-white/10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <h3 className="text-xs uppercase tracking-widest text-pink-400 mb-3 text-center">
            {t.featuresTitle}
          </h3>
          <div className="flex flex-wrap justify-center gap-2">
            {t.features.map((feature, idx) => (
              <span 
                key={idx}
                className="bg-white/10 text-white text-xs px-3 py-1.5 rounded-full border border-white/20"
              >
                {feature}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {t.benefits.map((benefit, idx) => (
            <motion.div
              key={idx}
              className="bg-black/60 backdrop-blur-sm rounded-lg p-4 border border-white/10 hover:border-pink-500/50 transition-colors"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + idx * 0.1, duration: 0.4 }}
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {benefit.number}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white mb-1">{benefit.title}</h4>
                  <p className="text-xs text-gray-400 leading-relaxed">{benefit.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Footer */}
        <motion.div 
          className="mt-6 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.5 }}
        >
          <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500">
            {t.badge}
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default PururuSlide3;