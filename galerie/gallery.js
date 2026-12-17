(() => {
  const gallery = document.getElementById('seccion-galeria');
  if (!gallery || typeof GLightbox !== 'function') return;

  let opener;
  gallery.addEventListener('click', event => {
    const link = event.target.closest('a[data-gallery]');
    if (link) opener = link;
  }, { capture: true });

  const lightbox = GLightbox({ selector: '#seccion-galeria a[data-gallery]' });
  lightbox.on('open', () => {
    const dialog = document.getElementById('glightbox-body');
    const close = dialog.querySelector('.gclose');
    close.setAttribute('aria-label', 'Fermer la photo');
    close.focus();

    dialog.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      event.preventDefault();
      event.stopPropagation();
      const buttons = [...dialog.querySelectorAll('button:not(.disabled):not([disabled])')]
        .filter(button => button.getClientRects().length);
      const current = buttons.indexOf(document.activeElement);
      const next = current < 0 ? (event.shiftKey ? buttons.length - 1 : 0)
        : (current + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length;
      buttons[next]?.focus();
    });
  });
  lightbox.on('close', () => {
    opener?.focus({ preventScroll: true });
    opener = null;
  });
})();
