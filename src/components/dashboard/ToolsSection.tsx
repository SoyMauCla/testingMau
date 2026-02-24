import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProposal } from '@/hooks/useProposal';
import { Modal } from '@/components/presentation/Modal';
import { BenefitsCircle } from './BenefitsCircle';
import { ViewModeDialog } from './ViewModeDialog';

// Colores por categoría
const CATEGORY_COLORS = {
  captura: '#0891b2',      // Cyan-600
  hoteles: '#059669',      // Emerald-600
  membresias: '#E4007C',   // Rosa MDC
  calculadoras: '#f97316', // Orange-500
  rci: '#E31837',          // Rojo RCI
  closer: '#2563eb',       // Blue-600
  recursos: '#374151',     // Gray-700
};

// Definición de herramientas organizadas por categoría
const toolCategories = [
  {
    id: 'captura',
    title: '📋 Captura y Perfilamiento',
    color: CATEGORY_COLORS.captura,
    tools: [
      {
        id: 'survey',
        title: 'Survey de Perfil',
        description: 'Captura de datos del cliente.',
        icon: 'ballot',
        href: '/survey',
        isRoute: true
      }
    ]
  },
  {
    id: 'hoteles',
    title: '🏨 Hoteles y Experiencia Xcaret',
    color: CATEGORY_COLORS.hoteles,
    tools: [
      {
        id: 'mapa-xcaret',
        title: 'Mapa Interactivo',
        description: 'Explora Hoteles Xcaret.',
        icon: 'map',
        href: '/mapa-xcaret',
        isRoute: true,
        useModal: true
      },
      {
        id: 'history-xcaret',
        title: 'History of Xcaret 🇺🇸',
        description: 'English presentation version.',
        icon: 'language',
        href: '/history-xcaret',
        isRoute: true,
        useModal: false
      }
    ]
  },
  {
    id: 'membresias',
    title: '💎 Membresías y Cotización',
    color: CATEGORY_COLORS.membresias,
    tools: [
      {
        id: 'membresias',
        title: 'México Destination Club',
        description: 'Explora todos los niveles de membresías.',
        icon: 'workspace_premium',
        href: '/membresias?embed=true',
        isRoute: true,
        useModal: true
      },
      {
        id: 'cotizador-membresias',
        title: 'Cotizador de Membresías',
        description: 'Compara dos opciones lado a lado.',
        icon: 'compare',
        href: '/cotizador-membresias?embed=true',
        isRoute: true,
        useModal: true
      },
      {
        id: 'worksheet',
        title: 'Worksheet',
        description: 'Empieza por el packeo de regalos.',
        icon: 'logo',
        iconImage: '/assets/logos/logo-worksheet-icon.png',
        href: '/worksheet?embed=true',
        isRoute: true,
        useModal: true
      }
    ]
  },
  {
    id: 'calculadoras',
    title: '🧮 Calculadoras y Proyección',
    color: CATEGORY_COLORS.calculadoras,
    tools: [
      {
        id: 'calculadora-vacacional',
        title: 'Calculadora Vacacional',
        description: 'Cálculo rápido de inversión.',
        icon: 'functions',
        href: '/calculadora-vacacional?embed=true',
        isRoute: true,
        useModal: true
      },
      {
        id: 'proyeccion-vacacional',
        title: 'Uso, Gusto y Valor',
        description: 'Proyección vacacional final.',
        icon: 'calculate',
        href: '/proyeccion-vacacional',
        isRoute: true,
        useModal: true
      },
      {
        id: 'dashboard-unificado',
        title: 'Dashboard Unificado (HTML)',
        description: 'Vista rápida de beneficios.',
        icon: 'dashboard',
        href: '/dashboard-unificado.html',
        isRoute: false,
        useModal: true
      }
    ]
  },
  {
    id: 'rci',
    title: '🌍 RCI y Viajes Mundiales',
    color: CATEGORY_COLORS.rci,
    tools: [
      {
        id: 'rci-destinations',
        title: 'Viajemos juntos con RCI',
        description: 'Explora destinos alrededor del mundo.',
        icon: 'flight',
        href: '/rci-destinations?embed=true',
        isRoute: true,
        useModal: true
      },
      {
        id: 'rci-mapa',
        title: 'Red RCI Mundial',
        description: 'Mapa interactivo de resorts RCI.',
        icon: 'location_on',
        href: 'https://mapasrci.netlify.app',
        isRoute: false,
        useModal: false
      }
    ]
  },
  {
    id: 'closer',
    title: '⚙️ Herramientas Closer',
    color: CATEGORY_COLORS.closer,
    tools: [
      {
        id: 'closer-dashboard',
        title: 'Dashboard Operativo Closer',
        description: 'Gestión de mesas y seguimiento.',
        icon: 'monitoring',
        href: '/closer',
        isRoute: true,
        useModal: false
      }
    ]
  },
  {
    id: 'recursos',
    title: '📚 Recursos y Utilidades',
    color: CATEGORY_COLORS.recursos,
    tools: [
      {
        id: 'the-academy',
        title: 'The Academy 🎓',
        description: 'Recursos para tu entrenamiento.',
        icon: 'school',
        href: '/the-academy?embed=true',
        isRoute: true,
        useModal: true
      },
      {
        id: 'exit',
        title: 'Exit',
        description: 'Accede a la herramienta Exit.',
        icon: 'exit_to_app',
        href: 'https://exit.pururuneurodata.com',
        isRoute: false,
        useModal: false,
        customColor: '#FCD34D',
        textColor: '#000000'
      }
    ]
  }
];

