// ==================== 全局数据定义 ====================
let appData = {
    // 企业信息
    company: {
        industry: '科技型',
        registeredCapital: 100,
        weights: {
            capital: 0.30,
            tech: 0.35,
            operation: 0.20,
            resource: 0.15
        }
    },
    
    // 股东信息（初始数据，与Excel一致）
    shareholders: [
        {
            id: 1,
            name: 'A',
            type: '创始人',
            capitalInvestment: 60,
            capitalPercentage: 60,
            scores: {
                capital: 0,  // 自动计算
                tech: 1,
                operation: 6,
                resource: 5
            },
            totalScore: 0,  // 自动计算
            equityPercentage: 0  // 自动计算
        },
        {
            id: 2,
            name: 'B',
            type: '联合创始人',
            capitalInvestment: 20,
            capitalPercentage: 20,
            scores: {
                capital: 0,  // 自动计算
                tech: 2,
                operation: 3,
                resource: 1
            },
            totalScore: 0,
            equityPercentage: 0
        },
        {
            id: 3,
            name: 'C',
            type: '联合创始人',
            capitalInvestment: 20,
            capitalPercentage: 20,
            scores: {
                capital: 0,  // 自动计算
                tech: 1,
                operation: 2,
                resource: 1
            },
            totalScore: 0,
            equityPercentage: 0
        }
    ],
    
    // 行业权重数据库（从Excel提取）
    industryWeights: {
        '科技型': { capital: 0.30, tech: 0.35, operation: 0.20, resource: 0.15 },
        '制造型': { capital: 0.50, tech: 0.20, operation: 0.15, resource: 0.15 },
        '服务型': { capital: 0.35, tech: 0.10, operation: 0.30, resource: 0.25 },
        '贸易型': { capital: 0.25, tech: 0.10, operation: 0.40, resource: 0.25 }
    }
};

// Chart.js实例
let equityChart = null;

// ==================== 页面初始化 ====================
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM加载完成，开始初始化...');
    
    // 检查Chart.js是否已加载
    if (typeof Chart === 'undefined') {
        console.error('Chart.js未加载，图表功能将不可用');
        alert('图表库加载失败，部分功能可能无法正常使用。请刷新页面重试。');
    }
    
    // 检查XLSX是否已加载
    if (typeof XLSX === 'undefined') {
        console.warn('XLSX库未加载，导出Excel功能将不可用');
    }
    
    // 加载保存的数据（如果有）
    loadSavedData();
    
    // 初始化页面
    initPage();
    
    // 绑定键盘快捷键
    bindKeyboardShortcuts();
    
    console.log('股权设计助手（简化模式）已加载完成！');
});

// 初始化页面
function initPage() {
    console.log('正在初始化页面...');
    
    try {
        // 设置行业选择框
        const industrySelect = document.getElementById('industry');
        if (industrySelect) {
            industrySelect.value = appData.company.industry;
        }
        
        // 设置注册资本
        const capitalInput = document.getElementById('registeredCapital');
        if (capitalInput) {
            capitalInput.value = appData.company.registeredCapital;
        }
        
        // 加载行业权重
        updateIndustryWeights();
        
        // 加载股东表格
        updateShareholdersTable();
        
        // 加载评分表格
        updateScoresTable();
        
        console.log('页面初始化完成');
    } catch (error) {
        console.error('初始化页面时出错:', error);
        alert('页面初始化失败，请刷新页面重试。错误信息：' + error.message);
    }
}

// ==================== 企业画像功能 ====================

// 更新行业
function updateIndustry(industry) {
    appData.company.industry = industry;
    appData.company.weights = { ...appData.industryWeights[industry] };
    updateIndustryWeights();
    calculateCapitalScores(); // 重新计算资金评分
    calculateEquity(); // 重新计算股权
}

// 更新注册资本
function updateCapital(value) {
    const capital = parseFloat(value) || 100;
    appData.company.registeredCapital = capital;
    
    // 重新计算股东出资占比
    recalculateCapitalPercentages();
    
    // 重新计算资金评分
    calculateCapitalScores();
    
    // 更新显示
    updateShareholdersTable();
    updateScoresTable();
    calculateEquity();
}

