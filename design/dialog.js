import SYM from './symbole.js';
export const ic = (n) => `<svg class="d-i" viewBox="0 0 256 256" aria-hidden="true">${SYM[n]}</svg>`;
export function dialog() {
  const d = document.createElement('dialog');
  d.className = 'd-dlg';
  document.body.append(d);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.showModal();
  return d;
}
