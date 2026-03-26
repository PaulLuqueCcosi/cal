/**
 * Script para generar un pool completo de combinaciones posibles
 * de préstamos para simulaciones manuales
 */

const Product = require('../models/Product');
const ProductAmount = require('../models/ProductAmount');
const ProductTerm = require('../models/ProductTerm');
const DiscountDefinition = require('../models/DiscountDefinition');
const ProductDiscountConfig = require('../models/ProductDiscountConfig');
const fs = require('fs');
const path = require('path');

// Función para generar todas las combinaciones
function generateSimulationPool() {
    console.log('🚀 Generando pool de simulaciones...\n');
    
    const simulations = [];
    let simulationNumber = 1;
    
    // 1. Obtener todos los productos activos
    const products = Product.getAll().filter(p => p.is_active);
    console.log(`📦 Productos encontrados: ${products.length}`);
    
    products.forEach(product => {
        console.log(`\n📋 Procesando producto: ${product.name} (${product.id})`);
        
        // 2. Obtener montos y plazos para este producto
        const amounts = ProductAmount.getByProductId(product.id).filter(a => a.is_active);
        const terms = ProductTerm.getByProductId(product.id).filter(t => t.is_active);
        
        console.log(`   💰 Montos: ${amounts.length}`);
        console.log(`   📅 Plazos: ${terms.length}`);
        
        // 3. Obtener descuentos aplicables para este producto
        const allDiscountConfigs = ProductDiscountConfig.data.filter(c => 
            c.product_id === product.id && c.is_active
        );
        
        const uniqueDiscountCodes = [...new Set(allDiscountConfigs.map(c => c.discount_code))];
        const discounts = uniqueDiscountCodes.map(code => DiscountDefinition.getByCode(code));
        
        const percentageDiscounts = discounts.filter(d => d.calculation_type === 'PERCENTAGE');
        const fixedDiscounts = discounts.filter(d => d.calculation_type === 'FIXED_AMOUNT');
        
        console.log(`   🎁 Descuentos porcentuales disponibles: ${percentageDiscounts.length}`);
        console.log(`   🎁 Descuentos fijos disponibles: ${fixedDiscounts.length}`);
        
        // 4. Generar combinaciones
        amounts.forEach(amountObj => {
            terms.forEach(termObj => {
                // Escenario 1: Sin descuentos, sin primer préstamo
                addSimulation(simulations, simulationNumber++, {
                    product_id: product.id,
                    product_name: product.name,
                    amount: amountObj.amount,
                    term: termObj.term_days,
                    is_first_loan: false,
                    scenario: 'Sin descuentos',
                    expected_discounts: []
                });
                
                // Escenario 2: Sin descuentos, con primer préstamo
                const firstLoanDiscounts = getApplicableDiscounts(
                    percentageDiscounts.concat(fixedDiscounts),
                    product.id,
                    amountObj.amount,
                    termObj.term_days,
                    true
                );
                
                addSimulation(simulations, simulationNumber++, {
                    product_id: product.id,
                    product_name: product.name,
                    amount: amountObj.amount,
                    term: termObj.term_days,
                    is_first_loan: true,
                    scenario: 'Primer préstamo',
                    expected_discounts: firstLoanDiscounts.map(d => d.code)
                });
                
                // Escenario 3: Con cada descuento porcentual individual (sin primer préstamo)
                percentageDiscounts.forEach(discount => {
                    if (discountApplies(discount.code, product.id, amountObj.amount, termObj.term_days, false)) {
                        addSimulation(simulations, simulationNumber++, {
                            product_id: product.id,
                            product_name: product.name,
                            amount: amountObj.amount,
                            term: termObj.term_days,
                            is_first_loan: false,
                            scenario: `1 descuento porcentual: ${discount.name}`,
                            expected_discounts: [discount.code]
                        });
                    }
                });
                
                // Escenario 4: Con cada descuento fijo individual (sin primer préstamo)
                fixedDiscounts.forEach(discount => {
                    if (discountApplies(discount.code, product.id, amountObj.amount, termObj.term_days, false)) {
                        addSimulation(simulations, simulationNumber++, {
                            product_id: product.id,
                            product_name: product.name,
                            amount: amountObj.amount,
                            term: termObj.term_days,
                            is_first_loan: false,
                            scenario: `1 descuento fijo: ${discount.name}`,
                            expected_discounts: [discount.code]
                        });
                    }
                });
                
                // Escenario 5: Con 1 porcentual + 1 fijo (sin primer préstamo)
                percentageDiscounts.forEach(pctDiscount => {
                    fixedDiscounts.forEach(fixedDiscount => {
                        const bothApply = 
                            discountApplies(pctDiscount.code, product.id, amountObj.amount, termObj.term_days, false) &&
                            discountApplies(fixedDiscount.code, product.id, amountObj.amount, termObj.term_days, false);
                        
                        if (bothApply) {
                            addSimulation(simulations, simulationNumber++, {
                                product_id: product.id,
                                product_name: product.name,
                                amount: amountObj.amount,
                                term: termObj.term_days,
                                is_first_loan: false,
                                scenario: `1 porcentual + 1 fijo: ${pctDiscount.name} + ${fixedDiscount.name}`,
                                expected_discounts: [pctDiscount.code, fixedDiscount.code]
                            });
                        }
                    });
                });
            });
        });
    });
    
    console.log(`\n✅ Pool generado: ${simulations.length} simulaciones`);
    return simulations;
}

