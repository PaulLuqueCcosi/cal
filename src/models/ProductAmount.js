// TABLA: product_amounts
// Define qué montos puede elegir el usuario
const productAmounts = [
    // Préstamo Personal
    { id: 'amt-001', product_id: 'prod-001', amount: 100, display_order: 1, is_active: true },
    { id: 'amt-002', product_id: 'prod-001', amount: 500, display_order: 2, is_active: true },
    { id: 'amt-003', product_id: 'prod-001', amount: 1000, display_order: 3, is_active: true },
    { id: 'amt-004', product_id: 'prod-001', amount: 2500, display_order: 4, is_active: true },
    { id: 'amt-005', product_id: 'prod-001', amount: 5000, display_order: 5, is_active: true },
    { id: 'amt-006', product_id: 'prod-001', amount: 10000, display_order: 6, is_active: true },
    
    // Adelanto de Nómina
    { id: 'amt-007', product_id: 'prod-002', amount: 50, display_order: 1, is_active: true },
    { id: 'amt-008', product_id: 'prod-002', amount: 100, display_order: 2, is_active: true },
    { id: 'amt-009', product_id: 'prod-002', amount: 300, display_order: 3, is_active: true },
    { id: 'amt-010', product_id: 'prod-002', amount: 500, display_order: 4, is_active: true },
    { id: 'amt-011', product_id: 'prod-002', amount: 1000, display_order: 5, is_active: true }
];

class ProductAmount {
    static getAll() {
        return productAmounts;
    }

    static getByProductId(productId) {
        return productAmounts
            .filter(a => a.product_id === productId && a.is_active)
            .sort((a, b) => a.display_order - b.display_order);
    }

    static isValidAmount(productId, amount) {
        return productAmounts.some(
            a => a.product_id === productId && a.amount === amount && a.is_active
        );
    }
}

module.exports = ProductAmount;
