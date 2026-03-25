// Datos en memoria
const discounts = [
    {
        code: 'FIRST_LOAN_DISCOUNT',
        name: 'Descuento Primer Préstamo',
        type: 'FIRST_LOAN',
        description: 'Descuento especial para clientes que solicitan su primer préstamo'
    },
    {
        code: 'PROMO_SUMMER',
        name: 'Promoción Verano 2024',
        type: 'PROMOTIONAL',
        description: 'Descuento promocional de temporada'
    },
    {
        code: 'LOYALTY_DISCOUNT',
        name: 'Descuento por Lealtad',
        type: 'LOYALTY',
        description: 'Descuento para clientes frecuentes'
    },
    {
        code: 'HIGH_AMOUNT_DISCOUNT',
        name: 'Descuento Montos Altos',
        type: 'PROMOTIONAL',
        description: 'Descuento especial para préstamos de montos altos'
    },
    {
        code: 'QUICK_LOAN_DISCOUNT',
        name: 'Descuento Préstamo Rápido',
        type: 'PROMOTIONAL',
        description: 'Descuento para préstamos de corto plazo (7 días)'
    },
    {
        code: 'LONG_TERM_DISCOUNT',
        name: 'Descuento Plazo Largo',
        type: 'PROMOTIONAL',
        description: 'Descuento para préstamos de 60 o 90 días'
    },
    {
        code: 'COMBO_DISCOUNT',
        name: 'Descuento Combo',
        type: 'PROMOTIONAL',
        description: 'Descuento especial para combinación de monto medio y plazo medio'
    }
];

class DiscountDefinition {
    static getAll() {
        return discounts;
    }

    static getByCode(code) {
        return discounts.find(d => d.code === code);
    }

    static create(data) {
        const discount = {
            code: data.code,
            name: data.name,
            type: data.type,
            description: data.description || null
        };
        discounts.push(discount);
        return discount;
    }
}

module.exports = DiscountDefinition;
