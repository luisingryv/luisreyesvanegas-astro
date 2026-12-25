// Luz que sigue al puntero en los botones (.boton en global.css). Un solo oyente para toda la
// página; con pantalla táctil, el brillo cruza el botón al tocarlo.
export function iniciarBotones() {
  const boton = (e: Event) => (e.target as Element | null)?.closest?.<HTMLElement>('.boton');

  document.addEventListener(
    'pointermove',
    (e) => {
      const b = boton(e);
      if (!b) return;
      const r = b.getBoundingClientRect();
      b.style.setProperty('--x', `${e.clientX - r.left}px`);
      b.style.setProperty('--y', `${e.clientY - r.top}px`);
    },
    { passive: true },
  );
  document.addEventListener(
    'pointerdown',
    (e) => {
      const b = boton(e);
      if (!b || e.pointerType === 'mouse') return;
      b.dataset.brilla = '';
      setTimeout(() => delete b.dataset.brilla, 900);
    },
    { passive: true },
  );
}
