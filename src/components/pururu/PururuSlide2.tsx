import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import logoMDC from '@/assets/logo-mdc-principal.png';
import logoPururu from '@/assets/logo-pururu.png';
import type { PururuLanguage } from '@/pages/PururuPresentation';

interface PururuSlide2Props {
  onNodeClick: () => void;
  language: PururuLanguage;
  onLanguageChange: (lang: PururuLanguage) => void;
}

type NodeKey = 'survey' | 'eye' | 'exits' | 'miniback' | 'closer' | 'manager' | 'tools' | 'academy' | 'radiografia';

const uiText = {
  es: {
    logo: { prefix: "MÉXICO DESTINATION CLUB · ", highlight: "MDC" },
    powered: { prefix: "Powered by ", highlight: "PURURU" },
    titleMain: "El ecosistema operativo que unifica toda la venta",
    titleSub: "Todo inicia y termina en la Presentación PURURU: el núcleo que organiza tiempo, movimiento y decisión en una operación con más de 500 personas y cientos de prospectos diarios.",
    chip1: "Integra línea, Exits y MiniBack en un solo sistema",
    chip2: "Hace la venta más visual, clara y medible",
    chip3: "Prepara a MDC para un Neuro-Operational Brain",
    coreTag: "Centro operativo",
    coreTitle: "Presentación PURURU",
    coreSub: "Estandariza discurso, integra herramientas y facilita la decisión.",
    neuro: "NEURODATA · Tablero ejecutivo con todo lo que ocurre en la operación",
    footer: "La Presentación PURURU es el centro: organiza tiempo, movimiento, valor y datos de toda la operación.",
    badge: "Diapositiva 2 · Ecosistema completo",
    nodes: {
      survey: { tag: "Módulo 1", title: "Survey emocional", text: "Perfil vacacional y emocional digitalizado." },
      eye: { tag: "Módulo 2", title: "Eye of God", text: "Tiempos, filas y calor emocional por mesa." },
      exits: { tag: "Módulo 3", title: "Exits", text: "Radiografía de lo que pasó en línea." },
      miniback: { tag: "Módulo 4", title: "MiniBack", text: "Cuántos prospectos siguen dentro del sistema." },
      closer: { tag: "Módulo 5", title: "Desempeño del closer", text: "Percepción del liner sobre el cierre." },
      manager: { tag: "Módulo 6", title: "Manager · 4 mesas", text: "Un tablero para manejar cuatro negociaciones." },
      tools: { tag: "Módulo 7", title: "Herramientas y mapas", text: "Comparadores, proyección y mapa interactivo." },
      academy: { tag: "Módulo 8", title: "The Academy", text: "Todo el conocimiento en un solo lugar." },
      radiografia: { tag: "Módulo 9", title: "Radiografía Vacacional", text: "Comparativo claro: cómo vacacionas hoy vs. con MDC." }
    }
  },
  en: {
    logo: { prefix: "MEXICO DESTINATION CLUB · ", highlight: "MDC" },
    powered: { prefix: "Powered by ", highlight: "PURURU" },
    titleMain: "The operating ecosystem that unifies the whole sales flow",
    titleSub: "Everything starts and ends in the PURURU Presentation: the core that organizes time, movement and decision in an operation with 500+ people and hundreds of daily prospects.",
    chip1: "Integrates line, Exits and MiniBack in one system",
    chip2: "Makes the sale more visual, clear and measurable",
    chip3: "Prepares MDC for a Neuro-Operational Brain",
    coreTag: "Operating core",
    coreTitle: "PURURU Presentation",
    coreSub: "Standardizes the script, connects tools and makes decisions easier.",
    neuro: "NEURODATA · Executive dashboard with everything happening in the operation",
    footer: "The PURURU Presentation is the center: it organizes time, movement, value and data of the whole operation.",
    badge: "Slide 2 · Full ecosystem",
    nodes: {
      survey: { tag: "Module 1", title: "Emotional survey", text: "Digital emotional and vacation profile." },
      eye: { tag: "Module 2", title: "Eye of God", text: "Times, queues and emotional heat per table." },
      exits: { tag: "Module 3", title: "Exits", text: "X-ray of what really happened in the line." },
      miniback: { tag: "Module 4", title: "MiniBack", text: "How many prospects stay inside the ecosystem." },
      closer: { tag: "Module 5", title: "Closer performance", text: "Liner's perception of the closer." },
      manager: { tag: "Module 6", title: "Manager · 4 tables", text: "A board to handle four negotiations at once." },
      tools: { tag: "Module 7", title: "Tools and maps", text: "Comparators, projection and interactive map." },
      academy: { tag: "Module 8", title: "The Academy", text: "All knowledge in one place." },
      radiografia: { tag: "Module 9", title: "Vacation X-Ray", text: "Clear comparison: how you vacation today vs. with MDC." }
    }
  }
};