// Función auxiliar para obtener descuentos aplicables
function getApplicableDiscounts(discounts, productId, amount, termDays, isFirstLoan) {
    return discounts.filter(discount => 
        discountApplies(discount.code, productId, amount, termDays, isFirstLoan)
    );
}

// Función auxiliar para verificar si un descuento aplica
function discountApplies(discountCode, productId, amount, termDays, isFirstLoan) {
    const configs = ProductDiscountConfig.getApplicableConfigs(productId, amount, termDays, isFirstLoan);
    return configs.some(c => c.discount_code === discountCode);
}

// Función para agregar una simulación
function addSimulation(simulations, number, data) {
    simulations.push({
        simulation_number: number,
        ...data
    });
    
    // Log cada 50 simulaciones
    if (number % 50 === 0) {
        console.log(`   ⏳ Generadas ${number} simulaciones...`);
    }
}

// Función para guardar resultados
function saveResults(simulations) {
    const outputDir = path.join(__dirname, '../../simulation-pool');
    
    // Crear directorio si no existe
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
    
    // 1. Guardar archivo JSON completo
    const jsonFilename = `simulation-pool-${timestamp}.json`;
    const jsonFilepath = path.join(outputDir, jsonFilename);
    fs.writeFileSync(jsonFilepath, JSON.stringify(simulations, null, 2));
    console.log(`\n� Pool JSON guardado en: ${jsonFilepath}`);
    
    // 2. Generar archivo para Postman/Insomnia
    const postmanCollection = generatePostmanCollection(simulations);
    const postmanFilename = `postman-collection-${timestamp}.json`;
    const postmanFilepath = path.join(outputDir, postmanFilename);
    fs.writeFileSync(postmanFilepath, JSON.stringify(postmanCollection, null, 2));
    console.log(`📮 Colección Postman guardada en: ${postmanFilepath}`);
    
    // 3. Generar CSV para análisis
    generateCSV(simulations, outputDir, timestamp);
    
    // 4. Generar resumen
    const summary = generateSummary(simulations);
    const summaryFilename = `simulation-summary-${timestamp}.json`;
    const summaryFilepath = path.join(outputDir, summaryFilename);
    fs.writeFileSync(summaryFilepath, JSON.stringify(summary, null, 2));
    console.log(`📊 Resumen guardado en: ${summaryFilepath}`);
    
    // 5. Generar archivo de requests cURL
    generateCurlFile(simulations, outputDir, timestamp);
}

// Función para generar colección de Postman
function generatePostmanCollection(simulations) {
    return {
        info: {
            name: "Loan Calculator - Simulation Pool",
            description: "Pool completo de simulaciones de préstamos",
            schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
        },
        item: simulations.map(sim => ({
            name: `${sim.simulation_number}. ${sim.scenario}`,
            request: {
                method: "POST",
                header: [
                    {
                        key: "Content-Type",
                        value: "application/json"
                    }
                ],
                body: {
                    mode: "raw",
                    raw: JSON.stringify({
                        product_id: sim.product_id,
                        amount: sim.amount,
                        term: sim.term,
                        is_first_loan: sim.is_first_loan
                    }, null, 2)
                },
                url: {
                    raw: "http://localhost:3000/api/simulate",
                    protocol: "http",
                    host: ["localhost"],
                    port: "3000",
                    path: ["api", "simulate"]
                },
                description: `Producto: ${sim.product_name}\nMonto: $${sim.amount}\nPlazo: ${sim.term} días\nDescuentos esperados: ${sim.expected_discounts.join(', ') || 'Ninguno'}`
            }
        }))
    };
}

