# 🚀 Guía de Inicio Rápido

## Instalación y Ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar el servidor
npm start
```

## Acceder a la Aplicación

Abre tu navegador en: **http://localhost:3000**

## 📱 Uso del Frontend

### Pantalla 1: Calculadora

1. **Selecciona un producto**
   - Préstamo Personal
   - Adelanto de Nómina

2. **Elige el monto**
   - Verás solo los montos disponibles para ese producto
   - Ejemplo: $100, $500, $1,000, $2,500, $5,000

3. **Elige el plazo**
   - Verás solo los plazos disponibles
   - Ejemplo: 1 semana, 15 días, 1 mes

4. **Click en "Calcular Préstamo"**
   - Verás el desglose completo
   - Cada fee con su cálculo
   - IVA aplicado
   - Total a pagar

### Pantalla 2: Configuración

Navega por las pestañas para ver:

- **Productos**: Lista de productos disponibles
- **Montos**: Qué montos puede elegir el usuario por producto
- **Plazos**: Qué plazos puede elegir el usuario por producto
- **Fees**: Catálogo de conceptos de cobro
- **Configuración de Precios**: Reglas de cuánto cobrar según rangos

## 🧪 Ejemplos de Prueba

### Ejemplo 1: Préstamo pequeño
- Producto: Préstamo Personal
- Monto: $500
- Plazo: 15 días
- Resultado: ~$589 (5% interés + $15 tech fee + IVA)

### Ejemplo 2: Préstamo mediano
- Producto: Préstamo Personal
- Monto: $2,500
- Plazo: 30 días
- Resultado: ~$2,843 (10% interés + $30 tech fee + seguro + IVA)

### Ejemplo 3: Préstamo grande
- Producto: Préstamo Personal
- Monto: $10,000
- Plazo: 60 días
- Resultado: ~$11,682 (12% interés + $50 tech fee + notaría + seguro + IVA)

### Ejemplo 4: Adelanto de nómina
- Producto: Adelanto de Nómina
- Monto: $300
- Plazo: 15 días
- Resultado: ~$320 (3% interés + $10 tech fee + IVA)

## 🎨 Características del Frontend

### Calculadora
✅ Interfaz limpia y moderna
✅ Dropdowns con opciones válidas
✅ Validación automática
✅ Resultados en tiempo real
✅ Desglose detallado de cada fee
✅ Resumen visual con totales
✅ Fecha de pago calculada

### Configuración
✅ Vista de todas las tablas del sistema
✅ Filtros por producto
✅ Badges de estado (activo/inactivo)
✅ Formato de moneda
✅ Colores por tipo de fee
✅ Diseño responsive

## 🔧 Personalización

### Cambiar el puerto
Edita `src/config/constants.js`:
```javascript
PORT: 3001
```

### Cambiar el IVA
Edita `src/config/constants.js`:
```javascript
VAT_RATE: 0.16  // 16%
```

### Agregar un nuevo monto
Edita `src/models/ProductAmount.js` y agrega:
```javascript
{ 
    id: 'amt-new', 
    product_id: 'prod-001', 
    amount: 7500, 
    display_order: 7, 
    is_active: true 
}
```

### Agregar un nuevo plazo
Edita `src/models/ProductTerm.js` y agrega:
```javascript
{ 
    id: 'term-new', 
    product_id: 'prod-001', 
    term_days: 45, 
    label: '45 días', 
    display_order: 6, 
    is_active: true 
}
```

### Cambiar un precio
Edita `src/models/ProductFeeConfig.js` y modifica el `value` de la configuración.

## 📊 Estructura de Archivos

```
├── public/                  # Frontend
│   ├── index.html          # HTML principal
│   ├── styles.css          # Estilos
│   └── app.js              # Lógica del frontend
├── src/                     # Backend
│   ├── config/
│   │   └── constants.js    # Configuración global
│   ├── models/             # Datos simulados
│   │   ├── Product.js
│   │   ├── ProductAmount.js
│   │   ├── ProductTerm.js
│   │   ├── FeeDefinition.js
│   │   └── ProductFeeConfig.js
│   ├── services/
│   │   └── LoanCalculator.js
│   ├── routes/
│   │   ├── products.js
│   │   └── simulate.js
│   └── app.js              # Servidor principal
└── package.json
```

## 🐛 Solución de Problemas

### El frontend no carga
- Verifica que el servidor esté corriendo en el puerto 3000
- Abre la consola del navegador (F12) para ver errores

### Error "Cannot GET /api/products"
- El backend no está corriendo
- Ejecuta `npm start` de nuevo

### Los dropdowns están vacíos
- Verifica que el backend esté respondiendo
- Abre http://localhost:3000/api/products en el navegador
- Deberías ver un JSON con los productos

### Error de CORS
- Ya está configurado en el backend
- Si persiste, verifica que estés accediendo desde localhost

## 📝 Próximos Pasos

1. ✅ Probar la calculadora con diferentes combinaciones
2. ✅ Explorar la pantalla de configuración
3. ✅ Modificar algunos valores en los modelos
4. ✅ Reiniciar el servidor y ver los cambios
5. 🔜 Conectar a una base de datos real
6. 🔜 Agregar autenticación
7. 🔜 Implementar CRUD para configuración

## 💡 Tips

- Los datos están en memoria, si reinicias el servidor se resetean
- Puedes modificar los archivos en `src/models/` para cambiar la configuración
- El frontend se actualiza automáticamente (solo recarga la página)
- El backend requiere reinicio para ver cambios

## 🎉 ¡Listo!

Ya tienes un sistema completo de calculadora de préstamos funcionando.
Explora, prueba y personaliza según tus necesidades.
