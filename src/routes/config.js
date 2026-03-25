const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const ProductAmount = require('../models/ProductAmount');
const ProductTerm = require('../models/ProductTerm');
const FeeDefinition = require('../models/FeeDefinition');
const ProductFeeConfig = require('../models/ProductFeeConfig');
const DiscountDefinition = require('../models/DiscountDefinition');
const ProductDiscountConfig = require('../models/ProductDiscountConfig');

// GET /api/config/products - Todos los productos
router.get('/products', (req, res) => {
    const products = Product.getAll();
    res.json(products);
});

// GET /api/config/amounts - Todos los montos
router.get('/amounts', (req, res) => {
    const { product_id } = req.query;
    
    // Datos simulados (en producción vendrían de la BD)
    const allAmounts = [
        // Préstamo Personal
        { id: 'amt-001', product_id: 'prod-001', product_name: 'Préstamo Personal', amount: 100, display_order: 1, is_active: true },
        { id: 'amt-002', product_id: 'prod-001', product_name: 'Préstamo Personal', amount: 500, display_order: 2, is_active: true },
        { id: 'amt-003', product_id: 'prod-001', product_name: 'Préstamo Personal', amount: 1000, display_order: 3, is_active: true },
        { id: 'amt-004', product_id: 'prod-001', product_name: 'Préstamo Personal', amount: 2500, display_order: 4, is_active: true },
        { id: 'amt-005', product_id: 'prod-001', product_name: 'Préstamo Personal', amount: 5000, display_order: 5, is_active: true },
        { id: 'amt-006', product_id: 'prod-001', product_name: 'Préstamo Personal', amount: 10000, display_order: 6, is_active: true },
        
        // Adelanto de Nómina
        { id: 'amt-007', product_id: 'prod-002', product_name: 'Adelanto de Nómina', amount: 50, display_order: 1, is_active: true },
        { id: 'amt-008', product_id: 'prod-002', product_name: 'Adelanto de Nómina', amount: 100, display_order: 2, is_active: true },
        { id: 'amt-009', product_id: 'prod-002', product_name: 'Adelanto de Nómina', amount: 300, display_order: 3, is_active: true },
        { id: 'amt-010', product_id: 'prod-002', product_name: 'Adelanto de Nómina', amount: 500, display_order: 4, is_active: true },
        { id: 'amt-011', product_id: 'prod-002', product_name: 'Adelanto de Nómina', amount: 1000, display_order: 5, is_active: true }
    ];
    
    if (product_id) {
        return res.json(allAmounts.filter(a => a.product_id === product_id));
    }
    
    res.json(allAmounts);
});

// GET /api/config/terms - Todos los plazos
router.get('/terms', (req, res) => {
    const { product_id } = req.query;
    
    // Datos simulados
    const allTerms = [
        // Préstamo Personal
        { id: 'term-001', product_id: 'prod-001', product_name: 'Préstamo Personal', term_days: 7, label: '1 semana', display_order: 1, is_active: true },
        { id: 'term-002', product_id: 'prod-001', product_name: 'Préstamo Personal', term_days: 15, label: '15 días', display_order: 2, is_active: true },
        { id: 'term-003', product_id: 'prod-001', product_name: 'Préstamo Personal', term_days: 30, label: '1 mes', display_order: 3, is_active: true },
        { id: 'term-004', product_id: 'prod-001', product_name: 'Préstamo Personal', term_days: 60, label: '2 meses', display_order: 4, is_active: true },
        { id: 'term-005', product_id: 'prod-001', product_name: 'Préstamo Personal', term_days: 90, label: '3 meses', display_order: 5, is_active: true },
        
        // Adelanto de Nómina
        { id: 'term-006', product_id: 'prod-002', product_name: 'Adelanto de Nómina', term_days: 7, label: '1 semana', display_order: 1, is_active: true },
        { id: 'term-007', product_id: 'prod-002', product_name: 'Adelanto de Nómina', term_days: 15, label: '15 días', display_order: 2, is_active: true },
        { id: 'term-008', product_id: 'prod-002', product_name: 'Adelanto de Nómina', term_days: 30, label: '1 mes', display_order: 3, is_active: true }
    ];
    
    if (product_id) {
        return res.json(allTerms.filter(t => t.product_id === product_id));
    }
    
    res.json(allTerms);
});

// GET /api/config/fees - Catálogo de fees
router.get('/fees', (req, res) => {
    const fees = FeeDefinition.getAll();
    res.json(fees);
});