interface Tool {
  id: string;
  title: string;
  description: string;
  icon: string;
  iconImage?: string;
  href: string;
  isRoute: boolean;
  useModal?: boolean;
  customColor?: string;
  textColor?: string;
}

export const ToolsSection = () => {
  const {
    visitedTools,
    markToolAsVisited,
    clearAllData
  } = useProposal();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalSrc, setModalSrc] = useState('');
  const [benefitsCircleOpen, setBenefitsCircleOpen] = useState(false);
  const [viewModeDialogOpen, setViewModeDialogOpen] = useState(false);
  const [pendingTool, setPendingTool] = useState<{ id: string; name: string; href: string; isRoute: boolean } | null>(null);
  
  const handleToolClick = (toolId: string, toolName: string, href: string, isRoute: boolean, useModal?: boolean) => {
    // Si es una URL externa, siempre abrir en nueva ventana
    if (href.startsWith('https://') || href.startsWith('http://')) {
      window.open(href, '_blank');
      markToolAsVisited(toolId);
      return;
    }

    // Si es un archivo HTML, siempre abrir en nueva ventana (evita bloqueos CORS/popup)
    if (href.endsWith('.html')) {
      window.open(href, '_blank');
      markToolAsVisited(toolId);
      return;
    }
    
    if (useModal) {
      // Mostrar diálogo de confirmación
      setPendingTool({ id: toolId, name: toolName, href, isRoute });
      setViewModeDialogOpen(true);
    } else if (isRoute) {
      markToolAsVisited(toolId);
    } else {
      window.open(href, '_blank');
      markToolAsVisited(toolId);
    }
  };

  const handleSelectHub = () => {
    if (!pendingTool) return;
    
    const embedSrc = pendingTool.href.includes('?') ? pendingTool.href : `${pendingTool.href}?embed=true`;
    setModalSrc(embedSrc);
    setModalOpen(true);
    markToolAsVisited(pendingTool.id);
    
    // Limpiar estado
    setViewModeDialogOpen(false);
    setPendingTool(null);
  };

  const handleSelectNewTab = () => {
    if (!pendingTool) return;
    
    // Remover parámetro embed si existe para versión completa
    const fullUrl = pendingTool.href.replace('?embed=true', '').replace('&embed=true', '');
    window.open(fullUrl, '_blank');
    markToolAsVisited(pendingTool.id);
    
    // Limpiar estado
    setViewModeDialogOpen(false);
    setPendingTool(null);
  };

  const handleCancelDialog = () => {
    setViewModeDialogOpen(false);
    setPendingTool(null);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setModalSrc('');
  };

  const handleFinishPresentation = () => {
    clearAllData();
  };

  const renderToolCard = (tool: Tool, categoryColor: string) => {
    const isVisited = visitedTools.includes(tool.id);
    const bgColor = tool.customColor || categoryColor;
    const textColor = tool.textColor || 'white';

    const cardContent = (
      <>
        {isVisited && (
          <div className="visited-check absolute top-2 right-2 bg-green-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm z-10">
            ✓
          </div>
        )}
        {tool.iconImage ? (
          <img 
            src={tool.iconImage} 
            alt={tool.title} 
            className="w-12 h-12 object-contain"
          />
        ) : (
          <span 
            className="material-symbols-outlined text-5xl" 
            style={{ color: textColor }}
          >
            {tool.icon}
          </span>
        )}
        <div>
          <h3 className="font-bold text-lg" style={{ color: textColor }}>
            {tool.title}
          </h3>
          <p 
            className="text-sm" 
            style={{ color: tool.textColor ? 'rgba(0, 0, 0, 0.7)' : 'rgba(255, 255, 255, 0.9)' }}
          >
            {tool.description}
          </p>
        </div>
      </>
    );

    const cardClasses = `flex items-center gap-4 p-5 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all text-left relative benefit-card cursor-pointer ${isVisited ? 'visited' : ''}`;

    // Si usa modal o es externo, renderizar como div clickeable
    if (tool.useModal || !tool.isRoute) {
      return (
        <div
          key={tool.id}
          onClick={() => handleToolClick(tool.id, tool.title, tool.href, tool.isRoute, tool.useModal)}
          className={cardClasses}
          style={{ backgroundColor: bgColor }}
        >
          {cardContent}
        </div>
      );
    }

    // Si es una ruta de React Router, usar Link
    return (
      <Link
        key={tool.id}
        to={tool.href}
        onClick={() => handleToolClick(tool.id, tool.title, tool.href, tool.isRoute, tool.useModal)}
        className={cardClasses}
        style={{ backgroundColor: bgColor }}
      >
        {cardContent}
      </Link>
    );
  };

  return (
    <section className="pt-6 pb-8">
      <h2 className="text-2xl font-bold text-slate-800 mb-8 text-center">
        Herramientas de Proyección y Descubrimiento
      </h2>
      
      <div className="max-w-7xl mx-auto space-y-8">
        {toolCategories.map((category) => (
          <div key={category.id} className="space-y-3">
            {/* Título de categoría */}
            <div className="flex items-center gap-3">
              <div 
                className="h-1 w-8 rounded-full" 
                style={{ backgroundColor: category.color }}
              />
              <h3 
                className="text-lg font-semibold"
                style={{ color: category.color }}
              >
                {category.title}
              </h3>
              <div 
                className="flex-1 h-px" 
                style={{ backgroundColor: `${category.color}30` }}
              />
            </div>
            
            {/* Grid de herramientas */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pl-4">
              {category.tools.map((tool) => renderToolCard(tool, category.color))}
            </div>
          </div>
        ))}

        {/* Sección de acciones adicionales */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-1 w-8 rounded-full bg-pink-500" />
            <h3 className="text-lg font-semibold text-pink-500">
              ✨ Acciones Rápidas
            </h3>
            <div className="flex-1 h-px bg-pink-500/30" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pl-4">
            {/* Botón Círculo de Beneficios */}
            <button 
              onClick={() => setBenefitsCircleOpen(true)} 
              className="flex items-center gap-4 p-5 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all text-left"
              style={{ backgroundColor: '#ec4899' }}
            >
              <span className="material-symbols-outlined text-5xl text-white">
                loyalty
              </span>
              <div>
                <h3 className="font-bold text-lg text-white">Círculo de Beneficios</h3>
                <p className="text-sm text-white/90">Accede a todas tus plataformas.</p>
              </div>
            </button>

            {/* Botón Califica tu Closer */}
            <button 
              onClick={() => window.open('https://calificacion.pururuneurodata.com', '_blank')} 
              className="flex items-center gap-4 p-5 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all text-left"
              style={{ backgroundColor: '#dc2626' }}
            >
              <span className="material-symbols-outlined text-5xl text-white">
                rate_review
              </span>
              <div>
                <h3 className="font-bold text-lg text-white">Califica tu Closer</h3>
                <p className="text-sm text-white/90">Comparte tu experiencia.</p>
              </div>
            </button>

            {/* Botón Finalizar Presentación */}
            <button 
              onClick={handleFinishPresentation} 
              className="flex items-center gap-4 p-5 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all text-left bg-slate-800"
            >
              <span className="material-symbols-outlined text-5xl text-white">
                flag
              </span>
              <div>
                <h3 className="font-bold text-lg text-white">Finalizar Presentación</h3>
                <p className="text-sm text-slate-300">Limpiar y cerrar sesión.</p>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Diálogo de selección de modo */}
      <ViewModeDialog
        isVisible={viewModeDialogOpen}
        toolName={pendingTool?.name || ''}
        onSelectHub={handleSelectHub}
        onSelectNewTab={handleSelectNewTab}
        onCancel={handleCancelDialog}
      />

      {/* Modal para herramientas embebidas */}
      <Modal isVisible={modalOpen} src={modalSrc} onClose={handleCloseModal} />

      {/* Modal Círculo de Beneficios */}
      <BenefitsCircle isOpen={benefitsCircleOpen} onClose={() => setBenefitsCircleOpen(false)} />
    </section>
  );
};