// 更新行业权重显示
function updateIndustryWeights() {
    try {
        const weights = appData.company.weights;
        const tbody = document.getElementById('weights-body');
        
        if (!tbody) {
            console.error('权重表格tbody元素未找到');
            return;
        }
        
        let html = '';
        html += `
            <tr>
                <td><strong>资金权重</strong></td>
                <td>${(weights.capital * 100).toFixed(1)}%</td>
                <td>
                    <input type="number" class="table-input" value="${weights.capital}" 
                           min="0" max="1" step="0.01" data-weight="capital"
                           onchange="adjustWeight('capital', this.value)">
                </td>
            </tr>
            <tr>
                <td><strong>技术权重</strong></td>
                <td>${(weights.tech * 100).toFixed(1)}%</td>
                <td>
                    <input type="number" class="table-input" value="${weights.tech}" 
                           min="0" max="1" step="0.01" data-weight="tech"
                           onchange="adjustWeight('tech', this.value)">
                </td>
            </tr>
            <tr>
                <td><strong>运营权重</strong></td>
                <td>${(weights.operation * 100).toFixed(1)}%</td>
                <td>
                    <input type="number" class="table-input" value="${weights.operation}" 
                           min="0" max="1" step="0.01" data-weight="operation"
                           onchange="adjustWeight('operation', this.value)">
                </td>
            </tr>
            <tr>
                <td><strong>资源权重</strong></td>
                <td>${(weights.resource * 100).toFixed(1)}%</td>
                <td>
                    <input type="number" class="table-input" value="${weights.resource}" 
                           min="0" max="1" step="0.01" data-weight="resource"
                           onchange="adjustWeight('resource', this.value)">
                </td>
            </tr>
        `;
        
        tbody.innerHTML = html;
        
        // 更新权重总和
        const total = weights.capital + weights.tech + weights.operation + weights.resource;
        const totalCell = document.getElementById('weights-total');
        if (totalCell) {
            totalCell.textContent = `${(total * 100).toFixed(1)}%`;
            
            // 高亮权重总和如果不是100%
            if (Math.abs(total - 1) > 0.001) {
                totalCell.className = 'status-warning';
            } else {
                totalCell.className = '';
            }
        }
    } catch (error) {
        console.error('更新行业权重时出错:', error);
    }
}

// 调整权重
function adjustWeight(weightType, value) {
    const numValue = parseFloat(value) || 0;
    if (numValue < 0 || numValue > 1) {
        alert('权重值必须在0-1之间！');
        updateIndustryWeights(); // 恢复显示
        return;
    }
    
    appData.company.weights[weightType] = numValue;
    updateIndustryWeights();
    calculateEquity(); // 重新计算股权
}

// ==================== 股东画像功能 ====================

// 更新股东表格
function updateShareholdersTable() {
    try {
        const tbody = document.getElementById('shareholders-body');
        if (!tbody) {
            console.error('股东表格tbody元素未找到');
            return;
        }
        
        const registeredCapital = appData.company.registeredCapital;
        
        let html = '';
        appData.shareholders.forEach((shareholder, index) => {
            const capitalPercentage = registeredCapital > 0 
                ? (shareholder.capitalInvestment / registeredCapital * 100).toFixed(2)
                : '0.00';
                
            html += `
                <tr>
                    <td>
                        <input type="text" class="table-input" value="${shareholder.name}"
                               onchange="updateShareholderField(${index}, 'name', this.value)">
                    </td>
                    <td>
                        <select class="table-input" onchange="updateShareholderField(${index}, 'type', this.value)">
                            <option value="创始人" ${shareholder.type === '创始人' ? 'selected' : ''}>创始人</option>
                            <option value="联合创始人" ${shareholder.type === '联合创始人' ? 'selected' : ''}>联合创始人</option>
                            <option value="核心员工" ${shareholder.type === '核心员工' ? 'selected' : ''}>核心员工</option>
                            <option value="投资人" ${shareholder.type === '投资人' ? 'selected' : ''}>投资人</option>
                            <option value="资源方" ${shareholder.type === '资源方' ? 'selected' : ''}>资源方</option>
                        </select>
                    </td>
                    <td>
                        <input type="number" class="table-input" value="${shareholder.capitalInvestment}"
                               min="0" step="0.01"
                               onchange="updateShareholderField(${index}, 'capitalInvestment', parseFloat(this.value))">
                    </td>
                    <td>${capitalPercentage}%</td>
                    <td>
                        <button class="btn btn-sm" style="background: #ef4444; color: white; padding: 4px 8px; font-size: 0.8rem;"
                                onclick="removeShareholder(${index})">
                            <i class="fas fa-trash"></i> 删除
                        </button>
                    </td>
                </tr>
            `;
        });
        
        tbody.innerHTML = html;
        
        // 更新出资总额和占比
        updateInvestmentSummary();
    } catch (error) {
        console.error('更新股东表格时出错:', error);
    }
}

// 更新股东字段
function updateShareholderField(index, field, value) {
    try {
        if (field === 'capitalInvestment') {
            appData.shareholders[index].capitalInvestment = value || 0;
            
            // 重新计算出资占比
            recalculateCapitalPercentages();
            
            // 重新计算资金评分
            calculateCapitalScores();
            
            // 更新评分表格
            updateScoresTable();
        } else {
            appData.shareholders[index][field] = value;
        }
        
        // 更新表格
        updateShareholdersTable();
        
        // 重新计算股权
        calculateEquity();
    } catch (error) {
        console.error('更新股东字段时出错:', error);
        alert('更新股东信息失败：' + error.message);
    }
}

