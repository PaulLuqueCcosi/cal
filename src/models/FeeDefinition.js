// TABLA: fee_definitions
// Catálogo de conceptos de cobro
const feeDefinitions = [
    {
        code: 'INTEREST',
        name: 'Interés',
        type: 'INTEREST',
        is_taxable: true,
        description: 'Ganancia principal del préstamo'
    },
    {
        code: 'TECH_FEE',
        name: 'Comisión Tecnológica',
        type: 'SERVICE',
        is_taxable: false,
        description: 'Costo de operación de la plataforma'
    },
    {
        code: 'NOTARY_FEE',
        name: 'Gastos Notariales',
        type: 'THIRD_PARTY',
        is_taxable: true,
        description: 'Pago a notaría para formalización'
    },
    {
        code: 'INSURANCE',
        name: 'Seguro de Vida',
        type: 'THIRD_PARTY',
        is_taxable: true,
        description: 'Prima de seguro'
    }
];

class FeeDefinition {
    static getAll() {
        return feeDefinitions;
    }

    static getByCode(code) {
        return feeDefinitions.find(f => f.code === code);
    }
}

module.exports = FeeDefinition;
