// 📊 BASE DE DADOS INICIAL
let rawData = [
    {id: 301, transportadora: "RotaMax", regiao: "Sudeste", prazo: 3, dias: 7},
    {id: 302, transportadora: "ViaCargo", regiao: "Sul", prazo: 5, dias: 5},
    {id: 303, transportadora: "FlashLog", regiao: "Nordeste", prazo: 4, dias: 9},
    {id: 304, transportadora: "RotaMax", regiao: "Norte", prazo: 6, dias: 4},
    {id: 305, transportadora: "ViaCargo", regiao: "Centro-Oeste", prazo: 2, dias: 6},
    {id: 306, transportadora: "FlashLog", regiao: "Sul", prazo: 5, dias: 12},
    {id: 307, transportadora: "RotaMax", regiao: "Sul", prazo: 6, dias: 9},
    {id: 308, transportadora: "ViaCargo", regiao: "Sudeste", prazo: 3, dias: 4},
    {id: 309, transportadora: "FlashLog", regiao: "Norte", prazo: 5, dias: 5},
    {id: 310, transportadora: "ViaCargo", regiao: "Nordeste", prazo: 4, dias: 8}
];

// Variável para armazenar o dataset processado
let dataset = [];

// Variáveis globais para os gráficos
let chartTransportadora, chartStatus, chartRegiao;

// Elementos do DOM
const modal = document.getElementById('modal-entrega');
const btnAdd = document.getElementById('btn-add-entrega');
const btnClose = document.querySelector('.close-modal');
const formEntrega = document.getElementById('form-entrega');

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    // Garantir que os gráficos sejam inicializados após o carregamento do Chart.js
    setTimeout(() => {
        init();
    }, 100);
});

function init() {
    processData();
    populateFilters();
    updateDashboard();
    
    // Event Listeners para filtros
    document.getElementById('filter-transportadora').addEventListener('change', updateDashboard);
    document.getElementById('filter-regiao').addEventListener('change', updateDashboard);

    // Event Listeners para o Modal
    if (btnAdd) btnAdd.onclick = () => modal.style.display = "block";
    if (btnClose) btnClose.onclick = () => modal.style.display = "none";
    
    window.onclick = (event) => {
        if (event.target == modal) modal.style.display = "none";
    };

    // Submissão do Formulário
    if (formEntrega) {
        formEntrega.onsubmit = (e) => {
            e.preventDefault();
            
            // Gerar ID Sequencial (Maior ID atual + 1)
            const maxId = rawData.length > 0 ? Math.max(...rawData.map(item => item.id)) : 300;
            const novoId = maxId + 1;

            const novaEntrega = {
                id: novoId,
                transportadora: document.getElementById('trans-entrega').value,
                regiao: document.getElementById('regiao-entrega').value,
                prazo: parseInt(document.getElementById('prazo-entrega').value),
                dias: parseInt(document.getElementById('dias-entrega').value)
            };

            // Adicionar aos dados brutos
            rawData.push(novaEntrega);
            
            // Reprocessar e atualizar tudo
            processData();
            populateFilters(); 
            updateDashboard();
            
            // Fechar modal e resetar form
            modal.style.display = "none";
            formEntrega.reset();
            
            alert(`Entrega #${novoId} adicionada com sucesso!`);
        };
    }
}

function processData() {
    dataset = rawData.map(item => ({
        ...item,
        status: item.dias > item.prazo ? "Atrasado" : "No prazo",
        atraso: Math.max(0, item.dias - item.prazo)
    }));
}

function populateFilters() {
    const transportadoras = [...new Set(dataset.map(item => item.transportadora))];
    const regioes = [...new Set(dataset.map(item => item.regiao))];
    
    const transSelect = document.getElementById('filter-transportadora');
    const regSelect = document.getElementById('filter-regiao');
    
    if (!transSelect || !regSelect) return;

    const currentTrans = transSelect.value;
    const currentReg = regSelect.value;

    transSelect.innerHTML = '<option value="all">Todas</option>';
    regSelect.innerHTML = '<option value="all">Todas</option>';
    
    transportadoras.sort().forEach(t => {
        const opt = document.createElement('option');
        opt.value = t;
        opt.textContent = t;
        transSelect.appendChild(opt);
    });
    
    regioes.sort().forEach(r => {
        const opt = document.createElement('option');
        opt.value = r;
        opt.textContent = r;
        regSelect.appendChild(opt);
    });

    transSelect.value = transportadoras.includes(currentTrans) ? currentTrans : 'all';
    regSelect.value = regioes.includes(currentReg) ? currentReg : 'all';
}

function updateDashboard() {
    const filterTrans = document.getElementById('filter-transportadora').value;
    const filterReg = document.getElementById('filter-regiao').value;
    
    const filteredData = dataset.filter(item => {
        const matchTrans = filterTrans === 'all' || item.transportadora === filterTrans;
        const matchReg = filterReg === 'all' || item.regiao === filterReg;
        return matchTrans && matchReg;
    });

    updateKPIs(filteredData);
    updateAlerts(filteredData);
    updateCharts(filteredData);
    updateRanking(filteredData);
    updateTable(filteredData);
}

function updateKPIs(data) {
    const total = data.length;
    const atrasadas = data.filter(item => item.status === "Atrasado").length;
    const percentual = total > 0 ? ((atrasadas / total) * 100).toFixed(1) : 0;
    const maiorAtraso = data.length > 0 ? data.reduce((max, item) => Math.max(max, item.atraso), 0) : 0;

    document.getElementById('kpi-total').textContent = total;
    document.getElementById('kpi-atrasadas').textContent = atrasadas;
    document.getElementById('kpi-percentual').textContent = `${percentual}%`;
    document.getElementById('kpi-maior-atraso').textContent = `${maiorAtraso} dias`;
}

