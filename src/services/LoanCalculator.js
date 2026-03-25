const Product = require('../models/Product');
const ProductAmount = require('../models/ProductAmount');
const ProductTerm = require('../models/ProductTerm');
const FeeDefinition = require('../models/FeeDefinition');
const ProductFeeConfig = require('../models/ProductFeeConfig');
const DiscountDefinition = require('../models/DiscountDefinition');
const ProductDiscountConfig = require('../models/ProductDiscountConfig');
const { VAT_RATE } = require('../config/constants');

class LoanCalculator {
    /**
     * Calcula el préstamo completo con todos los fees y descuentos
     * @param {string} productId - ID del producto
     * @param {number} amount - Monto del préstamo
     * @param {number} term - Plazo en días
     * @param {boolean} isFirstLoan - Si es el primer préstamo del cliente
     */
    static calculate(productId, amount, term, isFirstLoan = false) {
        // 1. Validar producto
        const product = Product.getById(productId);
        if (!product) {
            throw new Error('Producto no encontrado');
        }
        if (!product.is_active) {
            throw new Error('Producto no disponible');
        }

        // 2. Validar que el monto esté en las opciones disponibles
        if (!ProductAmount.isValidAmount(productId, amount)) {
            throw new Error('Monto no disponible para este producto');
        }

        // 3. Validar que el plazo esté en las opciones disponibles
        if (!ProductTerm.isValidTerm(productId, term)) {
            throw new Error('Plazo no disponible para este producto');
        }

        // 4. Obtener configuraciones de fees aplicables
        const applicableConfigs = ProductFeeConfig.getApplicableConfigs(productId, amount, term);
        
        if (applicableConfigs.length === 0) {
            throw new Error('No hay configuración de fees para este monto y plazo');
        }

        // 5. Calcular cada fee (SIN IVA todavía)
        let totalFeesNet = 0;
        const feesBreakdown = {};

        applicableConfigs.forEach(config => {
            const feeDefinition = FeeDefinition.getByCode(config.fee_code);
            
            // Calcular monto base del fee
            const originalAmount = this._calculateFeeAmount(config, amount);

            // Guardar desglose (sin IVA aún)
            feesBreakdown[config.fee_code] = {
                name: feeDefinition.name,
                type: feeDefinition.type,
                original_amount: Number(originalAmount.toFixed(2)),
                discount_amount: 0, // Se calculará después
                final_amount: Number(originalAmount.toFixed(2)), // Se ajustará después
                is_taxable: feeDefinition.is_taxable,
                vat: 0, // Se calculará después del descuento
                total: Number(originalAmount.toFixed(2)), // Se ajustará después
                config: {
                    calculation_type: config.calculation_type,
                    value: config.value
                }
            };

            totalFeesNet += originalAmount;
        });

        // 6. Obtener configuraciones de descuentos aplicables
        const applicableDiscounts = ProductDiscountConfig.getApplicableConfigs(
            productId, 
            amount, 
            term, 
            isFirstLoan
        );

        // 7. Calcular descuentos (SE APLICAN SOBRE LOS FEES)
        let totalDiscounts = 0;
        const discountsBreakdown = {};

        applicableDiscounts.forEach(config => {
            const discountDefinition = DiscountDefinition.getByCode(config.discount_code);
            
            // El descuento se calcula sobre el total de fees (sin IVA)
            const discountAmount = this._calculateDiscountAmount(config, totalFeesNet);

            // Guardar desglose
            discountsBreakdown[config.discount_code] = {
                name: discountDefinition.name,
                type: discountDefinition.type,
                amount: Number(discountAmount.toFixed(2)),
                applied_to: 'fees',
                config: {
                    calculation_type: config.calculation_type,
                    value: config.value,
                    is_first_loan_only: config.is_first_loan_only
                }
            };

            totalDiscounts += discountAmount;
        });

        // 8. Aplicar descuentos proporcionalmente a cada fee y calcular IVA
        const feesAfterDiscount = totalFeesNet - totalDiscounts;
        let totalVat = 0;
        let totalFeesWithVat = 0;

        Object.keys(feesBreakdown).forEach(feeCode => {
            const fee = feesBreakdown[feeCode];
            
            // Calcular descuento proporcional para este fee
            const discountProportion = totalDiscounts > 0 ? (fee.original_amount / totalFeesNet) : 0;
            const feeDiscount = totalDiscounts * discountProportion;
            
            // Monto final del fee después del descuento
            const finalAmount = fee.original_amount - feeDiscount;
            
            // Calcular IVA sobre el monto final (después del descuento)
            const vat = fee.is_taxable ? finalAmount * VAT_RATE : 0;
            
            // Actualizar el fee con los valores finales
            fee.discount_amount = Number(feeDiscount.toFixed(2));
            fee.final_amount = Number(finalAmount.toFixed(2));
            fee.vat = Number(vat.toFixed(2));
            fee.total = Number((finalAmount + vat).toFixed(2));
            
            totalVat += vat;
            totalFeesWithVat += (finalAmount + vat);
        });

        // 9. Calcular total final
        const totalToPay = amount + feesAfterDiscount + totalVat;

        return {
            product: {
                id: product.id,
                name: product.name
            },
            principal: amount,
            term_days: term,
            is_first_loan: isFirstLoan,
            fees: feesBreakdown,
            discounts: discountsBreakdown,
            summary: {
                total_fees_original: Number(totalFeesNet.toFixed(2)),
                total_discounts: Number(totalDiscounts.toFixed(2)),
                total_fees_after_discount: Number(feesAfterDiscount.toFixed(2)),
                total_vat: Number(totalVat.toFixed(2)),
                total_to_pay: Number(totalToPay.toFixed(2))
            },
            schedule: this._generateSchedule(totalToPay, term)
        };
    }

    /**
     * Calcula el monto de un fee según su tipo
     */
    static _calculateFeeAmount(config, amount) {
        if (config.calculation_type === 'PERCENTAGE') {
            return amount * (config.value / 100);
        }
        return config.value;
    }

    /**
     * Calcula el monto de un descuento según su tipo
     * @param {object} config - Configuración del descuento
     * @param {number} baseAmount - Monto base sobre el cual aplicar el descuento (fees neto)
     */
    static _calculateDiscountAmount(config, baseAmount) {
        if (config.calculation_type === 'PERCENTAGE') {
            return baseAmount * (config.value / 100);
        }
        // Si es monto fijo, retornar el valor directamente
        return config.value;
    }

    /**
     * Genera el calendario de pagos (por ahora solo 1 cuota)
     */
    static _generateSchedule(totalAmount, termDays) {
        const dueDate = new Date(Date.now() + termDays * 86400000);
        
        return [
            {
                installment_no: 1,
                due_date: dueDate.toISOString().split('T')[0],
                amount: Number(totalAmount.toFixed(2))
            }
        ];
    }
}

module.exports = LoanCalculator;