const modalCopy = {
  es: {
    survey: {
      tag: "Módulo 1 · Survey emocional y vacacional",
      title: "Digitalizar el primer contacto con el prospecto",
      text: "El Survey sustituye los formatos en papel y captura de forma clara: gasto vacacional, frecuencia, destinos, motivaciones y razones de viaje. Integra además un perfil emocional por numerología, que ayuda a liners y closers a saber qué frases motivan, cuáles desmotivan y por dónde es más efectivo llevar la conversación."
    },
    eye: {
      tag: "Módulo 2 · Eye of God (GoldenEye)",
      title: "Controlar tiempos, filas y calor emocional en tiempo real",
      text: "Eye of God mide el movimiento completo: filas Q y CT, hosteo en distintas locaciones, tiempo desde que se toma la pareja hasta que llega a la sala, uso de herramientas, llegada del closer al punto de información y al turnover. Un sistema de semáforos por mesa (verde, amarillo, rojo) permite a gerencia mover closers y liners antes de que se enfríe el prospecto."
    },
    exits: {
      tag: "Módulo 3 · Exits",
      title: "Radiografía de lo que realmente pasó en la línea",
      text: "La plataforma Exit administra filas, movimiento y encuestas de salida. Registra si el tour fue in-house u out-house, tipo de pareja (Q, QA, QB, CTA, CTB, CT, NQ), quién fue el liner y el closer, si se explicaron tarifas y beneficios, motivos de no compra, percepción de calidad y cuánto vendió cada Exit y con qué membresía. Ofrece una visión completa de lo que ocurre en la sala."
    },
    miniback: {
      tag: "Módulo 4 · MiniBack",
      title: "Medir cuánta gente se mantiene dentro del ecosistema",
      text: "MiniBack registra cuántos paquetes se venden por día, si el prospecto viene de in-house u out-house, si la venta fue en español o inglés y qué tipo de paquete se colocó. Permite saber qué porcentaje de tours no cerrados en membresía se convierten al menos en paquetes vacacionales y cuántos prospectos se mantienen dentro del sistema para una segunda conversación futura."
    },
    closer: {
      tag: "Módulo 5 · Desempeño del closer",
      title: "Medir cómo se está cerrando realmente en la sala",
      text: "La encuesta de closers, llenada por los liners, mide tiempos de llegada a la mesa, claridad en la explicación, calidad del trato y percepción general del cierre. Ayuda a identificar quién está explicando bien, quién necesita entrenamiento y qué patrones de comportamiento se repiten en los cierres exitosos."
    },
    manager: {
      tag: "Módulo 6 · Manager · 4 mesas en paralelo",
      title: "Dar al closer un tablero para negociar con cuatro familias a la vez",
      text: "El módulo Manager permite a cada closer manejar cuatro mesas simultáneamente: ver gasto vacacional, apellido de la familia, nombre del liner y activar herramientas clave (socio vs no socio, X365, RCI). Desde ahí cotiza membresías, calcula pagos y arma los tres caminos del cliente como KPIs claros: no comprar y gastar más, entrar con una membresía de acceso o ir directo a una membresía de alto valor."
    },
    tools: {
      tag: "Módulo 7 · Herramientas de valor y mapas interactivos",
      title: "Hacer el valor visible, no solo explicarlo",
      text: "Incluye comparadores socio vs no socio, proyección vacacional, calculadora simplificada, X365, RCI, Signature y un mapa interactivo tipo Google Earth más avanzado que las herramientas oficiales. El mapa permite mostrar hoteles, rooftops, restaurantes y experiencias de forma inmediata, haciendo la venta mucho más visual y fácil de entender."
    },
    academy: {
      tag: "Módulo 8 · The Academy",
      title: "Estandarizar el conocimiento de todo MDC",
      text: "The Academy reúne manual del producto, Earthcheck, pasos MDC, videos y exámenes cortos que vuelven divertido aprender. Evita depender de chats y archivos sueltos. Cada actualización se refleja al mismo tiempo para todos, mejorando gobernanza, onboarding y consistencia en la forma de vender."
    },
    radiografia: {
      tag: "Módulo 9 · Radiografía Vacacional",
      title: "Mostrar al cliente cómo cambia su forma de vacacionar con MDC",
      text: "La Radiografía Vacacional recaba toda la información del cliente y presenta un comparativo claro: cómo está vacacionando actualmente vs. cómo sería vacacionar con una membresía MDC. Muestra las virtudes de manera visual, concisa y persuasiva, facilitando que el prospecto entienda el valor real de convertirse en socio."
    }
  },
  en: {
    survey: {
      tag: "Module 1 · Emotional & vacation survey",
      title: "Digitizing the very first contact with the prospect",
      text: "The Survey replaces paper forms and clearly captures: vacation spend, frequency, destinations, motivations and reasons to travel. It also integrates an emotional profile through numerology so liners and closers know which phrases motivate, which de-motivate and how to approach each couple more effectively."
    },
    eye: {
      tag: "Module 2 · Eye of God (GoldenEye)",
      title: "Controlling time, queues and emotional heat in real time",
      text: "Eye of God tracks the full movement: Q and CT queues, hosting locations, time from first contact to sales room, tool usage, closer arrival at the information point and at turnover. A traffic-light system per table (green, yellow, red) lets management move closers and liners before prospects cool down."
    },
    exits: {
      tag: "Module 3 · Exits",
      title: "X-ray of what really happened in the line",
      text: "The Exit platform manages queues, movement and exit surveys. It records whether the tour was in-house or outhouse, couple type (Q, QA, QB, CTA, CTB, CT, NQ), which liner and closer handled it, if rates and benefits were explained, reasons for not buying, perceived quality and how much each Exit sold and with which membership. It delivers a full picture of what is happening in the room."
    },
    miniback: {
      tag: "Module 4 · MiniBack",
      title: "Measuring how many prospects stay inside the ecosystem",
      text: "MiniBack records how many packages are sold per day, whether the prospect comes from in-house or outhouse, if the sale was in Spanish or English and which package was purchased. It shows what percentage of tours that didn't close in membership still convert into vacation packages and how many prospects remain in the system for a second conversation."
    },
    closer: {
      tag: "Module 5 · Closer performance",
      title: "Understanding how closing is really happening in the room",
      text: "The closer survey, completed by the liners, measures arrival times at the table, clarity of explanation, quality of interaction and overall perception of the closing. It helps identify who explains well, who needs training and what behavioral patterns are present in successful closes."
    },
    manager: {
      tag: "Module 6 · Manager · 4 tables in parallel",
      title: "Giving the closer a board to handle four families at once",
      text: "The Manager module lets each closer handle four tables simultaneously: see vacation spend, family name, liner name and trigger key tools (member vs non-member, X365, RCI). From there they can quote memberships, calculate payments and present the three customer paths as clear KPIs: not buying and spending more, entering with an access membership, or going directly to a high-value membership."
    },
    tools: {
      tag: "Module 7 · Value tools and interactive maps",
      title: "Making value visible, not just verbal",
      text: "It includes member vs non-member comparators, vacation projection, simplified calculator, X365, RCI, Signature and an interactive map similar to Google Earth, more advanced than the official tools. The map instantly shows hotels, rooftops, restaurants and experiences, making the sale far more visual and easy to understand."
    },
    academy: {
      tag: "Module 8 · The Academy",
      title: "Standardizing knowledge across all MDC",
      text: "The Academy gathers product manual, Earthcheck, MDC steps, videos and short quizzes that make learning engaging. It avoids relying on chats and loose files. Each update appears for everyone at the same time, improving governance, onboarding and consistency in how the product is presented."
    },
    radiografia: {
      tag: "Module 9 · Vacation X-Ray",
      title: "Showing the client how their vacation habits change with MDC",
      text: "The Vacation X-Ray gathers all the client's information and presents a clear comparison: how they currently vacation vs. how they would vacation with an MDC membership. It displays benefits in a visual, concise and persuasive way, making it easier for prospects to understand the real value of becoming a member."
    }
  }
};

