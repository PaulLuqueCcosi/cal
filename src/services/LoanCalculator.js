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

        // 5. Calcular cada fee (SIN IVA, todos los fees son gravables)
        let totalFeesNet = 0;
        const feesBreakdown = {};

        applicableConfigs.forEach(config => {
            const feeDefinition = FeeDefinition.getByCode(config.fee_code);
            
            // Calcular monto base del fee
            const originalAmount = this._calculateFeeAmount(config, amount);

            // Guardar desglose (sin IVA, se calculará al final)
            feesBreakdown[config.fee_code] = {
                name: feeDefinition.name,
                type: feeDefinition.type,
                original_amount: Number(originalAmount.toFixed(2)),
                current_amount: Number(originalAmount.toFixed(2)), // Se irá actualizando
                discount_history: [], // Historial de descuentos aplicados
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

        // 7. Separar descuentos porcentuales y fijos
        const percentageDiscounts = applicableDiscounts.filter(d => d.calculation_type === 'PERCENTAGE');
        const fixedDiscounts = applicableDiscounts.filter(d => d.calculation_type === 'FIXED_AMOUNT');

        // 8. Aplicar descuentos porcentuales ACUMULATIVAMENTE a cada fee
        const discountsBreakdown = {};
        const globalDiscountHistory = [];

        percentageDiscounts.forEach((config, index) => {
            const discountDefinition = DiscountDefinition.getByCode(config.discount_code);
            let totalDiscountedThisRound = 0;

            // Aplicar este descuento a cada fee
            Object.keys(feesBreakdown).forEach(feeCode => {
                const fee = feesBreakdown[feeCode];
                const discountAmount = fee.current_amount * (config.value / 100);
                const amountBefore = fee.current_amount;
                fee.current_amount -= discountAmount;

                // Agregar al historial del fee
                fee.discount_history.push({
                    code: config.discount_code,
                    name: discountDefinition.name,
                    type: 'PERCENTAGE',
                    value: config.value,
                    amount_before: Number(amountBefore.toFixed(2)),
                    discount_amount: Number(discountAmount.toFixed(2)),
                    amount_after: Number(fee.current_amount.toFixed(2)),
                    order: index + 1
                });

                totalDiscountedThisRound += discountAmount;
            });

            // Guardar en desglose global
            discountsBreakdown[config.discount_code] = {
                name: discountDefinition.name,
                type: discountDefinition.type,
                calculation_type: 'PERCENTAGE',
                value: config.value,
                amount: Number(totalDiscountedThisRound.toFixed(2)),
                is_first_loan_only: config.is_first_loan_only,
                order: index + 1
            };

            // Agregar al historial global
            globalDiscountHistory.push({
                code: config.discount_code,
                name: discountDefinition.name,
                type: 'PERCENTAGE',
                value: config.value,
                discount_amount: Number(totalDiscountedThisRound.toFixed(2)),
                order: index + 1
            });
        });

        // 9. Sumar todos los fees después de descuentos porcentuales
        let totalFeesAfterPercentageDiscounts = 0;
        Object.keys(feesBreakdown).forEach(feeCode => {
            totalFeesAfterPercentageDiscounts += feesBreakdown[feeCode].current_amount;
        });

        // 10. Aplicar descuentos fijos al TOTAL de fees
        let totalFixedDiscounts = 0;
        fixedDiscounts.forEach((config, index) => {
            const discountDefinition = DiscountDefinition.getByCode(config.discount_code);
            const discountAmount = config.value;
            
            totalFixedDiscounts += discountAmount;

            // Guardar en desglose global
            discountsBreakdown[config.discount_code] = {
                name: discountDefinition.name,
                type: discountDefinition.type,
                calculation_type: 'FIXED_AMOUNT',
                value: config.value,
                amount: Number(discountAmount.toFixed(2)),
                is_first_loan_only: config.is_first_loan_only,
                order: percentageDiscounts.length + index + 1
            };

            // Agregar al historial global
            globalDiscountHistory.push({
                code: config.discount_code,
                name: discountDefinition.name,
                type: 'FIXED_AMOUNT',
                value: config.value,
                discount_amount: Number(discountAmount.toFixed(2)),
                order: percentageDiscounts.length + index + 1
            });
        });

        // 11. Calcular fees finales después de todos los descuentos
        const totalFeesAfterAllDiscounts = Math.max(0, totalFeesAfterPercentageDiscounts - totalFixedDiscounts);
        const totalDiscounts = totalFeesNet - totalFeesAfterAllDiscounts;

        // 12. Calcular IVA sobre el total final de fees (después de todos los descuentos)
        const totalVat = totalFeesAfterAllDiscounts * VAT_RATE;

        // 13. Calcular valores finales de cada fee
        Object.keys(feesBreakdown).forEach(feeCode => {
            const fee = feesBreakdown[feeCode];
            
            // final_amount = después de descuentos porcentuales (current_amount)
            const finalAmount = fee.current_amount;
            
            // discount_amount = total descontado por descuentos porcentuales
            const totalFeeDiscount = fee.original_amount - finalAmount;

            // Asignar valores finales (simplificado)
            fee.discount_amount = Number(totalFeeDiscount.toFixed(2));
            fee.final_amount = Number(finalAmount.toFixed(2));
            
            // Eliminar current_amount, vat y total (no se necesitan en la respuesta)
            delete fee.current_amount;
        });

        // 14. Actualizar discountsBreakdown para usar total_discount_amount
        Object.keys(discountsBreakdown).forEach(discountCode => {
            const discount = discountsBreakdown[discountCode];
            discount.total_discount_amount = discount.amount;
            delete discount.amount;
        });

        // 15. Calcular total final
        const totalToPay = amount + totalFeesAfterAllDiscounts + totalVat;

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
                total_percentage_discounts: Number((totalFeesNet - totalFeesAfterPercentageDiscounts).toFixed(2)),
                total_fees_with_percentage_discounts: Number(totalFeesAfterPercentageDiscounts.toFixed(2)),
                total_fixed_discounts: Number(totalFixedDiscounts.toFixed(2)),
                total_fees_with_fixed_discounts: Number(totalFeesAfterAllDiscounts.toFixed(2)),
                total_discounts: Number(totalDiscounts.toFixed(2)),
                total_fees_result: Number(totalFeesAfterAllDiscounts.toFixed(2)),
                total_igv_from_total_fees_result: Number(totalVat.toFixed(2)),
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
