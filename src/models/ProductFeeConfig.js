// TABLA: product_fee_configs (Configuración Base)
const productFeeConfigs = [
    // Préstamo Personal - Interés 5% (montos pequeños, plazos cortos)
    { id: 'config-001', product_id: 'prod-001', fee_code: 'INTEREST', calculation_type: 'PERCENTAGE', value: 15.0, is_active: true },
    
    // Préstamo Personal - Interés 8% (montos pequeños, plazos largos)
    { id: 'config-002', product_id: 'prod-001', fee_code: 'INTEREST', calculation_type: 'PERCENTAGE', value: 18.0, is_active: true },
    
    // Préstamo Personal - Interés 10% (montos medianos)
    { id: 'config-003', product_id: 'prod-001', fee_code: 'INTEREST', calculation_type: 'PERCENTAGE', value: 20.0, is_active: true },
    
    // Préstamo Personal - Interés 12% (montos grandes)
    { id: 'config-004', product_id: 'prod-001', fee_code: 'INTEREST', calculation_type: 'PERCENTAGE', value: 24.0, is_active: true },
    
    // Préstamo Personal - Tech Fee $15 (montos pequeños)
    { id: 'config-005', product_id: 'prod-001', fee_code: 'TECH_FEE', calculation_type: 'FIXED_AMOUNT', value: 15.0, is_active: true },
    
    // Préstamo Personal - Tech Fee $30 (montos medianos)
    { id: 'config-006', product_id: 'prod-001', fee_code: 'TECH_FEE', calculation_type: 'FIXED_AMOUNT', value: 30.0, is_active: true },
    
    // Préstamo Personal - Tech Fee $50 (montos grandes)
    { id: 'config-007', product_id: 'prod-001', fee_code: 'TECH_FEE', calculation_type: 'FIXED_AMOUNT', value: 50.0, is_active: true },
    
    // Préstamo Personal - Notaría $100 (montos grandes)
    { id: 'config-008', product_id: 'prod-001', fee_code: 'NOTARY_FEE', calculation_type: 'FIXED_AMOUNT', value: 100.0, is_active: true },
    
    // Préstamo Personal - Seguro 0.5% (montos >= 1000)
    { id: 'config-009', product_id: 'prod-001', fee_code: 'INSURANCE', calculation_type: 'PERCENTAGE', value: 0.5, is_active: true },
    
    // Adelanto de Nómina - Interés 3% (plazos cortos)
    { id: 'config-010', product_id: 'prod-002', fee_code: 'INTEREST', calculation_type: 'PERCENTAGE', value: 3.0, is_active: true },
    
    // Adelanto de Nómina - Interés 5% (plazos largos)
    { id: 'config-011', product_id: 'prod-002', fee_code: 'INTEREST', calculation_type: 'PERCENTAGE', value: 5.0, is_active: true },
    
    // Adelanto de Nómina - Tech Fee $10 (todos)
    { id: 'config-012', product_id: 'prod-002', fee_code: 'TECH_FEE', calculation_type: 'FIXED_AMOUNT', value: 10.0, is_active: true },
    
    // Préstamo Express - Interés 20% (urgente, plazos muy cortos)
    { id: 'config-013', product_id: 'prod-003', fee_code: 'INTEREST', calculation_type: 'PERCENTAGE', value: 20.0, is_active: true },
    
    // Préstamo Express - Tech Fee $25 (todos)
    { id: 'config-014', product_id: 'prod-003', fee_code: 'TECH_FEE', calculation_type: 'FIXED_AMOUNT', value: 25.0, is_active: true },
    
    // Préstamo Estudiantil - Interés 8% (preferencial para estudiantes)
    { id: 'config-015', product_id: 'prod-004', fee_code: 'INTEREST', calculation_type: 'PERCENTAGE', value: 8.0, is_active: true },
    
    // Préstamo Estudiantil - Tech Fee $20 (todos)
    { id: 'config-016', product_id: 'prod-004', fee_code: 'TECH_FEE', calculation_type: 'FIXED_AMOUNT', value: 20.0, is_active: true },
    
    // Préstamo Estudiantil - Seguro 0.3% (montos >= 2000)
    { id: 'config-017', product_id: 'prod-004', fee_code: 'INSURANCE', calculation_type: 'PERCENTAGE', value: 0.3, is_active: true }
];

