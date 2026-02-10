// ============================================
// Exercise 1: Rectangle Constructor Function
// ============================================

/**
 * Rectangle constructor function
 * @param {number} width - Width of the rectangle
 * @param {number} height - Height of the rectangle
 */
function Rectangle(width, height) {
    // Validate inputs
    if (typeof width !== 'number' || typeof height !== 'number') {
        throw new Error('Width and height must be numbers');
    }
    
    if (width <= 0 || height <= 0) {
        throw new Error('Width and height must be positive numbers');
    }
    
    this.width = width;
    this.height = height;
    this.id = `rect_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Instance method to calculate area of rectangle
 * @returns {number} The area of the rectangle
 */
Rectangle.prototype.getArea = function() {
    return this.width * this.height;
};

/**
 * Instance method to calculate perimeter of rectangle
 * @returns {number} The perimeter of the rectangle
 */
Rectangle.prototype.getPerimeter = function() {
    return 2 * (this.width + this.height);
};

/**
 * Instance method to get aspect ratio
 * @returns {number} The aspect ratio (width/height)
 */
Rectangle.prototype.getAspectRatio = function() {
    return this.width / this.height;
};

/**
 * Static method to check if a rectangle is a square
 * @param {Rectangle} rectangle - The rectangle to check
 * @returns {boolean} True if the rectangle is a square, false otherwise
 */
Rectangle.isSquare = function(rectangle) {
    if (!(rectangle instanceof Rectangle)) {
        throw new Error('Parameter must be an instance of Rectangle');
    }
    return rectangle.width === rectangle.height;
};

/**
 * Static method to create a square
 * @param {number} side - The side length of the square
 * @returns {Rectangle} A new Rectangle instance that is a square
 */
Rectangle.createSquare = function(side) {
    return new Rectangle(side, side);
};

// ============================================
// Exercise 2: Bank Account Constructor Function
// ============================================

/**
 * BankAccount constructor function
 * @param {string} accountName - Name of the account holder
 * @param {number} initialBalance - Initial balance for the account
 */
function BankAccount(accountName, initialBalance = 0) {
    // Validate inputs
    if (typeof accountName !== 'string' || accountName.trim() === '') {
        throw new Error('Account name must be a non-empty string');
    }
    
    if (typeof initialBalance !== 'number' || initialBalance < 0) {
        throw new Error('Initial balance must be a non-negative number');
    }
    
    // Private properties (using underscore convention)
    this._accountName = accountName;
    this._balance = initialBalance;
    this._accountNumber = this._generateAccountNumber();
    this._transactions = [];
    this._createdAt = new Date();
    
    // Record initial deposit
    this._recordTransaction('Initial Deposit', initialBalance);
}

/**
 * Generate a unique account number
 * @returns {string} Unique account number
 * @private
 */
BankAccount.prototype._generateAccountNumber = function() {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `ACC${timestamp}${random}`;
};

/**
 * Record a transaction
 * @param {string} type - Type of transaction
 * @param {number} amount - Transaction amount
 * @param {string} [relatedAccount] - Related account for transfers
 * @private
 */
BankAccount.prototype._recordTransaction = function(type, amount, relatedAccount = null) {
    const transaction = {
        id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: type,
        amount: amount,
        balanceAfter: this._balance,
        timestamp: new Date(),
        relatedAccount: relatedAccount
    };
    
    this._transactions.push(transaction);
    return transaction;
};

// Getters using Object.defineProperty for better control
Object.defineProperty(BankAccount.prototype, 'accountNumber', {
    get: function() {
        return this._accountNumber;
    },
    configurable: false,
    enumerable: true
});

Object.defineProperty(BankAccount.prototype, 'accountName', {
    get: function() {
        return this._accountName;
    },
    set: function(newName) {
        if (typeof newName === 'string' && newName.trim() !== '') {
            this._accountName = newName.trim();
        } else {
            throw new Error('Account name must be a non-empty string');
        }
    },
    configurable: false,
    enumerable: true
});

Object.defineProperty(BankAccount.prototype, 'balance', {
    get: function() {
        return this._balance;
    },
    set: function(newBalance) {
        if (typeof newBalance !== 'number') {
            throw new Error('Balance must be a number');
        }
        
        if (newBalance < 0) {
            throw new Error('Balance cannot be negative');
        }
        
        this._balance = newBalance;
    },
    configurable: false,
    enumerable: true
});

Object.defineProperty(BankAccount.prototype, 'transactions', {
    get: function() {
        // Return a copy to prevent direct manipulation
        return [...this._transactions];
    },
    configurable: false,
    enumerable: true
});

/**
 * Instance method to deposit money
 * @param {number} amount - Amount to deposit
 * @returns {object} Transaction details
 */
BankAccount.prototype.deposit = function(amount) {
    if (typeof amount !== 'number' || amount <= 0) {
        throw new Error('Deposit amount must be a positive number');
    }
    
    this.balance += amount;
    return this._recordTransaction('Deposit', amount);
};

/**
 * Instance method to withdraw money
 * @param {number} amount - Amount to withdraw
 * @returns {object} Transaction details or false if insufficient funds
 */
BankAccount.prototype.withdraw = function(amount) {
    if (typeof amount !== 'number' || amount <= 0) {
        throw new Error('Withdrawal amount must be a positive number');
    }
    
    if (this.balance < amount) {
        return false; // Insufficient funds
    }
    
    this.balance -= amount;
    return this._recordTransaction('Withdrawal', -amount);
};

/**
 * Static method to transfer funds between accounts
 * @param {BankAccount} fromAccount - Account to transfer from
 * @param {BankAccount} toAccount - Account to transfer to
 * @param {number} amount - Amount to transfer
 * @returns {boolean} True if transfer successful, false otherwise
 */
BankAccount.transferFunds = function(fromAccount, toAccount, amount) {
    // Validate parameters
    if (!(fromAccount instanceof BankAccount) || !(toAccount instanceof BankAccount)) {
        throw new Error('Both parameters must be BankAccount instances');
    }
    
    if (fromAccount === toAccount) {
        throw new Error('Cannot transfer to the same account');
    }
    
    if (typeof amount !== 'number' || amount <= 0) {
        throw new Error('Transfer amount must be a positive number');
    }
    
    // Check if sufficient funds
    if (fromAccount.balance < amount) {
        return false;
    }
    
    // Perform transfer
    fromAccount.balance -= amount;
    toAccount.balance += amount;
    
    // Record transactions in both accounts
    fromAccount._recordTransaction('Transfer Out', -amount, toAccount.accountNumber);
    toAccount._recordTransaction('Transfer In', amount, fromAccount.accountNumber);
    
    return true;
};

/**
 * Static method to get total balance across multiple accounts
 * @param {BankAccount[]} accounts - Array of BankAccount instances
 * @returns {number} Total balance across all accounts
 */
BankAccount.getTotalBalance = function(accounts) {
    if (!Array.isArray(accounts)) {
        throw new Error('Parameter must be an array of BankAccount instances');
    }
    
    return accounts.reduce((total, account) => {
        if (!(account instanceof BankAccount)) {
            throw new Error('All array elements must be BankAccount instances');
        }
        return total + account.balance;
    }, 0);
};

// ============================================
// Application State and DOM Manipulation
// ============================================

// Application state
const appState = {
    rectangles: [],
    bankAccounts: [],
    nextAccountId: 1
};

// DOM Elements
const elements = {
    // Rectangle Exercise
    rectWidthInput: document.getElementById('rect-width'),
    rectHeightInput: document.getElementById('rect-height'),
    createRectangleBtn: document.getElementById('create-rectangle-btn'),
    clearRectanglesBtn: document.getElementById('clear-rectangles-btn'),
    rectanglesContainer: document.getElementById('rectangles-container'),
    rectangleVisualization: document.getElementById('rectangle-visualization'),
    rectangleStatus: document.getElementById('rectangle-status'),
    
    // Bank Account Exercise
    accountNameInput: document.getElementById('account-name'),
    initialBalanceInput: document.getElementById('initial-balance'),
    fromAccountSelect: document.getElementById('from-account'),
    toAccountSelect: document.getElementById('to-account'),
    transferAmountInput: document.getElementById('transfer-amount'),
    createAccountBtn: document.getElementById('create-account-btn'),
    depositBtn: document.getElementById('deposit-btn'),
    transferBtn: document.getElementById('transfer-btn'),
    accountsContainer: document.getElementById('accounts-container'),
    transactionsList: document.getElementById('transactions-list'),
    bankStatus: document.getElementById('bank-status')
};

// ============================================
// Rectangle Exercise Functions
// ============================================

/**
 * Create a new rectangle and add it to the state
 */
function createRectangle() {
    try {
        elements.rectangleStatus.textContent = 'Creating...';
        elements.rectangleStatus.style.background = '#f39c12';
        
        const width = parseFloat(elements.rectWidthInput.value);
        const height = parseFloat(elements.rectHeightInput.value);
        
        if (isNaN(width) || isNaN(height)) {
            throw new Error('Please enter valid numbers for width and height');
        }
        
        if (width <= 0 || height <= 0) {
            throw new Error('Width and height must be positive numbers');
        }
        
        // Create new rectangle instance
        const rectangle = new Rectangle(width, height);
        appState.rectangles.push(rectangle);
        
        // Update UI
        updateRectanglesDisplay();
        updateRectangleVisualization(rectangle);
        
        elements.rectangleStatus.textContent = 'Success';
        elements.rectangleStatus.style.background = '#27ae60';
        
        // Reset inputs to default
        elements.rectWidthInput.value = 10;
        elements.rectHeightInput.value = 5;
        
    } catch (error) {
        alert(`Error: ${error.message}`);
        elements.rectangleStatus.textContent = 'Error';
        elements.rectangleStatus.style.background = '#e74c3c';
    }
}

/**
 * Update the rectangles display
 */
function updateRectanglesDisplay() {
    if (appState.rectangles.length === 0) {
        elements.rectanglesContainer.innerHTML = `
            <div class="placeholder">
                <i class="fas fa-shapes"></i>
                <p>No rectangles created yet. Use the controls above to create rectangles.</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    
    appState.rectangles.forEach((rect, index) => {
        const isSquare = Rectangle.isSquare(rect);
        const area = rect.getArea();
        const perimeter = rect.getPerimeter();
        const aspectRatio = rect.getAspectRatio().toFixed(2);
        
        html += `
            <div class="rectangle-item">
                <div class="rectangle-header">
                    <div class="rectangle-title">
                        <i class="fas fa-rectangle-landscape"></i>
                        Rectangle #${index + 1}
                    </div>
                    <span class="rectangle-id">ID: ${rect.id.slice(0, 8)}...</span>
                </div>
                <div class="rectangle-details">
                    <div class="rectangle-detail">
                        <span class="detail-label">Width:</span>
                        <span class="detail-value">${rect.width} units</span>
                    </div>
                    <div class="rectangle-detail">
                        <span class="detail-label">Height:</span>
                        <span class="detail-value">${rect.height} units</span>
                    </div>
                    <div class="rectangle-detail">
                        <span class="detail-label">Area:</span>
                        <span class="detail-value">${area} sq units</span>
                    </div>
                    <div class="rectangle-detail">
                        <span class="detail-label">Perimeter:</span>
                        <span class="detail-value">${perimeter} units</span>
                    </div>
                    <div class="rectangle-detail">
                        <span class="detail-label">Aspect Ratio:</span>
                        <span class="detail-value">${aspectRatio}</span>
                    </div>
                    <div class="rectangle-detail">
                        <span class="detail-label">Is Square?</span>
                        <span class="detail-value ${isSquare ? 'is-square' : 'not-square'}">
                            ${isSquare ? 'Yes ✓' : 'No ✗'}
                        </span>
                    </div>
                </div>
            </div>
        `;
    });
    
    elements.rectanglesContainer.innerHTML = html;
}

