// Configuración
const API_URL = 'http://localhost:3000/api';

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
    
    try {
        const response = await fetch(`${API_URL}/simulate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                product_id: productId,
                amount: amount,
                term: term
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
        const feeItem = document.createElement('div');
        feeItem.className = 'fee-item';
        feeItem.innerHTML = `
            <div class="fee-header">
                <div>
                    <span class="fee-name">${fee.name}</span>
                    <span class="fee-badge ${fee.type.toLowerCase()}">${fee.type}</span>
                </div>
                <div class="fee-total">${formatCurrency(fee.total)}</div>
            </div>
            <div class="fee-details">
                <div class="fee-detail">
                    <span>Neto:</span>
                    <strong>${formatCurrency(fee.net)}</strong>
                </div>
                <div class="fee-detail">
                    <span>IVA:</span>
                    <strong>${formatCurrency(fee.vat)}</strong>
                </div>
                <div class="fee-detail">
                    <span>Tipo:</span>
                    <strong>${fee.config.calculation_type === 'PERCENTAGE' ? fee.config.value + '%' : formatCurrency(fee.config.value)}</strong>
                </div>
            </div>
        `;
        feesContainer.appendChild(feeItem);
    });
    
    // Resumen
    document.getElementById('summary-fees-net').textContent = formatCurrency(result.summary.total_fees_net);
    document.getElementById('summary-vat').textContent = formatCurrency(result.summary.total_vat);
    document.getElementById('summary-total').textContent = formatCurrency(result.summary.total_to_pay);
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
    
    // Llenar filtros
    const productFilters = [
        document.getElementById('amounts-product-filter'),
        document.getElementById('terms-product-filter'),
        document.getElementById('configs-product-filter')
    ];
    
    productFilters.forEach(filter => {
        filter.innerHTML = '<option value="">Todos los productos</option>';
        products.forEach(p => {
            const option = document.createElement('option');
            option.value = p.id;
            option.textContent = p.name;
            filter.appendChild(option);
        });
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
async function loadAmountsTable() {
    try {
        const response = await fetch(`${API_URL}/config/amounts`);
        const data = await response.json();
        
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
async function loadTermsTable() {
    try {
        const response = await fetch(`${API_URL}/config/terms`);
        const data = await response.json();
        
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
                        <th>¿Lleva IVA?</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(f => `
                        <tr>
                            <td><code>${f.code}</code></td>
                            <td><strong>${f.name}</strong></td>
                            <td><span class="fee-badge ${f.type.toLowerCase()}">${f.type}</span></td>
                            <td>${f.is_taxable ? '✅ Sí' : '❌ No'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        document.getElementById('fees-table').innerHTML = table;
    } catch (error) {
        document.getElementById('fees-table').innerHTML = '<p class="error-message">Error al cargar fees</p>';
    }
}

// Tabla de configuraciones
async function loadConfigsTable() {
    try {
        const response = await fetch(`${API_URL}/config/fee-configs`);
        const data = await response.json();
        
        const table = `
            <table>
                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Fee</th>
                        <th>Rango Monto</th>
                        <th>Rango Plazo</th>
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
                            <td>${c.min_amount ? formatCurrency(c.min_amount) : 'Sin límite'} - ${c.max_amount ? formatCurrency(c.max_amount) : 'Sin límite'}</td>
                            <td>${c.min_term ? `${c.min_term} - ${c.max_term} días` : 'Todos'}</td>
                            <td><span class="badge ${c.calculation_type === 'PERCENTAGE' ? 'percentage' : 'fixed'}">${c.calculation_type === 'PERCENTAGE' ? '%' : '$'}</span></td>
                            <td><strong>${c.calculation_type === 'PERCENTAGE' ? c.value + '%' : formatCurrency(c.value)}</strong></td>
                            <td><span class="badge ${c.is_active ? 'active' : 'inactive'}">${c.is_active ? 'Activo' : 'Inactivo'}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        document.getElementById('configs-table').innerHTML = table;
    } catch (error) {
        document.getElementById('configs-table').innerHTML = '<p class="error-message">Error al cargar configuraciones</p>';
    }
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