// TABLA INTERMEDIA: product_fee_config_amounts (Relación Config → Montos)
const productFeeConfigAmounts = [
    // config-001: Interés 5% aplica a $100, $500, $1000
    { config_id: 'config-001', amount_id: 'amt-001' },
    { config_id: 'config-001', amount_id: 'amt-002' },
    { config_id: 'config-001', amount_id: 'amt-003' },
    
    // config-002: Interés 8% aplica a $100, $500, $1000
    { config_id: 'config-002', amount_id: 'amt-001' },
    { config_id: 'config-002', amount_id: 'amt-002' },
    { config_id: 'config-002', amount_id: 'amt-003' },
    
    // config-003: Interés 10% aplica a $2500, $5000
    { config_id: 'config-003', amount_id: 'amt-004' },
    { config_id: 'config-003', amount_id: 'amt-005' },
    
    // config-004: Interés 12% aplica a $10000
    { config_id: 'config-004', amount_id: 'amt-006' },
    
    // config-005: Tech Fee $15 aplica a $100, $500
    { config_id: 'config-005', amount_id: 'amt-001' },
    { config_id: 'config-005', amount_id: 'amt-002' },
    
    // config-006: Tech Fee $30 aplica a $1000, $2500
    { config_id: 'config-006', amount_id: 'amt-003' },
    { config_id: 'config-006', amount_id: 'amt-004' },
    
    // config-007: Tech Fee $50 aplica a $5000, $10000
    { config_id: 'config-007', amount_id: 'amt-005' },
    { config_id: 'config-007', amount_id: 'amt-006' },
    
    // config-008: Notaría aplica a $5000, $10000
    { config_id: 'config-008', amount_id: 'amt-005' },
    { config_id: 'config-008', amount_id: 'amt-006' },
    
    // config-009: Seguro aplica a $1000, $2500, $5000, $10000
    { config_id: 'config-009', amount_id: 'amt-003' },
    { config_id: 'config-009', amount_id: 'amt-004' },
    { config_id: 'config-009', amount_id: 'amt-005' },
    { config_id: 'config-009', amount_id: 'amt-006' },
    
    // config-010: Interés 3% aplica a todos los montos de Adelanto
    { config_id: 'config-010', amount_id: 'amt-007' },
    { config_id: 'config-010', amount_id: 'amt-008' },
    { config_id: 'config-010', amount_id: 'amt-009' },
    { config_id: 'config-010', amount_id: 'amt-010' },
    { config_id: 'config-010', amount_id: 'amt-011' },
    
    // config-011: Interés 5% aplica a todos los montos de Adelanto
    { config_id: 'config-011', amount_id: 'amt-007' },
    { config_id: 'config-011', amount_id: 'amt-008' },
    { config_id: 'config-011', amount_id: 'amt-009' },
    { config_id: 'config-011', amount_id: 'amt-010' },
    { config_id: 'config-011', amount_id: 'amt-011' },
    
    // config-012: Tech Fee aplica a TODOS (no tiene registros = todos)
    
    // config-013: Interés 20% aplica a todos los montos de Express
    { config_id: 'config-013', amount_id: 'amt-012' },
    { config_id: 'config-013', amount_id: 'amt-013' },
    { config_id: 'config-013', amount_id: 'amt-014' },
    { config_id: 'config-013', amount_id: 'amt-015' },
    
    // config-014: Tech Fee aplica a TODOS (no tiene registros = todos)
    
    // config-015: Interés 8% aplica a todos los montos de Estudiantil
    { config_id: 'config-015', amount_id: 'amt-016' },
    { config_id: 'config-015', amount_id: 'amt-017' },
    { config_id: 'config-015', amount_id: 'amt-018' },
    { config_id: 'config-015', amount_id: 'amt-019' },
    { config_id: 'config-015', amount_id: 'amt-020' },
    
    // config-016: Tech Fee aplica a TODOS (no tiene registros = todos)
    
    // config-017: Seguro aplica a $2000, $3000, $5000
    { config_id: 'config-017', amount_id: 'amt-018' },
    { config_id: 'config-017', amount_id: 'amt-019' },
    { config_id: 'config-017', amount_id: 'amt-020' }
];

