// Configuración
const API_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:3000/api' 
    : '/api';

// Estado global
let products = [];
let selectedProduct = null;
let amounts = [];
let terms = [];

// ============================================
// NAVEGACIÓN
// ============================================

document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = e.target.dataset.page;
        
        // Actualizar links activos
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        e.target.classList.add('active');
        
        // Mostrar página
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(`${page}-page`).classList.add('active');
        
        // Cargar datos si es config
        if (page === 'config') {
            loadConfigData();
        }
    });
});

// ============================================
// CALCULADORA
// ============================================

// Cargar productos al iniciar
async function loadProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        products = await response.json();
        
        const select = document.getElementById('product-select');
        select.innerHTML = '<option value="">Selecciona un producto</option>';
        
        products.forEach(product => {
            const option = document.createElement('option');
            option.value = product.id;
            option.textContent = product.name;
            select.appendChild(option);
        });
    } catch (error) {
        showError('Error al cargar productos: ' + error.message);
    }
}

// Cuando se selecciona un producto
document.getElementById('product-select').addEventListener('change', async (e) => {
    const productId = e.target.value;
    
    if (!productId) {
        document.getElementById('amount-select').disabled = true;
        document.getElementById('term-select').disabled = true;
        document.getElementById('calculate-btn').disabled = true;
        return;
    }
    
    selectedProduct = products.find(p => p.id === productId);
    
    try {
        const response = await fetch(`${API_URL}/products/${productId}/options`);
        const data = await response.json();
        
        amounts = data.amounts;
        terms = data.terms;
        
        // Llenar select de montos
        const amountSelect = document.getElementById('amount-select');
        amountSelect.innerHTML = '<option value="">Selecciona un monto</option>';
        amounts.forEach(amount => {
            const option = document.createElement('option');
            option.value = amount.value;
            option.textContent = amount.label;
            amountSelect.appendChild(option);
        });
        amountSelect.disabled = false;
        
        // Llenar select de plazos
        const termSelect = document.getElementById('term-select');
        termSelect.innerHTML = '<option value="">Selecciona un plazo</option>';
        terms.forEach(term => {
            const option = document.createElement('option');
            option.value = term.value;
            option.textContent = term.label;
            termSelect.appendChild(option);
        });
        termSelect.disabled = false;
        
    } catch (error) {
        showError('Error al cargar opciones: ' + error.message);
    }
});

// Habilitar botón cuando todo esté seleccionado
document.getElementById('amount-select').addEventListener('change', checkFormComplete);
document.getElementById('term-select').addEventListener('change', checkFormComplete);

function checkFormComplete() {
    const amount = document.getElementById('amount-select').value;
    const term = document.getElementById('term-select').value;
    const btn = document.getElementById('calculate-btn');
    
    btn.disabled = !(amount && term);
}

