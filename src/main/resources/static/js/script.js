// IT岗位求职记录系统前端脚本
// 初始化页面
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    initFilterComponents();
    // 从URL查询参数恢复筛选条件
    restoreFiltersFromUrl();
    // 显示筛选结果通知
    showFilterResultsCount();
});

// 设置事件监听器
function setupEventListeners() {
    // 重置筛选按钮点击
    const resetBtn = document.getElementById('resetFilterBtn');
    if (resetBtn) {
        resetBtn.removeEventListener('click', resetFilters);
        resetBtn.addEventListener('click', resetFilters);
    }
    
    // 添加条件组按钮 - 使用更健壮的选择和绑定方式
    const addConditionGroupBtn = document.querySelector('.add-condition-group-btn');
    if (addConditionGroupBtn) {
        addConditionGroupBtn.removeEventListener('click', addConditionGroup);
        addConditionGroupBtn.addEventListener('click', addConditionGroup);
    }
    
    // 为所有添加筛选条件按钮绑定事件
    document.querySelectorAll('.add-filter-btn').forEach(button => {
        button.removeEventListener('click', addFilter);
        button.addEventListener('click', function() {
            addFilter(this);
        });
    });
    
    // 为所有删除筛选条件按钮绑定事件
    document.querySelectorAll('.remove-filter-btn').forEach(button => {
        button.removeEventListener('click', removeFilter);
        button.addEventListener('click', function() {
            removeFilter(this);
        });
    });
    
    // 检查并显示通知
    checkForNotifications();
}

// 初始化筛选组件
function initFilterComponents() {
    // 为所有字段选择器添加事件监听
    document.querySelectorAll('.field-select').forEach(select => {
        select.addEventListener('change', updateFilterInputType);
    });
    
    // 为所有操作符选择器添加事件监听
    document.querySelectorAll('.operator-select').forEach(select => {
        select.addEventListener('change', updateFilterInputType);
    });
    
    // 初始化第一个筛选条件的输入类型
    const firstFieldSelect = document.querySelector('.field-select');
    if (firstFieldSelect) {
        updateFilterInputType.call(firstFieldSelect);
    }
}

// 添加新的筛选条件
function addFilter(button) {
    const filterGroup = button.closest('.filter-group');
    const filterRows = filterGroup.querySelectorAll('.filter-row');
    const newIndex = filterRows.length + 1;
    
    // 创建新的筛选行
    const newFilterRow = document.createElement('div');
    newFilterRow.className = 'filter-row';
    newFilterRow.innerHTML = `
        <div class="filter-field">
            <select class="field-select" name="field${newIndex}">
                <option value="companyName">企业名</option>
                <option value="jobTitle">岗位名称</option>
                <option value="location">工作地点</option>
                <option value="salaryRange">薪资范围</option>
                <option value="applicationStatus">申请状态</option>
            </select>
        </div>
        <div class="filter-operator">
            <select class="operator-select" name="operator${newIndex}">
                <option value="contains">包含</option>
                <option value="equals">等于</option>
                <option value="range">范围</option>
            </select>
        </div>
        <div class="filter-value">
            <input type="text" class="value-input" name="value${newIndex}" placeholder="输入值">
            <!-- 薪资范围输入框（默认隐藏） -->
            <div class="salary-range-input" style="display: none;">
                <input type="number" class="range-min" name="rangeMin${newIndex}" placeholder="最低">
                <span>-</span>
                <input type="number" class="range-max" name="rangeMax${newIndex}" placeholder="最高">
            </div>
            <!-- 申请状态选择框（默认隐藏） -->
            <select class="status-select" name="status${newIndex}" style="display: none;">
                <option value="">全部</option>
                <option value="已投递">已投递</option>
                <option value="面试中">面试中</option>
                <option value="已通过">已通过</option>
                <option value="已拒绝">已拒绝</option>
                <option value="未投递">未投递</option>
            </select>
        </div>
        <div class="filter-actions">
            <button type="button" class="add-filter-btn" onclick="addFilter(this)">+</button>
            <button type="button" class="remove-filter-btn" onclick="removeFilter(this)">-</button>
        </div>
    `;
    
    // 将新行添加到筛选组
    filterGroup.appendChild(newFilterRow);
    
    // 为新添加的选择器添加事件监听
    const newFieldSelect = newFilterRow.querySelector('.field-select');
    const newOperatorSelect = newFilterRow.querySelector('.operator-select');
    const newAddButton = newFilterRow.querySelector('.add-filter-btn');
    const newRemoveButton = newFilterRow.querySelector('.remove-filter-btn');
    
    newFieldSelect.addEventListener('change', updateFilterInputType);
    newOperatorSelect.addEventListener('change', updateFilterInputType);
    
    // 为新添加的按钮绑定事件
    newAddButton.addEventListener('click', function() {
        addFilter(this);
    });
    
    newRemoveButton.addEventListener('click', function() {
        removeFilter(this);
    });
    
    // 更新按钮状态
    updateFilterButtons(filterGroup);
    
    // 初始化新筛选条件的输入类型
    updateFilterInputType.call(newFieldSelect);
}

