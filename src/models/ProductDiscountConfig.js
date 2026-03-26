const { v4: uuidv4 } = require('uuid');
const ProductAmount = require('./ProductAmount');
const ProductTerm = require('./ProductTerm');

// Datos en memoria - Configuraciones base
const configs = [
    // 1. Descuento para primer préstamo - Montos pequeños
    {
        id: uuidv4(),
        product_id: 'prod-001',
        discount_code: 'FIRST_LOAN_DISCOUNT',
        calculation_type: 'PERCENTAGE',
        value: 15.0, // 15% de descuento
        is_first_loan_only: true,
        is_active: true
    },
    
    // 2. Promoción de verano - Montos altos y plazo largo
    {
        id: uuidv4(),
        product_id: 'prod-001',
        discount_code: 'PROMO_SUMMER',
        calculation_type: 'FIXED_AMOUNT',
        value: 50.0, // $50 fijos
        is_first_loan_only: false,
        is_active: true
    },
    
    // 3. Descuento por lealtad - Todos los montos y plazos (NO primer préstamo)
    {
        id: uuidv4(),
        product_id: 'prod-001',
        discount_code: 'LOYALTY_DISCOUNT',
        calculation_type: 'PERCENTAGE',
        value: 5.0, // 5% de descuento
        is_first_loan_only: false,
        is_active: true
    },
    
    // 4. Descuento montos altos - Solo para montos grandes
    {
        id: uuidv4(),
        product_id: 'prod-001',
        discount_code: 'HIGH_AMOUNT_DISCOUNT',
        calculation_type: 'PERCENTAGE',
        value: 8.0, // 8% de descuento
        is_first_loan_only: false,
        is_active: true
    },
    
    // 5. Descuento préstamo rápido - Solo 7 días
    {
        id: uuidv4(),
        product_id: 'prod-001',
        discount_code: 'QUICK_LOAN_DISCOUNT',
        calculation_type: 'FIXED_AMOUNT',
        value: 20.0, // $20 fijos
        is_first_loan_only: false,
        is_active: true
    },
    
    // 6. Descuento plazo largo - 60 o 90 días
    {
        id: uuidv4(),
        product_id: 'prod-001',
        discount_code: 'LONG_TERM_DISCOUNT',
        calculation_type: 'PERCENTAGE',
        value: 10.0, // 10% de descuento
        is_first_loan_only: false,
        is_active: true
    },
    
    // 7. Descuento combo - Monto medio + plazo medio
    {
        id: uuidv4(),
        product_id: 'prod-001',
        discount_code: 'COMBO_DISCOUNT',
        calculation_type: 'FIXED_AMOUNT',
        value: 35.0, // $35 fijos
        is_first_loan_only: false,
        is_active: true
    },
    
    // 8. Adelanto de Nómina - Primer préstamo
    {
        id: uuidv4(),
        product_id: 'prod-002',
        discount_code: 'FIRST_LOAN_DISCOUNT',
        calculation_type: 'PERCENTAGE',
        value: 20.0, // 20% de descuento (más agresivo)
        is_first_loan_only: true,
        is_active: true
    },
    
    // 9. Préstamo Express - Descuento urgente (primer préstamo)
    {
        id: uuidv4(),
        product_id: 'prod-003',
        discount_code: 'FIRST_LOAN_DISCOUNT',
        calculation_type: 'PERCENTAGE',
        value: 10.0, // 10% de descuento
        is_first_loan_only: true,
        is_active: true
    },
    
    // 10. Préstamo Express - Descuento rápido (todos)
    {
        id: uuidv4(),
        product_id: 'prod-003',
        discount_code: 'QUICK_LOAN_DISCOUNT',
        calculation_type: 'FIXED_AMOUNT',
        value: 15.0, // $15 fijos
        is_first_loan_only: false,
        is_active: true
    },
    
    // 11. Préstamo Estudiantil - Primer préstamo (muy generoso)
    {
        id: uuidv4(),
        product_id: 'prod-004',
        discount_code: 'FIRST_LOAN_DISCOUNT',
        calculation_type: 'PERCENTAGE',
        value: 25.0, // 25% de descuento
        is_first_loan_only: true,
        is_active: true
    },
    
    // 12. Préstamo Estudiantil - Descuento por buen estudiante
    {
        id: uuidv4(),
        product_id: 'prod-004',
        discount_code: 'LOYALTY_DISCOUNT',
        calculation_type: 'PERCENTAGE',
        value: 7.0, // 7% de descuento
        is_first_loan_only: false,
        is_active: true
    },
    
    // 13. Préstamo Estudiantil - Descuento plazo largo
    {
        id: uuidv4(),
        product_id: 'prod-004',
        discount_code: 'LONG_TERM_DISCOUNT',
        calculation_type: 'FIXED_AMOUNT',
        value: 30.0, // $30 fijos
        is_first_loan_only: false,
        is_active: true
    }
];

