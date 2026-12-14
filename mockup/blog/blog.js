// Comportamiento de la estructura del sitio, igual que las islas de cliente de `sitio/`:
// cabecera que se compacta al bajar, panel del menú en el celular y botón «Subir».
(function () {
  const UMBRAL_COMPACTA = 60;
  const UMBRAL_SUBIR = 700;
  const cabecera = document.querySelector('.cabecera');
  const subir = document.querySelector('.subir');

  function alDesplazar() {
    const y = window.scrollY;
    cabecera?.classList.toggle('compacta', y > UMBRAL_COMPACTA);
    if (!subir) return;
    const visible = y > UMBRAL_SUBIR;
    subir.classList.toggle('visible', visible);
    subir.inert = !visible;
  }
  window.addEventListener('scroll', alDesplazar, { passive: true });
  alDesplazar();
  subir?.addEventListener('click', () => {
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducir ? 'auto' : 'smooth' });
  });

  const panel = document.getElementById('panel-menu');
  const abrir = document.querySelector('.boton-menu');
  if (!panel || !abrir) return;
  const cerrar = panel.querySelector('.panel-cerrar');
  const cuerpo = panel.querySelector('.panel-cuerpo');

  function fijar(abierto) {
    panel.classList.toggle('abierto', abierto);
    panel.inert = !abierto;
    abrir.setAttribute('aria-expanded', String(abierto));
    document.body.classList.toggle('menu-abierto', abierto);
    if (abierto) cerrar.focus();
    else abrir.focus({ preventScroll: true });
  }

  abrir.addEventListener('click', () => fijar(true));
  cerrar.addEventListener('click', () => fijar(false));
  panel.querySelector('.panel-fondo').addEventListener('click', () => fijar(false));
  cuerpo.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') return fijar(false);
    if (evento.key !== 'Tab') return;
    const enfocables = cuerpo.querySelectorAll('a, button');
    const primero = enfocables[0];
    const ultimo = enfocables[enfocables.length - 1];
    if (evento.shiftKey && document.activeElement === primero) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primero.focus();
    }
  });
})();
