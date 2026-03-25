# Modelo Final - Sistema de Préstamos

## 📊 Diagrama de Relaciones

```
                    ┌─────────────────┐
                    │    PRODUCTS     │
                    │  (Productos)    │
                    └────────┬────────┘
                             │
        ┏━━━━━━━━━━━━━━━━━━━━┻━━━━━━━━━━━━━━━━━━━━┓
        ↓                    ↓                     ↓
┌───────────────┐   ┌───────────────┐   ┌──────────────────┐
│PRODUCT_AMOUNTS│   │ PRODUCT_TERMS │   │FEE_DEFINITIONS   │
│  (Montos)     │   │  (Plazos)     │   │(Catálogo Fees)   │
└───────┬───────┘   └───────┬───────┘   └────────┬─────────┘
        │                   │                     │
        │                   │                     │
        │           ┌───────┴─────────────────────┘
        │           │
        │           ↓
        │   ┌──────────────────────┐
        │   │PRODUCT_FEE_CONFIGS   │
        │   │(Config Base)         │
        │   └──────────┬───────────┘
        │              │
        ├──────────────┼──────────────┐
        ↓              ↓              ↓
┌──────────────┐ ┌──────────────┐   │
│CONFIG_AMOUNTS│ │ CONFIG_TERMS │   │
│(Relación M:M)│ │(Relación M:M)│   │
└──────────────┘ └──────────────┘   │
                                     │
                    (Muchos-a-Muchos)
```

## 🎯 Las 7 Tablas del Sistema

### 1. **products** - Productos Financieros
```
┌────────────────────────────────┐
│ id: prod-001                   │
│ name: "Préstamo Personal"      │
│ description: "..."             │
│ is_active: true                │
└────────────────────────────────┘
```
**Propósito:** Define los productos que ofreces.

---

### 2. **product_amounts** - Montos Disponibles
```
┌────────────────────────────────┐
│ id: amt-001                    │
│ product_id: prod-001           │
│ amount: 100                    │
│ display_order: 1               │
└────────────────────────────────┘
```
**Propósito:** Define qué montos puede elegir el usuario en el dropdown.

---

### 3. **product_terms** - Plazos Disponibles
```
┌────────────────────────────────┐
│ id: term-001                   │
│ product_id: prod-001           │
│ term_days: 7                   │
│ label: "1 semana"              │
└────────────────────────────────┘
```
**Propósito:** Define qué plazos puede elegir el usuario en el dropdown.

---

### 4. **fee_definitions** - Catálogo de Fees
```
┌────────────────────────────────┐
│ code: INTEREST                 │
│ name: "Interés"                │
│ type: INTEREST                 │
│ is_taxable: true               │
└────────────────────────────────┘
```
**Propósito:** Diccionario universal de conceptos de cobro.

---

### 5. **product_fee_configs** - Configuración Base
```
┌────────────────────────────────┐
│ id: config-001                 │
│ product_id: prod-001           │
│ fee_code: INTEREST             │
│ calculation_type: PERCENTAGE   │
│ value: 5.0                     │
└────────────────────────────────┘
```
**Propósito:** Define CUÁNTO cobrar por un fee (sin especificar montos/plazos todavía).

---

### 6. **product_fee_config_amounts** - Relación Config ↔ Montos
```
┌────────────────────────────────┐
│ config_id: config-001          │
│ amount_id: amt-001             │ → $100
├────────────────────────────────┤
│ config_id: config-001          │
│ amount_id: amt-002             │ → $500
├────────────────────────────────┤
│ config_id: config-001          │
│ amount_id: amt-003             │ → $1000
└────────────────────────────────┘
```
**Propósito:** Define a QUÉ MONTOS aplica una configuración.
**Regla especial:** Si no hay registros = aplica a TODOS los montos.

---

### 7. **product_fee_config_terms** - Relación Config ↔ Plazos
```
┌────────────────────────────────┐
│ config_id: config-001          │
│ term_id: term-001              │ → 7 días
├────────────────────────────────┤
│ config_id: config-001          │
│ term_id: term-002              │ → 15 días
└────────────────────────────────┘
```
**Propósito:** Define a QUÉ PLAZOS aplica una configuración.
**Regla especial:** Si no hay registros = aplica a TODOS los plazos.

---

## 🔄 Ejemplo Completo: Interés 5%

### Configuración: "Interés 5% para montos pequeños y plazos cortos"

**Paso 1:** Crear configuración base
```sql
INSERT INTO product_fee_configs VALUES
('config-001', 'prod-001', 'INTEREST', 'PERCENTAGE', 5.0, true);
```

**Paso 2:** Asociar con montos
```sql
INSERT INTO product_fee_config_amounts VALUES
('config-001', 'amt-001'),  -- $100
('config-001', 'amt-002'),  -- $500
('config-001', 'amt-003');  -- $1000
```

