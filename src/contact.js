import { escapeHtml } from './search.js';

/** Contact block. The email is assembled here so it never appears whole in the HTML source. */
export function renderContact(el, { user, domain, linkedin }) {
  const email = `${user}@${domain}`;
  el.innerHTML = `
    <div class="ct"><span class="m" id="email">${escapeHtml(email)}</span>
      <button type="button" class="copy" id="copy-email">Copy</button></div>
    <div class="ct"><a class="m" href="https://${escapeHtml(linkedin)}" target="_blank" rel="noopener">${escapeHtml(linkedin)}</a></div>
    <div class="ct"><a class="m" href="assets/resume.pdf" target="_blank" rel="noopener">Résumé (PDF)</a></div>`;
  const btn = el.querySelector('#copy-email');
  const done = (label) => { btn.textContent = label; setTimeout(() => (btn.textContent = 'Copy'), 1200); };
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
      done('Copied');
    } catch {
      const r = document.createRange();
      r.selectNodeContents(el.querySelector('#email'));
      getSelection().removeAllRanges();
      getSelection().addRange(r);
      done('Selected');
    }
  });
}
