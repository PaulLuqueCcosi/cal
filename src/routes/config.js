const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const ProductAmount = require('../models/ProductAmount');
const ProductTerm = require('../models/ProductTerm');
const FeeDefinition = require('../models/FeeDefinition');
const ProductFeeConfig = require('../models/ProductFeeConfig');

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
    
    // Datos simulados con nombres para el frontend
    const allConfigs = [
        // Préstamo Personal - INTEREST
        {
            id: 'config-001',
            product_id: 'prod-001',
            product_name: 'Préstamo Personal',
            fee_code: 'INTEREST',
            fee_name: 'Interés',
            min_amount: 100,
            max_amount: 1000,
            min_term: 7,
            max_term: 15,
            calculation_type: 'PERCENTAGE',
            value: 5.0,
            is_active: true
        },
        {
            id: 'config-002',
            product_id: 'prod-001',
            product_name: 'Préstamo Personal',
            fee_code: 'INTEREST',
            fee_name: 'Interés',
            min_amount: 100,
            max_amount: 1000,
            min_term: 16,
            max_term: 90,
            calculation_type: 'PERCENTAGE',
            value: 8.0,
            is_active: true
        },
        {
            id: 'config-003',
            product_id: 'prod-001',
            product_name: 'Préstamo Personal',
            fee_code: 'INTEREST',
            fee_name: 'Interés',
            min_amount: 1001,
            max_amount: 5000,
            min_term: 7,
            max_term: 15,
            calculation_type: 'PERCENTAGE',
            value: 7.0,
            is_active: true
        },
        {
            id: 'config-004',
            product_id: 'prod-001',
            product_name: 'Préstamo Personal',
            fee_code: 'INTEREST',
            fee_name: 'Interés',
            min_amount: 1001,
            max_amount: 5000,
            min_term: 16,
            max_term: 90,
            calculation_type: 'PERCENTAGE',
            value: 10.0,
            is_active: true
        },
        {
            id: 'config-005',
            product_id: 'prod-001',
            product_name: 'Préstamo Personal',
            fee_code: 'INTEREST',
            fee_name: 'Interés',
            min_amount: 5001,
            max_amount: 10000,
            min_term: 7,
            max_term: 90,
            calculation_type: 'PERCENTAGE',
            value: 12.0,
            is_active: true
        },
        
        // Préstamo Personal - TECH_FEE
        {
            id: 'config-006',
            product_id: 'prod-001',
            product_name: 'Préstamo Personal',
            fee_code: 'TECH_FEE',
            fee_name: 'Comisión Tecnológica',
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
            product_name: 'Préstamo Personal',
            fee_code: 'TECH_FEE',
            fee_name: 'Comisión Tecnológica',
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
            product_name: 'Préstamo Personal',
            fee_code: 'TECH_FEE',
            fee_name: 'Comisión Tecnológica',
            min_amount: 5001,
            max_amount: 10000,
            min_term: null,
            max_term: null,
            calculation_type: 'FIXED_AMOUNT',
            value: 50.0,
            is_active: true
        },
        
        // Préstamo Personal - NOTARY_FEE
        {
            id: 'config-009',
            product_id: 'prod-001',
            product_name: 'Préstamo Personal',
            fee_code: 'NOTARY_FEE',
            fee_name: 'Gastos Notariales',
            min_amount: 5000,
            max_amount: null,
            min_term: null,
            max_term: null,
            calculation_type: 'FIXED_AMOUNT',
            value: 100.0,
            is_active: true
        },
        
        // Préstamo Personal - INSURANCE
        {
            id: 'config-010',
            product_id: 'prod-001',
            product_name: 'Préstamo Personal',
            fee_code: 'INSURANCE',
            fee_name: 'Seguro de Vida',
            min_amount: 1000,
            max_amount: null,
            min_term: null,
            max_term: null,
            calculation_type: 'PERCENTAGE',
            value: 0.5,
            is_active: true
        },
        
        // Adelanto de Nómina - INTEREST
        {
            id: 'config-011',
            product_id: 'prod-002',
            product_name: 'Adelanto de Nómina',
            fee_code: 'INTEREST',
            fee_name: 'Interés',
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
            product_name: 'Adelanto de Nómina',
            fee_code: 'INTEREST',
            fee_name: 'Interés',
            min_amount: 50,
            max_amount: 1000,
            min_term: 16,
            max_term: 30,
            calculation_type: 'PERCENTAGE',
            value: 5.0,
            is_active: true
        },
        
        // Adelanto de Nómina - TECH_FEE
        {
            id: 'config-013',
            product_id: 'prod-002',
            product_name: 'Adelanto de Nómina',
            fee_code: 'TECH_FEE',
            fee_name: 'Comisión Tecnológica',
            min_amount: null,
            max_amount: null,
            min_term: null,
            max_term: null,
            calculation_type: 'FIXED_AMOUNT',
            value: 10.0,
            is_active: true
        }
    ];
    
    if (product_id) {
        return res.json(allConfigs.filter(c => c.product_id === product_id));
    }
    
    res.json(allConfigs);
});

module.exports = router;