// Calcular préstamo
document.getElementById('calculate-btn').addEventListener('click', async () => {
    const productId = document.getElementById('product-select').value;
    const amount = parseFloat(document.getElementById('amount-select').value);
    const term = parseInt(document.getElementById('term-select').value);
    const isFirstLoan = document.getElementById('first-loan-check').checked;
    
    try {
        const response = await fetch(`${API_URL}/simulate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                product_id: productId,
                amount: amount,
                term: term,
                is_first_loan: isFirstLoan
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error);
        }
        
        const result = await response.json();
        displayResults(result);
        hideError();
        
    } catch (error) {
        showError('Error al calcular: ' + error.message);
    }
});

// Mostrar resultados
function displayResults(result) {
    // Ocultar placeholder, mostrar resultados
    document.getElementById('results-placeholder').style.display = 'none';
    document.getElementById('results-content').style.display = 'block';

    // Datos principales
    document.getElementById('result-principal').textContent = formatCurrency(result.principal);
    document.getElementById('result-total').textContent = formatCurrency(result.summary.total_to_pay);
    document.getElementById('result-term').textContent = `${result.term_days} días`;
    document.getElementById('result-date').textContent = formatDate(result.schedule[0].due_date);

    // Desglose de fees
    const feesContainer = document.getElementById('fees-breakdown');
    feesContainer.innerHTML = '';

    Object.entries(result.fees).forEach(([code, fee]) => {
        // Filtrar solo descuentos porcentuales para el historial del fee
        const percentageDiscounts = fee.discount_history ?
            fee.discount_history.filter(d => d.type === 'PERCENTAGE') : [];

        const feeItem = document.createElement('div');
        feeItem.className = 'fee-item';
        feeItem.innerHTML = `
            <div class="fee-header">
                <div>
                    <span class="fee-name">${fee.name}</span>
                    <span class="fee-badge ${fee.type.toLowerCase()}">${fee.type}</span>
                </div>
                <div class="fee-total">${formatCurrency(fee.final_amount)}</div>
            </div>
            <div class="fee-details">
                <div class="fee-detail">
                    <span>Monto original:</span>
                    <strong>${formatCurrency(fee.original_amount)}</strong>
                </div>
                ${percentageDiscounts.length > 0 ? `
                    <div class="fee-detail" style="color: #10b981; border-top: 1px solid #e5e7eb; padding-top: 8px; margin-top: 8px;">
                        <span style="font-weight: 600;">📊 Descuentos porcentuales aplicados:</span>
                    </div>
                    ${percentageDiscounts.map((disc) => `
                        <div class="fee-detail" style="padding-left: 10px; font-size: 13px;">
                            <span>${disc.order}. ${disc.name} (${disc.value}%):</span>
                            <strong style="color: #10b981;">-${formatCurrency(disc.discount_amount)}</strong>
                        </div>
                        <div class="fee-detail" style="font-size: 12px; color: #6b7280; padding-left: 20px;">
                            <span>${formatCurrency(disc.amount_before)} → ${formatCurrency(disc.amount_after)}</span>
                        </div>
                    `).join('')}
                    <div class="fee-detail" style="border-top: 1px solid #10b981; padding-top: 8px; margin-top: 8px; background: #ecfdf5; padding: 10px; border-radius: 4px;">
                        <span style="font-weight: 600;">Fee después de descuentos %:</span>
                        <strong style="color: #059669; font-size: 16px;">${formatCurrency(fee.final_amount)}</strong>
                    </div>
                ` : `
                    <div class="fee-detail" style="background: #f8f9fa; padding: 10px; border-radius: 4px; margin-top: 8px;">
                        <span style="font-weight: 600;">Fee (sin descuentos):</span>
                        <strong>${formatCurrency(fee.final_amount)}</strong>
                    </div>
                `}
                <div class="fee-detail" style="font-size: 12px; color: #6b7280; margin-top: 8px;">
                    <span>Configuración: ${fee.config.calculation_type === 'PERCENTAGE' ? fee.config.value + '% del monto' : formatCurrency(fee.config.value) + ' fijo'}</span>
                </div>
            </div>
        `;
        feesContainer.appendChild(feeItem);
    });

    // Resumen de descuentos y cálculo final
    if (result.discount_history && result.discount_history.length > 0) {
        const discountsTitle = document.createElement('h3');
        discountsTitle.textContent = '🎁 Aplicación de Descuentos y Cálculo Final';
        discountsTitle.style.marginTop = '24px';
        discountsTitle.style.marginBottom = '12px';
        feesContainer.appendChild(discountsTitle);

        const discountSummary = document.createElement('div');
        discountSummary.className = 'fee-item';
        discountSummary.style.borderLeft = '4px solid #10b981';
        discountSummary.innerHTML = `
            <div class="fee-details">
                <div class="fee-detail" style="font-weight: 600; color: #10b981; font-size: 14px; margin-bottom: 10px;">
                    <span>📋 Orden de aplicación de descuentos:</span>
                </div>
                ${result.discount_history.map((disc) => `
                    <div class="fee-detail" style="padding-left: 10px;">
                        <span>${disc.order}. ${disc.name}</span>
                        <strong style="color: #10b981;">-${formatCurrency(disc.discount_amount)}</strong>
                    </div>
                    <div class="fee-detail" style="font-size: 12px; color: #6b7280; padding-left: 20px; margin-bottom: 8px;">
                        <span>${disc.type === 'PERCENTAGE' ? `${disc.value}% acumulativo sobre cada fee` : `$${disc.value} fijo sobre el total de fees`}</span>
                    </div>
                `).join('')}

                <div style="border-top: 2px solid #e5e7eb; margin: 16px 0; padding-top: 16px;">
                    <div class="fee-detail" style="background: #f8f9fa; padding: 10px; border-radius: 4px; margin-bottom: 8px;">
                        <span>Total fees después de descuentos:</span>
                        <strong style="font-size: 16px;">${formatCurrency(result.summary.total_fees_with_fixed_discounts)}</strong>
                    </div>
                    <div class="fee-detail" style="background: #fef3c7; padding: 10px; border-radius: 4px; margin-bottom: 8px;">
                        <span>IVA (18% sobre fees finales):</span>
                        <strong style="font-size: 16px;">+${formatCurrency(result.summary.total_igv_from_total_fees_result)}</strong>
                    </div>
                </div>

                <div class="fee-detail" style="border-top: 2px solid #10b981; padding-top: 12px; margin-top: 12px; font-weight: 600; font-size: 15px;">
                    <span>💰 Total descontado:</span>
                    <strong style="color: #10b981; font-size: 18px;">-${formatCurrency(result.summary.total_discounts)}</strong>
                </div>

                <div class="fee-detail" style="background: #ecfdf5; padding: 12px; border-radius: 6px; margin-top: 12px;">
                    <div style="font-size: 13px; color: #059669; line-height: 1.8;">
                        <div>💡 <strong>Paso 1:</strong> Descuentos porcentuales se aplican acumulativamente a cada fee</div>
                        <div>💡 <strong>Paso 2:</strong> Descuentos fijos se aplican al total de fees (después de %)</div>
                        <div>💡 <strong>Paso 3:</strong> IVA se calcula sobre el total final de fees</div>
                    </div>
                </div>
            </div>
        `;
        feesContainer.appendChild(discountSummary);
    }

    // Resumen final
    const summaryHTML = `
        <div class="summary-row">
            <span>Monto Solicitado</span>
            <span>${formatCurrency(result.principal)}</span>
        </div>
        <div class="summary-row" style="border-top: 1px solid #e5e7eb; padding-top: 8px; margin-top: 8px;">
            <span>Fees Originales</span>
            <span>${formatCurrency(result.summary.total_fees_original)}</span>
        </div>
        ${result.summary.total_percentage_discounts > 0 ? `
            <div class="summary-row" style="color: #10b981; font-size: 14px;">
                <span>Descuentos Porcentuales</span>
                <span>-${formatCurrency(result.summary.total_percentage_discounts)}</span>
            </div>
        ` : ''}
        ${result.summary.total_fixed_discounts > 0 ? `
            <div class="summary-row" style="color: #10b981; font-size: 14px;">
                <span>Descuentos Fijos</span>
                <span>-${formatCurrency(result.summary.total_fixed_discounts)}</span>
            </div>
        ` : ''}
        ${result.summary.total_discounts > 0 ? `
            <div class="summary-row" style="font-weight: 600;">
                <span>Fees después de Descuentos</span>
                <span>${formatCurrency(result.summary.total_fees_with_fixed_discounts)}</span>
            </div>
        ` : ''}
        <div class="summary-row" style="background: #f8f9fa; padding: 10px; border-radius: 4px; margin: 8px 0;">
            <span>IVA (18% sobre fees finales)</span>
            <span>${formatCurrency(result.summary.total_igv_from_total_fees_result)}</span>
        </div>
        <div class="summary-row total" style="border-top: 2px solid #667eea; padding-top: 12px; margin-top: 12px; font-size: 18px;">
            <span>Total a Pagar</span>
            <span>${formatCurrency(result.summary.total_to_pay)}</span>
        </div>
        ${result.summary.total_discounts > 0 ? `
            <div class="summary-row" style="background: #ecfdf5; padding: 10px; border-radius: 6px; margin-top: 10px; color: #059669; font-size: 13px;">
                <span>🎉 Ahorro total (descuentos + IVA ahorrado):</span>
                <strong>${formatCurrency(result.summary.total_discounts + (result.summary.total_discounts * 0.18))}</strong>
            </div>
        ` : ''}
    `;

    document.querySelector('.summary-table').innerHTML = summaryHTML;
}


// ============================================
// CONFIGURACIÓN
// ============================================

// Tabs
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const tab = e.target.dataset.tab;
        
        // Actualizar botones
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        
        // Mostrar contenido
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        document.getElementById(`tab-${tab}`).classList.add('active');
    });
});

// Cargar datos de configuración
async function loadConfigData() {
    await loadProductsTable();
    await loadAmountsTable();
    await loadTermsTable();
    await loadFeesTable();
    await loadConfigsTable();
    await loadDiscountsTable();
    await loadDiscountConfigsTable();
    
    // Llenar filtro de productos
    const productFilters = [
        document.getElementById('amounts-product-filter'),
        document.getElementById('terms-product-filter'),
        document.getElementById('configs-product-filter'),
        document.getElementById('discount-configs-product-filter')
    ];
    
    productFilters.forEach(filter => {
        if (filter) {
            filter.innerHTML = '<option value="">Todos los productos</option>';
            products.forEach(p => {
                const option = document.createElement('option');
                option.value = p.id;
                option.textContent = p.name;
                filter.appendChild(option);
            });
        }
    });
    
    // Llenar filtro de fees
    const feeFilter = document.getElementById('configs-fee-filter');
    try {
        const response = await fetch(`${API_URL}/config/fees`);
        const fees = await response.json();
        
        feeFilter.innerHTML = '<option value="">Todos los fees</option>';
        fees.forEach(f => {
            const option = document.createElement('option');
            option.value = f.code;
            option.textContent = f.name;
            feeFilter.appendChild(option);
        });
    } catch (error) {
        console.error('Error al cargar fees para filtro:', error);
    }
    
    // Llenar filtro de descuentos
    const discountFilter = document.getElementById('discount-configs-discount-filter');
    try {
        const response = await fetch(`${API_URL}/config/discounts`);
        const discounts = await response.json();
        
        discountFilter.innerHTML = '<option value="">Todos los descuentos</option>';
        discounts.forEach(d => {
            const option = document.createElement('option');
            option.value = d.code;
            option.textContent = d.name;
            discountFilter.appendChild(option);
        });
    } catch (error) {
        console.error('Error al cargar descuentos para filtro:', error);
    }
    
    // Agregar event listeners para los filtros principales
    document.getElementById('amounts-product-filter').addEventListener('change', (e) => {
        loadAmountsTable(e.target.value);
    });
    
    document.getElementById('terms-product-filter').addEventListener('change', (e) => {
        loadTermsTable(e.target.value);
    });
    
    document.getElementById('configs-product-filter').addEventListener('change', (e) => {
        configFilters.product_id = e.target.value;
        configFilters.amount = '';
        configFilters.term = '';
        loadConfigsTable();
    });
    
    document.getElementById('configs-fee-filter').addEventListener('change', (e) => {
        configFilters.fee_code = e.target.value;
        configFilters.amount = '';
        configFilters.term = '';
        loadConfigsTable();
    });
    
    document.getElementById('discount-configs-product-filter').addEventListener('change', (e) => {
        discountConfigFilters.product_id = e.target.value;
        discountConfigFilters.amount = '';
        discountConfigFilters.term = '';
        loadDiscountConfigsTable();
    });
    
    document.getElementById('discount-configs-discount-filter').addEventListener('change', (e) => {
        discountConfigFilters.discount_code = e.target.value;
        discountConfigFilters.amount = '';
        discountConfigFilters.term = '';
        loadDiscountConfigsTable();
    });
}

// Tabla de productos
async function loadProductsTable() {
    try {
        const response = await fetch(`${API_URL}/config/products`);
        const data = await response.json();
        
        const table = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nombre</th>
                        <th>Descripción</th>
                        <th>Estado</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(p => `
                        <tr>
                            <td><code>${p.id}</code></td>
                            <td><strong>${p.name}</strong></td>
                            <td>${p.description || '-'}</td>
                            <td><span class="badge ${p.is_active ? 'active' : 'inactive'}">${p.is_active ? 'Activo' : 'Inactivo'}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        document.getElementById('products-table').innerHTML = table;
    } catch (error) {
        document.getElementById('products-table').innerHTML = '<p class="error-message">Error al cargar productos</p>';
    }
}

// Tabla de montos
async function loadAmountsTable(filterProductId = '') {
    try {
        const url = filterProductId 
            ? `${API_URL}/config/amounts?product_id=${filterProductId}`
            : `${API_URL}/config/amounts`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.length === 0) {
            document.getElementById('amounts-table').innerHTML = '<p style="padding: 20px; text-align: center; color: #999;">No hay montos configurados para este producto</p>';
            return;
        }
        
        const table = `
            <table>
                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Monto</th>
                        <th>Orden</th>
                        <th>Estado</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(a => `
                        <tr>
                            <td>${a.product_name}</td>
                            <td><strong>${formatCurrency(a.amount)}</strong></td>
                            <td>${a.display_order}</td>
                            <td><span class="badge ${a.is_active ? 'active' : 'inactive'}">${a.is_active ? 'Activo' : 'Inactivo'}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        document.getElementById('amounts-table').innerHTML = table;
    } catch (error) {
        document.getElementById('amounts-table').innerHTML = '<p class="error-message">Error al cargar montos</p>';
    }
}

// Tabla de plazos
async function loadTermsTable(filterProductId = '') {
    try {
        const url = filterProductId 
            ? `${API_URL}/config/terms?product_id=${filterProductId}`
            : `${API_URL}/config/terms`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.length === 0) {
            document.getElementById('terms-table').innerHTML = '<p style="padding: 20px; text-align: center; color: #999;">No hay plazos configurados para este producto</p>';
            return;
        }
        
        const table = `
            <table>
                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Días</th>
                        <th>Etiqueta</th>
                        <th>Orden</th>
                        <th>Estado</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(t => `
                        <tr>
                            <td>${t.product_name}</td>
                            <td><strong>${t.term_days}</strong></td>
                            <td>${t.label}</td>
                            <td>${t.display_order}</td>
                            <td><span class="badge ${t.is_active ? 'active' : 'inactive'}">${t.is_active ? 'Activo' : 'Inactivo'}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        document.getElementById('terms-table').innerHTML = table;
    } catch (error) {
        document.getElementById('terms-table').innerHTML = '<p class="error-message">Error al cargar plazos</p>';
    }
}

