(() => {
  const input = document.querySelector('#angle'), values = document.querySelector('#values');
  const clean = text => text.trim().toLowerCase().replaceAll(' ', '').replaceAll('π', 'pi');
  const pretty = number => { const fixed = Math.abs(number) < 1e-10 ? 0 : number; return Number(fixed.toFixed(4)).toString(); };
  const close = (a, b) => Math.abs(a - b) < 1e-8;
  const exactValue = (kind, value) => {
    if (value === null) return 'undefined';
    const sign = value < 0 ? '−' : '', v = Math.abs(value);
    const common = { sin: [[0,'0'], [.5,'1/2'], [Math.SQRT1_2,'√2/2'], [Math.sqrt(3)/2,'√3/2'], [1,'1']], cos: [[0,'0'], [.5,'1/2'], [Math.SQRT1_2,'√2/2'], [Math.sqrt(3)/2,'√3/2'], [1,'1']], tan: [[0,'0'], [1/Math.sqrt(3),'√3/3'], [1,'1'], [Math.sqrt(3),'√3']], sec: [[1,'1'], [Math.SQRT2,'√2'], [2*Math.sqrt(3)/3,'2√3/3'], [2,'2']], csc: [[1,'1'], [Math.SQRT2,'√2'], [2*Math.sqrt(3)/3,'2√3/3'], [2,'2']], cot: [[0,'0'], [1/Math.sqrt(3),'√3/3'], [1,'1'], [Math.sqrt(3),'√3']] };
    const match = common[kind].find(([number]) => close(v, number)); return match ? sign + match[1] : pretty(value);
  };
  function parse(text) { const s = clean(text); if (!/^[0-9.+\-*/pi]+$/.test(s)) return NaN; const expression = s.replaceAll('pi', `(${Math.PI})`).replace(/(\d|\))\(/g, '$1*(').replace(/\)(\d)/g, ')*$1'); try { return Function(`"use strict";return (${expression})`)(); } catch { return NaN; } }
  function render() { const angle = parse(input.value); if (!Number.isFinite(angle) || angle < -2 * Math.PI - 1e-8 || angle > 2 * Math.PI + 1e-8) { values.innerHTML = '<p class="feedback bad" style="grid-column:1/-1">Use a number from −2π to 2π.</p>'; return; }
    const x = Math.cos(angle), y = Math.sin(angle), units = angle / (Math.PI / 12), unitStep = Math.round(units), isSpecial = Math.abs(units - unitStep) < 1e-8 && (unitStep % 2 === 0 || unitStep % 3 === 0);
    const raw = { sin: y, cos: x, tan: Math.abs(x) < 1e-10 ? null : y / x, sec: Math.abs(x) < 1e-10 ? null : 1 / x, csc: Math.abs(y) < 1e-10 ? null : 1 / y, cot: Math.abs(y) < 1e-10 ? null : x / y };
    values.innerHTML = Object.entries(raw).map(([name, value]) => `<div class="value-card"><b>${name} θ</b><span>${isSpecial ? exactValue(name, value) : (value === null ? 'undefined' : pretty(value))}</span></div>`).join('');
    const cx = 200 + x * 145, cy = 200 - y * 145; document.querySelector('#radius').setAttribute('x2', cx); document.querySelector('#radius').setAttribute('y2', cy); document.querySelector('#point').setAttribute('cx', cx); document.querySelector('#point').setAttribute('cy', cy); document.querySelector('#svg-angle').textContent = clean(input.value).replaceAll('pi','π') || '0';
  }
  document.querySelector('#show-angle').addEventListener('click', render); input.addEventListener('keydown', event => { if (event.key === 'Enter') render(); }); render();
})();