// 删除筛选条件
function removeFilter(button) {
    const filterGroup = button.closest('.filter-group');
    const filterRow = button.closest('.filter-row');
    const filterRows = filterGroup.querySelectorAll('.filter-row');
    
    // 确保至少保留一个筛选条件
    if (filterRows.length > 1) {
        filterRow.remove();
        // 重新编号所有筛选条件
        renumberFilters(filterGroup);
        // 更新按钮状态
        updateFilterButtons(filterGroup);
    }
}

// 添加条件组
function addConditionGroup() {
    const filterContainer = document.querySelector('.filter-container');
    const existingGroups = filterContainer.querySelectorAll('.filter-group');
    const newGroupIndex = existingGroups.length + 1;
    
    // 创建新的条件组
    const newConditionGroup = document.createElement('div');
    newConditionGroup.className = 'filter-group';
    newConditionGroup.id = `filterGroup${newGroupIndex}`;
    
    // 添加条件组标题
    const groupHeader = document.createElement('div');
    groupHeader.className = 'condition-group-header';
    groupHeader.textContent = `条件组 ${newGroupIndex}`;
    newConditionGroup.appendChild(groupHeader);
    
    // 添加默认筛选条件
    const defaultFilterRow = document.createElement('div');
    defaultFilterRow.className = 'filter-row';
    defaultFilterRow.innerHTML = `
        <div class="filter-field">
            <select class="field-select" name="field${newGroupIndex}_1">
                <option value="companyName">企业名</option>
                <option value="jobTitle">岗位名称</option>
                <option value="location">工作地点</option>
                <option value="salaryRange">薪资范围</option>
                <option value="applicationStatus">申请状态</option>
            </select>
        </div>
        <div class="filter-operator">
            <select class="operator-select" name="operator${newGroupIndex}_1">
                <option value="contains">包含</option>
                <option value="equals">等于</option>
                <option value="range">范围</option>
            </select>
        </div>
        <div class="filter-value">
            <input type="text" class="value-input" name="value${newGroupIndex}_1" placeholder="输入值">
            <!-- 薪资范围输入框（默认隐藏） -->
            <div class="salary-range-input" style="display: none;">
                <input type="number" class="range-min" name="rangeMin${newGroupIndex}_1" placeholder="最低">
                <span>-</span>
                <input type="number" class="range-max" name="rangeMax${newGroupIndex}_1" placeholder="最高">
            </div>
            <!-- 申请状态选择框（默认隐藏） -->
            <select class="status-select" name="status${newGroupIndex}_1" style="display: none;">
                <option value="">全部</option>
                <option value="已投递">已投递</option>
                <option value="面试中">面试中</option>
                <option value="已通过">已通过</option>
                <option value="已拒绝">已拒绝</option>
                <option value="未投递">未投递</option>
            </select>
        </div>
        <div class="filter-actions">
            <button type="button" class="add-filter-btn" onclick="addFilter(this)">+</button>
            <button type="button" class="remove-filter-btn" onclick="removeFilter(this)" disabled>-</button>
        </div>
    `;
    
    newConditionGroup.appendChild(defaultFilterRow);
    filterContainer.appendChild(newConditionGroup);
    
    // 为新添加的选择器添加事件监听
    const newFieldSelect = defaultFilterRow.querySelector('.field-select');
    const newOperatorSelect = defaultFilterRow.querySelector('.operator-select');
    const newAddButton = defaultFilterRow.querySelector('.add-filter-btn');
    const newRemoveButton = defaultFilterRow.querySelector('.remove-filter-btn');
    
    newFieldSelect.addEventListener('change', updateFilterInputType);
    newOperatorSelect.addEventListener('change', updateFilterInputType);
    
    // 为新添加的按钮绑定事件
    newAddButton.addEventListener('click', function() {
        addFilter(this);
    });
    
    newRemoveButton.addEventListener('click', function() {
        removeFilter(this);
    });
    
    // 初始化新筛选条件的输入类型
    updateFilterInputType.call(newFieldSelect);
}