**Paso 3:** Asociar con plazos
```sql
INSERT INTO product_fee_config_terms VALUES
('config-001', 'term-001'),  -- 7 días
('config-001', 'term-002');  -- 15 días
```

**Resultado:** 3 montos × 2 plazos = 6 combinaciones
- ✅ $100 × 7 días → 5%
- ✅ $100 × 15 días → 5%
- ✅ $500 × 7 días → 5%
- ✅ $500 × 15 días → 5%
- ✅ $1000 × 7 días → 5%
- ✅ $1000 × 15 días → 5%

---

## 💡 Casos Especiales

### Caso 1: Aplica a TODOS los montos
```sql
-- Configuración
INSERT INTO product_fee_configs VALUES
('config-012', 'prod-002', 'TECH_FEE', 'FIXED_AMOUNT', 10.0, true);

-- NO insertar en product_fee_config_amounts
-- (Sin registros = aplica a todos)

-- Resultado: Aplica a $50, $100, $300, $500, $1000 (todos)
```

### Caso 2: Aplica a TODOS los plazos
```sql
-- Configuración
INSERT INTO product_fee_configs VALUES
('config-008', 'prod-001', 'NOTARY_FEE', 'FIXED_AMOUNT', 100.0, true);

-- Asociar solo con montos grandes
INSERT INTO product_fee_config_amounts VALUES
('config-008', 'amt-005'),  -- $5000
('config-008', 'amt-006');  -- $10000

-- NO insertar en product_fee_config_terms
-- (Sin registros = aplica a todos los plazos)

-- Resultado: Solo si monto es $5000 o $10000, cualquier plazo
```

### Caso 3: Aplica a TODO (todos los montos Y plazos)
```sql
-- Configuración
INSERT INTO product_fee_configs VALUES
('config-012', 'prod-002', 'TECH_FEE', 'FIXED_AMOUNT', 10.0, true);

-- NO insertar en product_fee_config_amounts
-- NO insertar en product_fee_config_terms

-- Resultado: Aplica a todas las combinaciones posibles
```

---

## ✅ Ventajas del Diseño

### 1. Menos Duplicación
**Antes (sin relaciones M:M):**
```
6 configuraciones completas para 3 montos × 2 plazos
```

**Ahora (con relaciones M:M):**
```
1 config + 3 amounts + 2 terms = 6 registros totales
```

### 2. Más Flexible
- **Agregar monto:** 1 INSERT en `product_fee_config_amounts`
- **Quitar monto:** 1 DELETE en `product_fee_config_amounts`
- **Cambiar valor:** 1 UPDATE en `product_fee_configs` (afecta todas las combinaciones)

### 3. Validación Fácil
Detectar duplicados: Verificar que no existan 2 configs con las mismas combinaciones de montos y plazos.

### 4. Mantenible
Cambiar el valor de una configuración afecta automáticamente todas sus combinaciones.

---

## 🔍 Cómo Buscar la Configuración Aplicable

### Algoritmo:
```javascript
function getApplicableConfig(productId, amount, term) {
    // 1. Buscar amount_id y term_id
    const amountId = findAmountId(productId, amount);
    const termId = findTermId(productId, term);
    
    // 2. Buscar configs del producto
    const configs = getConfigsByProduct(productId);
    
    // 3. Filtrar por monto
    configs = configs.filter(config => {
        const amounts = getConfigAmounts(config.id);
        return amounts.length === 0 || amounts.includes(amountId);
    });
    
    // 4. Filtrar por plazo
    configs = configs.filter(config => {
        const terms = getConfigTerms(config.id);
        return terms.length === 0 || terms.includes(termId);
    });
    
    return configs;
}
```

---

## 📝 Validaciones Recomendadas

### 1. No duplicar combinaciones
```sql
-- Verificar que no existan 2 configs con las mismas combinaciones
-- para el mismo producto + fee
```

### 2. Montos y plazos deben existir
```sql
-- Verificar que amount_id y term_id existan y pertenezcan al producto
```

### 3. No solapar configuraciones
```sql
-- Verificar que no existan 2 configs del mismo producto + fee
-- con montos/plazos que se solapen
```

---

## 🎨 Visualización en el Frontend

La tabla de "Configuración de Precios" muestra:

| Producto | Fee | Montos | Plazos | Valor |
|----------|-----|--------|--------|-------|
| Préstamo Personal | Interés | $100, $500, $1000 | 1 semana, 15 días | 5% |
| Préstamo Personal | Tech Fee | ✨ Todos | ✨ Todos | $10 |
| Préstamo Personal | Notaría | $5000, $10000 | ✨ Todos | $100 |

---

## 🚀 Próximos Pasos

1. ✅ Implementado: Modelo con relaciones M:M
2. ✅ Implementado: Backend con APIs
3. ✅ Implementado: Frontend con visualización
4. 🔜 Agregar validaciones de duplicados
5. 🔜 Migrar a base de datos real (PostgreSQL)
6. 🔜 Panel administrativo para CRUD