// Tabla de fees
async function loadFeesTable() {
    try {
        const response = await fetch(`${API_URL}/config/fees`);
        const data = await response.json();
        
        const table = `
            <table>
                <thead>
                    <tr>
                        <th>Código</th>
                        <th>Nombre</th>
                        <th>Tipo</th>
                        <th>Descripción</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(f => `
                        <tr>
                            <td><code>${f.code}</code></td>
                            <td><strong>${f.name}</strong></td>
                            <td><span class="fee-badge ${f.type.toLowerCase()}">${f.type}</span></td>
                            <td>${f.description || '-'}</td>
                        </tr>
                    `).join('')}
                </tbody>
                <tfoot>
                    <tr style="background: #f8f9fa;">
                        <td colspan="4" style="padding: 10px; text-align: center; color: #6b7280; font-size: 13px;">
                            ℹ️ Todos los fees son gravables con IVA del 18% (se calcula al final)
                        </td>
                    </tr>
                </tfoot>
            </table>
        `;
        
        document.getElementById('fees-table').innerHTML = table;
    } catch (error) {
        document.getElementById('fees-table').innerHTML = '<p class="error-message">Error al cargar fees</p>';
    }
}

// Estado de filtros
let configFilters = {
    product_id: '',
    fee_code: '',
    amount: '',
    term: ''
};

