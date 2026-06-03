// ===== DOM Elements =====
const themeToggle = document.getElementById('themeToggle');
const html = document.documentElement;
const fromValueInput = document.getElementById('fromValue');
const toValueInput = document.getElementById('toValue');
const fromUnitSelect = document.getElementById('fromUnit');
const toUnitSelect = document.getElementById('toUnit');
const swapBtn = document.getElementById('swapBtn');
const formulaDisplay = document.getElementById('formulaDisplay');
const formulaText = document.getElementById('formulaText');
const tabs = document.querySelectorAll('.tab');

// ===== Theme Toggle =====
const savedTheme = localStorage.getItem('uc-theme') || 'dark';
html.setAttribute('data-theme', savedTheme);

themeToggle.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next = current === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', next);
    localStorage.setItem('uc-theme', next);
});

// ===== Unit Data =====
const unitData = {
    length: {
        meter:      { name: 'Meter (m)',        symbol: 'm',   toBase: 1 },
        kilometer:  { name: 'Kilometer (km)',   symbol: 'km',  toBase: 1000 },
        centimeter: { name: 'Centimeter (cm)',  symbol: 'cm',  toBase: 0.01 },
        millimeter: { name: 'Millimeter (mm)',  symbol: 'mm',  toBase: 0.001 },
        mile:       { name: 'Mile (mi)',        symbol: 'mi',  toBase: 1609.344 },
        yard:       { name: 'Yard (yd)',        symbol: 'yd',  toBase: 0.9144 },
        foot:       { name: 'Foot (ft)',        symbol: 'ft',  toBase: 0.3048 },
        inch:       { name: 'Inch (in)',        symbol: 'in',  toBase: 0.0254 }
    },
    weight: {
        kilogram:  { name: 'Kilogram (kg)',  symbol: 'kg',  toBase: 1 },
        gram:      { name: 'Gram (g)',       symbol: 'g',   toBase: 0.001 },
        milligram: { name: 'Milligram (mg)', symbol: 'mg',  toBase: 0.000001 },
        pound:     { name: 'Pound (lb)',     symbol: 'lb',  toBase: 0.45359237 },
        ounce:     { name: 'Ounce (oz)',     symbol: 'oz',  toBase: 0.02834952 },
        ton:       { name: 'Ton (t)',        symbol: 't',   toBase: 1000 }
    },
    temperature: {
        celsius:    { name: 'Celsius (°C)',      symbol: '°C' },
        fahrenheit: { name: 'Fahrenheit (°F)',   symbol: '°F' },
        kelvin:     { name: 'Kelvin (K)',        symbol: 'K' }
    }
};

let currentCategory = 'length';

// ===== Populate Selects =====
function populateSelects(category) {
    fromUnitSelect.innerHTML = '';
    toUnitSelect.innerHTML = '';

    const units = Object.keys(unitData[category]);

    units.forEach(key => {
        const unit = unitData[category][key];

        const opt1 = document.createElement('option');
        opt1.value = key;
        opt1.textContent = unit.name;
        fromUnitSelect.appendChild(opt1);

        const opt2 = document.createElement('option');
        opt2.value = key;
        opt2.textContent = unit.name;
        toUnitSelect.appendChild(opt2);
    });

    if (units.length >= 2) {
        fromUnitSelect.value = units[0];
        toUnitSelect.value = units[1];
    }

    fromValueInput.value = 1;
    convert();
}

// ===== Conversion Logic =====
function convertTemperature(val, from, to) {
    if (from === to) return val;

    // Convert to Celsius first
    let celsius;
    switch (from) {
        case 'celsius':    celsius = val; break;
        case 'fahrenheit': celsius = (val - 32) * 5 / 9; break;
        case 'kelvin':     celsius = val - 273.15; break;
    }

    // Convert from Celsius to target
    switch (to) {
        case 'celsius':    return celsius;
        case 'fahrenheit': return (celsius * 9 / 5) + 32;
        case 'kelvin':     return celsius + 273.15;
    }
}

function convertStandard(val, from, to, category) {
    const base = val * unitData[category][from].toBase;
    return base / unitData[category][to].toBase;
}

function formatResult(num) {
    if (num === 0) return '0';
    if (Number.isInteger(num)) return num.toString();

    // For very large or very small numbers use exponential
    if (Math.abs(num) > 1e10 || (Math.abs(num) < 1e-6 && num !== 0)) {
        return num.toExponential(4);
    }

    return parseFloat(num.toPrecision(8)).toString();
}

// ===== Main Convert =====
function convert() {
    const val = parseFloat(fromValueInput.value);
    const from = fromUnitSelect.value;
    const to = toUnitSelect.value;

    if (isNaN(val) || fromValueInput.value.trim() === '') {
        toValueInput.value = '';
        formulaText.textContent = 'Enter a value to see the conversion';
        return;
    }

    let result;
    if (currentCategory === 'temperature') {
        result = convertTemperature(val, from, to);
    } else {
        result = convertStandard(val, from, to, currentCategory);
    }

    toValueInput.value = formatResult(result);
    updateFormula(val, result, from, to);
}

function updateFormula(val, result, from, to) {
    const data = unitData[currentCategory];
    const fromSym = data[from].symbol;
    const toSym = data[to].symbol;

    if (currentCategory === 'temperature') {
        formulaText.textContent = `${val} ${fromSym}  =  ${formatResult(result)} ${toSym}`;
    } else {
        if (from === to) {
            formulaText.textContent = `${val} ${fromSym}  =  ${val} ${toSym}`;
        } else {
            const ratio = data[from].toBase / data[to].toBase;
            const fromName = data[from].name.split(' ')[0];
            const toName = data[to].name.split(' ')[0];
            formulaText.textContent = `1 ${fromName}  =  ${formatResult(ratio)} ${toName}`;
        }
    }
}

// ===== Tab Switching =====
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        // Update active state
        tabs.forEach(t => {
            t.classList.remove('active');
            t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        currentCategory = tab.getAttribute('data-category');
        populateSelects(currentCategory);
    });
});

// ===== Event Listeners =====
fromValueInput.addEventListener('input', convert);
fromUnitSelect.addEventListener('change', convert);
toUnitSelect.addEventListener('change', convert);

swapBtn.addEventListener('click', () => {
    const tempUnit = fromUnitSelect.value;
    const tempVal = fromValueInput.value;

    fromUnitSelect.value = toUnitSelect.value;
    toUnitSelect.value = tempUnit;

    // Also swap the value
    fromValueInput.value = toValueInput.value;

    convert();
});

// ===== Initialize =====
populateSelects(currentCategory);
