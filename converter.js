(() => {
  'use strict';

  const bases = [2, 8, 10, 16];
  const labels = {
    2: { name: 'Binario', short: 'BIN', pattern: /^-?[01]+$/, placeholder: 'Ej: 1010, 11111111', error: 'Solo se permiten 0 y 1 en binario' },
    8: { name: 'Octal', short: 'OCT', pattern: /^-?[0-7]+$/, placeholder: 'Ej: 17, 377', error: 'Solo se permiten digitos del 0 al 7 en octal' },
    10: { name: 'Decimal', short: 'DEC', pattern: /^-?[0-9]+$/, placeholder: 'Ej: 42, 255, 1024', error: 'Solo se permiten digitos del 0 al 9 en decimal' },
    16: { name: 'Hexadecimal', short: 'HEX', pattern: /^-?[0-9a-fA-F]+$/, placeholder: 'Ej: FF, 1A3, CAFE', error: 'Solo se permiten digitos 0-9 y letras A-F' }
  };

  const baseSelector = document.getElementById('baseSelector');
  const inputValue = document.getElementById('inputValue');
  const clearBtn = document.getElementById('clearBtn');
  const validationMsg = document.getElementById('validationMsg');
  const validationText = document.getElementById('validationText');
  const resultGrid = document.getElementById('resultGrid');
  const emptyState = document.getElementById('emptyState');

  let currentBase = 10;

  function setValidation(message = '') {
    validationText.textContent = message;
    validationMsg.classList.toggle('visible', Boolean(message));
  }

  function showEmptyState() {
    resultGrid.replaceChildren(emptyState);
    emptyState.hidden = false;
  }

  function groupDigits(value, base) {
    const isNegative = value.startsWith('-');
    const digits = isNegative ? value.slice(1) : value;
    const groupSize = base === 2 || base === 16 ? 4 : 3;
    const pattern = new RegExp(`\\B(?=(?:[0-9A-Fa-f]{${groupSize}})+$)`, 'g');
    return `${isNegative ? '-' : ''}${digits.replace(pattern, ' ')}`;
  }

  function convertValue(raw) {
    const decimal = parseInt(raw, currentBase);
    return bases.reduce((results, base) => {
      results[base] = decimal.toString(base);
      return results;
    }, {});
  }

  function createResult(base, value) {
    const config = labels[base];
    const normalized = base === 16 ? value.toUpperCase() : value;

    const item = document.createElement('article');
    item.className = 'result-item';
    item.dataset.base = base;
    item.innerHTML = `
      <div class="result-label">
        <span class="badge">${config.short}</span>
        <span class="name">${config.name}</span>
      </div>
      <div class="result-value-area">
        <span class="result-value" title="${normalized}">${groupDigits(normalized, base)}</span>
        <button class="copy-btn" type="button" title="Copiar valor" data-value="${normalized}">Copiar</button>
      </div>
    `;

    return item;
  }

  function renderResults(conversions) {
    const items = bases
      .filter(base => base !== currentBase)
      .map(base => createResult(base, conversions[base]));

    emptyState.hidden = true;
    resultGrid.replaceChildren(...items, emptyState);
  }

  function performConversion() {
    const raw = inputValue.value.trim();
    const config = labels[currentBase];

    if (!raw || raw === '-') {
      setValidation();
      showEmptyState();
      return;
    }

    if (!config.pattern.test(raw)) {
      setValidation(config.error);
      showEmptyState();
      return;
    }

    setValidation();
    renderResults(convertValue(raw));
  }

  async function copyToClipboard(button) {
    const value = button.dataset.value;
    const previousText = button.textContent;

    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
    }

    button.textContent = 'Listo';
    button.classList.add('copied');
    setTimeout(() => {
      button.textContent = previousText;
      button.classList.remove('copied');
    }, 1200);
  }

  function selectBase(button) {
    currentBase = Number(button.dataset.base);
    document.querySelectorAll('.base-option').forEach(option => {
      option.classList.toggle('active', option === button);
    });
    inputValue.placeholder = labels[currentBase].placeholder;
    performConversion();
  }

  baseSelector.addEventListener('click', event => {
    const button = event.target.closest('.base-option');
    if (button) selectBase(button);
  });

  inputValue.addEventListener('input', performConversion);

  clearBtn.addEventListener('click', () => {
    inputValue.value = '';
    setValidation();
    showEmptyState();
    inputValue.focus();
  });

  resultGrid.addEventListener('click', event => {
    const button = event.target.closest('.copy-btn');
    if (button) copyToClipboard(button);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') clearBtn.click();
  });

  inputValue.placeholder = labels[currentBase].placeholder;
  inputValue.focus();
})();