let discountConfigFilters = {
    product_id: '',
    discount_code: '',
    amount: '',
    term: ''
};

// Tabla de configuraciones con filtros múltiples
async function loadConfigsTable() {
    try {
        // Construir URL con filtros
        const params = new URLSearchParams();
        if (configFilters.product_id) params.append('product_id', configFilters.product_id);
        
        const url = `${API_URL}/config/fee-configs${params.toString() ? '?' + params.toString() : ''}`;
        const response = await fetch(url);
        let data = await response.json();
        
        // Aplicar filtros del lado del cliente
        if (configFilters.fee_code) {
            data = data.filter(c => c.fee_code === configFilters.fee_code);
        }
        
        if (configFilters.amount) {
            data = data.filter(c => 
                c.amounts.includes(configFilters.amount) || 
                (c.amounts.length === 1 && c.amounts[0] === 'Todos')
            );
        }
        
        if (configFilters.term) {
            data = data.filter(c => 
                c.terms.includes(configFilters.term) || 
                (c.terms.length === 1 && c.terms[0] === 'Todos')
            );
        }
        
        if (data.length === 0) {
            document.getElementById('configs-table').innerHTML = '<p style="padding: 20px; text-align: center; color: #999;">No hay configuraciones que coincidan con los filtros</p>';
            return;
        }
        
        // Obtener valores únicos para los filtros de columna
        const uniqueAmounts = new Set();
        const uniqueTerms = new Set();
        
        data.forEach(c => {
            c.amounts.forEach(a => {
                if (a !== 'Todos') uniqueAmounts.add(a);
            });
            c.terms.forEach(t => {
                if (t !== 'Todos') uniqueTerms.add(t);
            });
        });
        
        const table = `
            <div style="margin-bottom: 15px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
                <label style="font-weight: 600; color: #555;">Filtrar por:</label>
                <select id="filter-amount" class="form-control" style="max-width: 150px;">
                    <option value="">Todos los montos</option>
                    ${Array.from(uniqueAmounts).sort((a, b) => {
                        const numA = parseFloat(a.replace(/[^0-9.]/g, ''));
                        const numB = parseFloat(b.replace(/[^0-9.]/g, ''));
                        return numA - numB;
                    }).map(a => `<option value="${a}" ${configFilters.amount === a ? 'selected' : ''}>${a}</option>`).join('')}
                </select>
                <select id="filter-term" class="form-control" style="max-width: 150px;">
                    <option value="">Todos los plazos</option>
                    ${Array.from(uniqueTerms).map(t => `<option value="${t}" ${configFilters.term === t ? 'selected' : ''}>${t}</option>`).join('')}
                </select>
                ${(configFilters.amount || configFilters.term) ? 
                    '<button class="btn btn-small" onclick="clearColumnFilters()">✖ Limpiar filtros</button>' : 
                    ''}
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Fee</th>
                        <th>Montos</th>
                        <th>Plazos</th>
                        <th>Tipo</th>
                        <th>Valor</th>
                        <th>Estado</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(c => `
                        <tr>
                            <td>${c.product_name}</td>
                            <td><strong>${c.fee_name}</strong></td>
                            <td style="max-width: 200px; font-size: 13px;">
                                ${c.amounts.length === 1 && c.amounts[0] === 'Todos' 
                                    ? '<span style="color: #667eea;">✨ Todos</span>' 
                                    : c.amounts.join(', ')}
                            </td>
                            <td style="max-width: 200px; font-size: 13px;">
                                ${c.terms.length === 1 && c.terms[0] === 'Todos' 
                                    ? '<span style="color: #667eea;">✨ Todos</span>' 
                                    : c.terms.join(', ')}
                            </td>
                            <td><span class="badge ${c.calculation_type === 'PERCENTAGE' ? 'percentage' : 'fixed'}">${c.calculation_type === 'PERCENTAGE' ? '%' : '$'}</span></td>
                            <td><strong>${c.calculation_type === 'PERCENTAGE' ? c.value + '%' : formatCurrency(c.value)}</strong></td>
                            <td><span class="badge ${c.is_active ? 'active' : 'inactive'}">${c.is_active ? 'Activo' : 'Inactivo'}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        document.getElementById('configs-table').innerHTML = table;
        
        // Agregar event listeners a los filtros de columna
        const amountFilter = document.getElementById('filter-amount');
        const termFilter = document.getElementById('filter-term');
        
        if (amountFilter) {
            amountFilter.addEventListener('change', (e) => {
                configFilters.amount = e.target.value;
                loadConfigsTable();
            });
        }
        
        if (termFilter) {
            termFilter.addEventListener('change', (e) => {
                configFilters.term = e.target.value;
                loadConfigsTable();
            });
        }
        
    } catch (error) {
        document.getElementById('configs-table').innerHTML = '<p class="error-message">Error al cargar configuraciones</p>';
    }
}

