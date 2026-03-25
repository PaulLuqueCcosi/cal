// TABLA: product_fee_configs
// El "cerebro" que decide cuánto cobrar según monto y plazo
const productFeeConfigs = [
    // ========== PRÉSTAMO PERSONAL - INTEREST ==========
    
    // Montos pequeños (100-1000), plazos cortos (7-15 días) → 5%
    {
        id: 'config-001',
        product_id: 'prod-001',
        fee_code: 'INTEREST',
        min_amount: 100,
        max_amount: 1000,
        min_term: 7,
        max_term: 15,
        calculation_type: 'PERCENTAGE',
        value: 5.0,
        is_active: true
    },
    
    // Montos pequeños (100-1000), plazos largos (16-90 días) → 8%
    {
        id: 'config-002',
        product_id: 'prod-001',
        fee_code: 'INTEREST',
        min_amount: 100,
        max_amount: 1000,
        min_term: 16,
        max_term: 90,
        calculation_type: 'PERCENTAGE',
        value: 8.0,
        is_active: true
    },
    
    // Montos medianos (1001-5000), plazos cortos (7-15 días) → 7%
    {
        id: 'config-003',
        product_id: 'prod-001',
        fee_code: 'INTEREST',
        min_amount: 1001,
        max_amount: 5000,
        min_term: 7,
        max_term: 15,
        calculation_type: 'PERCENTAGE',
        value: 7.0,
        is_active: true
    },
    
    // Montos medianos (1001-5000), plazos largos (16-90 días) → 10%
    {
        id: 'config-004',
        product_id: 'prod-001',
        fee_code: 'INTEREST',
        min_amount: 1001,
        max_amount: 5000,
        min_term: 16,
        max_term: 90,
        calculation_type: 'PERCENTAGE',
        value: 10.0,
        is_active: true
    },
    
    // Montos grandes (5001-10000), cualquier plazo → 12%
    {
        id: 'config-005',
        product_id: 'prod-001',
        fee_code: 'INTEREST',
        min_amount: 5001,
        max_amount: 10000,
        min_term: 7,
        max_term: 90,
        calculation_type: 'PERCENTAGE',
        value: 12.0,
        is_active: true
    },
    
    // ========== PRÉSTAMO PERSONAL - TECH_FEE ==========
    
    // Tech fee escalonado por monto
    {
        id: 'config-006',
        product_id: 'prod-001',
        fee_code: 'TECH_FEE',
        min_amount: 100,
        max_amount: 1000,
        min_term: null,
        max_term: null,
        calculation_type: 'FIXED_AMOUNT',
        value: 15.0,
        is_active: true
    },
    {
        id: 'config-007',
        product_id: 'prod-001',
        fee_code: 'TECH_FEE',
        min_amount: 1001,
        max_amount: 5000,
        min_term: null,
        max_term: null,
        calculation_type: 'FIXED_AMOUNT',
        value: 30.0,
        is_active: true
    },
    {
        id: 'config-008',
        product_id: 'prod-001',
        fee_code: 'TECH_FEE',
        min_amount: 5001,
        max_amount: 10000,
        min_term: null,
        max_term: null,
        calculation_type: 'FIXED_AMOUNT',
        value: 50.0,
        is_active: true
    },
    
    // ========== PRÉSTAMO PERSONAL - NOTARY_FEE ==========
    
    // Solo para montos grandes
    {
        id: 'config-009',
        product_id: 'prod-001',
        fee_code: 'NOTARY_FEE',
        min_amount: 5000,
        max_amount: null,
        min_term: null,
        max_term: null,
        calculation_type: 'FIXED_AMOUNT',
        value: 100.0,
        is_active: true
    },
    
    // ========== PRÉSTAMO PERSONAL - INSURANCE ==========
    
    // Seguro 0.5% para montos >= 1000
    {
        id: 'config-010',
        product_id: 'prod-001',
        fee_code: 'INSURANCE',
        min_amount: 1000,
        max_amount: null,
        min_term: null,
        max_term: null,
        calculation_type: 'PERCENTAGE',
        value: 0.5,
        is_active: true
    },
    
    // ========== ADELANTO DE NÓMINA - INTEREST ==========
    
    // Más barato que préstamo personal
    {
        id: 'config-011',
        product_id: 'prod-002',
        fee_code: 'INTEREST',
        min_amount: 50,
        max_amount: 1000,
        min_term: 7,
        max_term: 15,
        calculation_type: 'PERCENTAGE',
        value: 3.0,
        is_active: true
    },
    {
        id: 'config-012',
        product_id: 'prod-002',
        fee_code: 'INTEREST',
        min_amount: 50,
        max_amount: 1000,
        min_term: 16,
        max_term: 30,
        calculation_type: 'PERCENTAGE',
        value: 5.0,
        is_active: true
    },
    
    // ========== ADELANTO DE NÓMINA - TECH_FEE ==========
    
    {
        id: 'config-013',
        product_id: 'prod-002',
        fee_code: 'TECH_FEE',
        min_amount: null,
        max_amount: null,
        min_term: null,
        max_term: null,
        calculation_type: 'FIXED_AMOUNT',
        value: 15.0,
        is_active: true
    }
];

class ProductFeeConfig {
    static getApplicableConfigs(productId, amount, term) {
        return productFeeConfigs.filter(config => {
            if (!config.is_active) return false;
            if (config.product_id !== productId) return false;
            
            // Validar rango de monto
            if (config.min_amount !== null && amount < config.min_amount) return false;
            if (config.max_amount !== null && amount > config.max_amount) return false;
            
            // Validar rango de plazo
            if (config.min_term !== null && term < config.min_term) return false;
            if (config.max_term !== null && term > config.max_term) return false;
            
            return true;
        });
    }
}

module.exports = ProductFeeConfig;
