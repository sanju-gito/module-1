// TypeScript Calculator Implementation with Full Expression Display

// Define valid operator types
type ValidOperator = '+' | '-' | '*' | '/';
type CalculationResult = number | 'ERROR_DIVISION_BY_ZERO' | 'ERROR_OVERFLOW' | 'ERROR_INVALID_OPERATION';

interface CalculatorState {
    currentDisplay: string;
    previousOperand: number | null;
    currentOperand: number | null;
    operator: ValidOperator | null;
    waitingForOperand: boolean;
    operationDisplay: string;
    hasError: boolean;
    showingResult: boolean;
}

class Calculator {
    private state: CalculatorState;
    private displayElement: HTMLInputElement;
    private displayContainer: HTMLElement;
    
    // Type-safe operator symbols mapping
    private readonly operatorSymbols: Record<ValidOperator, string> = {
        '+': '+',
        '-': '−',
        '*': '×',
        '/': '÷'
    };

    constructor() {
        this.state = {
            currentDisplay: '0',
            previousOperand: null,
            currentOperand: null,
            operator: null,
            waitingForOperand: false,
            operationDisplay: '',
            hasError: false,
            showingResult: false
        };

        // Type-safe DOM element retrieval
        const displayElement = document.getElementById('display');
        const displayContainer = document.getElementById('displayContainer');
        
        if (!displayElement || !displayContainer) {
            throw new Error('Required DOM elements not found');
        }

        this.displayElement = displayElement as HTMLInputElement;
        this.displayContainer = displayContainer as HTMLElement;
        
        this.initializeEventListeners();
    }

    private initializeEventListeners(): void {
        // Digit buttons with type safety
        const digitButtons = document.querySelectorAll('.digit') as NodeListOf<HTMLButtonElement>;
        digitButtons.forEach((button: HTMLButtonElement) => {
            button.addEventListener('click', () => {
                const digit = button.getAttribute('data-digit');
                if (digit && /^[0-9]$/.test(digit)) {
                    this.inputDigit(digit);
                }
            });
        });

        // Operator buttons with type validation
        const operatorButtons = document.querySelectorAll('.operator') as NodeListOf<HTMLButtonElement>;
        operatorButtons.forEach((button: HTMLButtonElement) => {
            button.addEventListener('click', () => {
                const operator = button.getAttribute('data-operator');
                if (operator && this.isValidOperator(operator)) {
                    this.inputOperator(operator);
                }
            });
        });

        // Clear button
        const clearButton = document.getElementById('clear');
        if (clearButton) {
            clearButton.addEventListener('click', () => this.clear());
        }

        // Equals button
        const equalsButton = document.getElementById('equals');
        if (equalsButton) {
            equalsButton.addEventListener('click', () => this.calculate());
        }

        // Keyboard support with type checking
        document.addEventListener('keydown', (event: KeyboardEvent) => {
            this.handleKeyboard(event);
        });
    }

    // Type guard for operator validation
    private isValidOperator(operator: string): operator is ValidOperator {
        return ['+', '-', '*', '/'].includes(operator);
    }

    // Type-safe digit input - UPDATED TO SHOW FULL EXPRESSION
    private inputDigit(digit: string): void {
        if (this.state.hasError) {
            this.clear();
            return;
        }

        // If showing result, start fresh calculation
        if (this.state.showingResult) {
            this.state.currentDisplay = digit;
            this.state.showingResult = false;
            this.clearOperationDisplay();
            this.updateDisplay();
            return;
        }

        if (!this.isValidDigit(digit)) {
            return;
        }

        if (this.state.waitingForOperand) {
            // Start fresh number after operator
            this.state.currentDisplay = digit;
            this.state.waitingForOperand = false;
        } else {
            // Continue building current number
            this.state.currentDisplay = this.state.currentDisplay === '0' ? digit : this.state.currentDisplay + digit;
            
            // Limit input length to prevent display overflow
            if (this.state.currentDisplay.length > 10) {
                this.state.currentDisplay = this.state.currentDisplay.slice(0, 10);
            }
        }
        
        this.updateDisplay();
        this.updateFullExpressionDisplay();
    }

