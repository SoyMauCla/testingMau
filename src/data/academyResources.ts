export interface AcademyResource {
  id: string;
  title: string;
  type: 'video' | 'tool' | 'document';
  url: string;
  description?: string;
  category?: string;
  icon?: string;
  openInNewTab?: boolean;
  isNew?: boolean;
}

export const academyResources: AcademyResource[] = [
  {
    id: 'manual-interactivo-producto',
    title: 'Manual Interactivo Enero 2026',
    type: 'tool',
    url: '/manual-producto',
    description: 'Explora el manual interactivo con toda la información de productos MDC',
    category: 'Herramientas',
    openInNewTab: false,
    isNew: true
  },
  {
    id: 'ftm-ftb-armando',
    title: 'FTM y FTB por Armando Garcia',
    type: 'tool',
    url: 'https://ftmarmandogarcia.netlify.app/',
    description: 'Entrenamiento FTM y FTB con Armando Garcia',
    category: 'Entrenamiento',
    openInNewTab: true,
    isNew: true
  },
  {
    id: 'earthcheck-auditoria',
    title: 'Repasa Earthcheck y no falles en tu Auditoría 😊',
    type: 'tool',
    url: 'https://earthcheck.netlify.app',
    description: 'Preparación completa para tu auditoría de Earthcheck',
    category: 'Certificaciones',
    openInNewTab: true,
    isNew: false
  },
  {
    id: 'repasa-pasos-tour',
    title: 'Repasa los pasos del tour',
    type: 'tool',
    url: 'https://pasos-mdc.netlify.app',
    description: 'Herramienta interactiva para repasar los pasos fundamentales del tour',
    category: 'Fundamentos'
  },
  {
    id: 'luis-sosa-parte-1',
    title: 'Pasos por Luis Sosa, por qué hacemos lo que hacemos - Parte 1',
    type: 'video',
    url: 'https://www.youtube.com/watch?v=xqsxWlQcaW4',
    description: 'Primera parte del entrenamiento fundamental por Luis Sosa',
    category: 'Entrenamiento'
  },
  {
    id: 'luis-sosa-parte-2',
    title: 'Pasos por Luis Sosa, por qué hacemos lo que hacemos - Parte 2',
    type: 'video',
    url: 'https://www.youtube.com/watch?v=pdmznVJyxC8',
    description: 'Segunda parte del entrenamiento fundamental por Luis Sosa',
    category: 'Entrenamiento'
  },
  {
    id: 'guia-exito-outhouse',
    title: 'Guía de éxito Outhouse',
    type: 'document',
    url: 'https://drive.google.com/file/d/1VxTHBqz1h1G2UQ8aLF5_PBmdi2jO2hzq/view?usp=sharing',
    description: 'El pitch esencial para tu memoria a largo plazo. Refuerza tu dominio mediante repetición espaciada.',
    category: 'Guías'
  },
  {
    id: 'mdc-black-linea',
    title: 'MDC Black Linea',
    type: 'document',
    url: 'https://drive.google.com/file/d/1qkLtg1NNNDpjWlMEQ03GwbH0q1J16VwC/view?usp=sharing',
    description: 'Versión 2.0 del pitch actualizado. Contenido consolidado para dominio experto.',
    category: 'Guías'
  },
  {
    id: 'aprende-con-pururu',
    title: 'Aprende con PURURU',
    type: 'tool',
    url: 'https://aprende-con-pururu.netlify.app',
    description: 'Plataforma de aprendizaje interactivo con PURURU',
    category: 'Herramientas'
  }
];

// Función helper para convertir URLs de YouTube y Google Drive a formato embed
export const getEmbedUrl = (url: string, type: AcademyResource['type']): string => {
  if (type === 'video' && url.includes('youtube.com/watch')) {
    const videoId = url.split('v=')[1]?.split('&')[0];
    return `https://www.youtube.com/embed/${videoId}`;
  }
  
  // Convertir URLs de Google Drive de /view a /preview para embedding
  if (type === 'document' && url.includes('drive.google.com/file/d/')) {
    return url.replace('/view', '/preview');
  }
  
  return url;
};

// Colores por tipo de recurso (basado en neurociencia del aprendizaje)
export const resourceColors: Record<AcademyResource['type'], string> = {
  video: '#3b82f6',    // Azul - contenido audiovisual
  tool: '#10b981',     // Verde - herramientas interactivas
  document: '#f97316'  // Naranja - documentos y lecturas
};
