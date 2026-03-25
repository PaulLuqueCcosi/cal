# 🎁 Casos de Uso - Sistema de Descuentos

## Resumen de Descuentos Configurados

| Código | Nombre | Tipo | Valor | Primer Préstamo | Montos | Plazos |
|--------|--------|------|-------|-----------------|--------|--------|
| FIRST_LOAN_DISCOUNT | Descuento Primer Préstamo | % | 15% | ✅ Sí | 100, 500, 1000 | Todos |
| PROMO_SUMMER | Promoción Verano | $ | $50 | ❌ No | 2500, 5000, 10000 | 30 días |
| LOYALTY_DISCOUNT | Descuento por Lealtad | % | 5% | ❌ No | Todos | Todos |
| HIGH_AMOUNT_DISCOUNT | Descuento Montos Altos | % | 8% | ❌ No | 5000, 10000 | Todos |
| QUICK_LOAN_DISCOUNT | Descuento Préstamo Rápido | $ | $20 | ❌ No | Todos | 7 días |
| LONG_TERM_DISCOUNT | Descuento Plazo Largo | % | 10% | ❌ No | 1000, 2500, 5000 | 60, 90 días |
| COMBO_DISCOUNT | Descuento Combo | $ | $35 | ❌ No | 1000, 2500 | 15, 30 días |

---

## 📋 Casos de Prueba

### Caso 1: Cliente Nuevo - Monto Pequeño
**Entrada:**
- Producto: Préstamo Personal
- Monto: $100
- Plazo: 7 días
- ✅ Primer préstamo

**Descuentos Aplicados:**
1. FIRST_LOAN_DISCOUNT (15%)
2. QUICK_LOAN_DISCOUNT ($20)

**Cálculo:**
```
Monto: $100
Fees originales: $15
Descuentos: -$2.25 (15%) - $20 = -$22.25
Fees finales: $0 (no puede ser negativo, se ajusta a $0)
IVA: $0
Total: $100
```

---

### Caso 2: Cliente Nuevo - Monto Medio
**Entrada:**
- Producto: Préstamo Personal
- Monto: $1,000
- Plazo: 15 días
- ✅ Primer préstamo

**Descuentos Aplicados:**
1. FIRST_LOAN_DISCOUNT (15%)
2. COMBO_DISCOUNT ($35)

**Cálculo:**
```
Monto: $1,000
Fees originales: $150
Descuentos: -$22.50 (15%) - $35 = -$57.50
Fees finales: $92.50
IVA (18%): $16.65
Total: $1,109.15
```

---

### Caso 3: Cliente Recurrente - Monto Alto
**Entrada:**
- Producto: Préstamo Personal
- Monto: $5,000
- Plazo: 30 días
- ❌ NO primer préstamo

**Descuentos Aplicados:**
1. PROMO_SUMMER ($50)
2. LOYALTY_DISCOUNT (5%)
3. HIGH_AMOUNT_DISCOUNT (8%)

**Cálculo:**
```
Monto: $5,000
Fees originales: $600
Descuentos: -$50 - $30 (5%) - $48 (8%) = -$128
Fees finales: $472
IVA (18%): $84.96
Total: $5,556.96
```

---

### Caso 4: Préstamo Rápido - Cualquier Monto
**Entrada:**
- Producto: Préstamo Personal
- Monto: $2,500
- Plazo: 7 días
- ❌ NO primer préstamo

**Descuentos Aplicados:**
1. QUICK_LOAN_DISCOUNT ($20)
2. LOYALTY_DISCOUNT (5%)

**Cálculo:**
```
Monto: $2,500
Fees originales: $300
Descuentos: -$20 - $15 (5%) = -$35
Fees finales: $265
IVA (18%): $47.70
Total: $2,812.70
```

---

### Caso 5: Plazo Largo - Monto Medio
**Entrada:**
- Producto: Préstamo Personal
- Monto: $1,000
- Plazo: 90 días
- ❌ NO primer préstamo

**Descuentos Aplicados:**
1. LONG_TERM_DISCOUNT (10%)
2. LOYALTY_DISCOUNT (5%)

**Cálculo:**
```
Monto: $1,000
Fees originales: $150
Descuentos: -$15 (10%) - $7.50 (5%) = -$22.50
Fees finales: $127.50
IVA (18%): $22.95
Total: $1,150.45
```

---

### Caso 6: Combo Perfecto
**Entrada:**
- Producto: Préstamo Personal
- Monto: $2,500
- Plazo: 15 días
- ❌ NO primer préstamo

**Descuentos Aplicados:**
1. COMBO_DISCOUNT ($35)
2. LOYALTY_DISCOUNT (5%)