    // Type guard for digit validation
    private isValidDigit(digit: string): boolean {
        return /^[0-9]$/.test(digit);
    }

    private inputOperator(nextOperator: ValidOperator): void {
        if (this.state.hasError) {
            this.clear();
            return;
        }

        const inputValue: number = this.parseDisplayValue();

        // If showing result, use result as first operand
        if (this.state.showingResult) {
            this.state.previousOperand = inputValue;
            this.state.showingResult = false;
        } else if (this.state.previousOperand === null) {
            // First operand
            this.state.previousOperand = inputValue;
        } else if (this.state.operator && !this.state.waitingForOperand) {
            // Chain operations: calculate previous result first
            const result = this.performCalculation(
                this.state.previousOperand,
                inputValue,
                this.state.operator
            );

            if (this.isCalculationError(result)) {
                this.handleCalculationError(result);
                return;
            }

            this.state.currentDisplay = this.formatNumber(result);
            this.state.previousOperand = result;
        }

        this.state.waitingForOperand = true;
        this.state.operator = nextOperator;
        this.updateDisplay();
        this.updateFullExpressionDisplay();
    }

    private calculate(): void {
        if (this.state.hasError) {
            this.clear();
            return;
        }

        if (this.state.operator && this.state.previousOperand !== null) {
            const inputValue: number = this.parseDisplayValue();
            const result = this.performCalculation(
                this.state.previousOperand,
                inputValue,
                this.state.operator
            );

            if (this.isCalculationError(result)) {
                this.handleCalculationError(result);
                return;
            }

            // Show full expression with result
            const symbol = this.operatorSymbols[this.state.operator];
            const fullExpression = `${this.formatNumber(this.state.previousOperand)} ${symbol} ${this.formatNumber(inputValue)} =`;
            this.displayContainer.setAttribute('data-operation', fullExpression);

            this.state.currentDisplay = this.formatNumber(result);
            this.state.previousOperand = null;
            this.state.operator = null;
            this.state.waitingForOperand = true;
            this.state.showingResult = true;
            this.updateDisplay();
        }
    }

    // Enhanced calculation with comprehensive type checking
    private performCalculation(
        firstOperand: number,
        secondOperand: number,
        operator: ValidOperator
    ): CalculationResult {
        // Type-safe input validation
        if (!this.isFiniteNumber(firstOperand) || !this.isFiniteNumber(secondOperand)) {
            return 'ERROR_INVALID_OPERATION';
        }

        let result: number;

        try {
            switch (operator) {
                case '+':
                    result = this.safeAdd(firstOperand, secondOperand);
                    break;
                case '-':
                    result = this.safeSubtract(firstOperand, secondOperand);
                    break;
                case '*':
                    result = this.safeMultiply(firstOperand, secondOperand);
                    break;
                case '/':
                    if (secondOperand === 0) {
                        return 'ERROR_DIVISION_BY_ZERO';
                    }
                    result = this.safeDivide(firstOperand, secondOperand);
                    break;
                default:
                    const _exhaustiveCheck: never = operator;
                    return 'ERROR_INVALID_OPERATION';
            }

            // Check for overflow or invalid results
            if (!this.isFiniteNumber(result)) {
                return 'ERROR_OVERFLOW';
            }

            return result;

        } catch (error) {
            console.error('Calculation error:', error);
            return 'ERROR_INVALID_OPERATION';
        }
    }

    // Type-safe arithmetic operations
    private safeAdd(a: number, b: number): number {
        return a + b;
    }

    private safeSubtract(a: number, b: number): number {
        return a - b;
    }

    private safeMultiply(a: number, b: number): number {
        return a * b;
    }

    private safeDivide(a: number, b: number): number {
        return a / b;
    }

    // Type guard for finite numbers
    private isFiniteNumber(value: number): boolean {
        return typeof value === 'number' && isFinite(value) && !isNaN(value);
    }

