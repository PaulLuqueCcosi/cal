const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const ProductAmount = require('../models/ProductAmount');
const ProductTerm = require('../models/ProductTerm');

// GET /api/products - Listar productos activos
router.get('/', (req, res) => {
    const products = Product.getActive();
    res.json(products);
});

// GET /api/products/:productId - Obtener un producto específico
router.get('/:productId', (req, res) => {
    const { productId } = req.params;
    
    const product = Product.getById(productId);
    if (!product) {
        return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json(product);
});

// GET /api/products/:productId/options - Obtener opciones disponibles (montos y plazos)
router.get('/:productId/options', (req, res) => {
    const { productId } = req.params;
    
    const product = Product.getById(productId);
    if (!product) {
        return res.status(404).json({ error: 'Producto no encontrado' });
    }

    const amounts = ProductAmount.getByProductId(productId);
    const terms = ProductTerm.getByProductId(productId);

    res.json({
        product: {
            id: product.id,
            name: product.name
        },
        amounts: amounts.map(a => ({
            value: a.amount,
            label: `$${a.amount.toLocaleString()}`
        })),
        terms: terms.map(t => ({
            value: t.term_days,
            label: t.label
        }))
    });
});

module.exports = router;
