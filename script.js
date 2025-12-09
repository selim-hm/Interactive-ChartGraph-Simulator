
const chartTypeSelect = document.getElementById('chartType');
const chartTitleInput = document.getElementById('chartTitle');
const dataRowsContainer = document.getElementById('dataRows');
const addRowBtn = document.getElementById('addRow');
const renderBtn = document.getElementById('renderBtn');
const demoBtn = document.getElementById('demoBtn');
const clearBtn = document.getElementById('clearBtn');
const legendContainer = document.getElementById('legendContainer');
const currentYearSpan = document.getElementById('currentYear');

let myChart = null;
const defaultColors = [
    '#3498db', '#2ecc71', '#e74c3c', '#f39c12', 
    '#9b59b6', '#1abc9c', '#d35400', '#34495e',
    '#16a085', '#8e44ad', '#2c3e50', '#27ae60'
];

document.addEventListener('DOMContentLoaded', function() {
   
    currentYearSpan.textContent = new Date().getFullYear();
    
    addDataRow();
    
    loadDemoData();
    
    renderChart();

    addEventListeners();
});


function addEventListeners() {
    addRowBtn.addEventListener('click', addDataRow);
    renderBtn.addEventListener('click', renderChart);
    demoBtn.addEventListener('click', loadDemoData);
    clearBtn.addEventListener('click', clearAll);
    
    chartTypeSelect.addEventListener('change', renderChart);
    
    chartTitleInput.addEventListener('input', function() {
        if (myChart) {
            myChart.options.plugins.title.text = this.value;
            myChart.update();
        }
    });
}

function addDataRow(label = '', value = '', color = '') {
    const rowId = Date.now();
    const randomColor = defaultColors[Math.floor(Math.random() * defaultColors.length)];
    
    const rowHTML = `
        <div class="input-row" id="row-${rowId}">
            <div class="input-cell">
                <input type="text" class="label-input" placeholder="مثال: يناير" value="${label}">
            </div>
            <div class="input-cell">
                <input type="number" class="value-input" placeholder="مثال: 100" value="${value}" min="0">
            </div>
            <div class="input-cell">
                <input type="color" class="color-input" value="${color || randomColor}">
            </div>
            <div class="input-cell">
                <button type="button" class="remove-row" onclick="removeRow('${rowId}')">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        </div>
    `;
    
    dataRowsContainer.insertAdjacentHTML('beforeend', rowHTML);
    
    const newRow = document.getElementById(`row-${rowId}`);
    const inputs = newRow.querySelectorAll('input');
    
    inputs.forEach(input => {
        input.addEventListener('input', function() {
   
            if (myChart && this.value) {
                updateChartFromInputs();
            }
        });
    });
    
    return rowId;
}


function removeRow(rowId) {
    const row = document.getElementById(`row-${rowId}`);
    if (row) {
        row.remove();
        
        if (myChart) {
            updateChartFromInputs();
        }
    }
}

function gatherChartData() {
    const rows = dataRowsContainer.querySelectorAll('.input-row:not(.labels)');
    const labels = [];
    const data = [];
    const backgroundColors = [];
    const borderColors = [];
    
    rows.forEach(row => {
        const labelInput = row.querySelector('.label-input');
        const valueInput = row.querySelector('.value-input');
        const colorInput = row.querySelector('.color-input');
        
        if (labelInput && valueInput && colorInput) {
            const label = labelInput.value.trim();
            const value = parseFloat(valueInput.value);
            const color = colorInput.value;
            
            if (label && !isNaN(value)) {
                labels.push(label);
                data.push(value);
                backgroundColors.push(color);
                borderColors.push(color);
            }
        }
    });
    
    return { labels, datasets: [{ data, backgroundColor: backgroundColors, borderColor: borderColors, borderWidth: 2 }] };
}

