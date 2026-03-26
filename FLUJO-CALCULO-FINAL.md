# 📐 Flujo de Cálculo Final - Sistema de Préstamos

## 🎯 Flujo Correcto

```
1. Calcular fees originales (sin IVA)
2. Aplicar descuentos porcentuales acumulativamente a cada fee
3. Sumar todos los fees después de descuentos porcentuales
4. Aplicar descuentos fijos al total de fees
5. Calcular IVA sobre el total final de fees
6. Total a pagar = Monto + Fees finales + IVA
```

---

## 📊 Ejemplo Completo

### Entrada
```
Monto: $5,000
Plazo: 60 días
Cliente recurrente

Fees configurados:
- INTEREST: 10% = $500
- TECH_FEE: 2% = $100
Total fees: $600

Descuentos aplicables:
1. LOYALTY_DISCOUNT: 5% (porcentual)
2. HIGH_AMOUNT_DISCOUNT: 8% (porcentual)
3. QUICK_LOAN_DISCOUNT: $20 (fijo)
```

### Paso 1: Calcular Fees Originales
```
INTEREST: $5,000 × 10% = $500
TECH_FEE: $5,000 × 2% = $100
─────────────────────────────────
Total fees originales: $600
```

### Paso 2: Aplicar Descuentos Porcentuales a Cada Fee

#### Fee: INTEREST ($500)
```
1. LOYALTY_DISCOUNT (5%):
   $500 × 0.05 = $25
   $500 - $25 = $475

2. HIGH_AMOUNT_DISCOUNT (8%):
   $475 × 0.08 = $38
   $475 - $38 = $437

INTEREST después de % descuentos: $437
```

#### Fee: TECH_FEE ($100)
```
1. LOYALTY_DISCOUNT (5%):
   $100 × 0.05 = $5
   $100 - $5 = $95

2. HIGH_AMOUNT_DISCOUNT (8%):
   $95 × 0.08 = $7.60
   $95 - $7.60 = $87.40

TECH_FEE después de % descuentos: $87.40
```

### Paso 3: Sumar Fees Después de Descuentos Porcentuales
```
INTEREST: $437
TECH_FEE: $87.40
─────────────────────────────────
Total: $524.40
```

### Paso 4: Aplicar Descuentos Fijos al Total
```
Fees después de %: $524.40
QUICK_LOAN_DISCOUNT: -$20
─────────────────────────────────
Fees finales: $504.40
```

**Distribución proporcional del descuento fijo:**
```
INTEREST: $437 / $524.40 = 83.33%
  → $20 × 0.8333 = $16.67
  → $437 - $16.67 = $420.33

TECH_FEE: $87.40 / $524.40 = 16.67%
  → $20 × 0.1667 = $3.33
  → $87.40 - $3.33 = $84.07
```

### Paso 5: Calcular IVA sobre Fees Finales
```
Fees finales: $504.40
IVA (18%): $504.40 × 0.18 = $90.79
```

**IVA por fee:**
```
INTEREST: $420.33 × 0.18 = $75.66
TECH_FEE: $84.07 × 0.18 = $15.13
─────────────────────────────────
Total IVA: $90.79
```

### Paso 6: Total a Pagar
```
Monto principal: $5,000.00
Fees finales: $504.40
IVA: $90.79
─────────────────────────────────
Total a pagar: $5,595.19
```

---

## 📋 Resumen de Descuentos

```
Fees originales: $600.00

Descuentos porcentuales:
- LOYALTY_DISCOUNT (5%): -$30.00
- HIGH_AMOUNT_DISCOUNT (8%): -$45.60
Subtotal después de %: $524.40

Descuentos fijos:
- QUICK_LOAN_DISCOUNT: -$20.00
Fees finales: $504.40

Total descontado: $95.60 (15.93%)
IVA ahorrado: $17.21
Ahorro total: $112.81
```

---

## 🔍 Historial por Fee

### INTEREST
```
Original: $500.00

Descuentos porcentuales:
1. LOYALTY_DISCOUNT (5%): -$25.00
   $500.00 → $475.00

2. HIGH_AMOUNT_DISCOUNT (8%): -$38.00
   $475.00 → $437.00

Descuentos fijos (proporcional):
3. QUICK_LOAN_DISCOUNT: -$16.67
   $437.00 → $420.33

IVA (18%): $75.66
Total: $495.99
```