// GET /api/config/fee-configs - Configuraciones de precios
router.get('/fee-configs', (req, res) => {
    const { product_id } = req.query;
    
    // Obtener todas las configuraciones
    const allConfigs = ProductFeeConfig.getAll();
    
    // Datos de montos y plazos para resolver relaciones
    const allAmounts = [
        { id: 'amt-001', product_id: 'prod-001', amount: 100 },
        { id: 'amt-002', product_id: 'prod-001', amount: 500 },
        { id: 'amt-003', product_id: 'prod-001', amount: 1000 },
        { id: 'amt-004', product_id: 'prod-001', amount: 2500 },
        { id: 'amt-005', product_id: 'prod-001', amount: 5000 },
        { id: 'amt-006', product_id: 'prod-001', amount: 10000 },
        { id: 'amt-007', product_id: 'prod-002', amount: 50 },
        { id: 'amt-008', product_id: 'prod-002', amount: 100 },
        { id: 'amt-009', product_id: 'prod-002', amount: 300 },
        { id: 'amt-010', product_id: 'prod-002', amount: 500 },
        { id: 'amt-011', product_id: 'prod-002', amount: 1000 }
    ];
    
    const allTerms = [
        { id: 'term-001', term_days: 7, label: '1 semana' },
        { id: 'term-002', term_days: 15, label: '15 días' },
        { id: 'term-003', term_days: 30, label: '1 mes' },
        { id: 'term-004', term_days: 60, label: '2 meses' },
        { id: 'term-005', term_days: 90, label: '3 meses' },
        { id: 'term-006', term_days: 7, label: '1 semana' },
        { id: 'term-007', term_days: 15, label: '15 días' },
        { id: 'term-008', term_days: 30, label: '1 mes' }
    ];
    
    // Resolver las relaciones para mostrar en el frontend
    const configsWithDetails = allConfigs.map(config => {
        // Buscar producto
        const product = Product.getById(config.product_id);
        
        // Buscar fee definition
        const feeDefinition = FeeDefinition.getByCode(config.fee_code);
        
        // Obtener montos relacionados
        const amountRelations = ProductFeeConfig.getAmountRelations(config.id);
        const amounts = amountRelations.length === 0 
            ? ['Todos'] 
            : amountRelations.map(r => {
                const amt = allAmounts.find(a => a.id === r.amount_id);
                return amt ? `$${amt.amount}` : '?';
            });
        
        // Obtener plazos relacionados
        const termRelations = ProductFeeConfig.getTermRelations(config.id);
        const terms = termRelations.length === 0 
            ? ['Todos'] 
            : termRelations.map(r => {
                const term = allTerms.find(t => t.id === r.term_id);
                return term ? term.label : '?';
            });
        
        return {
            id: config.id,
            product_id: config.product_id,
            product_name: product ? product.name : 'Desconocido',
            fee_code: config.fee_code,
            fee_name: feeDefinition ? feeDefinition.name : 'Desconocido',
            amounts: amounts,
            terms: terms,
            calculation_type: config.calculation_type,
            value: config.value,
            is_active: config.is_active
        };
    });
    
    if (product_id) {
        return res.json(configsWithDetails.filter(c => c.product_id === product_id));
    }
    
    res.json(configsWithDetails);
});

// GET /api/config/discounts - Catálogo de descuentos
router.get('/discounts', (req, res) => {
    const discounts = DiscountDefinition.getAll();
    res.json(discounts);
});

// GET /api/config/discount-configs - Configuraciones de descuentos
router.get('/discount-configs', (req, res) => {
    const { product_id } = req.query;
    
    // Obtener todas las configuraciones
    const allConfigs = ProductDiscountConfig.getAll();
    
    // Datos de montos y plazos para resolver relaciones
    const allAmounts = [
        { id: 'amt-001', product_id: 'prod-001', amount: 100 },
        { id: 'amt-002', product_id: 'prod-001', amount: 500 },
        { id: 'amt-003', product_id: 'prod-001', amount: 1000 },
        { id: 'amt-004', product_id: 'prod-001', amount: 2500 },
        { id: 'amt-005', product_id: 'prod-001', amount: 5000 },
        { id: 'amt-006', product_id: 'prod-001', amount: 10000 }
    ];
    
    const allTerms = [
        { id: 'term-001', term_days: 7, label: '1 semana' },
        { id: 'term-002', term_days: 15, label: '15 días' },
        { id: 'term-003', term_days: 30, label: '1 mes' },
        { id: 'term-004', term_days: 60, label: '2 meses' },
        { id: 'term-005', term_days: 90, label: '3 meses' }
    ];
    
    // Resolver las relaciones para mostrar en el frontend
    const configsWithDetails = allConfigs.map(config => {
        // Buscar producto
        const product = Product.getById(config.product_id);
        
        // Buscar discount definition
        const discountDefinition = DiscountDefinition.getByCode(config.discount_code);
        
        // Obtener montos relacionados
        const amountRelations = ProductDiscountConfig.getConfigAmounts(config.id);
        const amounts = amountRelations.length === 0 
            ? ['Todos'] 
            : amountRelations.map(r => {
                const amt = allAmounts.find(a => a.id === r.amount_id);
                return amt ? `${amt.amount}` : '?';
            });
        
        // Obtener plazos relacionados
        const termRelations = ProductDiscountConfig.getConfigTerms(config.id);
        const terms = termRelations.length === 0 
            ? ['Todos'] 
            : termRelations.map(r => {
                const term = allTerms.find(t => t.id === r.term_id);
                return term ? term.label : '?';
            });
        
        return {
            id: config.id,
            product_id: config.product_id,
            product_name: product ? product.name : 'Desconocido',
            discount_code: config.discount_code,
            discount_name: discountDefinition ? discountDefinition.name : 'Desconocido',
            amounts: amounts,
            terms: terms,
            calculation_type: config.calculation_type,
            value: config.value,
            is_first_loan_only: config.is_first_loan_only,
            is_active: config.is_active
        };
    });
    
    if (product_id) {
        return res.json(configsWithDetails.filter(c => c.product_id === product_id));
    }
    
    res.json(configsWithDetails);
});

module.exports = router;
