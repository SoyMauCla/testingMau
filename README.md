# Historia Xcaret - Presentación Interactiva

Una aplicación web avanzada de presentación educativa sobre la historia de Xcaret, desarrollada con React, TypeScript y Tailwind CSS.

## 🚀 Características

- **Presentación interactiva** con 26 diapositivas profesionales
- **Navegación intuitiva** por gestos táctiles y teclado
- **Preguntas interactivas** con almacenamiento de respuestas
- **Sistema de modales** para herramientas educativas
- **Botones de acción contextuales** según la diapositiva
- **Diseño responsive** optimizado para móviles y desktop
- **SEO optimizado** para buscadores

## 🎯 Tecnologías

- **React 18** - Framework de interfaz de usuario
- **TypeScript** - Tipado estático para mayor robustez
- **Tailwind CSS** - Sistema de diseño cohesivo
- **Vite** - Herramienta de desarrollo rápida
- **React Router** - Navegación entre páginas

## 📁 Estructura del Proyecto

```
src/
├── components/presentation/     # Componentes de la presentación
├── hooks/                      # Hooks personalizados
├── types/                      # Definiciones de TypeScript
├── config/                     # Configuración de la presentación
└── pages/                      # Páginas principales

public/
├── assets/logos/              # Logos e iconos
├── diapositivas/              # Imágenes de las diapositivas
└── [herramientas].html        # Archivos HTML para modales
```

## 🛠️ Instalación y Desarrollo

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo
npm run dev

# Build para producción
npm run build
```

## 📝 Configuración

Edita `src/config/presentationConfig.ts` para personalizar:
- Número de diapositivas
- Configuración de acciones por diapositiva
- URLs de herramientas y recursos externos

## 🎮 Navegación

- **Teclado**: 
  - ← → Navegar diapositivas
  - ↑ Mostrar menú de acciones
  - ↓ Ocultar menú
  - ESC Cerrar modal

- **Táctil**:
  - Deslizar horizontalmente: Navegar
  - Deslizar verticalmente: Mostrar/ocultar menú

## 📋 Archivos Requeridos

Coloca estos archivos en sus respectivas carpetas:

1. **Diapositivas**: `public/diapositivas/diapositiva1.jpg` hasta `diapositiva26.jpg`
2. **Logo**: `public/assets/logos/logo-mdc-principal.png`
3. **Herramientas**: Archivos HTML en `public/` según configuración

## 🌐 Deploy

Para desplegar tu aplicación:

1. Ejecuta `npm run build`
2. Sube el contenido de `dist/` a tu servidor
3. Configura tu servidor para servir `index.html` en todas las rutas

## 📄 Licencia

Este proyecto es parte del sistema educativo de México Destination Club.