// Función para generar CSV
function generateCSV(simulations, outputDir, timestamp) {
    const csvFilename = `simulation-pool-${timestamp}.csv`;
    const csvFilepath = path.join(outputDir, csvFilename);
    
    // Headers
    const headers = [
        'Número',
        'Escenario',
        'Producto ID',
        'Producto',
        'Monto',
        'Plazo (días)',
        'Primer Préstamo',
        'Descuentos Esperados'
    ].join(',');
    
    const rows = simulations.map(sim => {
        return [
            sim.simulation_number,
            `"${sim.scenario}"`,
            sim.product_id,
            `"${sim.product_name}"`,
            sim.amount,
            sim.term,
            sim.is_first_loan ? 'Sí' : 'No',
            `"${sim.expected_discounts.join(', ')}"`
        ].join(',');
    });
    
    const csv = [headers, ...rows].join('\n');
    fs.writeFileSync(csvFilepath, csv);
    console.log(`📈 CSV generado en: ${csvFilepath}`);
}

// Función para generar archivo cURL
function generateCurlFile(simulations, outputDir, timestamp) {
    const curlFilename = `curl-commands-${timestamp}.sh`;
    const curlFilepath = path.join(outputDir, curlFilename);
    
    const commands = simulations.map(sim => {
        const body = JSON.stringify({
            product_id: sim.product_id,
            amount: sim.amount,
            term: sim.term,
            is_first_loan: sim.is_first_loan
        });
        
        return `# ${sim.simulation_number}. ${sim.scenario}
# Producto: ${sim.product_name}, Monto: $${sim.amount}, Plazo: ${sim.term} días
curl -X POST http://localhost:3000/api/simulate \\
  -H "Content-Type: application/json" \\
  -d '${body}'
echo "\\n---\\n"
`;
    });
    
    const script = `#!/bin/bash
# Script generado automáticamente con todas las simulaciones
# Ejecutar: bash ${curlFilename}

${commands.join('\n')}

echo "✅ Todas las simulaciones completadas"
`;
    
    fs.writeFileSync(curlFilepath, script);
    console.log(`🔧 Comandos cURL guardados en: ${curlFilepath}`);
}

// Función para generar resumen
function generateSummary(simulations) {
    const summary = {
        total_simulations: simulations.length,
        generated_at: new Date().toISOString(),
        by_product: {},
        by_scenario_type: {
            sin_descuentos: 0,
            primer_prestamo: 0,
            un_descuento_porcentual: 0,
            un_descuento_fijo: 0,
            porcentual_mas_fijo: 0
        },
        by_first_loan: {
            true: 0,
            false: 0
        }
    };
    
    simulations.forEach(sim => {
        // Por producto
        if (!summary.by_product[sim.product_name]) {
            summary.by_product[sim.product_name] = 0;
        }
        summary.by_product[sim.product_name]++;
        
        // Por tipo de escenario
        if (sim.scenario.includes('Sin descuentos')) {
            summary.by_scenario_type.sin_descuentos++;
        } else if (sim.scenario.includes('Primer préstamo')) {
            summary.by_scenario_type.primer_prestamo++;
        } else if (sim.scenario.includes('1 descuento porcentual')) {
            summary.by_scenario_type.un_descuento_porcentual++;
        } else if (sim.scenario.includes('1 descuento fijo')) {
            summary.by_scenario_type.un_descuento_fijo++;
        } else if (sim.scenario.includes('porcentual + 1 fijo')) {
            summary.by_scenario_type.porcentual_mas_fijo++;
        }
        
        // Por primer préstamo
        summary.by_first_loan[sim.is_first_loan]++;
    });
    
    return summary;
}

// Ejecutar
console.log('═══════════════════════════════════════════════════════');
console.log('  GENERADOR DE POOL DE SIMULACIONES');
console.log('  Sistema de Préstamos con Descuentos');
console.log('═══════════════════════════════════════════════════════\n');

const startTime = Date.now();
const simulations = generateSimulationPool();
const endTime = Date.now();

console.log(`\n⏱️  Tiempo de ejecución: ${((endTime - startTime) / 1000).toFixed(2)} segundos`);

saveResults(simulations);

console.log('\n✨ ¡Proceso completado exitosamente!');
console.log('\n📁 Archivos generados:');
console.log('   • simulation-pool-YYYY-MM-DD.json (Pool completo)');
console.log('   • postman-collection-YYYY-MM-DD.json (Importar en Postman)');
console.log('   • simulation-pool-YYYY-MM-DD.csv (Análisis en Excel)');
console.log('   • curl-commands-YYYY-MM-DD.sh (Ejecutar desde terminal)');
console.log('   • simulation-summary-YYYY-MM-DD.json (Resumen estadístico)');
console.log('\n═══════════════════════════════════════════════════════');