// Relaciones muchos-a-muchos
const configAmounts = [
    // 1. FIRST_LOAN_DISCOUNT - Montos pequeños (100, 500, 1000)
    { id: uuidv4(), config_id: configs[0].id, amount_id: 'amt-001' },
    { id: uuidv4(), config_id: configs[0].id, amount_id: 'amt-002' },
    { id: uuidv4(), config_id: configs[0].id, amount_id: 'amt-003' },
    
    // 2. PROMO_SUMMER - Montos altos (2500, 5000, 10000)
    { id: uuidv4(), config_id: configs[1].id, amount_id: 'amt-004' },
    { id: uuidv4(), config_id: configs[1].id, amount_id: 'amt-005' },
    { id: uuidv4(), config_id: configs[1].id, amount_id: 'amt-006' },
    
    // 3. LOYALTY_DISCOUNT - Todos los montos (sin registros = todos)
    
    // 4. HIGH_AMOUNT_DISCOUNT - Solo montos muy altos (5000, 10000)
    { id: uuidv4(), config_id: configs[3].id, amount_id: 'amt-005' },
    { id: uuidv4(), config_id: configs[3].id, amount_id: 'amt-006' },
    
    // 5. QUICK_LOAN_DISCOUNT - Todos los montos
    
    // 6. LONG_TERM_DISCOUNT - Montos medios y altos (1000, 2500, 5000)
    { id: uuidv4(), config_id: configs[5].id, amount_id: 'amt-003' },
    { id: uuidv4(), config_id: configs[5].id, amount_id: 'amt-004' },
    { id: uuidv4(), config_id: configs[5].id, amount_id: 'amt-005' },
    
    // 7. COMBO_DISCOUNT - Montos medios (1000, 2500)
    { id: uuidv4(), config_id: configs[6].id, amount_id: 'amt-003' },
    { id: uuidv4(), config_id: configs[6].id, amount_id: 'amt-004' },
    
    // 8. Adelanto de Nómina - FIRST_LOAN_DISCOUNT - Todos los montos (sin registros = todos)
    
    // 9. Préstamo Express - FIRST_LOAN_DISCOUNT - Todos los montos (sin registros = todos)
    
    // 10. Préstamo Express - QUICK_LOAN_DISCOUNT - Todos los montos (sin registros = todos)
    
    // 11. Préstamo Estudiantil - FIRST_LOAN_DISCOUNT - Todos los montos (sin registros = todos)
    
    // 12. Préstamo Estudiantil - LOYALTY_DISCOUNT - Todos los montos (sin registros = todos)
    
    // 13. Préstamo Estudiantil - LONG_TERM_DISCOUNT - Solo montos altos (3000, 5000)
    { id: uuidv4(), config_id: configs[12].id, amount_id: 'amt-019' },
    { id: uuidv4(), config_id: configs[12].id, amount_id: 'amt-020' }
];

