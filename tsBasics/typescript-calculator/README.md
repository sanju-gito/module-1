# TypeScript Calculator with Full Expression Display

A pixel-perfect calculator built with TypeScript that shows complete mathematical expressions.

## Features

### Full Expression Display
- **While typing**: Shows complete expressions like "5 + 5"
- **After calculation**: Shows full equation like "5 + 5 ="
- **Result**: Displays the calculated result in main display

### Expression Flow Example
1. Type "5" → Display: `5`
2. Press "+" → Display: `5`, Expression: `5 +`
3. Type "5" → Display: `5`, Expression: `5 + 5`
4. Press "=" → Display: `10`, Expression: `5 + 5 =`

### TypeScript Features
- **Strict Type Safety**: Custom types for operators and results
- **Error Handling**: Division by zero, overflow, invalid operations
- **Type Guards**: Input validation with TypeScript type checking
- **Keyboard Support**: Full keyboard input with type validation

### Error Handling
- **Division by Zero**: Shows "Cannot divide by zero"
- **Overflow**: Shows "Number too large"
- **Invalid Operations**: Shows "Invalid operation"
- **Auto Recovery**: Errors clear automatically after 2 seconds

## Setup Instructions

1. **Create Project Directory:**
