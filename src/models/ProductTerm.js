// TABLA: product_terms
// Define qué plazos puede elegir el usuario
const productTerms = [
    // Préstamo Personal
    { id: 'term-001', product_id: 'prod-001', term_days: 7, label: '1 semana', display_order: 1, is_active: true },
    { id: 'term-002', product_id: 'prod-001', term_days: 15, label: '15 días', display_order: 2, is_active: true },
    { id: 'term-003', product_id: 'prod-001', term_days: 30, label: '1 mes', display_order: 3, is_active: true },
    { id: 'term-004', product_id: 'prod-001', term_days: 60, label: '2 meses', display_order: 4, is_active: true },
    { id: 'term-005', product_id: 'prod-001', term_days: 90, label: '3 meses', display_order: 5, is_active: true },
    
    // Adelanto de Nómina (solo plazos cortos)
    { id: 'term-006', product_id: 'prod-002', term_days: 7, label: '1 semana', display_order: 1, is_active: true },
    { id: 'term-007', product_id: 'prod-002', term_days: 15, label: '15 días', display_order: 2, is_active: true },
    { id: 'term-008', product_id: 'prod-002', term_days: 30, label: '1 mes', display_order: 3, is_active: true }
];

class ProductTerm {
    static getAll() {
        return productTerms;
    }

    static getByProductId(productId) {
        return productTerms
            .filter(t => t.product_id === productId && t.is_active)
            .sort((a, b) => a.display_order - b.display_order);
    }

    static isValidTerm(productId, termDays) {
        return productTerms.some(
            t => t.product_id === productId && t.term_days === termDays && t.is_active
        );
    }
}

module.exports = ProductTerm;
