// Define types for better type safety
type Operator = '+' | '-' | '*' | '/';
type CalculatorState = 'entering-first' | 'entering-second' | 'calculated';

interface CalculatorData {
    currentValue: string;
    previousValue: string;
    operator: Operator | null;
    state: CalculatorState;
}

class Calculator {
    private data: CalculatorData;
    private displayElement: HTMLInputElement;
    private readonly MAX_DIGITS = 12;

    constructor() {
        this.data = {
            currentValue: '0',
            previousValue: '',
            operator: null,
            state: 'entering-first'
        };
        
        // Get display element with proper type checking
        const display = document.getElementById('display') as HTMLInputElement;
        if (!display) {
            throw new Error('Display element not found');
        }
        this.displayElement = display;
        this.updateDisplay();
    }

    /**
     * Handles digit input with type safety
     */
    public inputDigit(digit: string): void {
        // Validate input is actually a digit
        if (!/^[0-9]$/.test(digit)) {
            console.error(`Invalid digit: ${digit}`);
            return;
        }

        // Handle different states
        if (this.data.state === 'calculated') {
            // Start fresh after calculation
            this.data.currentValue = digit;
            this.data.state = 'entering-first';
        } else if (this.data.currentValue === '0' || this.data.state === 'entering-second') {
            // Replace zero or start new number after operator
            this.data.currentValue = digit;
            if (this.data.state !== 'entering-first') {
                this.data.state = 'entering-second';
            }
        } else {
            // Append digit if within limit
            if (this.data.currentValue.length < this.MAX_DIGITS) {
                this.data.currentValue += digit;
            }
        }
        
        this.updateDisplay();
    }

    /**
     * Handles operator input with type checking
     */
    public inputOperator(operator: string): void {
        // Type guard to ensure valid operator
        if (!this.isValidOperator(operator)) {
            console.error(`Invalid operator: ${operator}`);
            return;
        }

        const validOperator = operator as Operator;

        // If we have a previous calculation, perform it first
        if (this.data.state === 'entering-second' && this.data.operator) {
            this.performCalculation();
        }

        // Store current value and set new operator
        this.data.previousValue = this.data.currentValue;
        this.data.operator = validOperator;
        this.data.state = 'entering-second';
    }

    /**
     * Performs the calculation with proper error handling
     */
    public calculate(): void {
        if (!this.data.operator || !this.data.previousValue) {
            return;
        }

        this.performCalculation();
        this.data.state = 'calculated';
        this.data.operator = null;
        this.data.previousValue = '';
    }

    /**
     * Clears the calculator state
     */
    public clear(): void {
        this.data = {
            currentValue: '0',
            previousValue: '',
            operator: null,
            state: 'entering-first'
        };
        this.updateDisplay();
    }

    /**
     * Type guard for operator validation
     */
    private isValidOperator(operator: string): operator is Operator {
        return ['+', '-', '*', '/'].includes(operator);
    }

    /**
     * Performs the actual mathematical calculation
     */
    private performCalculation(): void {
        const prev: number = parseFloat(this.data.previousValue);
        const current: number = parseFloat(this.data.currentValue);

        // Validate numbers
        if (isNaN(prev) || isNaN(current)) {
            this.showError('Invalid number');
            return;
        }

        let result: number;

        try {
            switch (this.data.operator) {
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
                        return;
                    }
                    result = prev / current;
                    break;
                default:
                    throw new Error(`Unknown operator: ${this.data.operator}`);
            }

            // Handle very large or very small numbers
            if (!isFinite(result)) {
                this.showError('Number too large');
                return;
            }

            // Format result to avoid floating point precision issues
            const formattedResult: string = this.formatResult(result);
            this.data.currentValue = formattedResult;

        } catch (error) {
            console.error('Calculation error:', error);
            this.showError('Error');
        }
    }

    /**
     * Formats calculation result with proper precision
     */
    private formatResult(result: number): string {
        // Handle integers
        if (Number.isInteger(result)) {
            return result.toString();
        }

        // Handle decimals with reasonable precision
        const formatted: string = result.toPrecision(10);
        const parsed: number = parseFloat(formatted);
        
        // Limit decimal places for display
        if (parsed.toString().length > this.MAX_DIGITS) {
            return parsed.toExponential(5);
        }
        
        return parsed.toString();
    }

    /**
     * Updates the display with current value
     */
    private updateDisplay(): void {
        this.displayElement.value = this.data.currentValue;
    }

    /**
     * Shows error message and resets calculator
     */
    private showError(message: string): void {
        this.displayElement.value = message;
        setTimeout(() => {
            this.clear();
        }, 2000);
    }

    /**
     * Gets current calculator state (for debugging)
     */
    public getState(): Readonly<CalculatorData> {
        return { ...this.data };
    }
}

// Initialize calculator when DOM is loaded
let calculator: Calculator;

document.addEventListener('DOMContentLoaded', () => {
    try {
        calculator = new Calculator();
        console.log('Calculator initialized successfully');
    } catch (error) {
        console.error('Failed to initialize calculator:', error);
    }
});

// Add keyboard support
document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (!calculator) return;

    const key: string = event.key;
    
    // Handle digits
    if (/^[0-9]$/.test(key)) {
        calculator.inputDigit(key);
        event.preventDefault();
    }
    // Handle operators
    else if (['+', '-', '*', '/'].includes(key)) {
        calculator.inputOperator(key);
        event.preventDefault();
    }
    // Handle equals and enter
    else if (key === '=' || key === 'Enter') {
        calculator.calculate();
        event.preventDefault();
    }
    // Handle clear
    else if (key === 'c' || key === 'C' || key === 'Escape') {
        calculator.clear();
        event.preventDefault();
    }
});
