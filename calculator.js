// calculator.js
// Интерактивный калькулятор в стиле macOS

document.addEventListener('DOMContentLoaded', function() {
    // Инициализация калькулятора при загрузке DOM
    initCalculator();
});

function initCalculator() {
    // Получаем элементы DOM
    const display = document.getElementById('display');
    const buttons = document.querySelectorAll('.button');
    
    // Переменные состояния калькулятора
    let currentExpression = '';      // Текущее выражение
    let lastResult = '';             // Последний результат
    let lastOperator = '';           // Последний оператор
    let shouldResetDisplay = false;  // Флаг сброса дисплея
    
    // Обновление дисплея
    function updateDisplay(value) {
        display.textContent = value || '0';
    }
    
    // Очистка всего
    function clearAll() {
        currentExpression = '';
        lastResult = '';
        lastOperator = '';
        shouldResetDisplay = false;
        updateDisplay('0');
    }
    
    // Очистка текущего ввода (как AC в macOS)
    function clearEntry() {
        if (currentExpression) {
            // Если есть выражение, очищаем только последнее число
            const parts = currentExpression.split(/([+\-×÷])/);
            if (parts.length > 1) {
                parts.pop(); // Удаляем последнее число
                currentExpression = parts.join('');
            } else {
                currentExpression = '';
            }
        } else {
            currentExpression = '';
        }
        updateDisplay(currentExpression || '0');
    }
    
    // Добавление числа или оператора
    function appendToExpression(value) {
        // Проверяем, нужно ли сбросить дисплей
        if (shouldResetDisplay) {
            currentExpression = '';
            shouldResetDisplay = false;
        }
        
        // Обработка операторов
        if (['+', '−', '×', '÷'].includes(value)) {
            // Нельзя начинать с оператора
            if (currentExpression === '') {
                return;
            }
            
            // Проверяем последний символ
            const lastChar = currentExpression.slice(-1);
            if (['+', '−', '×', '÷'].includes(lastChar)) {
                // Заменяем последний оператор
                currentExpression = currentExpression.slice(0, -1) + value;
            } else {
                currentExpression += value;
            }
        } 
        // Обработка десятичной точки
        else if (value === '.') {
            // Разбиваем выражение на части по операторам
            const parts = currentExpression.split(/([+\-×÷])/);
            const lastPart = parts[parts.length - 1];
            
            // Проверяем, есть ли уже точка в последнем числе
            if (!lastPart.includes('.')) {
                currentExpression += value;
            }
        }
        // Обработка чисел
        else {
            currentExpression += value;
        }
        
        updateDisplay(currentExpression);
    }
    
    // Вычисление результата
    function calculateResult() {
        if (!currentExpression) {
            return;
        }
        
        try {
            // Подготавливаем выражение для вычисления
            let expression = currentExpression
                .replaceAll('×', '*')
                .replaceAll('−', '-')
                .replaceAll('÷', '/');
            
            // Вычисляем результат (в реальном проекте лучше использовать math.js)
            const result = eval(expression);
            
            // Форматируем результат
            let formattedResult = formatResult(result);
            
            // Сохраняем результат и обновляем состояние
            lastResult = formattedResult;
            currentExpression = formattedResult;
            shouldResetDisplay = true;
            
            updateDisplay(formattedResult);
        } catch (error) {
            console.error('Ошибка вычисления:', error);
            updateDisplay('Ошибка');
            currentExpression = '';
        }
    }
    
    // Форматирование результата
    function formatResult(result) {
        // Проверка на бесконечность
        if (!isFinite(result)) {
            return 'Не число';
        }
        
        // Округление до 8 знаков после запятой
        const rounded = Math.round(result * 100000000) / 100000000;
        
        // Преобразуем в строку и убираем лишние нули
        return rounded.toString();
    }
    
    // Смена знака (+/-)
    function toggleSign() {
        if (!currentExpression) {
            return;
        }
        
        try {
            // Вычисляем текущее выражение
            let expression = currentExpression
                .replaceAll('×', '*')
                .replaceAll('−', '-')
                .replaceAll('÷', '/');
            
            const result = eval(expression);
            const toggledResult = -result;
            
            // Форматируем результат
            lastResult = formatResult(toggledResult);
            currentExpression = lastResult;
            
            updateDisplay(lastResult);
        } catch (error) {
            console.error('Ошибка смены знака:', error);
        }
    }
    
    // Вычисление процента
    function calculatePercentage() {
        if (!currentExpression) {
            return;
        }
        
        try {
            // Проверяем, есть ли оператор в выражении
            const hasOperator = /[+\-×÷]/.test(currentExpression);
            
            if (hasOperator) {
                // Если есть оператор, вычисляем выражение и добавляем %
                let expression = currentExpression
                    .replaceAll('×', '*')
                    .replaceAll('−', '-')
                    .replaceAll('÷', '/');
                
                const result = eval(expression);
                currentExpression = result + '%';
                updateDisplay(currentExpression);
                lastResult = result.toString();
            } else {
                // Если это просто число, добавляем %
                if (currentExpression) {
                    currentExpression += '%';
                    updateDisplay(currentExpression);
                }
            }
        } catch (error) {
            console.error('Ошибка вычисления процента:', error);
        }
    }
    
    // Обработка нажатия на кнопки
    function handleButtonClick(event) {
        const button = event.target;
        const buttonId = button.id;
        const buttonText = button.textContent;
        
        // Логирование для отладки
        console.log(`Нажата кнопка: ${buttonText} (ID: ${buttonId})`);
        
        // Обработка специальных кнопок
        switch(buttonId) {
            case 'clear':
                clearAll(); // AC - полная очистка
                break;
                
            case 'plus-minus':
                toggleSign();
                break;
                
            case 'percent':
                calculatePercentage();
                break;
                
            case 'equals':
                calculateResult();
                break;
                
            default:
                // Обычные кнопки (цифры и операторы)
                appendToExpression(buttonText);
        }
    }
    
    // Добавляем обработчики для всех кнопок
    buttons.forEach(button => {
        button.addEventListener('click', handleButtonClick);
    });
    
    // Обработка клавиатуры
    function handleKeyPress(event) {
        const key = event.key;
        
        // Предотвращаем стандартное поведение для некоторых клавиш
        if (key === 'Enter' || key === 'Escape' || key === 'Backspace' || 
            /[\d\+\-\*\/\.]/.test(key)) {
            event.preventDefault();
        }
        
        // Цифры
        if (/[0-9]/.test(key)) {
            appendToExpression(key);
        }
        
        // Операторы
        if (key === '+') appendToExpression('+');
        if (key === '-') appendToExpression('−');
        if (key === '*') appendToExpression('×');
        if (key === '/') appendToExpression('÷');
        
        // Десятичная точка
        if (key === '.') appendToExpression('.');
        
        // Enter для вычисления
        if (key === 'Enter') calculateResult();
        
        // Escape для очистки
        if (key === 'Escape') clearAll();
        
        // Backspace для удаления последнего символа
        if (key === 'Backspace') {
            if (currentExpression) {
                currentExpression = currentExpression.slice(0, -1);
                updateDisplay(currentExpression || '0');
            }
        }
        
        // % для процента
        if (key === '%') calculatePercentage();
    }
    
    // Добавляем обработчик клавиатуры
    document.addEventListener('keydown', handleKeyPress);
    
    console.log('Калькулятор инициализирован');
}