function updateAlerts(data) {
    const container = document.getElementById('alerts-container');
    if (!container) return;
    container.innerHTML = '';

    if (data.length === 0) return;

    const atrasosPorRegiao = {};
    data.forEach(item => {
        if (item.status === "Atrasado") {
            atrasosPorRegiao[item.regiao] = (atrasosPorRegiao[item.regiao] || 0) + 1;
        }
    });

    let regiaoCritica = null;
    let maxAtrasosRegiao = 0;
    for (const reg in atrasosPorRegiao) {
        if (atrasosPorRegiao[reg] > maxAtrasosRegiao) {
            maxAtrasosRegiao = atrasosPorRegiao[reg];
            regiaoCritica = reg;
        }
    }

    if (regiaoCritica) {
        const badge = document.createElement('div');
        badge.className = 'badge badge-critical';
        badge.innerHTML = `⚠️ Região Crítica: ${regiaoCritica}`;
        container.appendChild(badge);
    }

    const atrasadas = data.filter(item => item.status === "Atrasado").length;
    const taxa = (atrasadas / data.length);
    if (taxa > 0.5) {
        const badge = document.createElement('div');
        badge.className = 'badge badge-high-rate';
        badge.innerHTML = `🚨 Alta Taxa de Atraso: ${(taxa * 100).toFixed(0)}%`;
        container.appendChild(badge);
    }
}

function updateCharts(data) {
    // 1. Atrasos por Transportadora
    const transLabels = [...new Set(data.map(item => item.transportadora))].sort();
    const transData = transLabels.map(label => 
        data.filter(item => item.transportadora === label && item.status === "Atrasado").length
    );

    const ctxTrans = document.getElementById('chart-transportadora');
    if (ctxTrans) {
        if (chartTransportadora) chartTransportadora.destroy();
        chartTransportadora = new Chart(ctxTrans, {
            type: 'bar',
            data: {
                labels: transLabels,
                datasets: [{
                    label: 'Total de Atrasos',
                    data: transData,
                    backgroundColor: '#3498db'
                }]
            },
            options: { 
                responsive: true,
                maintainAspectRatio: false,
                resizeDelay: 200, // Pequeno atraso para estabilizar o redimensionamento
                scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
            }
        });
    }

    // 2. Pizza Status
    const noPrazo = data.filter(item => item.status === "No prazo").length;
    const atrasadas = data.filter(item => item.status === "Atrasado").length;

    const ctxStatus = document.getElementById('chart-status');
    if (ctxStatus) {
        if (chartStatus) chartStatus.destroy();
        chartStatus = new Chart(ctxStatus, {
            type: 'pie',
            data: {
                labels: ['No Prazo', 'Atrasado'],
                datasets: [{
                    data: [noPrazo, atrasadas],
                    backgroundColor: ['#2ecc71', '#e74c3c']
                }]
            },
            options: { 
                responsive: true,
                maintainAspectRatio: false,
                resizeDelay: 200
            }
        });
    }

    // 3. Atrasos por Região
    const regLabels = [...new Set(data.map(item => item.regiao))].sort();
    const regData = regLabels.map(label => 
        data.filter(item => item.regiao === label && item.status === "Atrasado").length
    );

    const ctxReg = document.getElementById('chart-regiao');
    if (ctxReg) {
        if (chartRegiao) chartRegiao.destroy();
        chartRegiao = new Chart(ctxReg, {
            type: 'bar',
            data: {
                labels: regLabels,
                datasets: [{
                    label: 'Atrasos por Região',
                    data: regData,
                    backgroundColor: '#9b59b6'
                }]
            },
            options: { 
                indexAxis: 'y',
                responsive: true, 
                maintainAspectRatio: false,
                resizeDelay: 200,
                scales: { x: { beginAtZero: true, ticks: { stepSize: 1 } } }
            }
        });
    }
}

function updateRanking(data) {
    const list = document.getElementById('ranking-list');
    if (!list) return;
    list.innerHTML = '';

    const ranking = {};
    data.forEach(item => {
        if (item.status === "Atrasado") {
            ranking[item.transportadora] = (ranking[item.transportadora] || 0) + 1;
        } else {
            if (!ranking[item.transportadora]) ranking[item.transportadora] = 0;
        }
    });

    const sortedRanking = Object.entries(ranking).sort((a, b) => b[1] - a[1]);

    sortedRanking.forEach(([trans, count], index) => {
        const li = document.createElement('li');
        li.className = 'ranking-item';
        if (index === 0 && count > 0) li.classList.add('pior-transportadora');
        li.innerHTML = `<span>${trans}</span> <span>${count} atrasos</span>`;
        list.appendChild(li);
    });
}

function updateTable(data) {
    const tbody = document.getElementById('table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    // Ordenar por ID para facilitar a localização
    const sortedData = [...data].sort((a, b) => a.id - b.id);

    sortedData.forEach(item => {
        const tr = document.createElement('tr');
        
        let classeAtraso = '';
        if (item.status === "Atrasado") {
            if (item.atraso > 4) classeAtraso = 'atraso-alto';
            else if (item.atraso >= 2) classeAtraso = 'atraso-medio';
            else if (item.atraso === 1) classeAtraso = 'atraso-leve';
        }

        const statusClass = item.status === "Atrasado" ? 'text-danger' : 'text-success';

        tr.innerHTML = `
            <td>${item.id}</td>
            <td>${item.transportadora}</td>
            <td>${item.regiao}</td>
            <td><span class="status-badge ${statusClass}">${item.status}</span></td>
            <td class="${classeAtraso}">${item.atraso > 0 ? item.atraso + ' dias' : '-'}</td>
        `;
        tbody.appendChild(tr);
    });
}