// 重新计算出资占比
function recalculateCapitalPercentages() {
    const totalCapital = appData.shareholders.reduce((sum, s) => sum + s.capitalInvestment, 0);
    appData.shareholders.forEach(shareholder => {
        shareholder.capitalPercentage = totalCapital > 0 
            ? (shareholder.capitalInvestment / totalCapital * 100)
            : 0;
    });
}

// 更新出资汇总
function updateInvestmentSummary() {
    try {
        const totalInvestment = appData.shareholders.reduce((sum, s) => sum + s.capitalInvestment, 0);
        const registeredCapital = appData.company.registeredCapital;
        const percentage = registeredCapital > 0 ? (totalInvestment / registeredCapital * 100) : 0;
        
        const totalCell = document.getElementById('total-investment');
        if (totalCell) {
            totalCell.textContent = totalInvestment.toFixed(2);
        }
        
        const percentageCell = document.getElementById('investment-percentage');
        if (percentageCell) {
            // 检查是否匹配注册资本
            if (Math.abs(totalInvestment - registeredCapital) < 0.01) {
                percentageCell.className = 'status-success';
                percentageCell.innerHTML = `✅ ${percentage.toFixed(2)}%`;
            } else if (totalInvestment > registeredCapital) {
                percentageCell.className = 'status-warning';
                percentageCell.innerHTML = `⚠ ${percentage.toFixed(2)}% (超出)`;
            } else {
                percentageCell.className = 'status-error';
                percentageCell.innerHTML = `⚠ ${percentage.toFixed(2)}% (不足)`;
            }
        }
    } catch (error) {
        console.error('更新出资汇总时出错:', error);
    }
}

// 添加股东
function addShareholder() {
    const newId = appData.shareholders.length > 0 
        ? Math.max(...appData.shareholders.map(s => s.id)) + 1 
        : 1;
    
    appData.shareholders.push({
        id: newId,
        name: `股东${newId}`,
        type: '联合创始人',
        capitalInvestment: 0,
        capitalPercentage: 0,
        scores: {
            capital: 0,
            tech: 1,
            operation: 1,
            resource: 1
        },
        totalScore: 0,
        equityPercentage: 0
    });
    
    updateShareholdersTable();
    updateScoresTable();
    calculateEquity();
}

// 删除股东
function removeShareholder(index) {
    if (appData.shareholders.length <= 1) {
        alert('至少需要保留一个股东！');
        return;
    }
    
    if (confirm(`确定要删除股东 "${appData.shareholders[index].name}" 吗？`)) {
        appData.shareholders.splice(index, 1);
        updateShareholdersTable();
        updateScoresTable();
        calculateEquity();
    }
}

// ==================== 贡献评分功能 ====================

// 计算资金评分（根据出资比例）
function calculateCapitalScores() {
    const registeredCapital = appData.company.registeredCapital;
    
    appData.shareholders.forEach(shareholder => {
        if (registeredCapital > 0) {
            // 根据出资比例计算资金评分（最高10分）
            const autoScore = (shareholder.capitalInvestment / registeredCapital * 10);
            // 如果用户还没有手动调整过资金评分，使用自动计算的值
            if (shareholder.scores.capital === 0) {
                shareholder.scores.capital = Math.min(10, autoScore.toFixed(2));
            }
        } else {
            shareholder.scores.capital = 0;
        }
    });
}

// 更新评分表格
function updateScoresTable() {
    try {
        const tbody = document.getElementById('scores-body');
        if (!tbody) {
            console.error('评分表格tbody元素未找到');
            return;
        }
        
        let html = '';
        appData.shareholders.forEach((shareholder, index) => {
            // 计算资金评分显示值
            const capitalScoreValue = parseFloat(shareholder.scores.capital).toFixed(2);
            
            html += `
                <tr>
                    <td><strong>${shareholder.name}</strong><br><small>${shareholder.type}</small></td>
                    <td>
                        <input type="number" class="table-input" value="${capitalScoreValue}"
                               min="0" max="10" step="0.1"
                               onchange="updateShareholderScore(${index}, 'capital', this.value)">
                    </td>
                    <td>
                        <input type="number" class="table-input" value="${shareholder.scores.tech}"
                               min="1" max="10" step="0.1"
                               onchange="updateShareholderScore(${index}, 'tech', this.value)">
                    </td>
                    <td>
                        <input type="number" class="table-input" value="${shareholder.scores.operation}"
                               min="1" max="10" step="0.1"
                               onchange="updateShareholderScore(${index}, 'operation', this.value)">
                    </td>
                    <td>
                        <input type="number" class="table-input" value="${shareholder.scores.resource}"
                               min="1" max="10" step="0.1"
                               onchange="updateShareholderScore(${index}, 'resource', this.value)">
                    </td>
                    <td id="total-score-${index}">${shareholder.totalScore.toFixed(2)}</td>
                    <td id="equity-${index}"><strong>${shareholder.equityPercentage.toFixed(2)}%</strong></td>
                    <td>
                        <button class="btn btn-sm" style="background: #3b82f6; color: white; padding: 4px 8px; font-size: 0.8rem;"
                                onclick="showScoringGuideModal(${index})">
                            <i class="fas fa-question-circle"></i> 指南
                        </button>
                    </td>
                </tr>
            `;
        });
        
        tbody.innerHTML = html;
    } catch (error) {
        console.error('更新评分表格时出错:', error);
    }
}

