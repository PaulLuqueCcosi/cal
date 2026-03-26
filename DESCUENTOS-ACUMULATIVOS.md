# 🔄 Sistema de Descuentos Acumulativos

## 🎯 Cambio Implementado

Los descuentos ahora funcionan de forma **acumulativa** en lugar de aditiva:

### ❌ Antes (Aditivo)
```
Fees: $100
Descuento 1 (10%): $100 × 10% = $10
Descuento 2 (5%): $100 × 5% = $5
Total descuento: $10 + $5 = $15
Fees finales: $100 - $15 = $85
```

### ✅ Ahora (Acumulativo)
```
Fees: $100
Descuento 1 (10%): $100 × 10% = $10 → Fees: $90
Descuento 2 (5%): $90 × 5% = $4.50 → Fees: $85.50
Total descuento: $14.50
Fees finales: $85.50
```

---

## 📊 Tipos de Descuentos

### 1. Descuentos Porcentuales (ACUMULATIVOS)
Se aplican uno sobre otro, en orden:

```javascript
Fees originales: $100

1. LOYALTY_DISCOUNT (5%):
   $100 - ($100 × 0.05) = $95

2. HIGH_AMOUNT_DISCOUNT (8%):
   $95 - ($95 × 0.08) = $87.40

3. LONG_TERM_DISCOUNT (10%):
   $87.40 - ($87.40 × 0.10) = $78.66

Total descontado: $21.34
Fees finales: $78.66
```

### 2. Descuentos Fijos (ADITIVOS AL FINAL)
Se suman y aplican después de los porcentuales:

```javascript
Fees después de % descuentos: $78.66

Descuentos fijos:
- QUICK_LOAN_DISCOUNT: $20
- COMBO_DISCOUNT: $35
Total fijos: $55

Fees finales: $78.66 - $55 = $23.66
```

---

## 🔍 Historial de Descuentos

### En el Response de la API

```json
{
  "discount_history": [
    {
      "code": "LOYALTY_DISCOUNT",
      "name": "Descuento por Lealtad",
      "type": "PERCENTAGE",
      "value": 5,
      "fees_before": 100,
      "discount_amount": 5,
      "fees_after": 95
    },
    {
      "code": "HIGH_AMOUNT_DISCOUNT",
      "name": "Descuento Montos Altos",
      "type": "PERCENTAGE",
      "value": 8,
      "fees_before": 95,
      "discount_amount": 7.60,
      "fees_after": 87.40
    },
    {
      "code": "QUICK_LOAN_DISCOUNT",
      "name": "Descuento Préstamo Rápido",
      "type": "FIXED_AMOUNT",
      "value": 20,
      "fees_before": null,
      "discount_amount": 20,
      "fees_after": null
    }
  ]
}
```

### Por Cada Fee Individual

```json
{
  "fees": {
    "INTEREST": {
      "original_amount": 100,
      "discount_amount": 21.34,
      "final_amount": 78.66,
      "discount_history": [
        {
          "code": "LOYALTY_DISCOUNT",
          "name": "Descuento por Lealtad",
          "type": "PERCENTAGE",
          "value": 5,
          "amount_before": 100,
          "discount_amount": 5,
          "amount_after": 95
        },
        {
          "code": "HIGH_AMOUNT_DISCOUNT",
          "name": "Descuento Montos Altos",
          "type": "PERCENTAGE",
          "value": 8,
          "amount_before": 95,
          "discount_amount": 7.60,
          "amount_after": 87.40
        }
      ]
    }
  }
}
```

---

## 💡 Ventajas del Sistema Acumulativo

### 1. Más Justo para el Cliente
```
Aditivo: 10% + 5% = 15% descuento
Acumulativo: 10% + 5% = 14.5% descuento efectivo

Pero el cliente ve claramente cómo se aplica cada descuento
```

### 2. Trazabilidad Total
```
El cliente puede ver:
- Orden de aplicación
- Monto antes de cada descuento
- Monto después de cada descuento
- Total descontado
```

