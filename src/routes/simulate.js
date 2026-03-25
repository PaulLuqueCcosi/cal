const express = require('express');
const router = express.Router();
const LoanCalculator = require('../services/LoanCalculator');

// POST /api/simulate - Simular préstamo
router.post('/', (req, res) => {
    const { product_id, amount, term } = req.body;

    try {
        // Validar datos obligatorios
        if (!product_id || !amount || !term) {
            return res.status(400).json({ 
                error: 'Faltan datos obligatorios: product_id, amount, term' 
            });
        }

        // Validar tipos de datos
        if (typeof amount !== 'number' || amount <= 0) {
            return res.status(400).json({ 
                error: 'El monto debe ser un número mayor a 0' 
            });
        }

        if (typeof term !== 'number' || term <= 0) {
            return res.status(400).json({ 
                error: 'El plazo debe ser un número mayor a 0' 
            });
        }

        // Calcular préstamo
        const result = LoanCalculator.calculate(product_id, amount, term);
        res.json(result);
        
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
