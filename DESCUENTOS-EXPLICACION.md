# Sistema de Descuentos - Documentación

## 🎯 Resumen

El sistema ahora incluye **descuentos configurables** que funcionan de manera similar a los fees, pero restando del total a pagar. Los descuentos pueden aplicarse por:

- Producto
- Monto específico o todos los montos
- Plazo específico o todos los plazos
- **Condición especial: Primer préstamo del cliente**

---

## 📊 Estructura de Datos

### 1. Catálogo de Descuentos (`discount_definitions`)

Define QUÉ descuentos existen en el sistema.

```javascript
{
  code: 'FIRST_LOAN_DISCOUNT',
  name: 'Descuento Primer Préstamo',
  type: 'FIRST_LOAN',  // PROMOTIONAL, LOYALTY, FIRST_LOAN, SEASONAL
  description: 'Descuento especial para clientes que solicitan su primer préstamo'
}
```

### 2. Configuración de Descuentos (`product_discount_configs`)

Define CUÁNTO descontar y CUÁNDO aplicarlo.

```javascript
{
  id: 'uuid',
  product_id: 'prod-001',
  discount_code: 'FIRST_LOAN_DISCOUNT',
  calculation_type: 'PERCENTAGE',  // o 'FIXED_AMOUNT'
  value: 10.0,
  is_first_loan_only: true,  // ⭐ NUEVO: Solo aplica si es primer préstamo
  is_active: true
}
```

### 3. Relaciones Muchos-a-Muchos

Igual que los fees, los descuentos usan tablas intermedias:

- `product_discount_config_amounts`: Relaciona descuentos con montos específicos
- `product_discount_config_terms`: Relaciona descuentos con plazos específicos

**Regla especial**: Si no hay registros en estas tablas = aplica a TODOS.

---

## 🔧 Cómo Funciona

### ⚠️ IMPORTANTE: Orden de Cálculo

1. **Monto Principal**: El monto solicitado por el cliente
2. **Fees Originales**: Se calculan los intereses según configuración
3. **Descuentos**: Se aplican sobre el total de fees
4. **Fees Finales**: Fees después de aplicar descuentos
5. **IVA**: Se calcula sobre los fees finales (después de descuentos)
6. **Total a Pagar**: Monto + Fees Finales + IVA

### Ejemplo 1: Descuento para Primer Préstamo

```javascript
// Configuración
{
  discount_code: 'FIRST_LOAN_DISCOUNT',
  calculation_type: 'PERCENTAGE',
  value: 10.0,  // 10% de descuento
  is_first_loan_only: true
}

// Cálculo Paso a Paso
1. Monto solicitado: $1,000
2. Fees originales: $150
3. Descuento (10% sobre fees): -$15
4. Fees después de descuento: $135
5. IVA (18% sobre $135): $24.30
6. Total a pagar: $1,159.30

Fórmula:
$1,000 + ($150 - $15) + ($135 × 0.18) = $1,159.30
```

### Ejemplo 2: Sin Descuento (para comparar)

```javascript
// Sin marcar "primer préstamo"
1. Monto solicitado: $1,000
2. Fees originales: $150
3. Descuento: $0
4. Fees finales: $150
5. IVA (18% sobre $150): $27
6. Total a pagar: $1,177

Ahorro con descuento: $1,177 - $1,159.30 = $17.70
```

### Ejemplo 3: Descuento Fijo

```javascript
// Configuración
{
  discount_code: 'PROMO_SUMMER',
  calculation_type: 'FIXED_AMOUNT',
  value: 50.0,  // $50 fijos
  is_first_loan_only: false
}

// Cálculo
1. Monto solicitado: $2,500
2. Fees originales: $300
3. Descuento fijo: -$50
4. Fees después de descuento: $250
5. IVA (18% sobre $250): $45
6. Total a pagar: $2,795

Fórmula:
$2,500 + ($300 - $50) + ($250 × 0.18) = $2,795
```

### 💡 Ventaja del Cliente

Al aplicar el descuento ANTES del IVA, el cliente ahorra más:
- Ahorra el descuento sobre los fees
- ADEMÁS ahorra el IVA que se hubiera cobrado sobre ese descuento

Ejemplo:
- Descuento de $15 sobre fees
- IVA ahorrado adicional: $15 × 0.18 = $2.70
- **Ahorro total: $17.70** (no solo $15)

---

## 🎨 Frontend

### Calculadora

