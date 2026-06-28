// Database manager for Simple Expense Tracker using localStorage

const DB_KEYS = {
    TRANSACTIONS: 'tracker_transactions',
    BUDGETS: 'tracker_budgets'
};

const DEFAULT_BUDGETS = {
    food: 250,
    shopping: 200,
    utilities: 600,
    travel: 150,
    entertainment: 150,
    other: 200
};

const CATEGORIES = {
    expense: ['Food', 'Shopping', 'Utilities', 'Travel', 'Entertainment', 'Other'],
    income: ['Salary & Income', 'Freelance', 'Investments', 'Other']
};

const DEFAULT_TRANSACTIONS = [
    {
        id: 'tx-1',
        title: 'Monthly Salary',
        amount: 2500.00,
        type: 'income',
        date: '2026-06-01',
        category: 'Salary & Income',
        notes: 'Primary job monthly payout'
    },
    {
        id: 'tx-2',
        title: 'Weekly Grocery Shopping',
        amount: 85.50,
        type: 'expense',
        date: '2026-06-03',
        category: 'Food',
        notes: 'Supermarket supplies'
    },
    {
        id: 'tx-3',
        title: 'Electricity Bill',
        amount: 120.00,
        type: 'expense',
        date: '2026-06-05',
        category: 'Utilities',
        notes: 'Power company monthly bill'
    }
];

// Helper to initialize database if empty
function initDatabase() {
    if (!localStorage.getItem(DB_KEYS.BUDGETS)) {
        localStorage.setItem(DB_KEYS.BUDGETS, JSON.stringify(DEFAULT_BUDGETS));
    }
    if (!localStorage.getItem(DB_KEYS.TRANSACTIONS)) {
        localStorage.setItem(DB_KEYS.TRANSACTIONS, JSON.stringify(DEFAULT_TRANSACTIONS));
    }
}

// Fetch all transactions
function getTransactions() {
    const txs = JSON.parse(localStorage.getItem(DB_KEYS.TRANSACTIONS)) || [];
    return txs.sort((a, b) => new Date(b.date) - new Date(a.date));
}

// Save transactions list
function saveTransactions(transactions) {
    localStorage.setItem(DB_KEYS.TRANSACTIONS, JSON.stringify(transactions));
}

// Add a transaction
function addTransaction(tx) {
    const transactions = getTransactions();
    const newTx = {
        id: 'tx-' + Date.now(),
        title: tx.title,
        amount: parseFloat(tx.amount),
        type: tx.type,
        date: tx.date,
        category: tx.category,
        notes: tx.notes || ''
    };
    transactions.push(newTx);
    saveTransactions(transactions);
}

// Update an existing transaction
function updateTransaction(id, updatedData) {
    const transactions = getTransactions();
    const index = transactions.findIndex(t => t.id === id);
    if (index !== -1) {
        transactions[index] = { ...transactions[index], ...updatedData, amount: parseFloat(updatedData.amount) };
        saveTransactions(transactions);
    }
}

// Delete a transaction
function deleteTransaction(id) {
    let transactions = getTransactions();
    transactions = transactions.filter(t => t.id !== id);
    saveTransactions(transactions);
}

// Fetch budgets
function getBudgets() {
    return JSON.parse(localStorage.getItem(DB_KEYS.BUDGETS)) || DEFAULT_BUDGETS;
}

// Save budgets
function saveBudgets(budgets) {
    localStorage.setItem(DB_KEYS.BUDGETS, JSON.stringify(budgets));
}

// Format Currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

// SVG Icons for types
const ICONS = {
    income: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-food"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>`,
    expense: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-entertainment"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline><polyline points="17 18 23 18 23 12"></polyline></svg>`
};

/* UI Update Functions */
function updateDashboard() {
    const transactions = getTransactions();
    let income = 0, expense = 0, incCount = 0, expCount = 0;

    transactions.forEach(t => {
        if (t.type === 'income') {
            income += t.amount;
            incCount++;
        } else {
            expense += t.amount;
            expCount++;
        }
    });

    document.getElementById('total-balance').textContent = formatCurrency(income - expense);
    document.getElementById('total-income').textContent = formatCurrency(income);
    document.getElementById('total-expense').textContent = formatCurrency(expense);
    document.getElementById('income-count').textContent = `${incCount} Transactions`;
    document.getElementById('expense-count').textContent = `${expCount} Transactions`;

    renderTransactions();
    renderBudgets();
}