**Cálculo:**
```
Monto: $2,500
Fees originales: $300
Descuentos: -$35 - $15 (5%) = -$50
Fees finales: $250
IVA (18%): $45
Total: $2,795
```

---

### Caso 7: Monto Alto + Plazo Largo
**Entrada:**
- Producto: Préstamo Personal
- Monto: $5,000
- Plazo: 60 días
- ❌ NO primer préstamo

**Descuentos Aplicados:**
1. HIGH_AMOUNT_DISCOUNT (8%)
2. LONG_TERM_DISCOUNT (10%)
3. LOYALTY_DISCOUNT (5%)

**Cálculo:**
```
Monto: $5,000
Fees originales: $600
Descuentos: -$48 (8%) - $60 (10%) - $30 (5%) = -$138
Fees finales: $462
IVA (18%): $83.16
Total: $5,545.16

¡Ahorro de $138 en intereses + $24.84 en IVA = $162.84 total!
```

---

### Caso 8: Adelanto de Nómina - Primer Préstamo
**Entrada:**
- Producto: Adelanto de Nómina
- Monto: $500
- Plazo: 15 días
- ✅ Primer préstamo

**Descuentos Aplicados:**
1. FIRST_LOAN_DISCOUNT (20%) - Más agresivo para este producto

**Cálculo:**
```
Monto: $500
Fees originales: $50
Descuentos: -$10 (20%)
Fees finales: $40
IVA (18%): $7.20
Total: $547.20
```

---

## 🎯 Estrategias de Negocio

### 1. Adquisición de Clientes
- **FIRST_LOAN_DISCOUNT**: 15-20% para atraer nuevos clientes
- Aplica a montos pequeños para reducir riesgo
- Todos los plazos para máxima flexibilidad

### 2. Retención de Clientes
- **LOYALTY_DISCOUNT**: 5% para todos los préstamos recurrentes
- Aplica a todos los montos y plazos
- Incentiva a volver

### 3. Promociones Tácticas
- **QUICK_LOAN_DISCOUNT**: $20 fijos para préstamos de 7 días
- **LONG_TERM_DISCOUNT**: 10% para préstamos largos
- **COMBO_DISCOUNT**: $35 para combinaciones específicas

### 4. Montos Altos
- **HIGH_AMOUNT_DISCOUNT**: 8% adicional para préstamos grandes
- **PROMO_SUMMER**: $50 fijos para montos altos en temporada

---

## 💡 Acumulación de Descuentos

El sistema permite que **múltiples descuentos se acumulen** en una misma simulación:

**Ejemplo: Cliente recurrente con monto alto y plazo largo**
- Monto: $5,000
- Plazo: 60 días
- NO primer préstamo

**Descuentos acumulados:**
1. LOYALTY_DISCOUNT: 5% = $30
2. HIGH_AMOUNT_DISCOUNT: 8% = $48
3. LONG_TERM_DISCOUNT: 10% = $60

**Total descuento: $138 sobre $600 de fees = 23% de ahorro**

---

## 🧪 Cómo Probar

1. Abre la calculadora en `http://localhost:3000`
2. Prueba diferentes combinaciones:
   - Marca/desmarca "¿Es tu primer préstamo?"
   - Cambia montos y plazos
   - Observa qué descuentos se aplican

3. Ve a "Configuración" → "Configuración de Descuentos"
   - Filtra por producto, descuento, monto o plazo
   - Observa las combinaciones configuradas

---

## 📊 Matriz de Descuentos

| Monto | 7 días | 15 días | 30 días | 60 días | 90 días |
|-------|--------|---------|---------|---------|---------|
| $100 (1er préstamo) | 15% + $20 | 15% | 15% | 15% | 15% |
| $500 (recurrente) | $20 + 5% | 5% | 5% | 5% | 5% |
| $1,000 (1er préstamo) | 15% + $20 | 15% + $35 | 15% + $35 | 15% + 10% | 15% + 10% |
| $1,000 (recurrente) | $20 + 5% | $35 + 5% | $35 + 5% | 10% + 5% | 10% + 5% |
| $2,500 (recurrente) | $20 + 5% | $35 + 5% | $50 + $35 + 5% | 10% + 5% | 10% + 5% |
| $5,000 (recurrente) | $20 + 8% + 5% | 8% + 5% | $50 + 8% + 5% | 10% + 8% + 5% | 10% + 8% + 5% |
| $10,000 (recurrente) | $20 + 8% + 5% | 8% + 5% | $50 + 8% + 5% | 8% + 5% | 8% + 5% |

---

## 🚀 Resultado

Un sistema flexible que permite:
- ✅ Múltiples descuentos simultáneos
- ✅ Segmentación por cliente nuevo/recurrente
- ✅ Incentivos por monto y plazo
- ✅ Promociones temporales
- ✅ Estrategias de pricing dinámicas