// TABLA INTERMEDIA: product_fee_config_terms (Relación Config → Plazos)
const productFeeConfigTerms = [
    // config-001: Interés 5% aplica a 7 días, 15 días
    { config_id: 'config-001', term_id: 'term-001' },
    { config_id: 'config-001', term_id: 'term-002' },
    
    // config-002: Interés 8% aplica a 30, 60, 90 días
    { config_id: 'config-002', term_id: 'term-003' },
    { config_id: 'config-002', term_id: 'term-004' },
    { config_id: 'config-002', term_id: 'term-005' },
    
    // config-003: Interés 10% aplica a todos los plazos
    { config_id: 'config-003', term_id: 'term-001' },
    { config_id: 'config-003', term_id: 'term-002' },
    { config_id: 'config-003', term_id: 'term-003' },
    { config_id: 'config-003', term_id: 'term-004' },
    { config_id: 'config-003', term_id: 'term-005' },
    
    // config-004: Interés 12% aplica a todos los plazos
    { config_id: 'config-004', term_id: 'term-001' },
    { config_id: 'config-004', term_id: 'term-002' },
    { config_id: 'config-004', term_id: 'term-003' },
    { config_id: 'config-004', term_id: 'term-004' },
    { config_id: 'config-004', term_id: 'term-005' },
    
    // config-005, 006, 007: Tech Fee aplica a TODOS los plazos (no tiene registros = todos)
    // config-008: Notaría aplica a TODOS los plazos (no tiene registros = todos)
    // config-009: Seguro aplica a TODOS los plazos (no tiene registros = todos)
    
    // config-010: Interés 3% aplica a 7 días, 15 días
    { config_id: 'config-010', term_id: 'term-006' },
    { config_id: 'config-010', term_id: 'term-007' },
    
    // config-011: Interés 5% aplica a 30 días
    { config_id: 'config-011', term_id: 'term-008' },
    
    // config-012: Tech Fee aplica a TODOS (no tiene registros = todos)
    
    // config-013: Interés 20% aplica a todos los plazos de Express
    { config_id: 'config-013', term_id: 'term-009' },
    { config_id: 'config-013', term_id: 'term-010' },
    { config_id: 'config-013', term_id: 'term-011' },
    
    // config-014: Tech Fee aplica a TODOS (no tiene registros = todos)
    
    // config-015: Interés 8% aplica a todos los plazos de Estudiantil
    { config_id: 'config-015', term_id: 'term-012' },
    { config_id: 'config-015', term_id: 'term-013' },
    { config_id: 'config-015', term_id: 'term-014' },
    { config_id: 'config-015', term_id: 'term-015' },
    
    // config-016: Tech Fee aplica a TODOS (no tiene registros = todos)
    // config-017: Seguro aplica a TODOS (no tiene registros = todos)
];

class ProductFeeConfig {
    static getApplicableConfigs(productId, amount, term) {
        const ProductAmount = require('./ProductAmount');
        const ProductTerm = require('./ProductTerm');
        
        // Buscar el amount_id y term_id correspondientes
        const amountRecord = ProductAmount.getByProductId(productId).find(a => a.amount === amount);
        const termRecord = ProductTerm.getByProductId(productId).find(t => t.term_days === term);
        
        if (!amountRecord || !termRecord) {
            return [];
        }
        
        // Filtrar configs activas del producto
        const activeConfigs = productFeeConfigs.filter(config => 
            config.is_active && config.product_id === productId
        );
        
        // Para cada config, verificar si aplica al monto y plazo seleccionados
        return activeConfigs.filter(config => {
            // Verificar si aplica al monto
            const amountRelations = productFeeConfigAmounts.filter(r => r.config_id === config.id);
            const appliesToAmount = amountRelations.length === 0 || // Sin registros = aplica a todos
                                   amountRelations.some(r => r.amount_id === amountRecord.id);
            
            if (!appliesToAmount) return false;
            
            // Verificar si aplica al plazo
            const termRelations = productFeeConfigTerms.filter(r => r.config_id === config.id);
            const appliesToTerm = termRelations.length === 0 || // Sin registros = aplica a todos
                                 termRelations.some(r => r.term_id === termRecord.id);
            
            return appliesToTerm;
        });
    }
    
    static getAll() {
        return productFeeConfigs;
    }
    
    static getAmountRelations(configId) {
        return productFeeConfigAmounts.filter(r => r.config_id === configId);
    }
    
    static getTermRelations(configId) {
        return productFeeConfigTerms.filter(r => r.config_id === configId);
    }
}

module.exports = ProductFeeConfig;