### TECH_FEE
```
Original: $100.00

Descuentos porcentuales:
1. LOYALTY_DISCOUNT (5%): -$5.00
   $100.00 → $95.00

2. HIGH_AMOUNT_DISCOUNT (8%): -$7.60
   $95.00 → $87.40

Descuentos fijos (proporcional):
3. QUICK_LOAN_DISCOUNT: -$3.33
   $87.40 → $84.07

IVA (18%): $15.13
Total: $99.20
```

---

## ✅ Reglas Clave

### 1. Todos los Fees son Gravables
- No hay campo `is_taxable`
- Siempre se aplica IVA del 18%
- El IVA se calcula AL FINAL

### 2. Descuentos Porcentuales
- Se aplican ACUMULATIVAMENTE
- Uno sobre otro, en orden
- A cada fee individualmente

### 3. Descuentos Fijos
- Se aplican AL FINAL
- Sobre el total de fees
- Se distribuyen proporcionalmente

### 4. IVA
- Se calcula sobre fees finales
- Después de TODOS los descuentos
- Sobre cada fee individualmente

---

## 🎨 Response de la API

```json
{
  "principal": 5000,
  "fees": {
    "INTEREST": {
      "original_amount": 500,
      "current_amount": 420.33,
      "discount_amount": 79.67,
      "final_amount": 420.33,
      "vat": 75.66,
      "total": 495.99,
      "discount_history": [
        {
          "code": "LOYALTY_DISCOUNT",
          "name": "Descuento por Lealtad",
          "type": "PERCENTAGE",
          "value": 5,
          "amount_before": 500,
          "discount_amount": 25,
          "amount_after": 475,
          "order": 1
        },
        {
          "code": "HIGH_AMOUNT_DISCOUNT",
          "name": "Descuento Montos Altos",
          "type": "PERCENTAGE",
          "value": 8,
          "amount_before": 475,
          "discount_amount": 38,
          "amount_after": 437,
          "order": 2
        },
        {
          "code": "QUICK_LOAN_DISCOUNT",
          "name": "Descuento Préstamo Rápido",
          "type": "FIXED_AMOUNT",
          "value": 20,
          "discount_amount": 16.67,
          "order": 3
        }
      ]
    }
  },
  "discount_history": [
    {
      "code": "LOYALTY_DISCOUNT",
      "type": "PERCENTAGE",
      "value": 5,
      "discount_amount": 30,
      "order": 1
    },
    {
      "code": "HIGH_AMOUNT_DISCOUNT",
      "type": "PERCENTAGE",
      "value": 8,
      "discount_amount": 45.60,
      "order": 2
    },
    {
      "code": "QUICK_LOAN_DISCOUNT",
      "type": "FIXED_AMOUNT",
      "value": 20,
      "discount_amount": 20,
      "order": 3
    }
  ],
  "summary": {
    "total_fees_original": 600,
    "total_percentage_discounts": 75.60,
    "total_fixed_discounts": 20,
    "total_discounts": 95.60,
    "total_fees_after_discount": 504.40,
    "total_vat": 90.79,
    "total_to_pay": 5595.19
  }
}
```

---

## 💡 Ventajas

1. **Transparencia Total**: Historial completo de cada descuento
2. **Trazabilidad**: Se puede auditar cada paso
3. **Simplicidad**: IVA siempre al final
4. **Flexibilidad**: Combinar descuentos porcentuales y fijos
5. **Justicia**: Descuentos acumulativos benefician más al cliente

---

## 🔄 Comparación con Sistema Anterior

| Aspecto | Anterior | Actual |
|---------|----------|--------|
| IVA por fee | ✅ Configurable | ❌ Siempre 18% |
| IVA cuándo | Antes de descuentos | Después de descuentos |
| Descuentos % | Aditivos | Acumulativos |
| Descuentos fijos | Mezclados | Al final |
| Historial | Básico | Completo |
| Trazabilidad | Limitada | Total |

---

## ✅ Resultado Final

Un sistema completamente transparente donde:
- El cliente ve cada paso del cálculo
- Los descuentos se aplican de forma justa
- El IVA se calcula correctamente al final
- Todo es auditable y rastreable
