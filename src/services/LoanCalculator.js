const Product = require('../models/Product');
const ProductAmount = require('../models/ProductAmount');
const ProductTerm = require('../models/ProductTerm');
const FeeDefinition = require('../models/FeeDefinition');
const ProductFeeConfig = require('../models/ProductFeeConfig');
const { VAT_RATE } = require('../config/constants');

class LoanCalculator {
    /**
     * Calcula el préstamo completo con todos los fees
     */
    static calculate(productId, amount, term) {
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

        // 5. Calcular cada fee
        let totalFeesNet = 0;
        let totalVat = 0;
        const feesBreakdown = {};

        applicableConfigs.forEach(config => {
            const feeDefinition = FeeDefinition.getByCode(config.fee_code);
            
            // Calcular monto base
            const net = this._calculateFeeAmount(config, amount);
            
            // Calcular impuestos
            const vat = feeDefinition.is_taxable ? net * VAT_RATE : 0;
            const total = net + vat;

            // Guardar desglose
            feesBreakdown[config.fee_code] = {
                name: feeDefinition.name,
                type: feeDefinition.type,
                net: Number(net.toFixed(2)),
                vat: Number(vat.toFixed(2)),
                total: Number(total.toFixed(2)),
                config: {
                    calculation_type: config.calculation_type,
                    value: config.value
                }
            };

            totalFeesNet += net;
            totalVat += vat;
        });

        const totalToPay = amount + totalFeesNet + totalVat;

        return {
            product: {
                id: product.id,
                name: product.name
            },
            principal: amount,
            term_days: term,
            fees: feesBreakdown,
            summary: {
                total_fees_net: Number(totalFeesNet.toFixed(2)),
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