### 3. Lógica de Negocio Clara
```
Porcentuales: Se acumulan (más descuentos = más ahorro)
Fijos: Se aplican al final (bonos adicionales)
```

---

## 🎨 Visualización en el Frontend

### Historial por Fee
```
Interés
  Monto original: $100.00
  
  Historial de descuentos:
  1. Descuento por Lealtad (5%): -$5.00
     $100.00 → $95.00
  
  2. Descuento Montos Altos (8%): -$7.60
     $95.00 → $87.40
  
  3. Descuento Préstamo Rápido ($20): -$20.00
  
  Después de descuentos: $67.40
  IVA (18%): $12.13
  Total: $79.53
```

### Resumen Global
```
Resumen de Descuentos Aplicados

Orden de aplicación:
1. Descuento por Lealtad (5%): -$5.00
   Fees: $100.00 → $95.00

2. Descuento Montos Altos (8%): -$7.60
   Fees: $95.00 → $87.40

3. Descuento Préstamo Rápido ($20): -$20.00

Total descontado: -$32.60

💡 Los descuentos porcentuales se aplican acumulativamente
💡 Los descuentos fijos se aplican al final
```

---

## 📈 Ejemplo Completo

### Entrada
```
Monto: $5,000
Plazo: 60 días
Cliente recurrente
Fees originales: $600
```

### Descuentos Aplicables
1. LOYALTY_DISCOUNT (5%) - Porcentual
2. HIGH_AMOUNT_DISCOUNT (8%) - Porcentual
3. LONG_TERM_DISCOUNT (10%) - Porcentual
4. COMBO_DISCOUNT ($35) - Fijo

### Cálculo Paso a Paso

```
1. Fees originales: $600.00

2. LOYALTY_DISCOUNT (5%):
   $600.00 × 0.05 = $30.00
   $600.00 - $30.00 = $570.00

3. HIGH_AMOUNT_DISCOUNT (8%):
   $570.00 × 0.08 = $45.60
   $570.00 - $45.60 = $524.40

4. LONG_TERM_DISCOUNT (10%):
   $524.40 × 0.10 = $52.44
   $524.40 - $52.44 = $471.96

5. Descuentos fijos:
   COMBO_DISCOUNT: $35.00
   $471.96 - $35.00 = $436.96

6. IVA (18% sobre $436.96):
   $436.96 × 0.18 = $78.65

7. Total a pagar:
   $5,000 + $436.96 + $78.65 = $5,515.61
```

### Resumen
```
Fees originales: $600.00
Descuentos porcentuales: -$128.04 (21.34%)
Descuentos fijos: -$35.00
Fees finales: $436.96
IVA: $78.65
Total: $5,515.61

Ahorro total: $163.04 + $29.39 (IVA) = $192.43
```

---

## 🔑 Diferencias Clave

| Aspecto | Aditivo (Antes) | Acumulativo (Ahora) |
|---------|-----------------|---------------------|
| Cálculo % | Todos sobre original | Uno sobre otro |
| Transparencia | ❌ Baja | ✅ Alta |
| Historial | ❌ No | ✅ Sí |
| Trazabilidad | ❌ No | ✅ Completa |
| Orden importa | ❌ No | ✅ Sí |
| Descuentos fijos | Mezclados | Al final |

---

## ✅ Beneficios

1. **Transparencia Total**: El cliente ve exactamente cómo se calculó cada descuento
2. **Trazabilidad**: Historial completo por fee y global
3. **Lógica Clara**: Porcentuales acumulativos, fijos al final
4. **Auditable**: Fácil verificar cálculos
5. **Escalable**: Agregar más descuentos sin problemas

---

## 🚀 Uso en el Frontend

El frontend ahora muestra:
- Historial de descuentos por cada fee
- Monto antes y después de cada descuento
- Orden de aplicación
- Tipo de descuento (porcentual/fijo)
- Total descontado
- Explicación de la lógica

Todo esto hace que el sistema sea completamente transparente y auditable.