/**
 * Update the rectangle visualization
 * @param {Rectangle} rectangle - The rectangle to visualize
 */
function updateRectangleVisualization(rectangle) {
    // Calculate visualization dimensions (max 200px)
    const maxSize = 200;
    const scale = Math.min(maxSize / rectangle.width, maxSize / rectangle.height);
    
    const displayWidth = rectangle.width * scale;
    const displayHeight = rectangle.height * scale;
    
    elements.rectangleVisualization.innerHTML = `
        <div class="rectangle-visual" style="width: ${displayWidth}px; height: ${displayHeight}px;">
            <div class="rectangle-label">${rectangle.width} × ${rectangle.height}</div>
        </div>
    `;
}

/**
 * Clear all rectangles
 */
function clearRectangles() {
    appState.rectangles = [];
    updateRectanglesDisplay();
    elements.rectangleVisualization.innerHTML = `
        <div class="placeholder">
            <i class="fas fa-chart-bar"></i>
            <p>Rectangle visualization will appear here</p>
        </div>
    `;
    elements.rectangleStatus.textContent = 'Ready';
    elements.rectangleStatus.style.background = '#3498db';
}

// ============================================
// Bank Account Exercise Functions
// ============================================

/**
 * Create a new bank account
 */
function createBankAccount() {
    try {
        elements.bankStatus.textContent = 'Creating account...';
        elements.bankStatus.style.background = '#f39c12';
        
        const accountName = elements.accountNameInput.value.trim();
        const initialBalance = parseFloat(elements.initialBalanceInput.value);
        
        if (!accountName) {
            throw new Error('Please enter an account name');
        }
        
        if (isNaN(initialBalance) || initialBalance < 0) {
            throw new Error('Please enter a valid initial balance (≥ 0)');
        }
        
        // Create new bank account instance
        const account = new BankAccount(accountName, initialBalance);
        appState.bankAccounts.push(account);
        
        // Update UI
        updateAccountsDisplay();
        updateAccountSelects();
        
        elements.bankStatus.textContent = 'Success';
        elements.bankStatus.style.background = '#27ae60';
        
        // Clear input
        elements.accountNameInput.value = '';
        
        // Add to transaction history
        addTransactionToHistory(account, {
            type: 'Account Created',
            amount: initialBalance,
            isPositive: true
        });
        
    } catch (error) {
        alert(`Error: ${error.message}`);
        elements.bankStatus.textContent = 'Error';
        elements.bankStatus.style.background = '#e74c3c';
    }
}

