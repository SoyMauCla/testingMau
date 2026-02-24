

# Agregar precios visibles para Coral y Coral Plus

## Problema
Las membresias Coral ($6,800) y Coral Plus ($7,900) no muestran los recuadros de "Precios de Lista" porque les falta el campo `rangos_precio` en sus datos. Las demas membresias (Turquesa en adelante) si lo tienen y por eso muestran los precios en recuadros.

## Solucion

Agregar el campo `rangos_precio` a Coral y Coral Plus en `src/data/academyManualContent.ts`:

### Coral (linea ~503)
Agregar despues de `precios_lista_usd: [6800]`:
```
rangos_precio: [
  { nombre: "Coral", precio_usd: 6800 }
],
```

### Coral Plus (linea ~539)
Agregar despues de `precios_lista_usd: [7900]`:
```
rangos_precio: [
  { nombre: "Coral Plus", precio_usd: 7900 }
],
```

## Resultado
Coral mostrara un recuadro con "$6,800" y Coral Plus mostrara un recuadro con "$7,900", igual que las demas membresias muestran sus precios de lista.

## Archivo modificado
- `src/data/academyManualContent.ts` - 2 lineas agregadas (una para cada membresia)