1. **Checkbox "¿Es tu primer préstamo?"**
   - Si está marcado, se aplican descuentos con `is_first_loan_only: true`
   - Si no está marcado, solo se aplican descuentos generales

2. **Visualización de Descuentos**
   - Se muestran en verde con signo negativo
   - Badge especial "Primer Préstamo" si aplica
   - Se restan del total final

### Configuración

Dos nuevas pestañas:

1. **Descuentos**: Catálogo de descuentos disponibles
2. **Configuración de Descuentos**: 
   - Filtros por producto y descuento
   - Filtros de columna por monto y plazo
   - Columna especial "Primer Préstamo" que indica si solo aplica a nuevos clientes

---

## 🔄 API Endpoints

### GET `/api/config/discounts`
Obtiene el catálogo de descuentos.

**Response:**
```json
[
  {
    "code": "FIRST_LOAN_DISCOUNT",
    "name": "Descuento Primer Préstamo",
    "type": "FIRST_LOAN",
    "description": "Descuento especial para clientes..."
  }
]
```

### GET `/api/config/discount-configs`
Obtiene las configuraciones de descuentos.

**Query params:**
- `product_id` (opcional): Filtrar por producto

**Response:**
```json
[
  {
    "id": "uuid",
    "product_id": "prod-001",
    "product_name": "Préstamo Personal",
    "discount_code": "FIRST_LOAN_DISCOUNT",
    "discount_name": "Descuento Primer Préstamo",
    "amounts": ["100", "500", "1000"],
    "terms": ["Todos"],
    "calculation_type": "PERCENTAGE",
    "value": 10.0,
    "is_first_loan_only": true,
    "is_active": true
  }
]
```

### POST `/api/simulate`
Simula un préstamo con descuentos.

**Request:**
```json
{
  "product_id": "prod-001",
  "amount": 1000,
  "term": 30,
  "is_first_loan": true  // ⭐ NUEVO parámetro
}
```

**Response:**
```json
{
  "product": { "id": "prod-001", "name": "Préstamo Personal" },
  "principal": 1000,
  "term_days": 30,
  "is_first_loan": true,
  "fees": { /* ... */ },
  "discounts": {
    "FIRST_LOAN_DISCOUNT": {
      "name": "Descuento Primer Préstamo",
      "type": "FIRST_LOAN",
      "amount": 100,
      "config": {
        "calculation_type": "PERCENTAGE",
        "value": 10.0,
        "is_first_loan_only": true
      }
    }
  },
  "summary": {
    "total_fees_net": 150,
    "total_vat": 27,
    "total_discounts": 100,  // ⭐ NUEVO
    "total_to_pay": 1077
  },
  "schedule": [ /* ... */ ]
}
```

---

## 💡 Casos de Uso

### 1. Atraer Nuevos Clientes
```
Descuento: 10% en primer préstamo
Aplica a: Montos pequeños (100-1000)
Objetivo: Reducir barrera de entrada
```

### 2. Promociones Temporales
```
Descuento: $50 fijos
Aplica a: Montos altos (2500+) y plazos largos (30 días)
Objetivo: Incentivar préstamos grandes
```

### 3. Programa de Lealtad
```
Descuento: 5% para clientes frecuentes
Aplica a: Todos los montos y plazos
Condición: NO es primer préstamo
```

---

## 🎯 Ventajas del Sistema

1. **Flexibilidad Total**: Configura descuentos por cualquier combinación de producto/monto/plazo
2. **Segmentación**: Diferencia entre clientes nuevos y recurrentes
3. **Sin Duplicación**: Una configuración puede aplicar a múltiples combinaciones
4. **Fácil Gestión**: Interfaz visual para ver y filtrar todas las configuraciones
5. **Escalable**: Agrega nuevos tipos de descuentos sin cambiar código

---

## 📝 Datos de Ejemplo

El sistema viene con 2 descuentos pre-configurados:

1. **FIRST_LOAN_DISCOUNT**: 10% de descuento para primer préstamo
   - Aplica a montos: 100, 500, 1000
   - Aplica a todos los plazos
   - Solo primer préstamo

2. **PROMO_SUMMER**: $50 de descuento fijo
   - Aplica a montos: 2500, 5000
   - Aplica a plazo: 30 días
   - Para todos los clientes

---

## 🚀 Próximos Pasos

Para agregar un nuevo descuento:

1. Agrégalo en `DiscountDefinition.js`
2. Crea la configuración en `ProductDiscountConfig.js`
3. Define las relaciones con montos y plazos
4. ¡Listo! El frontend lo mostrará automáticamente
