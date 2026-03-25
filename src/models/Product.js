// TABLA: products
const products = [
    {
        id: 'prod-001',
        name: 'Préstamo Personal',
        description: 'Préstamo de libre disponibilidad',
        is_active: true,
        created_at: '2026-01-01',
        updated_at: '2026-03-01'
    },
    {
        id: 'prod-002',
        name: 'Adelanto de Nómina',
        description: 'Adelanto contra tu próximo salario',
        is_active: true,
        created_at: '2026-01-01',
        updated_at: '2026-03-01'
    }
];

class Product {
    static getAll() {
        return products;
    }

    static getActive() {
        return products.filter(p => p.is_active);
    }

    static getById(id) {
        return products.find(p => p.id === id);
    }
}

module.exports = Product;