// 根据字段类型和操作符更新输入控件类型
function updateFilterInputType() {
    const filterRow = this.closest('.filter-row');
    const fieldSelect = filterRow.querySelector('.field-select');
    const operatorSelect = filterRow.querySelector('.operator-select');
    const valueInput = filterRow.querySelector('.value-input');
    const salaryRangeInput = filterRow.querySelector('.salary-range-input');
    const statusSelect = filterRow.querySelector('.status-select');
    
    const field = fieldSelect.value;
    const operator = operatorSelect.value;
    
    // 隐藏所有输入控件
    valueInput.style.display = 'none';
    salaryRangeInput.style.display = 'none';
    statusSelect.style.display = 'none';
    
    // 根据字段和操作符显示相应的输入控件
    if (field === 'salaryRange' && operator === 'range') {
        salaryRangeInput.style.display = 'flex';
    } else if (field === 'applicationStatus') {
        // 对于申请状态，强制使用equals操作符
        operatorSelect.value = 'equals';
        operatorSelect.disabled = true;
        statusSelect.style.display = 'block';
    } else {
        // 对于其他字段
        operatorSelect.disabled = false;
        valueInput.style.display = 'block';
        
        // 根据字段设置占位符
        if (field === 'companyName') {
            valueInput.placeholder = '企业名称';
        } else if (field === 'jobTitle') {
            valueInput.placeholder = '岗位名称';
        } else if (field === 'location') {
            valueInput.placeholder = '工作地点';
        }
    }
}

// 重新编号筛选条件
function renumberFilters(filterGroup) {
    const filterRows = filterGroup.querySelectorAll('.filter-row');
    const groupId = filterGroup.id;
    const groupIndex = groupId.includes('_') ? groupId.split('_')[1] : 1;
    
    filterRows.forEach((row, index) => {
        const newIndex = index + 1;
        const baseName = groupId.includes('_') ? `${groupIndex}_${newIndex}` : newIndex;
        
        // 更新字段选择器名称
        const fieldSelect = row.querySelector('.field-select');
        fieldSelect.name = `field${baseName}`;
        
        // 更新操作符选择器名称
        const operatorSelect = row.querySelector('.operator-select');
        operatorSelect.name = `operator${baseName}`;
        
        // 更新值输入框名称
        const valueInput = row.querySelector('.value-input');
        valueInput.name = `value${baseName}`;
        
        // 更新薪资范围输入框名称
        const rangeMin = row.querySelector('.range-min');
        const rangeMax = row.querySelector('.range-max');
        if (rangeMin && rangeMax) {
            rangeMin.name = `rangeMin${baseName}`;
            rangeMax.name = `rangeMax${baseName}`;
        }
        
        // 更新状态选择器名称
        const statusSelect = row.querySelector('.status-select');
        if (statusSelect) {
            statusSelect.name = `status${baseName}`;
        }
    });
}

// 更新筛选按钮状态
function updateFilterButtons(filterGroup) {
    const filterRows = filterGroup.querySelectorAll('.filter-row');
    const removeButtons = filterGroup.querySelectorAll('.remove-filter-btn');
    
    removeButtons.forEach(button => {
        button.disabled = filterRows.length <= 1;
    });
}

