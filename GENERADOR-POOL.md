# 🎯 Generador de Pool de Simulaciones

Este script genera automáticamente todas las combinaciones posibles de simulaciones de préstamos para pruebas manuales.

## 📋 ¿Qué genera?

El script crea todas las combinaciones de:
- ✅ Todos los productos activos
- ✅ Todos los montos configurados por producto
- ✅ Todos los plazos configurados por producto
- ✅ Con/sin primer préstamo
- ✅ Sin descuentos
- ✅ Con 1 descuento porcentual
- ✅ Con 1 descuento fijo
- ✅ Con 1 descuento porcentual + 1 fijo

## 🚀 Cómo ejecutar

```bash
npm run generate-pool
```

## 📁 Archivos generados

El script crea una carpeta `simulation-pool/` con los siguientes archivos:

### 1. `simulation-pool-YYYY-MM-DD.json`
Pool completo en formato JSON con todas las simulaciones.

```json
[
  {
    "simulation_number": 1,
    "product_id": "prod-001",
    "product_name": "Préstamo Personal",
    "amount": 100,
    "term": 7,
    "is_first_loan": false,
    "scenario": "Sin descuentos",
    "expected_discounts": []
  },
  ...
]
```

### 2. `postman-collection-YYYY-MM-DD.json`
Colección lista para importar en Postman o Insomnia.

**Cómo usar:**
1. Abrir Postman
2. File → Import
3. Seleccionar el archivo `postman-collection-*.json`
4. Ejecutar las requests una por una o usar Collection Runner

### 3. `simulation-pool-YYYY-MM-DD.csv`
Archivo CSV para análisis en Excel o Google Sheets.

Columnas:
- Número
- Escenario
- Producto ID
- Producto
- Monto
- Plazo (días)
- Primer Préstamo
- Descuentos Esperados

### 4. `curl-commands-YYYY-MM-DD.sh`
Script bash con todos los comandos cURL.

**Cómo usar:**
```bash
# Dar permisos de ejecución
chmod +x simulation-pool/curl-commands-*.sh

# Ejecutar todas las simulaciones
bash simulation-pool/curl-commands-*.sh
```

### 5. `simulation-summary-YYYY-MM-DD.json`
Resumen estadístico del pool generado.

```json
{
  "total_simulations": 150,
  "generated_at": "2026-03-25T...",
  "by_product": {
    "Préstamo Personal": 100,
    "Préstamo Express": 50
  },
  "by_scenario_type": {
    "sin_descuentos": 20,
    "primer_prestamo": 20,
    "un_descuento_porcentual": 40,
    "un_descuento_fijo": 30,
    "porcentual_mas_fijo": 40
  },
  "by_first_loan": {
    "true": 75,
    "false": 75
  }
}
```

## 🎯 Casos de uso

### 1. Pruebas manuales en Postman
1. Ejecutar `npm run generate-pool`
2. Importar `postman-collection-*.json` en Postman
3. Usar Collection Runner para ejecutar todas las simulaciones
4. Revisar resultados

### 2. Análisis en Excel
1. Ejecutar `npm run generate-pool`
2. Abrir `simulation-pool-*.csv` en Excel
3. Crear tablas dinámicas
4. Analizar patrones de descuentos

### 3. Pruebas automatizadas con cURL
1. Ejecutar `npm run generate-pool`
2. Ejecutar `bash simulation-pool/curl-commands-*.sh`
3. Revisar respuestas en terminal

### 4. Desarrollo y debugging
1. Ejecutar `npm run generate-pool`
2. Abrir `simulation-pool-*.json`
3. Copiar casos específicos para debugging
4. Usar en tests unitarios

## 📊 Ejemplo de output

```
═══════════════════════════════════════════════════════
  GENERADOR DE POOL DE SIMULACIONES
  Sistema de Préstamos con Descuentos
═══════════════════════════════════════════════════════

🚀 Generando pool de simulaciones...

📦 Productos encontrados: 1

📋 Procesando producto: Préstamo Personal (prod-001)
   💰 Montos: 5
   📅 Plazos: 4
   🎁 Descuentos porcentuales disponibles: 2
   🎁 Descuentos fijos disponibles: 1
   ⏳ Generadas 50 simulaciones...
   ⏳ Generadas 100 simulaciones...

✅ Pool generado: 120 simulaciones

⏱️  Tiempo de ejecución: 0.15 segundos

💾 Pool JSON guardado en: simulation-pool/simulation-pool-2026-03-25.json
📮 Colección Postman guardada en: simulation-pool/postman-collection-2026-03-25.json
📈 CSV generado en: simulation-pool/simulation-pool-2026-03-25.csv
🔧 Comandos cURL guardados en: simulation-pool/curl-commands-2026-03-25.sh
📊 Resumen guardado en: simulation-pool/simulation-summary-2026-03-25.json

✨ ¡Proceso completado exitosamente!

📁 Archivos generados:
   • simulation-pool-YYYY-MM-DD.json (Pool completo)
   • postman-collection-YYYY-MM-DD.json (Importar en Postman)
   • simulation-pool-YYYY-MM-DD.csv (Análisis en Excel)
   • curl-commands-YYYY-MM-DD.sh (Ejecutar desde terminal)
   • simulation-summary-YYYY-MM-DD.json (Resumen estadístico)

═══════════════════════════════════════════════════════
```

## 🔍 Verificación de resultados

Después de ejecutar las simulaciones, puedes verificar:

1. **Descuentos aplicados correctamente**: Comparar `expected_discounts` con los descuentos en la respuesta
2. **Cálculos correctos**: Verificar que fees, descuentos e IVA sumen correctamente
3. **Primer préstamo**: Verificar que los descuentos de primer préstamo solo apliquen cuando `is_first_loan: true`
4. **Combinaciones**: Asegurar que todas las combinaciones posibles están presentes

## 💡 Tips

- Ejecutar el generador después de cambios en configuración de productos/descuentos
- Usar el CSV para análisis rápido de patrones
- Usar Postman Collection Runner para pruebas masivas
- Guardar los archivos generados para comparar versiones

## 🐛 Troubleshooting

**Error: "No hay configuración de fees"**
- Verificar que los productos tengan fees configurados

**Pool vacío o muy pequeño**
- Verificar que hay productos, montos y plazos activos
- Verificar que hay descuentos configurados

**Descuentos no aparecen**
- Verificar configuración de `ProductDiscountConfig`
- Verificar que los descuentos aplican para los montos/plazos específicos
