# Calculadora de Préstamos - Full Stack

Sistema completo de calculadora de préstamos con backend configurable y frontend interactivo.

## 🚀 Inicio Rápido

```bash
# Instalar dependencias
npm install

# Iniciar servidor
npm start
```

Abre tu navegador en `http://localhost:3000`

## 📱 Funcionalidades

### Frontend (2 Pantallas)

**1. Calculadora** 
- Selección de producto
- Montos y plazos configurables (dropdowns)
- Cálculo en tiempo real
- Desglose completo de fees
- Resumen visual con totales

**2. Configuración**
- Vista de productos
- Vista de montos disponibles
- Vista de plazos disponibles
- Catálogo de fees
- Configuración de precios por rangos

### Backend (API REST)

- Productos configurables
- Montos y plazos por producto
- Fees variables según rangos
- Cálculo automático de IVA
- Validaciones completas

## 📊 Estructura del Proyecto

```
src/
├── config/
│   └── constants.js          # Configuración global (IVA, puerto)
├── models/
│   ├── Product.js            # Productos disponibles
│   ├── ProductAmount.js      # Montos configurables por producto
│   ├── ProductTerm.js        # Plazos configurables por producto
│   ├── FeeDefinition.js      # Catálogo de fees
│   └── ProductFeeConfig.js   # Configuración de precios por rangos
├── services/
│   └── LoanCalculator.js     # Lógica de cálculo
├── routes/
│   ├── products.js           # Endpoints de productos
│   └── simulate.js           # Endpoint de simulación
└── app.js                    # Servidor principal
```

## 🎯 Endpoints

### 1. Listar productos activos
```http
GET /api/products
```

**Respuesta:**
```json
[
  {
    "id": "prod-001",
    "name": "Préstamo Personal",
    "description": "Préstamo de libre disponibilidad",
    "is_active": true
  },
  {
    "id": "prod-002",
    "name": "Adelanto de Nómina",
    "description": "Adelanto contra tu próximo salario",
    "is_active": true
  }
]
```

### 2. Ver opciones disponibles (montos y plazos)
```http
GET /api/products/:productId/options
```

**Ejemplo:** `GET /api/products/prod-001/options`

**Respuesta:**
```json
{
  "product": {
    "id": "prod-001",
    "name": "Préstamo Personal"
  },
  "amounts": [
    { "value": 100, "label": "$100" },
    { "value": 500, "label": "$500" },
    { "value": 1000, "label": "$1,000" },
    { "value": 2500, "label": "$2,500" },
    { "value": 5000, "label": "$5,000" },
    { "value": 10000, "label": "$10,000" }
  ],
  "terms": [
    { "value": 7, "label": "1 semana" },
    { "value": 15, "label": "15 días" },
    { "value": 30, "label": "1 mes" },
    { "value": 60, "label": "2 meses" },
    { "value": 90, "label": "3 meses" }
  ]
}
```

### 3. Simular préstamo
```http
POST /api/simulate
Content-Type: application/json

{
  "product_id": "prod-001",
  "amount": 2500,
  "term": 30
}
```

**Respuesta:**
```json
{
  "product": {
    "id": "prod-001",
    "name": "Préstamo Personal"
  },
  "principal": 2500,
  "term_days": 30,
  "fees": {
    "INTEREST": {
      "name": "Interés",
      "type": "INTEREST",
      "net": 250.00,
      "vat": 45.00,
      "total": 295.00,
      "config": {
        "calculation_type": "PERCENTAGE",
        "value": 10.0
      }
    },
    "TECH_FEE": {
      "name": "Comisión Tecnológica",
      "type": "SERVICE",
      "net": 30.00,
      "vat": 5.40,
      "total": 35.40,
      "config": {
        "calculation_type": "FIXED_AMOUNT",
        "value": 30.0
      }
    },
    "INSURANCE": {
      "name": "Seguro de Vida",
      "type": "THIRD_PARTY",
      "net": 12.50,
      "vat": 0,
      "total": 12.50,
      "config": {
        "calculation_type": "PERCENTAGE",
        "value": 0.5
      }
    }
  },
  "summary": {
    "total_fees_net": 292.50,
    "total_vat": 50.40,
    "total_to_pay": 2842.90
  },
  "schedule": [
    {
      "installment_no": 1,
      "due_date": "2026-04-24",
      "amount": 2842.90
    }
  ]
}
```