// 重置筛选条件
function resetFilters() {
    const filterContainer = document.querySelector('.filter-container');
    
    // 移除所有条件组，只保留第一个
    const allGroups = filterContainer.querySelectorAll('.filter-group');
    allGroups.forEach((group, index) => {
        if (index > 0) {
            group.remove();
        }
    });
    
    // 重置第一个条件组
    const firstGroup = allGroups[0];
    if (firstGroup) {
        // 移除除第一个筛选条件外的所有条件
        const allFilters = firstGroup.querySelectorAll('.filter-row');
        allFilters.forEach((filter, index) => {
            if (index > 0) {
                filter.remove();
            }
        });
        
        // 重置第一个筛选条件
        const firstFilter = allFilters[0];
        if (firstFilter) {
            // 重置字段选择
            const fieldSelect = firstFilter.querySelector('.field-select');
            fieldSelect.value = 'companyName';
            
            // 重置操作符选择
            const operatorSelect = firstFilter.querySelector('.operator-select');
            operatorSelect.value = 'contains';
            operatorSelect.disabled = false;
            
            // 重置值输入框
            const valueInput = firstFilter.querySelector('.value-input');
            valueInput.value = '';
            
            // 重置薪资范围输入框
            const rangeMin = firstFilter.querySelector('.range-min');
            const rangeMax = firstFilter.querySelector('.range-max');
            if (rangeMin && rangeMax) {
                rangeMin.value = '';
                rangeMax.value = '';
            }
            
            // 重置状态选择器
            const statusSelect = firstFilter.querySelector('.status-select');
            if (statusSelect) {
                statusSelect.value = '';
            }
            
            // 更新按钮状态
            const removeButton = firstFilter.querySelector('.remove-filter-btn');
            removeButton.disabled = true;
            
            // 重新初始化输入类型
            updateFilterInputType.call(fieldSelect);
        }
    }
}

// 从URL查询参数恢复筛选条件
function restoreFiltersFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    
    // 如果URL中没有查询参数，则不执行恢复操作
    if (urlParams.size === 0) {
        return;
    }
    
    const filterContainer = document.querySelector('.filter-container');
    let firstGroup = filterContainer.querySelector('.filter-group');
    
    // 收集所有field参数
    const fieldParams = [];
    urlParams.forEach((value, key) => {
        if (key.startsWith('field')) {
            fieldParams.push(key);
        }
    });
    
    // 如果没有field参数，则不执行恢复操作
    if (fieldParams.length === 0) {
        return;
    }
    
    // 按照索引排序参数
    fieldParams.sort((a, b) => {
        const numA = parseInt(a.replace(/\D/g, '')) || 0;
        const numB = parseInt(b.replace(/\D/g, '')) || 0;
        return numA - numB;
    });
    
    // 移除第一个筛选条件组的默认内容（只保留容器）
    if (firstGroup) {
        const filterRows = firstGroup.querySelectorAll('.filter-row');
        filterRows.forEach(row => row.remove());
    }
    
    // 处理每个筛选条件
    fieldParams.forEach((fieldParam, index) => {
        const fieldIndex = fieldParam.replace('field', '');
        const field = urlParams.get(fieldParam);
        const operator = urlParams.get(`operator${fieldIndex}`) || 'contains';
        
        // 确定当前要使用的条件组
        let currentGroup;
        if (fieldIndex.includes('_')) {
            // 多组条件的情况
            const groupIndex = fieldIndex.split('_')[0];
            currentGroup = document.getElementById(`filterGroup${groupIndex}`);
            if (!currentGroup) {
                // 如果条件组不存在，则创建新的条件组
                currentGroup = createNewConditionGroup(groupIndex);
            }
        } else {
            // 单组条件的情况
            currentGroup = firstGroup;
        }
        
        // 创建新的筛选行
        const newFilterRow = document.createElement('div');
        newFilterRow.className = 'filter-row';
        
        // 构建基本HTML结构
        let html = `
            <div class="filter-field">
                <select class="field-select" name="${fieldParam}">
                    <option value="companyName">企业名</option>
                    <option value="jobTitle">岗位名称</option>
                    <option value="location">工作地点</option>
                    <option value="salaryRange">薪资范围</option>
                    <option value="applicationStatus">申请状态</option>
                </select>
            </div>
            <div class="filter-operator">
                <select class="operator-select" name="operator${fieldIndex}">
                    <option value="contains">包含</option>
                    <option value="equals">等于</option>
                    <option value="range">范围</option>
                </select>
            </div>
            <div class="filter-value">
                <input type="text" class="value-input" name="value${fieldIndex}" placeholder="输入值">
                <!-- 薪资范围输入框（默认隐藏） -->
                <div class="salary-range-input" style="display: none;">
                    <input type="number" class="range-min" name="rangeMin${fieldIndex}" placeholder="最低">
                    <span>-</span>
                    <input type="number" class="range-max" name="rangeMax${fieldIndex}" placeholder="最高">
                </div>
                <!-- 申请状态选择框（默认隐藏） -->
                <select class="status-select" name="status${fieldIndex}" style="display: none;">
                    <option value="">全部</option>
                    <option value="已投递">已投递</option>
                    <option value="面试中">面试中</option>
                    <option value="已通过">已通过</option>
                    <option value="已拒绝">已拒绝</option>
                    <option value="未投递">未投递</option>
                </select>
            </div>
            <div class="filter-actions">
                <button type="button" class="add-filter-btn">+</button>
                <button type="button" class="remove-filter-btn">-</button>
            </div>
        `;
        
        newFilterRow.innerHTML = html;
        currentGroup.appendChild(newFilterRow);
        
        // 设置字段值
        const fieldSelect = newFilterRow.querySelector('.field-select');
        fieldSelect.value = field;
        
        // 设置操作符值
        const operatorSelect = newFilterRow.querySelector('.operator-select');
        operatorSelect.value = operator;
        
        // 根据字段类型设置相应的值
        if (field === 'salaryRange' && operator === 'range') {
            const rangeMin = newFilterRow.querySelector('.range-min');
            const rangeMax = newFilterRow.querySelector('.range-max');
            rangeMin.value = urlParams.get(`rangeMin${fieldIndex}`) || '';
            rangeMax.value = urlParams.get(`rangeMax${fieldIndex}`) || '';
        } else if (field === 'applicationStatus') {
            const statusSelect = newFilterRow.querySelector('.status-select');
            statusSelect.value = urlParams.get(`status${fieldIndex}`) || '';
        } else {
            const valueInput = newFilterRow.querySelector('.value-input');
            valueInput.value = urlParams.get(`value${fieldIndex}`) || '';
        }
        
        // 为新添加的元素绑定事件
        fieldSelect.addEventListener('change', updateFilterInputType);
        operatorSelect.addEventListener('change', updateFilterInputType);
        
        const addButton = newFilterRow.querySelector('.add-filter-btn');
        const removeButton = newFilterRow.querySelector('.remove-filter-btn');
        
        addButton.addEventListener('click', function() {
            addFilter(this);
        });
        
        removeButton.addEventListener('click', function() {
            removeFilter(this);
        });
        
        // 更新输入类型显示
        updateFilterInputType.call(fieldSelect);
    });
    
    // 更新所有按钮状态
    document.querySelectorAll('.filter-group').forEach(group => {
        updateFilterButtons(group);
    });
}