// 更新股东评分
function updateShareholderScore(index, scoreType, value) {
    try {
        const numValue = parseFloat(value) || 0;
        
        // 限制在0-10分之间（资金评分可以是0）
        const minScore = scoreType === 'capital' ? 0 : 1;
        if (numValue < minScore) {
            appData.shareholders[index].scores[scoreType] = minScore;
        } else if (numValue > 10) {
            appData.shareholders[index].scores[scoreType] = 10;
        } else {
            appData.shareholders[index].scores[scoreType] = numValue;
        }
        
        // 重新计算股权
        calculateEquity();
    } catch (error) {
        console.error('更新股东评分时出错:', error);
    }
}

// 显示评分指南模态框
function showScoringGuideModal(shareholderIndex) {
    try {
        const shareholder = appData.shareholders[shareholderIndex];
        if (!shareholder) return;
        
        const guideContent = `
            <h4>${shareholder.name}（${shareholder.type}）评分指南</h4>
            <div style="margin: 15px 0;">
                <p><strong>当前评分：</strong></p>
                <ul style="margin: 10px 0; padding-left: 20px;">
                    <li>资金评分：${parseFloat(shareholder.scores.capital).toFixed(2)}分</li>
                    <li>技术评分：${shareholder.scores.tech}分</li>
                    <li>运营评分：${shareholder.scores.operation}分</li>
                    <li>资源评分：${shareholder.scores.resource}分</li>
                </ul>
            </div>
            
            <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin: 15px 0;">
                <h5 style="margin-bottom: 10px; color: #475569;">评分标准参考：</h5>
                
                <div style="margin-bottom: 12px;">
                    <h6 style="color: #6a11cb; margin-bottom: 5px;">资金评分：</h6>
                    <p style="font-size: 0.9rem; margin: 3px 0;">10分：实缴出资≥注册资本120% + 承担企业资金兜底/融资担保</p>
                    <p style="font-size: 0.9rem; margin: 3px 0;">8分：实缴出资 = 注册资本100% + 主动超额出资（≤20%）</p>
                    <p style="font-size: 0.9rem; margin: 3px 0;">6分：实缴出资 = 注册资本80%-100%（按约定足额完成）</p>
                    <p style="font-size: 0.9rem; margin: 3px 0;">4分：实缴出资 = 注册资本50%-79%（未足额但按进度完成）</p>
                    <p style="font-size: 0.9rem; margin: 3px 0;">2分：实缴出资 = 注册资本20%-49%（部分出资）</p>
                    <p style="font-size: 0.9rem; margin: 3px 0;">1分：实缴出资＜注册资本20% / 逾期出资</p>
                </div>
                
                <div style="margin-bottom: 12px;">
                    <h6 style="color: #6a11cb; margin-bottom: 5px;">技术评分：</h6>
                    <p style="font-size: 0.9rem; margin: 3px 0;">10分：主导核心专利（≥1项）/ 技术占产品核心功能≥80%（不可替代）</p>
                    <p style="font-size: 0.9rem; margin: 3px 0;">6分：负责技术模块（占产品功能30%-79%）/ 参与核心专利研发（非主导）</p>
                    <p style="font-size: 0.9rem; margin: 3px 0;">2分：仅协助技术落地 / 执行现有方案（技术贡献＜30%）</p>
                    <p style="font-size: 0.9rem; margin: 3px 0;">1分：无技术贡献</p>
                </div>
                
                <div style="margin-bottom: 12px;">
                    <h6 style="color: #6a11cb; margin-bottom: 5px;">运营评分：</h6>
                    <p style="font-size: 0.9rem; margin: 3px 0;">10分：负责核心业务（占营收≥80%）+ 主导企业战略决策</p>
                    <p style="font-size: 0.9rem; margin: 3px 0;">6分：负责单一业务线（占营收30%-79%）+ 参与核心决策</p>
                    <p style="font-size: 0.9rem; margin: 3px 0;">2分：仅参与基础执行（占业务工作量＜30%）</p>
                    <p style="font-size: 0.9rem; margin: 3px 0;">1分：无运营参与</p>
                </div>
                
                <div>
                    <h6 style="color: #6a11cb; margin-bottom: 5px;">资源评分：</h6>
                    <p style="font-size: 0.9rem; margin: 3px 0;">10分：独家资源（带来营收≥50%）+ 合作排他性（≥2年）</p>
                    <p style="font-size: 0.9rem; margin: 3px 0;">5分：普通资源（带来营收10%-49%）/ 非排他合作资源</p>
                    <p style="font-size: 0.9rem; margin: 3px 0;">2分：资源无实际营收贡献（仅人脉/信息）</p>
                    <p style="font-size: 0.9rem; margin: 3px 0;">1分：无资源支持</p>
                </div>
            </div>
            
            <p style="font-size: 0.9rem; color: #64748b; margin-top: 15px;">
                请根据股东的实际贡献调整评分，确保评分客观公正。
            </p>
        `;
        
        const contentElement = document.getElementById('scoringGuideContent');
        if (contentElement) {
            contentElement.innerHTML = guideContent;
        }
        
        const modalElement = document.getElementById('scoringGuideModal');
        if (modalElement) {
            modalElement.style.display = 'flex';
        }
    } catch (error) {
        console.error('显示评分指南时出错:', error);
    }
}

