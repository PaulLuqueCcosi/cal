# Nuevo Modelo con Relaciones Muchos-a-Muchos

## Problema Actual
Una configuración solo puede tener 1 monto y 1 plazo, lo que genera muchas filas duplicadas.

## Solución: Tablas Intermedias

```
product_fee_configs (configuración base)
    ↓
product_fee_config_amounts (relación muchos-a-muchos con montos)
    ↓
product_amounts

product_fee_configs (configuración base)
    ↓
product_fee_config_terms (relación muchos-a-muchos con plazos)
    ↓
product_terms
```

## Estructura de Tablas

### 1. product_fee_configs (Configuración Base)
```javascript
{
    id: 'config-001',
    product_id: 'prod-001',
    fee_code: 'INTEREST',
    calculation_type: 'PERCENTAGE',
    value: 5.0,
    is_active: true
}
```

### 2. product_fee_config_amounts (Relación con Montos)
```javascript
[
    { config_id: 'config-001', amount_id: 'amt-001' },  // $100
    { config_id: 'config-001', amount_id: 'amt-002' },  // $500
    { config_id: 'config-001', amount_id: 'amt-003' }   // $1000
]
```

### 3. product_fee_config_terms (Relación con Plazos)
```javascript
[
    { config_id: 'config-001', term_id: 'term-001' },  // 7 días
    { config_id: 'config-001', term_id: 'term-002' }   // 15 días
]
```

## Ejemplo Completo

**Configuración:** Interés 5% para montos pequeños y plazos cortos

```javascript
// 1. Configuración base
{
    id: 'config-001',
    product_id: 'prod-001',
    fee_code: 'INTEREST',
    calculation_type: 'PERCENTAGE',
    value: 5.0
}

// 2. Aplica a estos montos
[
    { config_id: 'config-001', amount_id: 'amt-001' },  // $100
    { config_id: 'config-001', amount_id: 'amt-002' },  // $500
    { config_id: 'config-001', amount_id: 'amt-003' }   // $1000
]

// 3. Aplica a estos plazos
[
    { config_id: 'config-001', term_id: 'term-001' },  // 7 días
    { config_id: 'config-001', term_id: 'term-002' }   // 15 días
]

// Resultado: 3 montos × 2 plazos = 6 combinaciones
// - $100 × 7 días = 5%
// - $100 × 15 días = 5%
// - $500 × 7 días = 5%
// - $500 × 15 días = 5%
// - $1000 × 7 días = 5%
// - $1000 × 15 días = 5%
```

## Ventajas

✅ **Menos duplicación**: 1 config + 3 amounts + 2 terms = 6 registros (vs 6 configs completas)
✅ **Más flexible**: Puedes agregar/quitar montos o plazos sin duplicar
✅ **Validación fácil**: Detectar duplicados es simple
✅ **Mantenible**: Cambiar el valor afecta todas las combinaciones

## Validaciones

### 1. No duplicar combinaciones
```sql
-- Verificar que no existan 2 configs con las mismas combinaciones
SELECT config_id, amount_id, term_id, COUNT(*)
FROM (
    SELECT ca.config_id, ca.amount_id, ct.term_id
    FROM product_fee_config_amounts ca
    JOIN product_fee_config_terms ct ON ca.config_id = ct.config_id
)
GROUP BY config_id, amount_id, term_id
HAVING COUNT(*) > 1
```

### 2. No solapar configuraciones del mismo fee
```javascript
// Antes de crear una config, verificar que no exista otra
// del mismo producto + fee + con montos/plazos que se solapen
```

## Casos Especiales

### Caso 1: Aplica a TODOS los montos
```javascript
// No crear registros en product_fee_config_amounts
// En la query, si no hay registros = aplica a todos
```

### Caso 2: Aplica a TODOS los plazos
```javascript
// No crear registros en product_fee_config_terms
// En la query, si no hay registros = aplica a todos
```

### Caso 3: Aplica a TODO (todos los montos y plazos)
```javascript
// No crear registros en ninguna tabla intermedia
```

## Implementación

Voy a crear este modelo ahora...