    // Type guard for calculation errors
    private isCalculationError(result: CalculationResult): result is Exclude<CalculationResult, number> {
        return typeof result === 'string';
    }

    // Enhanced error handling with type safety
    private handleCalculationError(error: Exclude<CalculationResult, number>): void {
        this.state.hasError = true;
        this.displayContainer.classList.add('error');

        const errorMessages: Record<Exclude<CalculationResult, number>, string> = {
            'ERROR_DIVISION_BY_ZERO': 'Cannot divide by zero',
            'ERROR_OVERFLOW': 'Number too large',
            'ERROR_INVALID_OPERATION': 'Invalid operation'
        };

        this.state.currentDisplay = 'Error';
        this.state.operationDisplay = errorMessages[error];
        this.displayContainer.setAttribute('data-operation', errorMessages[error]);
        this.updateDisplay();

        // Auto-clear error after 2 seconds
        setTimeout(() => {
            this.clear();
        }, 2000);
    }

    private clear(): void {
        this.state = {
            currentDisplay: '0',
            previousOperand: null,
            currentOperand: null,
            operator: null,
            waitingForOperand: false,
            operationDisplay: '',
            hasError: false,
            showingResult: false
        };
        
        this.displayContainer.classList.remove('error');
        this.clearOperationDisplay();
        this.updateDisplay();
    }

    // Type-safe display value parsing
    private parseDisplayValue(): number {
        const value = parseFloat(this.state.currentDisplay);
        return this.isFiniteNumber(value) ? value : 0;
    }

    // Format number with proper precision
    private formatNumber(num: number): string {
        if (!this.isFiniteNumber(num)) {
            return '0';
        }

        // Handle very large or very small numbers
        if (Math.abs(num) >= 1e10 || (Math.abs(num) < 1e-6 && num !== 0)) {
            return num.toExponential(6);
        }

        // Round to prevent floating point precision issues
        const rounded = Math.round(num * 1e10) / 1e10;
        const str = rounded.toString();
        
        // Limit display length
        return str.length > 10 ? rounded.toExponential(3) : str;
    }

    // NEW: Update display to show full expression as user types
    private updateFullExpressionDisplay(): void {
        if (this.state.operator && this.state.previousOperand !== null) {
            const symbol = this.operatorSymbols[this.state.operator];
            let expressionText = `${this.formatNumber(this.state.previousOperand)} ${symbol}`;
            
            // If not waiting for operand, show the current number being typed
            if (!this.state.waitingForOperand) {
                expressionText += ` ${this.state.currentDisplay}`;
            }
            
            this.displayContainer.setAttribute('data-operation', expressionText);
        } else {
            // No operation in progress, clear display
            this.displayContainer.setAttribute('data-operation', '');
        }
    }

    // Clear operation display
    private clearOperationDisplay(): void {
        this.state.operationDisplay = '';
        this.displayContainer.setAttribute('data-operation', '');
    }

    private updateDisplay(): void {
        if (this.displayElement) {
            this.displayElement.value = this.state.currentDisplay;
        }
    }

    // Enhanced keyboard handling with type safety
    private handleKeyboard(event: KeyboardEvent): void {
        const key: string = event.key;

        // Prevent default for calculator keys
        if (/[0-9+\-*/=cC\.]/.test(key) || key === 'Enter' || key === 'Escape') {
            event.preventDefault();
        }

        // Handle numeric keys
        if (this.isValidDigit(key)) {
            this.inputDigit(key);
        }

        // Handle operator keys with type validation
        if (this.isValidOperator(key)) {
            this.inputOperator(key);
        }

        // Handle special keys
        if (key === 'Enter' || key === '=') {
            this.calculate();
        }

        if (key === 'Escape' || key.toLowerCase() === 'c') {
            this.clear();
        }
    }
}

// Initialize calculator when DOM is loaded with error handling
document.addEventListener('DOMContentLoaded', (): void => {
    try {
        new Calculator();
    } catch (error) {
        console.error('Failed to initialize calculator:', error);
    }
});

// Export for potential testing or external use
export { Calculator };