// 关闭模态框
function closeModal() {
    const modalElement = document.getElementById('scoringGuideModal');
    if (modalElement) {
        modalElement.style.display = 'none';
    }
}

// 点击模态框外部关闭
window.onclick = function(event) {
    const modal = document.getElementById('scoringGuideModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}

// ==================== 股权计算功能 ====================

// 计算股权分配
function calculateEquity() {
    console.log('开始计算股权...');
    
    try {
        const weights = appData.company.weights;
        
        // 计算每个股东的总得分
        appData.shareholders.forEach(shareholder => {
            shareholder.totalScore = 
                (shareholder.scores.capital || 0) * weights.capital +
                (shareholder.scores.tech || 0) * weights.tech +
                (shareholder.scores.operation || 0) * weights.operation +
                (shareholder.scores.resource || 0) * weights.resource;
        });
        
        // 计算总得分
        const totalScore = appData.shareholders.reduce((sum, s) => sum + s.totalScore, 0);
        
        // 计算股权百分比
        appData.shareholders.forEach((shareholder, index) => {
            if (totalScore > 0) {
                shareholder.equityPercentage = (shareholder.totalScore / totalScore * 100);
            } else {
                shareholder.equityPercentage = 0;
            }
            
            // 更新表格中的显示
            updateScoreCell(index);
        });
        
        // 显示股权分配结果
        displayEquityResults();
        updateEquityTable();
        
        console.log('股权计算完成');
    } catch (error) {
        console.error('计算股权时出错:', error);
        alert('计算股权失败：' + error.message);
    }
}

// 显示股权分配结果（柱状图）
function displayEquityResults() {
    try {
        const canvas = document.getElementById('equityChart');
        if (!canvas) {
            console.log('图表canvas元素未找到，跳过图表初始化');
            return;
        }
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            console.error('无法获取canvas上下文');
            return;
        }
        
        // 检查是否有股东数据
        if (!appData.shareholders || appData.shareholders.length === 0) {
            console.log('没有股东数据，不显示图表');
            return;
        }
        
        // 准备数据
        const shareholderNames = appData.shareholders.map(s => s.name);
        const capitalPercentages = appData.shareholders.map(s => s.capitalPercentage || 0);
        const equityPercentages = appData.shareholders.map(s => s.equityPercentage || 0);
        
        // 检查数据是否有效
        if (shareholderNames.length === 0 || capitalPercentages.length === 0) {
            console.log('数据无效，不显示图表');
            return;
        }
        
        // 如果已存在图表，销毁它
        if (equityChart) {
            equityChart.destroy();
        }
        
        // 创建柱状图
        equityChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: shareholderNames,
                datasets: [
                    {
                        label: '实际出资占比',
                        data: capitalPercentages,
                        backgroundColor: '#4A90E2',
                        borderColor: '#4A90E2',
                        borderWidth: 1,
                        barPercentage: 0.4,
                    },
                    {
                        label: '初始股权分配',
                        data: equityPercentages,
                        backgroundColor: '#50E3C2',
                        borderColor: '#50E3C2',
                        borderWidth: 1,
                        barPercentage: 0.4,
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            font: {
                                size: window.innerWidth < 768 ? 10 : 12
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            font: {
                                size: window.innerWidth < 768 ? 10 : 12
                            }
                        }
                    },
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            },
                            font: {
                                size: window.innerWidth < 768 ? 10 : 12
                            }
                        }
                    }
                }
            }
        });
        
        console.log('图表已成功初始化');
    } catch (error) {
        console.error('创建图表时出错:', error);
    }
}

