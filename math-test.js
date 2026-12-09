(() => {
  const mode = document.body.dataset.test;
  const settings = {
    'unit-circle': { title: 'Unit circle test', description: '20 random questions on all six trig functions. Special angles from −2π to 2π; choose the exact value.', reference: 'unit-circle-reference.html', referenceLabel: 'Explore the unit circle' },
    factoring: { title: 'Factoring test', description: '20 random polynomials: 15 quadratics and 5 cubics. Choose the completely factored form.' },
    derivatives: { title: 'Derivatives test', description: 'Differentiate 20 random functions: powers, trig, inverse trig, logs, exponentials, products, quotients, and the chain rule.' }
  }[mode];
  const root = document.querySelector('#math-test');
  const storageKey = `spellwell-math-${mode}-v1`;
  let round = [], responses = [], index = 0, started = 0, timer = null, active = false;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const time = ms => `${Math.floor(ms / 60000)}:${(ms / 1000 % 60).toFixed(1).padStart(4, '0')}`;
  const read = () => {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return Array.isArray(data) ? data.filter(r => Number.isFinite(r.elapsed) && r.elapsed >= 0 && Number.isInteger(r.score) && r.score >= 0 && r.score <= 20).slice(-10) : [];
    } catch { return []; }
  };
  const readBest = () => {
    try { const value = Number(localStorage.getItem(`${storageKey}-best`)); return value > 0 && Number.isFinite(value) ? value : null; } catch { return null; }
  };
  function history() {
    const previous = read(), best = readBest();
    return `<div class="test-history"><p>${best ? `Fastest 20/20: <strong>${time(best)}</strong>` : 'Earn 20/20 to set your first perfect-round time.'}</p>${previous.length ? `<p>Recent rounds: ${previous.slice(-5).reverse().map(r => `${r.score}/20 · ${time(r.elapsed)}`).join(' &nbsp; / &nbsp; ')}</p>` : ''}</div>`;
  }
  function intro() {
    active = false;
    clearInterval(timer);
    root.innerHTML = `<div class="study-heading"><span class="tag">20 QUESTIONS · SPEED TEST</span><h1>${settings.title}</h1><p>${settings.description}</p></div>
      <div class="test-intro"><p>Answer as quickly and accurately as you can. The timer starts when you press Start and stops after question 20.</p><p>Click an answer or press <kbd>1</kbd>–<kbd>4</kbd>. Each answer moves straight to the next question. Review answers when you finish.</p><button class="btn primary" id="start-test">Start test</button>${history()}${settings.reference ? `<a class="home-link" href="${settings.reference}">${settings.referenceLabel} →</a>` : ''}</div>`;
    document.querySelector('#start-test').addEventListener('click', start);
  }
  function start() {
    round = MathQuestions.generate(mode);
    responses = []; index = 0;
    root.innerHTML = `<div class="test-toolbar"><h1>${settings.title}</h1><a class="home-link" href="index.html">Home</a></div>
      <div class="topline"><strong id="test-progress" aria-live="polite"></strong><span class="timer" id="test-timer" aria-label="Elapsed time">0:00.0</span></div>
      <div class="track" role="progressbar" aria-label="Questions completed" aria-valuemin="0" aria-valuemax="20" aria-valuenow="0"><div class="fill" id="test-fill"></div></div>
      <section class="test-card" aria-labelledby="test-question"><span class="tag" id="test-category"></span><h2 id="test-question" class="test-expression" tabindex="-1"></h2><div id="test-answers" class="answer-options"></div></section>
      <div class="test-footer"><span>Choose an answer · keys 1–4</span><button class="btn secondary" id="skip-question">Skip</button><button class="btn secondary" id="restart-test">Restart</button></div>`;
    document.querySelector('#skip-question').addEventListener('click', () => answer(null));
    document.querySelector('#restart-test').addEventListener('click', () => {
      if (window.confirm('Discard this round and return to the start?')) intro();
    });
    started = performance.now(); active = true;
    clearInterval(timer);
    timer = setInterval(() => { document.querySelector('#test-timer').textContent = time(performance.now() - started); }, 100);
    showQuestion();
  }
  function showQuestion() {
    const q = round[index];
    document.querySelector('#test-progress').textContent = `Question ${index + 1} of 20`;
    document.querySelector('#test-fill').style.width = `${index * 5}%`;
    document.querySelector('[role="progressbar"]').setAttribute('aria-valuenow', index);
    document.querySelector('#test-category').textContent = mode === 'derivatives' ? 'Find the derivative' : q.category;
    const heading = document.querySelector('#test-question');
    heading.textContent = q.prompt;
    document.querySelector('#test-answers').innerHTML = q.options.map((option, i) => `<button class="answer-option" type="button"><span class="choice-number" aria-hidden="true">${i + 1}</span><span>${escape(option)}</span></button>`).join('');
    document.querySelectorAll('#test-answers button').forEach((button, i) => button.addEventListener('click', event => {
      if (event.detail > 1) return; // A double click must not answer the next question.
      answer(i);
    }));
    heading.focus({ preventScroll: true });
  }
  function answer(choice) {
    if (!active) return;
    const q = round[index], selected = choice === null ? null : q.options[choice];
    responses.push({ selected, correct: selected === q.answer });
    index++;
    if (index === 20) finish(); else showQuestion();
  }
  function finish() {
    const elapsed = performance.now() - started;
    active = false; clearInterval(timer);
    const score = responses.filter(r => r.correct).length;
    let saved = true, best = readBest();
    const newBest = score === 20 && (!best || elapsed < best);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...read(), { elapsed, score, date: new Date().toISOString() }].slice(-10)));
      if (newBest) localStorage.setItem(`${storageKey}-best`, String(elapsed));
    } catch { saved = false; }
    root.innerHTML = `<div class="study-heading"><span class="tag">ROUND COMPLETE</span><h1 tabindex="-1" id="result-heading">${score} / 20 correct</h1><p>${score * 5}% accuracy${newBest ? ' · New perfect-round best!' : ''}</p></div>
      <div class="test-stats"><div><small>Total time</small><strong>${time(elapsed)}</strong></div><div><small>Per question</small><strong>${(elapsed / 20000).toFixed(1)}s</strong></div></div>
      <div class="actions"><button id="play-again" class="btn primary">Try another 20</button><a class="btn secondary" href="index.html">Home</a></div>
      ${saved ? history() : '<p class="angle-note">This result could not be saved in this browser.</p>'}
      <details class="test-review" open><summary>Review all 20 answers</summary><ol>${round.map((q, i) => `<li class="${responses[i].correct ? 'review-correct' : 'review-incorrect'}"><strong>${escape(q.prompt)}</strong><p>${responses[i].correct ? '✓ Correct' : responses[i].selected === null ? 'Skipped' : `✕ Your answer: ${escape(responses[i].selected)}`}</p><p>Correct answer: <b>${escape(q.answer)}</b></p></li>`).join('')}</ol></details>`;
    document.querySelector('#play-again').addEventListener('click', start);
    document.querySelector('#result-heading').focus({ preventScroll: true });
  }
  document.addEventListener('keydown', event => {
    if (!active || event.repeat || event.altKey || event.ctrlKey || event.metaKey || !/^[1-4]$/.test(event.key)) return;
    event.preventDefault(); answer(Number(event.key) - 1);
  });
  intro();
})();