// 创建新的条件组
function createNewConditionGroup(groupIndex) {
    const filterContainer = document.querySelector('.filter-container');
    
    // 创建新的条件组
    const newConditionGroup = document.createElement('div');
    newConditionGroup.className = 'filter-group';
    newConditionGroup.id = `filterGroup${groupIndex}`;
    
    // 添加条件组标题
    const groupHeader = document.createElement('div');
    groupHeader.className = 'condition-group-header';
    groupHeader.textContent = `条件组 ${groupIndex}`;
    newConditionGroup.appendChild(groupHeader);
    
    filterContainer.appendChild(newConditionGroup);
    
    return newConditionGroup;
}




// 删除岗位 - 添加更友好的二次确认
function deleteJob(id) {
    if (confirm('⚠️ 确认操作\n\n您确定要删除这个岗位记录吗？\n此操作无法撤销，删除后数据将无法恢复。')) {
        // 使用控制器中定义的GET请求方式
        window.location.href = `/jobs/delete/${id}`;
    }
}

// 显示通知
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // 添加显示动画
    notification.style.opacity = '0';
    notification.style.transform = 'translateX(100%)';
    notification.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    
    document.body.appendChild(notification);
    
    // 触发动画
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    // 3秒后自动关闭
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// 检查并显示页面加载时的通知
function checkForNotifications() {
    const notificationDiv = document.getElementById('notification-data');
    if (notificationDiv) {
        const message = notificationDiv.getAttribute('data-message');
        const type = notificationDiv.getAttribute('data-type');
        if (message && type) {
            showNotification(message, type);
        }
    }
}

// 显示筛选结果数量通知
function showFilterResultsCount() {
    const urlParams = new URLSearchParams(window.location.search);
    
    // 如果URL中有查询参数（说明进行了筛选）
    if (urlParams.size > 0) {
        // 获取表格中的数据行数量
        const jobTableBody = document.getElementById('jobTableBody');
        if (jobTableBody) {
            // 计算数据行数量（排除空消息行）
            const dataRows = jobTableBody.querySelectorAll('tr:not(.empty-message)');
            const rowCount = dataRows.length;
            
            // 显示筛选结果通知
            showNotification(`筛选到 ${rowCount} 条岗位记录`, 'info');
        }
    }
}