// 更新评分单元格
function updateScoreCell(index) {
    try {
        const shareholder = appData.shareholders[index];
        if (!shareholder) return;
        
        const totalScoreCell = document.getElementById(`total-score-${index}`);
        const equityCell = document.getElementById(`equity-${index}`);
        
        if (totalScoreCell) {
            totalScoreCell.textContent = shareholder.totalScore.toFixed(2);
        }
        
        if (equityCell) {
            equityCell.innerHTML = `<strong>${shareholder.equityPercentage.toFixed(2)}%</strong>`;
        }
    } catch (error) {
        console.error('更新评分单元格时出错:', error);
    }
}

// 更新股权分配表格
function updateEquityTable() {
    try {
        const tbody = document.getElementById('equity-table-body');
        if (!tbody) {
            console.error('股权分配表格tbody元素未找到');
            return;
        }
        
        let html = '';
        appData.shareholders.forEach(shareholder => {
            const difference = shareholder.equityPercentage - shareholder.capitalPercentage;
            const differenceClass = difference > 0 ? 'status-success' : (difference < 0 ? 'status-error' : '');
            const differenceSymbol = difference > 0 ? '+' : '';
            
            html += `
                <tr>
                    <td><strong>${shareholder.name}</strong><br><small>${shareholder.type}</small></td>
                    <td>${shareholder.capitalPercentage.toFixed(2)}%</td>
                    <td><strong>${shareholder.equityPercentage.toFixed(2)}%</strong></td>
                    <td class="${differenceClass}">${differenceSymbol}${difference.toFixed(2)}%</td>
                </tr>
            `;
        });
        
        tbody.innerHTML = html;
    } catch (error) {
        console.error('更新股权分配表格时出错:', error);
    }
}

// ==================== 数据管理功能 ====================

// 保存数据到本地存储
function saveData() {
    try {
        localStorage.setItem('equityDesignSimpleData', JSON.stringify(appData));
        alert('数据已成功保存到本地！');
        return true;
    } catch (error) {
        alert('保存数据时出错：' + error.message);
        return false;
    }
}

// 从本地存储加载数据
function loadSavedData() {
    try {
        const savedData = localStorage.getItem('equityDesignSimpleData');
        if (savedData) {
            const parsedData = JSON.parse(savedData);
            
            // 合并数据，保留默认值以防数据结构变化
            appData = {
                ...appData,
                ...parsedData,
                company: {
                    ...appData.company,
                    ...parsedData.company
                }
            };
            
            console.log('已加载保存的数据');
        }
    } catch (error) {
        console.log('加载保存数据时出错，使用默认数据：', error);
    }
}

// 重置数据
function resetData() {
    if (confirm('确定要重置所有数据吗？这将清除所有输入和计算。')) {
        appData = {
            company: {
                industry: '科技型',
                registeredCapital: 100,
                weights: { capital: 0.30, tech: 0.35, operation: 0.20, resource: 0.15 }
            },
            shareholders: [
                {
                    id: 1,
                    name: 'A',
                    type: '创始人',
                    capitalInvestment: 60,
                    capitalPercentage: 60,
                    scores: { capital: 0, tech: 1, operation: 6, resource: 5 },
                    totalScore: 0,
                    equityPercentage: 0
                },
                {
                    id: 2,
                    name: 'B',
                    type: '联合创始人',
                    capitalInvestment: 20,
                    capitalPercentage: 20,
                    scores: { capital: 0, tech: 2, operation: 3, resource: 1 },
                    totalScore: 0,
                    equityPercentage: 0
                },
                {
                    id: 3,
                    name: 'C',
                    type: '联合创始人',
                    capitalInvestment: 20,
                    capitalPercentage: 20,
                    scores: { capital: 0, tech: 1, operation: 2, resource: 1 },
                    totalScore: 0,
                    equityPercentage: 0
                }
            ],
            industryWeights: appData.industryWeights
        };
        
        initPage();
        calculateEquity();
        alert('数据已重置为初始状态！');
    }
}

// ==================== 导出功能 ====================