function renderTransactions() {
    const list = document.getElementById('transactions-list');
    const transactions = getTransactions();

    if (transactions.length === 0) {
        list.innerHTML = '<div class="empty-state">No transactions yet.</div>';
        return;
    }

    list.innerHTML = transactions.map(tx => `
        <div class="tx-item">
            <div class="tx-info">
                <div class="tx-icon">
                    ${tx.type === 'income' ? ICONS.income : ICONS.expense}
                </div>
                <div class="tx-details">
                    <h4>${tx.title}</h4>
                    <p>${tx.date} • ${tx.category}</p>
                </div>
            </div>
            <div class="tx-amount-group">
                <span class="tx-amount ${tx.type}">${tx.type === 'income' ? '+' : '-'}${formatCurrency(tx.amount)}</span>
                <div class="tx-actions">
                    <button class="action-btn" onclick="editTx('${tx.id}')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                    <button class="action-btn" onclick="removeTx('${tx.id}')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function renderBudgets() {
    const list = document.getElementById('budgets-list');
    const budgets = getBudgets();
    const transactions = getTransactions();
    
    const spent = { food: 0, shopping: 0, utilities: 0, travel: 0, entertainment: 0, other: 0 };
    
    transactions.forEach(t => {
        if (t.type === 'expense') {
            const cat = (t.category || 'Other').toLowerCase();
            if (cat.includes('food')) spent.food += t.amount;
            else if (cat.includes('shopping')) spent.shopping += t.amount;
            else if (cat.includes('utilit')) spent.utilities += t.amount;
            else if (cat.includes('travel')) spent.travel += t.amount;
            else if (cat.includes('entertain')) spent.entertainment += t.amount;
            else spent.other += t.amount;
        }
    });

    const cats = ['food', 'shopping', 'utilities', 'travel', 'entertainment', 'other'];
    list.innerHTML = cats.map(cat => {
        const limit = budgets[cat] || 0;
        const current = spent[cat];
        const pct = limit > 0 ? Math.min(100, (current / limit) * 100) : 0;
        
        return `
            <div class="budget-item">
                <div class="budget-header">
                    <span style="text-transform: capitalize;">${cat}</span>
                    <span class="amount">${formatCurrency(current)} / ${formatCurrency(limit)}</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill bg-${cat}" style="width: ${pct}%"></div>
                </div>
            </div>
        `;
    }).join('');
}

/* Event Listeners & Modal Logic */
let currentTxType = 'expense';

function openModal(id) { document.getElementById(id).classList.add('active'); }
function closeModal(id) { document.getElementById(id).classList.remove('active'); }

// Setup Category Options
function populateCategories(type) {
    const select = document.getElementById('tx-category');
    select.innerHTML = CATEGORIES[type].map(c => `<option value="${c}">${c}</option>`).join('');
}

// Transaction Modal Triggers
document.getElementById('add-transaction-btn').addEventListener('click', () => {
    document.getElementById('transaction-form').reset();
    document.getElementById('tx-id').value = '';
    document.getElementById('modal-title').textContent = 'Add Transaction';
    document.getElementById('tx-date').valueAsDate = new Date();
    setTxType('expense');
    openModal('transaction-modal');
});

// Type Toggles
function setTxType(type) {
    currentTxType = type;
    document.getElementById('toggle-expense').classList.toggle('active', type === 'expense');
    document.getElementById('toggle-income').classList.toggle('active', type === 'income');
    populateCategories(type);
}

document.getElementById('toggle-expense').addEventListener('click', (e) => { e.preventDefault(); setTxType('expense'); });
document.getElementById('toggle-income').addEventListener('click', (e) => { e.preventDefault(); setTxType('income'); });

// Save Transaction
document.getElementById('transaction-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('tx-id').value;
    const txData = {
        title: document.getElementById('tx-title').value,
        amount: document.getElementById('tx-amount').value,
        date: document.getElementById('tx-date').value,
        category: document.getElementById('tx-category').value,
        notes: document.getElementById('tx-notes').value,
        type: currentTxType
    };

    if (id) {
        updateTransaction(id, txData);
    } else {
        addTransaction(txData);
    }

    closeModal('transaction-modal');
    updateDashboard();
});

// Edit & Delete Handlers (Global for inline HTML calls)
window.editTx = function(id) {
    const tx = getTransactions().find(t => t.id === id);
    if (tx) {
        document.getElementById('tx-id').value = tx.id;
        document.getElementById('modal-title').textContent = 'Edit Transaction';
        document.getElementById('tx-title').value = tx.title;
        document.getElementById('tx-amount').value = tx.amount;
        document.getElementById('tx-date').value = tx.date;
        document.getElementById('tx-notes').value = tx.notes;
        setTxType(tx.type);
        setTimeout(() => document.getElementById('tx-category').value = tx.category, 50);
        openModal('transaction-modal');
    }
}

window.removeTx = function(id) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        deleteTransaction(id);
        updateDashboard();
    }
}

// Budget Modal Triggers
document.getElementById('manage-budget-btn').addEventListener('click', () => {
    const budgets = getBudgets();
    const cats = ['food', 'shopping', 'utilities', 'travel', 'entertainment', 'other'];
    const inputsHtml = cats.map(cat => `
        <div class="form-group">
            <label style="text-transform: capitalize;">${cat} Limit</label>
            <input type="number" id="budget-${cat}" value="${budgets[cat]}" min="0" step="1">
        </div>
    `).join('');
    
    document.getElementById('budget-inputs').innerHTML = inputsHtml;
    openModal('budget-modal');
});

document.getElementById('budget-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const cats = ['food', 'shopping', 'utilities', 'travel', 'entertainment', 'other'];
    const newBudgets = {};
    cats.forEach(cat => {
        newBudgets[cat] = parseFloat(document.getElementById(`budget-${cat}`).value) || 0;
    });
    saveBudgets(newBudgets);
    closeModal('budget-modal');
    renderBudgets();
});

// General close buttons
document.querySelectorAll('.close-btn, .cancel-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        closeModal('transaction-modal');
        closeModal('budget-modal');
    });
});

// CSV Export
document.getElementById('export-btn').addEventListener('click', () => {
    const txs = getTransactions();
    if (txs.length === 0) return alert('No transactions to export.');
    
    const csvRows = ['ID,Date,Type,Title,Category,Amount,Notes'];
    txs.forEach(t => {
        csvRows.push(`${t.id},${t.date},${t.type},"${t.title}",${t.category},${t.amount},"${t.notes}"`);
    });
    
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', 'transactions.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
});

// Initialize on Load
initDatabase();
updateDashboard();
