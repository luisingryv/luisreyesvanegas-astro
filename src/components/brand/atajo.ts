// Comportamiento del atajo de contacto (AtajoContacto.astro), que lo carga cuando la página ya
// terminó: Mei, sus globitos y cuándo se guarda el atajo.
import { acompanante } from '../motion/avatar/acompanante';
import { iniciarGlobitos } from '../motion/avatar/globitos';

iniciarGlobitos(acompanante());

// El atajo se guarda cuando ya hay un botón grande de contacto a la vista (data-guarda-atajo).
const atajo = document.querySelector<HTMLElement>('[data-atajo]');
const panel = document.getElementById('panel-mei');
const grandes = document.querySelectorAll('[data-guarda-atajo]');
if (atajo && panel && grandes.length > 0) {
  const aLaVista = new Set<Element>();
  const ojo = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) aLaVista[e.isIntersecting ? 'add' : 'delete'](e.target);
      atajo.toggleAttribute('data-guardado', aLaVista.size > 0);
    },
    { threshold: 0.2 },
  );
  grandes.forEach((g) => ojo.observe(g));
}
// En una página con una barra fija abajo (Programas AWS), el atajo se para encima de ella.
const barra = document.querySelector<HTMLElement>('[data-barra-fija]');
if (barra) {
  new ResizeObserver(() => {
    document.body.style.setProperty('--barra-fija', `${barra.offsetHeight}px`);
  }).observe(barra);
}
panel?.addEventListener('click', (e) => {
  if ((e.target as Element).closest('a')) panel.hidePopover();
});