/**
 * Update the accounts display
 */
function updateAccountsDisplay() {
    if (appState.bankAccounts.length === 0) {
        elements.accountsContainer.innerHTML = `
            <div class="placeholder">
                <i class="fas fa-university"></i>
                <p>No bank accounts created yet. Create accounts to get started.</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    
    appState.bankAccounts.forEach((account, index) => {
        const lastTransaction = account.transactions[account.transactions.length - 1];
        const lastActivity = lastTransaction 
            ? new Date(lastTransaction.timestamp).toLocaleTimeString() 
            : 'No activity';
        
        html += `
            <div class="account-item">
                <div class="account-header">
                    <div class="account-title">
                        <i class="fas fa-user-circle"></i>
                        ${account.accountName}
                    </div>
                    <span class="account-number">${account.accountNumber}</span>
                </div>
                <div class="account-details">
                    <div class="account-detail">
                        <span class="detail-label">Balance:</span>
                        <span class="detail-value balance">$${account.balance.toFixed(2)}</span>
                    </div>
                    <div class="account-detail">
                        <span class="detail-label">Transactions:</span>
                        <span class="detail-value">${account.transactions.length}</span>
                    </div>
                    <div class="account-detail">
                        <span class="detail-label">Created:</span>
                        <span class="detail-value">${account._createdAt.toLocaleDateString()}</span>
                    </div>
                    <div class="account-detail">
                        <span class="detail-label">Last Activity:</span>
                        <span class="detail-value">${lastActivity}</span>
                    </div>
                </div>
            </div>
        `;
    });
    
    elements.accountsContainer.innerHTML = html;
}

/**
 * Update the account select dropdowns
 */
function updateAccountSelects() {
    const accounts = appState.bankAccounts;
    
    // Clear current options (except first placeholder)
    elements.fromAccountSelect.innerHTML = '<option value="">Select an account</option>';
    elements.toAccountSelect.innerHTML = '<option value="">Select an account</option>';
    
    // Add account options
    accounts.forEach(account => {
        const option1 = document.createElement('option');
        option1.value = account.accountNumber;
        option1.textContent = `${account.accountName} (${account.accountNumber}) - $${account.balance.toFixed(2)}`;
        
        const option2 = option1.cloneNode(true);
        
        elements.fromAccountSelect.appendChild(option1);
        elements.toAccountSelect.appendChild(option2);
    });
}

/**
 * Perform a deposit
 */
function performDeposit() {
    try {
        const fromAccountNumber = elements.fromAccountSelect.value;
        const amount = parseFloat(elements.transferAmountInput.value);
        
        if (!fromAccountNumber) {
            throw new Error('Please select an account to deposit to');
        }
        
        if (isNaN(amount) || amount <= 0) {
            throw new Error('Please enter a valid deposit amount (> 0)');
        }
        
        // Find the account
        const account = appState.bankAccounts.find(acc => acc.accountNumber === fromAccountNumber);
        
        if (!account) {
            throw new Error('Selected account not found');
        }
        
        elements.bankStatus.textContent = 'Processing deposit...';
        elements.bankStatus.style.background = '#f39c12';
        
        // Perform deposit
        const transaction = account.deposit(amount);
        
        // Update UI
        updateAccountsDisplay();
        updateAccountSelects();
        
        // Add to transaction history
        addTransactionToHistory(account, {
            type: 'Deposit',
            amount: amount,
            isPositive: true
        });
        
        elements.bankStatus.textContent = 'Deposit successful';
        elements.bankStatus.style.background = '#27ae60';
        
        // Reset amount input
        elements.transferAmountInput.value = 100;
        
    } catch (error) {
        alert(`Error: ${error.message}`);
        elements.bankStatus.textContent = 'Error';
        elements.bankStatus.style.background = '#e74c3c';
    }
}

/**
 * Perform a transfer
 */
function performTransfer() {
    try {
        const fromAccountNumber = elements.fromAccountSelect.value;
        const toAccountNumber = elements.toAccountSelect.value;
        const amount = parseFloat(elements.transferAmountInput.value);
        
        if (!fromAccountNumber || !toAccountNumber) {
            throw new Error('Please select both from and to accounts');
        }
        
        if (fromAccountNumber === toAccountNumber) {
            throw new Error('Cannot transfer to the same account');
        }
        
        if (isNaN(amount) || amount <= 0) {
            throw new Error('Please enter a valid transfer amount (> 0)');
        }
        
        // Find the accounts
        const fromAccount = appState.bankAccounts.find(acc => acc.accountNumber === fromAccountNumber);
        const toAccount = appState.bankAccounts.find(acc => acc.accountNumber === toAccountNumber);
        
        if (!fromAccount || !toAccount) {
            throw new Error('One or both accounts not found');
        }
        
        elements.bankStatus.textContent = 'Processing transfer...';
        elements.bankStatus.style.background = '#f39c12';
        
        // Perform transfer using static method
        const success = BankAccount.transferFunds(fromAccount, toAccount, amount);
        
        if (!success) {
            throw new Error('Insufficient funds for transfer');
        }
        
        // Update UI
        updateAccountsDisplay();
        updateAccountSelects();
        
        // Add to transaction history
        addTransactionToHistory(fromAccount, {
            type: 'Transfer Out',
            amount: amount,
            isPositive: false,
            relatedAccount: toAccount.accountNumber
        });
        
        addTransactionToHistory(toAccount, {
            type: 'Transfer In',
            amount: amount,
            isPositive: true,
            relatedAccount: fromAccount.accountNumber
        });
        
        elements.bankStatus.textContent = 'Transfer successful';
        elements.bankStatus.style.background = '#27ae60';
        
        // Reset amount input
        elements.transferAmountInput.value = 100;
        
    } catch (error) {
        alert(`Error: ${error.message}`);
        elements.bankStatus.textContent = 'Error';
        elements.bankStatus.style.background = '#e74c3c';
    }
}

/**
 * Add a transaction to the history display
 * @param {BankAccount} account - The account involved
 * @param {object} transactionData - Transaction details
 */
function addTransactionToHistory(account, transactionData) {
    const transactionList = elements.transactionsList;
    
    // Remove placeholder if present
    if (transactionList.querySelector('.placeholder')) {
        transactionList.innerHTML = '';
    }
    
    const transactionItem = document.createElement('div');
    transactionItem.className = `transaction-item ${transactionData.type.toLowerCase().replace(' ', '-')}`;
    
    const time = new Date().toLocaleTimeString();
    const amountClass = transactionData.isPositive ? 'positive' : 'negative';
    const amountSign = transactionData.isPositive ? '+' : '-';
    
    transactionItem.innerHTML = `
        <div class="transaction-type">
            <i class="fas fa-${transactionData.type.includes('Deposit') ? 'money-bill-wave' : 'exchange-alt'}"></i>
            ${transactionData.type}
        </div>
        <div class="transaction-details">
            <div class="transaction-amount ${amountClass}">
                ${amountSign}$${transactionData.amount.toFixed(2)}
            </div>
            <div class="transaction-info">
                <span class="transaction-account">${account.accountName}</span>
                ${transactionData.relatedAccount ? 
                    `<span class="transaction-related">→ Account ${transactionData.relatedAccount.slice(-4)}</span>` : 
                    ''}
            </div>
            <div class="transaction-time">${time}</div>
        </div>
    `;
    
    // Add to top of list
    transactionList.insertBefore(transactionItem, transactionList.firstChild);
    
    // Limit list to 10 items
    const items = transactionList.querySelectorAll('.transaction-item');
    if (items.length > 10) {
        transactionList.removeChild(items[items.length - 1]);
    }
}

/**
 * Initialize the application
 */
function initializeApp() {
    // Set initial status colors
    elements.rectangleStatus.style.background = '#3498db';
    elements.bankStatus.style.background = '#3498db';
    
    // Create some sample data for demonstration
    createSampleData();
    
    // Update displays
    updateRectanglesDisplay();
    updateAccountsDisplay();
    updateAccountSelects();
}

/**
 * Create sample data for demonstration
 */
function createSampleData() {
    // Create sample rectangles
    const rect1 = new Rectangle(8, 8); // Square
    const rect2 = new Rectangle(12, 6); // Rectangle
    const rect3 = new Rectangle(5, 5); // Square
    
    appState.rectangles.push(rect1, rect2, rect3);
    
    // Create sample bank accounts
    const account1 = new BankAccount('John Doe', 1500);
    const account2 = new BankAccount('Jane Smith', 2500);
    
    appState.bankAccounts.push(account1, account2);
    
    // Perform some sample transactions
    account1.deposit(200);
    account2.withdraw(300);
    BankAccount.transferFunds(account2, account1, 500);
    
    // Add sample transactions to history
    addTransactionToHistory(account1, {
        type: 'Deposit',
        amount: 200,
        isPositive: true
    });
    
    addTransactionToHistory(account2, {
        type: 'Withdrawal',
        amount: 300,
        isPositive: false
    });
    
    addTransactionToHistory(account2, {
        type: 'Transfer Out',
        amount: 500,
        isPositive: false,
        relatedAccount: account1.accountNumber
    });
    
    addTransactionToHistory(account1, {
        type: 'Transfer In',
        amount: 500,
        isPositive: true,
        relatedAccount: account2.accountNumber
    });
}

/**
 * Initialize event listeners
 */
function initializeEventListeners() {
    // Rectangle exercise
    elements.createRectangleBtn.addEventListener('click', createRectangle);
    elements.clearRectanglesBtn.addEventListener('click', clearRectangles);
    
    // Bank account exercise
    elements.createAccountBtn.addEventListener('click', createBankAccount);
    elements.depositBtn.addEventListener('click', performDeposit);
    elements.transferBtn.addEventListener('click', performTransfer);
    
    // Allow Enter key to trigger actions
    elements.accountNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            createBankAccount();
        }
    });
    
    elements.transferAmountInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            if (elements.fromAccountSelect.value && elements.toAccountSelect.value) {
                performTransfer();
            } else if (elements.fromAccountSelect.value) {
                performDeposit();
            }
        }
    });
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    initializeEventListeners();
    
   
});