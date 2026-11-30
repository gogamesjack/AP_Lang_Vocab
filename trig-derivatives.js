(() => {
  const problems = [
    ['sin(x)', 'cos(x)'], ['cos(x)', '−sin(x)'], ['tan(x)', 'sec²(x)'], ['sec(x)', 'sec(x)tan(x)'], ['csc(x)', '−csc(x)cot(x)'], ['cot(x)', '−csc²(x)'],
    ['arcsin(x)', '1/√(1−x²)'], ['arccos(x)', '−1/√(1−x²)'], ['arctan(x)', '1/(1+x²)'], ['arcsec(x)', '1/(|x|√(x²−1))'], ['arccsc(x)', '−1/(|x|√(x²−1))'], ['arccot(x)', '−1/(1+x²)'],
    ['ln(x)', '1/x'], ['logₐ(x)', '1/(x ln(a))'], ['eˣ', 'eˣ'], ['aˣ', 'aˣ ln(a)'], ['xⁿ', 'n·xⁿ⁻¹'], ['√x', '1/(2√x)']
  ];
  const functionEl = document.querySelector('#function'), answersEl = document.querySelector('#answers'), status = document.querySelector('#drill-status'); let current;
  const shuffle = list => [...list].sort(() => Math.random() - .5);
  function next() { current = problems[Math.floor(Math.random() * problems.length)]; functionEl.textContent = `d/dx [ ${current[0]} ]`; const distractors = shuffle(problems.filter(p => p[1] !== current[1]).map(p => p[1])).slice(0, 3); answersEl.innerHTML = shuffle([current[1], ...distractors]).map(answer => `<button class="answer-option" type="button">${answer}</button>`).join(''); status.textContent = 'Pick the derivative.'; answersEl.querySelectorAll('button').forEach(button => button.addEventListener('click', () => choose(button, button.textContent))); }
  function choose(button, answer) { if (answersEl.dataset.answered) return; answersEl.dataset.answered = 'true'; const correct = answer === current[1]; button.classList.add(correct ? 'correct' : 'incorrect'); if (!correct) [...answersEl.querySelectorAll('button')].find(item => item.textContent === current[1]).classList.add('correct'); status.textContent = correct ? 'Correct — nice work.' : `The derivative is ${current[1]}.`; }
  document.querySelector('#next').addEventListener('click', () => { delete answersEl.dataset.answered; next(); }); document.querySelector('#formula-list').innerHTML = problems.map(([f, d]) => `<li>d/dx [${f}] = ${d}</li>`).join(''); next();
})();