// Limpiar filtros de columna
function clearColumnFilters() {
    configFilters.amount = '';
    configFilters.term = '';
    loadConfigsTable();
}

// ============================================
// UTILIDADES
// ============================================

function formatCurrency(value) {
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'USD'
    }).format(value);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-MX', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }).format(date);
}

function showError(message) {
    const errorDiv = document.getElementById('error-message');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
}

function hideError() {
    document.getElementById('error-message').style.display = 'none';
}

// ============================================
// INICIALIZACIÓN
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
});


// Tabla de descuentos
async function loadDiscountsTable() {
    try {
        const response = await fetch(`${API_URL}/config/discounts`);
        const data = await response.json();
        
        const table = `
            <table>
                <thead>
                    <tr>
                        <th>Código</th>
                        <th>Nombre</th>
                        <th>Tipo</th>
                        <th>Descripción</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(d => `
                        <tr>
                            <td><code>${d.code}</code></td>
                            <td><strong>${d.name}</strong></td>
                            <td><span class="fee-badge" style="background: #10b981;">${d.type}</span></td>
                            <td>${d.description || '-'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        document.getElementById('discounts-table').innerHTML = table;
    } catch (error) {
        document.getElementById('discounts-table').innerHTML = '<p class="error-message">Error al cargar descuentos</p>';
    }
}

// Tabla de configuraciones de descuentos con filtros múltiples
async function loadDiscountConfigsTable() {
    try {
        // Construir URL con filtros
        const params = new URLSearchParams();
        if (discountConfigFilters.product_id) params.append('product_id', discountConfigFilters.product_id);
        
        const url = `${API_URL}/config/discount-configs${params.toString() ? '?' + params.toString() : ''}`;
        const response = await fetch(url);
        let data = await response.json();
        
        // Aplicar filtros del lado del cliente
        if (discountConfigFilters.discount_code) {
            data = data.filter(c => c.discount_code === discountConfigFilters.discount_code);
        }
        
        if (discountConfigFilters.amount) {
            data = data.filter(c => 
                c.amounts.includes(discountConfigFilters.amount) || 
                (c.amounts.length === 1 && c.amounts[0] === 'Todos')
            );
        }
        
        if (discountConfigFilters.term) {
            data = data.filter(c => 
                c.terms.includes(discountConfigFilters.term) || 
                (c.terms.length === 1 && c.terms[0] === 'Todos')
            );
        }
        
        if (data.length === 0) {
            document.getElementById('discount-configs-table').innerHTML = '<p style="padding: 20px; text-align: center; color: #999;">No hay configuraciones de descuentos que coincidan con los filtros</p>';
            return;
        }
        
        // Obtener valores únicos para los filtros de columna
        const uniqueAmounts = new Set();
        const uniqueTerms = new Set();
        
        data.forEach(c => {
            c.amounts.forEach(a => {
                if (a !== 'Todos') uniqueAmounts.add(a);
            });
            c.terms.forEach(t => {
                if (t !== 'Todos') uniqueTerms.add(t);
            });
        });
        
        const table = `
            <div style="margin-bottom: 15px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
                <label style="font-weight: 600; color: #555;">Filtrar por:</label>
                <select id="filter-discount-amount" class="form-control" style="max-width: 150px;">
                    <option value="">Todos los montos</option>
                    ${Array.from(uniqueAmounts).sort((a, b) => {
                        const numA = parseFloat(a.replace(/[^0-9.]/g, ''));
                        const numB = parseFloat(b.replace(/[^0-9.]/g, ''));
                        return numA - numB;
                    }).map(a => `<option value="${a}" ${discountConfigFilters.amount === a ? 'selected' : ''}>${a}</option>`).join('')}
                </select>
                <select id="filter-discount-term" class="form-control" style="max-width: 150px;">
                    <option value="">Todos los plazos</option>
                    ${Array.from(uniqueTerms).map(t => `<option value="${t}" ${discountConfigFilters.term === t ? 'selected' : ''}>${t}</option>`).join('')}
                </select>
                ${(discountConfigFilters.amount || discountConfigFilters.term) ? 
                    '<button class="btn btn-small" onclick="clearDiscountColumnFilters()">✖ Limpiar filtros</button>' : 
                    ''}
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Descuento</th>
                        <th>Montos</th>
                        <th>Plazos</th>
                        <th>Tipo</th>
                        <th>Valor</th>
                        <th>Primer Préstamo</th>
                        <th>Estado</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(c => `
                        <tr>
                            <td>${c.product_name}</td>
                            <td><strong>${c.discount_name}</strong></td>
                            <td style="max-width: 200px; font-size: 13px;">
                                ${c.amounts.length === 1 && c.amounts[0] === 'Todos' 
                                    ? '<span style="color: #667eea;">✨ Todos</span>' 
                                    : c.amounts.join(', ')}
                            </td>
                            <td style="max-width: 200px; font-size: 13px;">
                                ${c.terms.length === 1 && c.terms[0] === 'Todos' 
                                    ? '<span style="color: #667eea;">✨ Todos</span>' 
                                    : c.terms.join(', ')}
                            </td>
                            <td><span class="badge ${c.calculation_type === 'PERCENTAGE' ? 'percentage' : 'fixed'}">${c.calculation_type === 'PERCENTAGE' ? '%' : '$'}</span></td>
                            <td><strong style="color: #10b981;">${c.calculation_type === 'PERCENTAGE' ? c.value + '%' : formatCurrency(c.value)}</strong></td>
                            <td>${c.is_first_loan_only ? '<span class="badge" style="background: #f59e0b;">Solo Primer Préstamo</span>' : '-'}</td>
                            <td><span class="badge ${c.is_active ? 'active' : 'inactive'}">${c.is_active ? 'Activo' : 'Inactivo'}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        document.getElementById('discount-configs-table').innerHTML = table;
        
        // Agregar event listeners a los filtros de columna
        const amountFilter = document.getElementById('filter-discount-amount');
        const termFilter = document.getElementById('filter-discount-term');
        
        if (amountFilter) {
            amountFilter.addEventListener('change', (e) => {
                discountConfigFilters.amount = e.target.value;
                loadDiscountConfigsTable();
            });
        }
        
        if (termFilter) {
            termFilter.addEventListener('change', (e) => {
                discountConfigFilters.term = e.target.value;
                loadDiscountConfigsTable();
            });
        }
        
    } catch (error) {
        document.getElementById('discount-configs-table').innerHTML = '<p class="error-message">Error al cargar configuraciones de descuentos</p>';
    }
}

// Limpiar filtros de columna de descuentos
function clearDiscountColumnFilters() {
    discountConfigFilters.amount = '';
    discountConfigFilters.term = '';
    loadDiscountConfigsTable();
}