function renderChart() {
    const chartData = gatherChartData();
    const ctx = document.getElementById('myChart').getContext('2d');
    const chartType = chartTypeSelect.value;
    const chartTitle = chartTitleInput.value || 'الرسم البياني';
    
    let chartConfig = {
        type: chartType,
        data: chartData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: chartTitle,
                    font: {
                        size: 22,
                        family: 'Tajawal'
                    },
                    color: '#2c3e50',
                    padding: {
                        top: 10,
                        bottom: 30
                    }
                },
                legend: {
                    display: chartType === 'pie',
                    position: 'top',
                    labels: {
                        font: {
                            family: 'Tajawal',
                            size: 14
                        },
                        padding: 20
                    }
                },
                tooltip: {
                    titleFont: {
                        family: 'Tajawal'
                    },
                    bodyFont: {
                        family: 'Tajawal'
                    },
                    rtl: true
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeOutQuart'
            },
            scales: chartType !== 'pie' ? {
                x: {
                    ticks: {
                        font: {
                            family: 'Tajawal',
                            size: 14
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        font: {
                            family: 'Tajawal',
                            size: 14
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                }
            } : {}
        }
    };
    

    if (myChart) {
        myChart.destroy();
    }
    
    myChart = new Chart(ctx, chartConfig);
    
    updateCustomLegend(chartData);
}
function updateChartFromInputs() {
    const chartData = gatherChartData();
    
    if (myChart) {
        myChart.data.labels = chartData.labels;
        myChart.data.datasets[0].data = chartData.datasets[0].data;
        myChart.data.datasets[0].backgroundColor = chartData.datasets[0].backgroundColor;
        myChart.data.datasets[0].borderColor = chartData.datasets[0].borderColor;
        myChart.update();
        
        updateCustomLegend(chartData);
    }
}

function updateCustomLegend(chartData) {
    legendContainer.innerHTML = '';
    
    chartData.labels.forEach((label, index) => {
        if (chartData.datasets[0].data[index] !== undefined) {
            const legendItem = document.createElement('div');
            legendItem.className = 'legend-item';
            
            const colorBox = document.createElement('div');
            colorBox.className = 'legend-color';
            colorBox.style.backgroundColor = chartData.datasets[0].backgroundColor[index];
            
            const legendText = document.createElement('span');
            legendText.textContent = `${label}: ${chartData.datasets[0].data[index]}`;
            
            legendItem.appendChild(colorBox);
            legendItem.appendChild(legendText);
            legendContainer.appendChild(legendItem);
        }
    });
}

function loadDemoData() {
    dataRowsContainer.innerHTML = '';
    
    const chartType = chartTypeSelect.value;
    
    if (chartType === 'line' || chartType === 'bar') {
        const demoData = [
            { label: 'يناير', value: 120, color: '#3498db' },
            { label: 'فبراير', value: 190, color: '#2ecc71' },
            { label: 'مارس', value: 150, color: '#e74c3c' },
            { label: 'أبريل', value: 210, color: '#f39c12' },
            { label: 'مايو', value: 180, color: '#9b59b6' },
            { label: 'يونيو', value: 240, color: '#1abc9c' }
        ];
        
        demoData.forEach(item => {
            addDataRow(item.label, item.value, item.color);
        });
        
        chartTitleInput.value = 'مبيعات النصف الأول من العام';
    } else if (chartType === 'pie') {
        const demoData = [
            { label: 'التسويق', value: 35, color: '#3498db' },
            { label: 'المبيعات', value: 25, color: '#2ecc71' },
            { label: 'التطوير', value: 20, color: '#e74c3c' },
            { label: 'الدعم', value: 15, color: '#f39c12' },
            { label: 'الإدارة', value: 5, color: '#9b59b6' }
        ];
        
        demoData.forEach(item => {
            addDataRow(item.label, item.value, item.color);
        });
        
        chartTitleInput.value = 'توزيع الميزانية حسب الأقسام';
    }
    
    setTimeout(() => renderChart(), 100);
}

function clearAll() {
    if (confirm('هل أنت متأكد من رغبتك في مسح جميع البيانات؟')) {
        dataRowsContainer.innerHTML = '';
        chartTitleInput.value = 'الرسم البياني';
        
        if (myChart) {
            myChart.destroy();
            myChart = null;
        }
        
        legendContainer.innerHTML = '';
        
        addDataRow();
    }
}