## 🧪 Pruebas

Usa el archivo `test-api.http` con extensiones como REST Client en VS Code, o usa curl:

```bash
# Listar productos
curl http://localhost:3000/api/products

# Ver opciones de un producto
curl http://localhost:3000/api/products/prod-001/options

# Simular préstamo
curl -X POST http://localhost:3000/api/simulate \
  -H "Content-Type: application/json" \
  -d '{"product_id":"prod-001","amount":2500,"term":30}'
```

## 📋 Modelo de Datos

### Products (Productos)
Define los productos financieros disponibles.

### Product Amounts (Montos)
Define qué montos puede elegir el usuario para cada producto.
- Préstamo Personal: 100, 500, 1000, 2500, 5000, 10000
- Adelanto de Nómina: 50, 100, 300, 500, 1000

### Product Terms (Plazos)
Define qué plazos puede elegir el usuario para cada producto.
- Préstamo Personal: 7, 15, 30, 60, 90 días
- Adelanto de Nómina: 7, 15, 30 días

### Fee Definitions (Catálogo de Fees)
Diccionario de conceptos de cobro:
- `INTEREST`: Interés (taxable)
- `TECH_FEE`: Comisión Tecnológica (taxable)
- `NOTARY_FEE`: Gastos Notariales (no taxable)
- `INSURANCE`: Seguro de Vida (no taxable)

### Product Fee Configs (Configuración de Precios)
Define cuánto cobrar según rangos de monto y plazo.

**Ejemplo:**
- Montos 100-1000, plazos 7-15 días → Interés 5%
- Montos 1001-5000, plazos 16-90 días → Interés 10%
- Montos >= 5000 → Notaría $100 fijo

## 🎨 Ejemplos de Configuración

### Fee Fijo (sin rangos)
```javascript
{
  product_id: 'prod-001',
  fee_code: 'TECH_FEE',
  min_amount: null,
  max_amount: null,
  min_term: null,
  max_term: null,
  calculation_type: 'FIXED_AMOUNT',
  value: 25.0
}
// Siempre cobra $25
```

### Fee Variable por Monto
```javascript
{
  product_id: 'prod-001',
  fee_code: 'INTEREST',
  min_amount: 100,
  max_amount: 1000,
  min_term: null,
  max_term: null,
  calculation_type: 'PERCENTAGE',
  value: 5.0
}
// Para montos 100-1000, cobra 5% (cualquier plazo)
```

### Fee Variable por Monto Y Plazo
```javascript
{
  product_id: 'prod-001',
  fee_code: 'INTEREST',
  min_amount: 1001,
  max_amount: 5000,
  min_term: 16,
  max_term: 30,
  calculation_type: 'PERCENTAGE',
  value: 10.0
}
// Para montos 1001-5000 y plazos 16-30 días, cobra 10%
```

### Fee Condicional
```javascript
{
  product_id: 'prod-001',
  fee_code: 'NOTARY_FEE',
  min_amount: 5000,
  max_amount: null,
  min_term: null,
  max_term: null,
  calculation_type: 'FIXED_AMOUNT',
  value: 100.0
}
// Solo aplica si monto >= 5000
```

## 🔧 Configuración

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
Edita `src/models/ProductAmount.js`:
```javascript
{ id: 'amt-007', product_id: 'prod-001', amount: 7500, display_order: 7, is_active: true }
```

### Agregar un nuevo plazo
Edita `src/models/ProductTerm.js`:
```javascript
{ id: 'term-006', product_id: 'prod-001', term_days: 45, label: '45 días', display_order: 6, is_active: true }
```

### Cambiar un precio
Edita `src/models/ProductFeeConfig.js` y modifica el `value` de la configuración correspondiente.

## 📝 Notas

- Los datos están simulados en memoria (arrays en los modelos)
- Para producción, conectar a una base de datos real (PostgreSQL, MySQL, etc.)
- El IVA se aplica solo a fees con `is_taxable: true`
- Los rangos con `null` significan "sin límite"

## 🚀 Próximos Pasos

- [ ] Conectar a base de datos
- [ ] Agregar autenticación
- [ ] Implementar múltiples cuotas
- [ ] Sistema de descuentos/promociones
- [ ] Panel administrativo para configuración
