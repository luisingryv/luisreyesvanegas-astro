// Comportamiento del atajo de contacto (AtajoContacto.astro), que lo carga cuando la página ya
// terminó: Mei, sus globitos y cuándo se guarda el atajo.
import { acompanante } from '../motion/avatar/acompanante';
import { iniciarGlobitos } from '../motion/avatar/globitos';
import { meiActiva } from '../mei/estado';

const mei = acompanante();
iniciarGlobitos(mei);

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
// La primera vez que se abre el panel se pregunta si Mei puede conversar.
const preguntar = () =>
  void meiActiva().then((activa) => {
    document.getElementById('mei-chat')!.hidden = !activa;
    panel!.toggleAttribute('data-conversa', activa);
  });
if (panel?.matches(':popover-open')) preguntar();
else panel?.addEventListener('beforetoggle', preguntar, { once: true });
// Mientras ella contesta en el chat, la figura piensa y habla.
panel?.addEventListener('mei:estado', (e) => {
  mei.estado((e as CustomEvent<'pensando' | 'hablando' | 'escuchando'>).detail);
});
panel?.addEventListener('click', (e) => {
  if ((e.target as Element).closest('a')) panel.hidePopover();
});