// 导出到Excel
function exportToExcel() {
    try {
        // 检查XLSX库是否已加载
        if (typeof XLSX === 'undefined') {
            alert('Excel导出库加载失败，请刷新页面后重试。');
            return;
        }
        
        // 创建工作簿
        const wb = XLSX.utils.book_new();
        
        // 创建工作表数据
        const wsData = [];
        
        // 添加标题
        wsData.push(['股权设计助手 - 简化模式计算结果']);
        wsData.push(['生成时间：', new Date().toLocaleString()]);
        wsData.push([]);
        
        // 企业画像
        wsData.push(['一、企业画像']);
        wsData.push(['企业行业类型：', appData.company.industry]);
        wsData.push(['注册资本总额（万元）：', appData.company.registeredCapital]);
        wsData.push([]);
        wsData.push(['行业权重']);
        wsData.push(['资金权重', '技术权重', '运营权重', '资源权重', '权重总和']);
        wsData.push([
            appData.company.weights.capital,
            appData.company.weights.tech,
            appData.company.weights.operation,
            appData.company.weights.resource,
            appData.company.weights.capital + appData.company.weights.tech + 
            appData.company.weights.operation + appData.company.weights.resource
        ]);
        wsData.push([]);
        
        // 股东画像
        wsData.push(['二、股东画像']);
        wsData.push(['股东姓名', '股东类型', '货币出资额（万元）', '实际出资占比']);
        appData.shareholders.forEach(shareholder => {
            wsData.push([
                shareholder.name,
                shareholder.type,
                shareholder.capitalInvestment,
                `${shareholder.capitalPercentage.toFixed(2)}%`
            ]);
        });
        
        // 计算出资总额
        const totalInvestment = appData.shareholders.reduce((sum, s) => sum + s.capitalInvestment, 0);
        const percentage = appData.company.registeredCapital > 0 
            ? (totalInvestment / appData.company.registeredCapital * 100).toFixed(2)
            : '0.00';
        wsData.push(['出资总额', '', totalInvestment, `${percentage}%`]);
        wsData.push([]);
        
        // 贡献评分
        wsData.push(['三、贡献评分（1-10分）']);
        wsData.push(['股东姓名', '资金评分', '技术评分', '运营评分', '资源评分', '贡献总得分', '初始股权分配']);
        appData.shareholders.forEach(shareholder => {
            wsData.push([
                shareholder.name,
                parseFloat(shareholder.scores.capital).toFixed(2),
                shareholder.scores.tech,
                shareholder.scores.operation,
                shareholder.scores.resource,
                shareholder.totalScore.toFixed(2),
                `${shareholder.equityPercentage.toFixed(2)}%`
            ]);
        });
        wsData.push([]);
        
        // 股权分配结果
        wsData.push(['四、股权分配结果']);
        wsData.push(['股东姓名', '股权比例', '股东类型']);
        appData.shareholders.forEach(shareholder => {
            wsData.push([
                shareholder.name,
                `${shareholder.equityPercentage.toFixed(2)}%`,
                shareholder.type
            ]);
        });
        wsData.push([]);
        wsData.push(['注：初始股权分配，也适用于一般企业评估实际分红权，进而避免散伙发生。（工商股权≠分红股权）']);
        
        // 创建工作表
        const ws = XLSX.utils.aoa_to_sheet(wsData);
        
        // 设置列宽
        const wscols = [
            { wch: 15 }, // A列
            { wch: 15 }, // B列
            { wch: 15 }, // C列
            { wch: 15 }, // D列
            { wch: 15 }, // E列
            { wch: 15 }, // F列
            { wch: 15 }, // G列
        ];
        ws['!cols'] = wscols;
        
        // 添加工作表到工作簿
        XLSX.utils.book_append_sheet(wb, ws, '股权设计结果');
        
        // 生成Excel文件并下载
        const fileName = `股权设计结果_${appData.company.industry}_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(wb, fileName);
        
        alert(`数据已成功导出为 ${fileName}`);
    } catch (error) {
        alert('导出Excel时出错：' + error.message);
    }
}

// 下载详细报告
function downloadReport() {
    let reportContent = '============================================\n';
    reportContent += '           股权设计助手 - 简化模式\n';
    reportContent += '           股权分配详细报告\n';
    reportContent += '============================================\n\n';
    
    reportContent += `生成时间：${new Date().toLocaleString()}\n\n`;
    
    reportContent += '一、企业基本信息\n';
    reportContent += `   企业行业类型：${appData.company.industry}\n`;
    reportContent += `   注册资本总额：${appData.company.registeredCapital}万元\n\n`;
    
    reportContent += '二、行业权重设置\n';
    reportContent += `   资金权重：${(appData.company.weights.capital * 100).toFixed(1)}%\n`;
    reportContent += `   技术权重：${(appData.company.weights.tech * 100).toFixed(1)}%\n`;
    reportContent += `   运营权重：${(appData.company.weights.operation * 100).toFixed(1)}%\n`;
    reportContent += `   资源权重：${(appData.company.weights.resource * 100).toFixed(1)}%\n`;
    reportContent += `   权重总和：${((appData.company.weights.capital + appData.company.weights.tech + 
                     appData.company.weights.operation + appData.company.weights.resource) * 100).toFixed(1)}%\n\n`;
    
    reportContent += '三、股东出资情况\n';
    reportContent += '   姓名     类型         出资额(万元)   出资占比\n';
    reportContent += '   --------------------------------------------\n';
    appData.shareholders.forEach(shareholder => {
        reportContent += `   ${shareholder.name.padEnd(6)} ${shareholder.type.padEnd(10)} ${shareholder.capitalInvestment.toString().padEnd(12)} ${shareholder.capitalPercentage.toFixed(2)}%\n`;
    });
    
    const totalInvestment = appData.shareholders.reduce((sum, s) => sum + s.capitalInvestment, 0);
    const percentage = appData.company.registeredCapital > 0 
        ? (totalInvestment / appData.company.registeredCapital * 100).toFixed(2)
        : '0.00';
    reportContent += `   出资总额：${totalInvestment}万元（占注册资本${percentage}%）\n\n`;
    
    reportContent += '四、股东贡献评分\n';
    reportContent += '   姓名     资金评分  技术评分  运营评分  资源评分  总得分\n';
    reportContent += '   ------------------------------------------------------\n';
    appData.shareholders.forEach(shareholder => {
        reportContent += `   ${shareholder.name.padEnd(6)} ${parseFloat(shareholder.scores.capital).toFixed(2).padEnd(8)} ${shareholder.scores.tech.toString().padEnd(8)} ${shareholder.scores.operation.toString().padEnd(8)} ${shareholder.scores.resource.toString().padEnd(8)} ${shareholder.totalScore.toFixed(2)}\n`;
    });
    reportContent += '\n';
    
    reportContent += '五、股权分配结果\n';
    reportContent += '   姓名     股权比例   股东类型\n';
    reportContent += '   ---------------------------------\n';
    appData.shareholders.forEach(shareholder => {
        reportContent += `   ${shareholder.name.padEnd(6)} ${shareholder.equityPercentage.toFixed(2).padEnd(8)}% ${shareholder.type}\n`;
    });
    reportContent += '\n';
    
    reportContent += '六、重要说明\n';
    reportContent += '   1. 初始股权分配基于贡献度量化计算\n';
    reportContent += '   2. 也适用于一般企业评估实际分红权\n';
    reportContent += '   3. 工商股权≠分红股权\n';
    reportContent += '   4. 本结果仅供参考，建议咨询专业律师\n\n';
    
    reportContent += '============================================\n';
    reportContent += '               报告结束\n';
    reportContent += '============================================\n';
    
    // 创建Blob对象并下载
    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `股权设计报告_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    alert('详细报告已下载！');
}

// 打印结果
function printResults() {
    window.print();
}

// ==================== 辅助功能 ====================

// 绑定键盘快捷键
function bindKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        // Ctrl+S 保存
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            saveData();
        }
        
        // Ctrl+E 导出Excel
        if (e.ctrlKey && e.key === 'e') {
            e.preventDefault();
            exportToExcel();
        }
        
        // Ctrl+R 重新计算
        if (e.ctrlKey && e.key === 'r') {
            e.preventDefault();
            calculateEquity();
        }
        
        // Ctrl+D 重置
        if (e.ctrlKey && e.key === 'd') {
            e.preventDefault();
            resetData();
        }
    });
}