const configTerms = [
    // 1. FIRST_LOAN_DISCOUNT - Todos los plazos (sin registros = todos)
    
    // 2. PROMO_SUMMER - Solo plazo largo (30 días)
    { id: uuidv4(), config_id: configs[1].id, term_id: 'term-003' },
    
    // 3. LOYALTY_DISCOUNT - Todos los plazos
    
    // 4. HIGH_AMOUNT_DISCOUNT - Todos los plazos
    
    // 5. QUICK_LOAN_DISCOUNT - Solo 7 días
    { id: uuidv4(), config_id: configs[4].id, term_id: 'term-001' },
    
    // 6. LONG_TERM_DISCOUNT - Solo 60 y 90 días
    { id: uuidv4(), config_id: configs[5].id, term_id: 'term-004' },
    { id: uuidv4(), config_id: configs[5].id, term_id: 'term-005' },
    
    // 7. COMBO_DISCOUNT - Plazos medios (15 y 30 días)
    { id: uuidv4(), config_id: configs[6].id, term_id: 'term-002' },
    { id: uuidv4(), config_id: configs[6].id, term_id: 'term-003' },
    
    // 8. Adelanto de Nómina - FIRST_LOAN_DISCOUNT - Todos los plazos (sin registros = todos)
    
    // 9. Préstamo Express - FIRST_LOAN_DISCOUNT - Todos los plazos (sin registros = todos)
    
    // 10. Préstamo Express - QUICK_LOAN_DISCOUNT - Solo 3 y 7 días
    { id: uuidv4(), config_id: configs[9].id, term_id: 'term-009' },
    { id: uuidv4(), config_id: configs[9].id, term_id: 'term-010' },
    
    // 11. Préstamo Estudiantil - FIRST_LOAN_DISCOUNT - Todos los plazos (sin registros = todos)
    
    // 12. Préstamo Estudiantil - LOYALTY_DISCOUNT - Todos los plazos (sin registros = todos)
    
    // 13. Préstamo Estudiantil - LONG_TERM_DISCOUNT - Solo plazos largos (90 y 180 días)
    { id: uuidv4(), config_id: configs[12].id, term_id: 'term-014' },
    { id: uuidv4(), config_id: configs[12].id, term_id: 'term-015' }
];

class ProductDiscountConfig {
    /**
     * Obtiene todas las configuraciones
     */
    static getAll() {
        return configs;
    }

    /**
     * Obtiene configuraciones por producto
     */
    static getByProduct(productId) {
        return configs.filter(c => c.product_id === productId && c.is_active);
    }

    /**
     * Obtiene configuraciones aplicables para un monto y plazo específicos
     */
    static getApplicableConfigs(productId, amount, term, isFirstLoan = false) {
        const productConfigs = this.getByProduct(productId);
        
        return productConfigs.filter(config => {
            // Si es solo para primer préstamo y no es primer préstamo, no aplica
            if (config.is_first_loan_only && !isFirstLoan) {
                return false;
            }

            // Verificar si aplica al monto
            if (!this._appliesToAmount(config.id, amount, productId)) {
                return false;
            }

            // Verificar si aplica al plazo
            if (!this._appliesToTerm(config.id, term, productId)) {
                return false;
            }

            return true;
        });
    }

    /**
     * Verifica si una configuración aplica a un monto específico
     */
    static _appliesToAmount(configId, amount, productId) {
        const relatedAmounts = configAmounts.filter(ca => ca.config_id === configId);
        
        // Si no hay relaciones = aplica a todos
        if (relatedAmounts.length === 0) {
            return true;
        }

        // Buscar el amount_id que corresponde a este monto
        const amountRecord = ProductAmount.getAll()
            .find(a => a.product_id === productId && a.amount === amount);
        
        if (!amountRecord) return false;

        // Verificar si está en las relaciones
        return relatedAmounts.some(ca => ca.amount_id === amountRecord.id);
    }

    /**
     * Verifica si una configuración aplica a un plazo específico
     */
    static _appliesToTerm(configId, term, productId) {
        const relatedTerms = configTerms.filter(ct => ct.config_id === configId);
        
        // Si no hay relaciones = aplica a todos
        if (relatedTerms.length === 0) {
            return true;
        }

        // Buscar el term_id que corresponde a este plazo
        const termRecord = ProductTerm.getAll()
            .find(t => t.product_id === productId && t.term_days === term);
        
        if (!termRecord) return false;

        // Verificar si está en las relaciones
        return relatedTerms.some(ct => ct.term_id === termRecord.id);
    }

    /**
     * Obtiene los montos asociados a una configuración
     */
    static getConfigAmounts(configId) {
        return configAmounts.filter(ca => ca.config_id === configId);
    }

    /**
     * Obtiene los plazos asociados a una configuración
     */
    static getConfigTerms(configId) {
        return configTerms.filter(ct => ct.config_id === configId);
    }

    /**
     * Crea una nueva configuración
     */
    static create(data) {
        const config = {
            id: uuidv4(),
            product_id: data.product_id,
            discount_code: data.discount_code,
            calculation_type: data.calculation_type,
            value: data.value,
            is_first_loan_only: data.is_first_loan_only || false,
            is_active: data.is_active !== undefined ? data.is_active : true
        };
        configs.push(config);
        return config;
    }
}

module.exports = ProductDiscountConfig;
