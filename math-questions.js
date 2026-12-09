/* Shared generators. Every round contains 20 distinct prompts. */
(() => {
  const integer = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  const shuffle = values => {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i--) {
      const j = integer(0, i);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };
  const superscript = n => String(n).replace(/./g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]);
  const power = n => n === 0 ? '' : n === 1 ? 'x' : `x${superscript(n)}`;
  function polynomial(coefficients) {
    return coefficients.map((c, i) => {
      if (!c) return '';
      const degree = coefficients.length - i - 1;
      const term = `${Math.abs(c) === 1 && degree ? '' : Math.abs(c)}${power(degree)}`;
      return `${c < 0 ? ' − ' : ' + '}${term}`;
    }).join('').replace(/^ \+ /, '').replace(/^ − /, '−') || '0';
  }
  function question(prompt, answer, distractors, extra = {}) {
    const wrong = [...new Set(distractors)].filter(value => value !== answer);
    if (wrong.length < 3) throw new Error(`Not enough distinct choices: ${prompt}`);
    return { prompt, answer, options: shuffle([answer, ...shuffle(wrong).slice(0, 3)]), ...extra };
  }
  const nonzero = () => shuffle([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6])[0];
  const factorLabel = factors => factors.map(([a, b]) => `(${polynomial([a, b])})`).join('');
  function multiply(factors) {
    return factors.reduce((p, [a, b]) => {
      const next = Array(p.length + 1).fill(0);
      p.forEach((c, i) => { next[i] += c * a; next[i + 1] += c * b; });
      return next;
    }, [1]);
  }
  function factoring(degree) {
    const factors = Array.from({ length: degree }, () => [1, nonzero()]);
    // Include non-monic quadratics and cubics while keeping integer factors.
    if (Math.random() < .4) {
      factors[0][0] = integer(2, 3);
      while (Math.abs(factors[0][1]) % factors[0][0] === 0) factors[0][1] = nonzero();
    }
    const coefficients = multiply(factors);
    const wrong = new Map();
    for (let i = 0; i < degree; i++) {
      for (const delta of [-2, -1, 1, 2]) {
        const changed = factors.map(pair => [...pair]);
        changed[i][1] += delta;
        if (!changed[i][1]) continue;
        const key = multiply(changed).join(',');
        if (key !== coefficients.join(',')) wrong.set(key, factorLabel(changed));
      }
    }
    return question(`Factor completely: ${polynomial(coefficients)}`, factorLabel(factors), [...wrong.values()], {
      category: degree === 2 ? 'Quadratic' : 'Cubic', degree, coefficients, factors
    });
  }
  const exact = value => {
    if (value === null) return 'undefined';
    const entries = [[0, '0'], [.5, '1/2'], [1, '1'], [2, '2'], [Math.SQRT1_2, '√2/2'],
      [Math.sqrt(3) / 2, '√3/2'], [Math.sqrt(3) / 3, '√3/3'], [Math.sqrt(3), '√3'],
      [Math.SQRT2, '√2'], [2 * Math.sqrt(3) / 3, '2√3/3']];
    const match = entries.find(([n]) => Math.abs(Math.abs(value) - n) < 1e-9);
    if (!match) throw new Error('Unexpected unit-circle value');
    return `${value < -1e-9 ? '−' : ''}${match[1]}`;
  };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  function angleLabel(step) {
    if (!step) return '0';
    const divisor = gcd(Math.abs(step), 12), numerator = Math.abs(step) / divisor, denominator = 12 / divisor;
    return `${step < 0 ? '−' : ''}${numerator === 1 ? '' : numerator}π${denominator === 1 ? '' : `/${denominator}`}`;
  }
  function unitCircleRound() {
    const angles = Array.from({ length: 49 }, (_, i) => i - 24).filter(i => i % 2 === 0 || i % 3 === 0);
    const kinds = ['sin', 'cos', 'tan', 'sec', 'csc', 'cot'];
    const pool = ['0', '1/2', '1', '2', '√2/2', '√3/2', '√3/3', '√3', '√2', '2√3/3'];
    const choices = [...pool, ...pool.slice(1).map(v => `−${v}`), 'undefined'];
    return shuffle(kinds.flatMap(kind => shuffle(angles).slice(0, 4).map(step => {
      const angle = step * Math.PI / 12, s = Math.sin(angle), c = Math.cos(angle);
      const divide = (a, b) => Math.abs(b) < 1e-9 ? null : a / b;
      const value = { sin: s, cos: c, tan: divide(s, c), sec: divide(1, c), csc: divide(1, s), cot: divide(c, s) }[kind];
      return question(`${kind}(${angleLabel(step)}) = ?`, exact(value), choices, { category: 'Exact trig value', angle, kind });
    }))).slice(0, 20);
  }
  function derivative(type) {
    const a = integer(2, 6), b = integer(1, 7), n = integer(2, 6);
    const u = polynomial([a, b]);
    const chain = (f, df, wrong, evaluate, slope, domain = 0.37) => question(`d/dx [${f}]`, df, wrong, {
      category: type, evaluate, slope, sample: domain
    });
    switch (type) {
      case 'Power rule': {
        const c = nonzero(), d = nonzero(), coefficients = [c, ...Array(n - 2).fill(0), d, b];
        const answer = polynomial([c * n, ...Array(n - 2).fill(0), d]);
        return chain(polynomial(coefficients), answer,
          [polynomial([c, ...Array(n - 2).fill(0), d]), polynomial([c * n, ...Array(n - 2).fill(0), -d]), `${answer} + ${b}`],
          x => c * x ** n + d * x + b, x => c * n * x ** (n - 1) + d);
      }
      case 'Sine': return chain(`sin(${u})`, `${a}cos(${u})`, [`cos(${u})`, `−${a}cos(${u})`, `${a}sin(${u})`], x => Math.sin(a*x+b), x => a*Math.cos(a*x+b));
      case 'Cosine': return chain(`cos(${u})`, `−${a}sin(${u})`, [`${a}sin(${u})`, `−sin(${u})`, `${a}cos(${u})`], x => Math.cos(a*x+b), x => -a*Math.sin(a*x+b));
      case 'Tangent': return chain(`tan(${u})`, `${a}sec²(${u})`, [`sec²(${u})`, `−${a}sec²(${u})`, `${a}sec(${u})tan(${u})`], x => Math.tan(a*x+b), x => a/Math.cos(a*x+b)**2);
      case 'Secant': return chain(`sec(${u})`, `${a}sec(${u})tan(${u})`, [`sec(${u})tan(${u})`, `−${a}sec(${u})tan(${u})`, `${a}sec²(${u})`], x => 1/Math.cos(a*x+b), x => a*Math.tan(a*x+b)/Math.cos(a*x+b));
      case 'Cosecant': return chain(`csc(${u})`, `−${a}csc(${u})cot(${u})`, [`${a}csc(${u})cot(${u})`, `−csc(${u})cot(${u})`, `−${a}csc²(${u})`], x => 1/Math.sin(a*x+b), x => -a/Math.sin(a*x+b)/Math.tan(a*x+b));
      case 'Cotangent': return chain(`cot(${u})`, `−${a}csc²(${u})`, [`${a}csc²(${u})`, `−csc²(${u})`, `−${a}cot²(${u})`], x => 1/Math.tan(a*x+b), x => -a/Math.sin(a*x+b)**2);
      case 'Exponential': return chain(`e^(${u})`, `${a}e^(${u})`, [`e^(${u})`, `${b}e^(${polynomial([a, b-1])})`, `${a}e^(${polynomial([a-1,b])})`], x => Math.exp(a*x+b), x => a*Math.exp(a*x+b));
      case 'Logarithm': return chain(`ln(${u})`, `${a}/(${u})`, [`1/(${u})`, `${a}/x`, `(${u})/${a}`], x => Math.log(a*x+b), x => a/(a*x+b));
      case 'Square root': return chain(`√(${u})`, `${a}/(2√(${u}))`, [`1/(2√(${u}))`, `${a}/√(${u})`, `−${a}/(2√(${u}))`], x => Math.sqrt(a*x+b), x => a/(2*Math.sqrt(a*x+b)));
      case 'Reciprocal': return chain(`1/(${u})`, `−${a}/(${u})²`, [`${a}/(${u})²`, `−1/(${u})²`, `−${a}/(${u})`], x => 1/(a*x+b), x => -a/(a*x+b)**2);
      case 'Inverse sine': return chain(`arcsin(${a}x)`, `${a}/√(1 − ${a*a}x²)`, [`1/√(1 − ${a*a}x²)`, `−${a}/√(1 − ${a*a}x²)`, `${a}/(1 + ${a*a}x²)`], x => Math.asin(a*x), x => a/Math.sqrt(1-a*a*x*x), .05);
      case 'Inverse tangent': return chain(`arctan(${a}x)`, `${a}/(1 + ${a*a}x²)`, [`1/(1 + ${a*a}x²)`, `−${a}/(1 + ${a*a}x²)`, `${a}/√(1 − ${a*a}x²)`], x => Math.atan(a*x), x => a/(1+a*a*x*x));
      case 'Product rule': return chain(`x${superscript(n)}sin(x)`, `${n}${power(n-1)}sin(x) + ${power(n)}cos(x)`, [`${n}${power(n-1)}cos(x)`, `${n}${power(n-1)}sin(x) − ${power(n)}cos(x)`, `${power(n)}cos(x)`], x => x**n*Math.sin(x), x => n*x**(n-1)*Math.sin(x)+x**n*Math.cos(x));
      case 'Quotient rule': return chain(`(${polynomial([a, b])})/(x + ${n})`, `${a*n-b}/(x + ${n})²`, [1, 2, 3].map(delta => `${a*n-b+delta}/(x + ${n})²`), x => (a*x+b)/(x+n), x => (a*n-b)/(x+n)**2);
      case 'Chain rule': return chain(`(${u})${superscript(n)}`, `${a*n}(${u})${superscript(n-1)}`, [`${n}(${u})${superscript(n-1)}`, `${a*n}(${u})${superscript(n)}`, `−${a*n}(${u})${superscript(n-1)}`], x => (a*x+b)**n, x => a*n*(a*x+b)**(n-1));
      default: throw new Error('Unknown derivative type');
    }
  }
  function uniqueRound(make, count, seen = new Set()) {
    const result = [];
    for (let attempt = 0; result.length < count && attempt < 2000; attempt++) {
      const q = make();
      if (!seen.has(q.prompt)) { seen.add(q.prompt); result.push(q); }
    }
    if (result.length !== count) throw new Error('Could not create a complete round');
    return result;
  }
  function generate(mode) {
    if (mode === 'unit-circle') return unitCircleRound();
    if (mode === 'factoring') return shuffle([...uniqueRound(() => factoring(2), 15), ...uniqueRound(() => factoring(3), 5)]);
    const types = ['Power rule', 'Sine', 'Cosine', 'Tangent', 'Secant', 'Cosecant', 'Cotangent', 'Exponential', 'Logarithm', 'Square root', 'Reciprocal', 'Inverse sine', 'Inverse tangent', 'Product rule', 'Quotient rule', 'Chain rule'];
    // Guarantee broad coverage, with four extra randomly selected rule types.
    const seen = new Set();
    return shuffle([...types, ...shuffle(types).slice(0, 4)].flatMap(type => uniqueRound(() => derivative(type), 1, seen)));
  }
  const api = { generate, shuffle, multiply, polynomial };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.MathQuestions = api;
})();
