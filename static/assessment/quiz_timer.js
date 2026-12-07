// Display-only countdown. Server-side time limit is authoritative.
(function () {
  'use strict';
  var element = document.querySelector('[data-quiz-deadline]');
  if (!element) return;
  var deadline = Date.parse(element.getAttribute('data-quiz-deadline'));
  if (!Number.isFinite(deadline)) return;
  function update() {
    var secs = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    var mins = Math.floor(secs / 60);
    var rest = String(secs % 60).padStart(2, '0');
    element.textContent = secs ? ('Залишилося часу: ' + mins + ':' + rest)
                               : 'Час вичерпано. Сервер не прийме відповіді після дедлайну.';
    element.setAttribute('aria-label', element.textContent);
    if (secs === 0) clearInterval(timer);
  }
  var timer = setInterval(update, 1000);
  update();
})();