const leftNodes: NodeKey[] = ['survey', 'eye', 'exits', 'miniback'];
const rightNodes: NodeKey[] = ['closer', 'manager', 'tools', 'academy', 'radiografia'];

const PururuSlide2 = ({ onNodeClick, language, onLanguageChange }: PururuSlide2Props) => {
  const [activeModal, setActiveModal] = useState<NodeKey | null>(null);

  const t = uiText[language];

  const handleNodeClick = (e: React.MouseEvent, nodeKey: NodeKey) => {
    e.stopPropagation();
    onNodeClick();
    setActiveModal(nodeKey);
  };

  const closeModal = () => {
    setActiveModal(null);
  };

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
      <div className="flex justify-between items-start mb-2">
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
      <div className="mb-4">
        <h1 className="text-xl md:text-2xl lg:text-3xl font-semibold text-white mb-2">
          {t.titleMain}
        </h1>
        <p className="text-xs md:text-sm text-gray-400 max-w-2xl">
          {t.titleSub}
        </p>
        <div className="flex flex-wrap gap-2 mt-3">
          {[t.chip1, t.chip2, t.chip3].map((chip, i) => (
            <div
              key={i}
              className="text-[10px] uppercase tracking-[0.14em] px-3 py-1 rounded-full border border-gray-500/50 text-gray-400 bg-slate-900/90 backdrop-blur-sm"
            >
              {chip}
            </div>
          ))}
        </div>
      </div>

      {/* Diagram */}
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-4xl flex items-center justify-between gap-4">
          {/* Left Column */}
          <div className="flex-1 flex flex-col gap-3">
            {leftNodes.map((nodeKey, i) => (
              <motion.button
                key={nodeKey}
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                onClick={(e) => handleNodeClick(e, nodeKey)}
                className="relative text-left rounded-xl bg-slate-900/95 border border-gray-500/70 shadow-lg p-3 backdrop-blur-sm cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:border-pink-500 hover:bg-slate-900/98 group"
              >
                {/* Connector line */}
                <div className="absolute top-1/2 -right-6 w-6 h-px bg-gray-500/60 hidden md:block" />
                
                <div className="text-[10px] uppercase tracking-[0.14em] text-gray-400 mb-1">
                  {t.nodes[nodeKey].tag}
                </div>
                <div className="text-sm font-semibold text-white mb-0.5">
                  {t.nodes[nodeKey].title}
                </div>
                <div className="text-xs text-gray-400">
                  {t.nodes[nodeKey].text}
                </div>
              </motion.button>
            ))}
          </div>

          {/* Center */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="flex-[1.2] flex flex-col items-center justify-center gap-4"
          >
            <div 
              className="w-40 h-40 md:w-48 md:h-48 rounded-full flex items-center justify-center text-center p-4"
              style={{
                background: 'radial-gradient(circle at top, #0f172a 0%, #020617 55%, #020617 100%)',
                border: '1px solid rgba(248, 250, 252, 0.08)',
                boxShadow: '0 0 40px rgba(228, 0, 124, 0.5)'
              }}
            >
              <div>
                <div className="text-[10px] uppercase tracking-[0.16em] text-pink-500 mb-1">
                  {t.coreTag}
                </div>
                <div className="text-sm md:text-base font-semibold text-white mb-1">
                  {t.coreTitle}
                </div>
                <div className="text-[10px] md:text-xs text-gray-400">
                  {t.coreSub}
                </div>
              </div>
            </div>
            
            {/* Neurodata bar */}
            <div 
              className="w-full max-w-xs text-center text-[10px] uppercase tracking-[0.14em] text-gray-300 bg-slate-900/90 rounded-lg py-2 px-4 border border-gray-500/50"
            >
              {t.neuro}
            </div>
          </motion.div>

          {/* Right Column */}
          <div className="flex-1 flex flex-col gap-3">
            {rightNodes.map((nodeKey, i) => (
              <motion.button
                key={nodeKey}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                onClick={(e) => handleNodeClick(e, nodeKey)}
                className="relative text-left rounded-xl bg-slate-900/95 border border-gray-500/70 shadow-lg p-3 backdrop-blur-sm cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:border-pink-500 hover:bg-slate-900/98 group"
              >
                {/* Connector line */}
                <div className="absolute top-1/2 -left-6 w-6 h-px bg-gray-500/60 hidden md:block" />
                
                <div className="text-[10px] uppercase tracking-[0.14em] text-gray-400 mb-1">
                  {t.nodes[nodeKey].tag}
                </div>
                <div className="text-sm font-semibold text-white mb-0.5">
                  {t.nodes[nodeKey].title}
                </div>
                <div className="text-xs text-gray-400">
                  {t.nodes[nodeKey].text}
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-gray-700/50 flex justify-between items-center">
        <span className="text-xs text-gray-400">
          {t.footer}
        </span>
        <span className="text-[10px] uppercase tracking-[0.18em] px-3 py-1 rounded-full border border-gray-500/60 text-gray-400">
          {t.badge}
        </span>
      </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {activeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={closeModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="relative max-w-lg w-full rounded-2xl p-6 bg-slate-900/95 border border-gray-500/70 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="text-[10px] uppercase tracking-[0.14em] text-pink-500 mb-2">
                {modalCopy[language][activeModal].tag}
              </div>
              <h3 className="text-lg font-semibold text-white mb-3">
                {modalCopy[language][activeModal].title}
              </h3>
              <p className="text-sm text-gray-300 leading-relaxed">
                {modalCopy[language][activeModal].text}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default PururuSlide2;