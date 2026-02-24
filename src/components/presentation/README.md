# Sistema de Presentación Historia Xcaret

Este es un sistema de presentación interactivo profesional desarrollado en React/TypeScript que reemplaza la implementación HTML original.

## Arquitectura

### Componentes principales:
- `PresentationSystem`: Componente principal que orquesta toda la presentación
- `WelcomeSlide`: Diapositiva de bienvenida personalizable
- `Slide`: Componente reutilizable para diapositivas con imágenes
- `InteractiveOverlay`: Overlay para preguntas interactivas
- `ActionButtons`: Barra de botones de acción contextual
- `SlideIndicator`: Indicador de progreso de diapositivas
- `Modal`: Sistema de modales para herramientas

### Hooks personalizados:
- `usePresentation`: Manejo del estado y lógica de la presentación
- `useGestures`: Manejo de gestos táctiles y navegación por teclado

### Características técnicas:
- **TypeScript**: Tipado fuerte para mayor robustez
- **Tailwind CSS**: Sistema de diseño cohesivo y mantenible
- **React Hooks**: Estado y efectos optimizados
- **Responsive**: Adaptado para dispositivos móviles y desktop
- **Accesible**: Navegación por teclado y gestos táctiles
- **Modular**: Componentes reutilizables y configurables

## Configuración

La configuración de la presentación se encuentra en `src/config/presentationConfig.ts`:

```typescript
export const xcaretPresentationConfig: PresentationConfig = {
  totalImageSlides: 26,
  finalWebApp: "proyeccion-vacacional.html",
  actionsConfig: {
    // Configuración específica por diapositiva
  }
};
```

## Archivos necesarios

Para que funcione correctamente, necesitas:

1. **Imágenes de diapositivas**: `public/diapositivas/diapositiva1.jpg` hasta `diapositiva26.jpg`
2. **Logo**: `public/assets/logos/logo-mdc-principal.png`
3. **Herramientas HTML**: Archivos HTML en `public/` para los modals

## Navegación

- **Teclado**: Flechas para navegar, Escape para cerrar modals
- **Táctil**: Deslizar horizontalmente para navegar, verticalmente para mostrar/ocultar menú
- **Botones**: Acciones contextuales según la diapositiva actual

## Diferencias con la versión HTML original

- Arquitectura modular y mantenible
- TypeScript para mayor seguridad de tipos
- Sistema de diseño unificado
- Hooks personalizados para lógica compleja
- Componentes reutilizables
- Mejor separación de responsabilidades
- Código más difícil de copiar/duplicar