// 显示帮助
function showHelp() {
    const helpText = `
    ===== 股权设计助手（简化模式）使用帮助 =====
    
    1. 企业画像
       - 选择企业行业类型，系统会自动加载行业权重
       - 输入注册资本总额
       - 可以微调行业权重（默认权重基于行业特性）
    
    2. 股东画像
       - 添加/删除股东
       - 设置股东类型和出资额
       - 系统自动计算出资占比
    
    3. 贡献评分
       - 资金评分：根据出资比例计算，可手动调整
       - 技术、运营、资源评分：根据实际贡献手动输入（1-10分）
       - 点击"指南"查看详细评分标准
    
    4. 股权分配
       - 系统根据贡献评分和权重自动计算股权比例
       - 柱状图直观展示实际出资占比与股权分配的差异
       - 可以随时调整参数重新计算
    
    5. 数据管理
       - 保存数据：将当前数据保存到浏览器
       - 导出Excel：将结果导出为Excel文件
       - 下载报告：生成详细文本报告
       - 重置：恢复初始数据
    
    快捷键：
      Ctrl+S：保存数据
      Ctrl+E：导出Excel
      Ctrl+R：重新计算
      Ctrl+D：重置数据
    `;
    
    alert(helpText);
}

// 显示反馈
function showFeedback() {
    alert('感谢您的反馈！请将建议发送至：feedback@equity-design.com\n\n我们将在后续版本中不断改进！');
}

// 响应式调整
function adjustForMobile() {
    // 自动调整图表大小
    if (window.innerWidth < 768 && equityChart) {
        setTimeout(function() {
            if (equityChart) {
                equityChart.resize();
            }
        }, 100);
    }
}

// 监听窗口大小变化
window.addEventListener('resize', function() {
    adjustForMobile();
});

// 页面完全加载后的初始化
window.addEventListener('load', function() {
    // 确保所有元素都已加载
    setTimeout(function() {
        if (typeof calculateEquity === 'function') {
            calculateEquity();
        }
    }, 500);
});