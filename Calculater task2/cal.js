class ScientificCalculator {
    constructor() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operation = null;
        this.waitingForOperand = false;
        this.history = this.loadHistory();
        this.currentMode = 'basic';
        this.init();
    }

    init() {
        this.displayCurrentInput();
        this.displayHistory();
        this.setupEventListeners();
        this.setupKeyboardSupport();
        this.updateMode();
    }

    setupEventListeners() {
        // Number buttons
        document.querySelectorAll('.calc-btn[data-value]').forEach(btn => {
            btn.addEventListener('click', () => {
                const value = btn.dataset.value;
                this.appendNumber(value);
            });
        });

        // Operator buttons
        document.querySelectorAll('.operator').forEach(btn => {
            btn.addEventListener('click', () => {
                const operator = btn.dataset.value;
                this.setOperation(operator);
            });
        });

        // Clear button (AC)
        const clearBtn = document.querySelector('[data-action="clear"]');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.clear();
            });
        }

        // Delete button (DEL)
        const deleteBtn = document.querySelector('[data-action="delete"]');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => {
                this.delete();
            });
        }

        // Equals button (=) - FIXED
        const equalsBtn = document.querySelector('[data-action="equals"]');
        if (equalsBtn) {
            equalsBtn.addEventListener('click', () => {
                this.calculate();
            });
        }

        // Clear history button
        const clearHistoryBtn = document.getElementById('clearHistoryBtn');
        if (clearHistoryBtn) {
            clearHistoryBtn.addEventListener('click', () => {
                this.clearHistory();
            });
        }

        // Mode toggle buttons
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.currentMode = btn.dataset.mode;
                this.updateMode();
            });
        });

        // Scientific buttons
        document.querySelectorAll('.sci-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const value = btn.dataset.value;
                this.handleScientific(value);
            });
        });
    }

    setupKeyboardSupport() {
        document.addEventListener('keydown', (e) => {
            const key = e.key;
            
            // Numbers
            if (/[0-9]/.test(key)) {
                this.appendNumber(key);
                this.addKeyPressFeedback(key);
                e.preventDefault();
            }
            // Operators
            else if (key === '+') {
                this.setOperation('+');
                this.addKeyPressFeedback('+');
                e.preventDefault();
            }
            else if (key === '-') {
                this.setOperation('-');
                this.addKeyPressFeedback('-');
                e.preventDefault();
            }
            else if (key === '*') {
                this.setOperation('*');
                this.addKeyPressFeedback('*');
                e.preventDefault();
            }
            else if (key === '/') {
                this.setOperation('/');
                this.addKeyPressFeedback('/');
                e.preventDefault();
            }
            else if (key === '%') {
                this.handlePercentage();
                this.addKeyPressFeedback('%');
                e.preventDefault();
            }
            // Enter for equals
            else if (key === 'Enter') {
                this.calculate();
                this.addKeyPressFeedback('=');
                e.preventDefault();
            }
            // Backspace for delete
            else if (key === 'Backspace') {
                this.delete();
                this.addKeyPressFeedback('⌫');
                e.preventDefault();
            }
            // Escape for clear
            else if (key === 'Escape') {
                this.clear();
                this.addKeyPressFeedback('ESC');
                e.preventDefault();
            }
            // Decimal point
            else if (key === '.') {
                this.appendNumber('.');
                this.addKeyPressFeedback('.');
                e.preventDefault();
            }
        });
    }

    addKeyPressFeedback(key) {
        const btn = document.querySelector(`.calc-btn[data-value="${key}"]`);
        if (btn) {
            btn.style.transform = 'scale(0.95)';
            setTimeout(() => {
                btn.style.transform = '';
            }, 100);
        }
    }

    appendNumber(number) {
        if (this.waitingForOperand) {
            this.currentInput = '0';
            this.waitingForOperand = false;
        }
        
        if (number === '.' && this.currentInput.includes('.')) {
            return;
        }
        
        if (this.currentInput === '0' && number !== '.') {
            this.currentInput = number;
        } else {
            this.currentInput += number;
        }
        
        this.displayCurrentInput();
    }

    setOperation(operator) {
        if (this.operation !== null && !this.waitingForOperand) {
            this.calculate();
        }
        
        this.previousInput = this.currentInput;
        this.operation = operator;
        this.waitingForOperand = true;
        this.displayPreviousOperation();
    }

    calculate() {
        console.log("Calculate called"); // Debug log
        
        if (this.operation === null || this.waitingForOperand) {
            console.log("No operation or waiting for operand");
            return;
        }
        
        let result;
        const prev = parseFloat(this.previousInput);
        const current = parseFloat(this.currentInput);
        
        console.log(`Calculating: ${prev} ${this.operation} ${current}`);
        
        if (isNaN(prev) || isNaN(current)) {
            console.log("Invalid numbers");
            return;
        }
        
        switch (this.operation) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '*':
                result = prev * current;
                break;
            case '/':
                if (current === 0) {
                    this.showError('Cannot divide by zero');
                    this.clear();
                    return;
                }
                result = prev / current;
                break;
            case '%':
                result = prev % current;
                break;
            case '^':
                result = Math.pow(prev, current);
                break;
            default:
                console.log("Unknown operation");
                return;
        }
        
        // Round to avoid floating point precision issues
        result = parseFloat(result.toFixed(10));
        
        const expression = `${this.formatNumber(prev)} ${this.getOperatorSymbol(this.operation)} ${this.formatNumber(current)} = ${this.formatNumber(result)}`;
        this.addToHistory(expression, result);
        
        this.currentInput = result.toString();
        this.operation = null;
        this.previousInput = '';
        this.waitingForOperand = false;
        this.displayCurrentInput();
        this.displayPreviousOperation();
        
        console.log(`Result: ${result}`);
    }

    handlePercentage() {
        if (this.currentInput === '0') return;
        
        const value = parseFloat(this.currentInput);
        const result = value / 100;
        this.currentInput = result.toString();
        this.displayCurrentInput();
        
        // Add to history
        const expression = `${value}% = ${result}`;
        this.addToHistory(expression, result);
    }

    handleScientific(value) {
        let current = parseFloat(this.currentInput);
        
        if (isNaN(current) && value !== 'π' && value !== 'e') {
            this.showError('Invalid input');
            return;
        }
        
        let result;
        let expression = '';
        
        switch (value) {
            case 'sin(':
                result = Math.sin(current * Math.PI / 180);
                expression = `sin(${current}°) = ${this.formatNumber(result)}`;
                break;
            case 'cos(':
                result = Math.cos(current * Math.PI / 180);
                expression = `cos(${current}°) = ${this.formatNumber(result)}`;
                break;
            case 'tan(':
                result = Math.tan(current * Math.PI / 180);
                expression = `tan(${current}°) = ${this.formatNumber(result)}`;
                break;
            case 'log(':
                if (current <= 0) {
                    this.showError('Invalid input for log');
                    return;
                }
                result = Math.log10(current);
                expression = `log(${current}) = ${this.formatNumber(result)}`;
                break;
            case 'ln(':
                if (current <= 0) {
                    this.showError('Invalid input for ln');
                    return;
                }
                result = Math.log(current);
                expression = `ln(${current}) = ${this.formatNumber(result)}`;
                break;
            case '√(':
                if (current < 0) {
                    this.showError('Cannot calculate square root of negative number');
                    return;
                }
                result = Math.sqrt(current);
                expression = `√(${current}) = ${this.formatNumber(result)}`;
                break;
            case 'π':
                result = Math.PI;
                expression = `π = ${this.formatNumber(result)}`;
                break;
            case 'e':
                result = Math.E;
                expression = `e = ${this.formatNumber(result)}`;
                break;
            case '^':
                if (this.operation !== null) {
                    this.calculate();
                }
                this.previousInput = this.currentInput;
                this.operation = '^';
                this.waitingForOperand = true;
                this.displayPreviousOperation();
                return;
            case '!':
                if (current < 0 || !Number.isInteger(current)) {
                    this.showError('Factorial only for positive integers');
                    return;
                }
                result = this.factorial(current);
                expression = `${current}! = ${this.formatNumber(result)}`;
                break;
            default:
                return;
        }
        
        if (value === '^') return;
        
        this.addToHistory(expression, result);
        this.currentInput = result.toString();
        this.waitingForOperand = false;
        this.displayCurrentInput();
        this.displayPreviousOperation();
    }

    factorial(n) {
        if (n < 0) return NaN;
        if (n === 0 || n === 1) return 1;
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }

    getOperatorSymbol(operator) {
        const symbols = {
            '+': '+',
            '-': '-',
            '*': '×',
            '/': '÷',
            '%': '%',
            '^': '^'
        };
        return symbols[operator] || operator;
    }

    formatNumber(num) {
        if (num === undefined || num === null) return '0';
        // Remove trailing zeros
        return parseFloat(num.toFixed(8)).toString();
    }

    addToHistory(expression, result) {
        const historyItem = {
            id: Date.now(),
            expression: expression,
            result: result,
            timestamp: new Date().toLocaleTimeString()
        };
        
        this.history.unshift(historyItem);
        
        // Keep only last 8 calculations
        if (this.history.length > 8) {
            this.history.pop();
        }
        
        this.saveHistory();
        this.displayHistory();
    }

    clearHistory() {
        this.history = [];
        this.saveHistory();
        this.displayHistory();
    }

    saveHistory() {
        localStorage.setItem('calculatorHistory', JSON.stringify(this.history));
    }

    loadHistory() {
        const saved = localStorage.getItem('calculatorHistory');
        return saved ? JSON.parse(saved) : [];
    }

    displayHistory() {
        const historyList = document.getElementById('historyList');
        
        if (!historyList) return;
        
        if (this.history.length === 0) {
            historyList.innerHTML = `
                <div class="empty-history">
                    <i class="fas fa-calculator"></i>
                    <p>No history</p>
                </div>
            `;
            return;
        }
        
        historyList.innerHTML = this.history.map(item => `
            <div class="history-item" data-expression="${item.expression.split('=')[0].trim()}">
                <div class="history-expression">${item.expression}</div>
                <div class="history-time">${item.timestamp}</div>
            </div>
        `).join('');
        
        // Add click event to history items
        document.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', () => {
                const expression = item.dataset.expression;
                if (expression) {
                    this.currentInput = expression;
                    this.waitingForOperand = false;
                    this.displayCurrentInput();
                }
            });
        });
    }

    displayCurrentInput() {
        const currentInput = document.getElementById('currentInput');
        if (currentInput) {
            currentInput.textContent = this.currentInput;
        }
    }

    displayPreviousOperation() {
        const previousOperation = document.getElementById('previousOperation');
        if (previousOperation && this.previousInput && this.operation) {
            previousOperation.textContent = `${this.formatNumber(parseFloat(this.previousInput))} ${this.getOperatorSymbol(this.operation)}`;
        } else {
            previousOperation.textContent = '';
        }
    }

    clear() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operation = null;
        this.waitingForOperand = false;
        this.displayCurrentInput();
        this.displayPreviousOperation();
    }

    delete() {
        if (this.currentInput.length > 1) {
            this.currentInput = this.currentInput.slice(0, -1);
        } else {
            this.currentInput = '0';
        }
        this.displayCurrentInput();
    }

    updateMode() {
        const scientificBtns = document.getElementById('scientificButtons');
        const modeBtns = document.querySelectorAll('.mode-btn');
        
        modeBtns.forEach(btn => {
            if (btn.dataset.mode === this.currentMode) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        if (scientificBtns) {
            if (this.currentMode === 'scientific') {
                scientificBtns.classList.add('show');
            } else {
                scientificBtns.classList.remove('show');
            }
        }
    }

    showError(message) {
        const currentInput = document.getElementById('currentInput');
        if (!currentInput) return;
        
        const originalText = currentInput.textContent;
        const originalColor = currentInput.style.color;
        
        currentInput.textContent = message;
        currentInput.style.color = '#dc3545';
        
        setTimeout(() => {
            currentInput.textContent = originalText;
            currentInput.style.color = originalColor;
        }, 1500);
    }
}

// Initialize calculator when page loads
document.addEventListener('DOMContentLoaded', () => {
    new ScientificCalculator();
});