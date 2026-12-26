(() => {
  const links = [...document.querySelectorAll('#seccion-galeria a[data-gallery]')];
  if (!links.length || !('showModal' in HTMLDialogElement.prototype)) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'site-viewer';
  dialog.setAttribute('aria-label', 'Visionneuse de photos');
  dialog.innerHTML = `<div class="site-viewer-inner">
    <div class="site-viewer-actions">
      <button type="button" class="site-dialog-button" aria-label="Photo précédente">‹</button>
      <button type="button" class="site-dialog-button" aria-label="Fermer la visionneuse" autofocus>×</button>
      <button type="button" class="site-dialog-button" aria-label="Photo suivante">›</button>
    </div>
    <figure><img alt=""><figcaption aria-live="polite" aria-atomic="true"></figcaption></figure></div>`;
  document.body.append(dialog);
  const [previous, close, next] = dialog.querySelectorAll('button');
  const image = dialog.querySelector('img');
  const caption = dialog.querySelector('figcaption');
  let opener, group, index;

  function showPhoto(step = 0) {
    index = (index + step + group.length) % group.length;
    const link = group[index];
    image.alt = link.querySelector('img').alt;
    image.src = link.href;
    caption.textContent = `${index + 1} / ${group.length} — ${image.alt}`;
  }
  links.forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      opener = link;
      group = links.filter(item => item.dataset.gallery === link.dataset.gallery);
      index = group.indexOf(link);
      previous.hidden = next.hidden = group.length < 2;
      dialog.showModal();
      document.documentElement.classList.add('site-modal-open');
      showPhoto();
      close.focus();
    });
  });
  previous.addEventListener('click', () => showPhoto(-1));
  next.addEventListener('click', () => showPhoto(1));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', event => {
    if (group.length > 1 && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      showPhoto(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('site-modal-open');
    opener?.focus({ preventScroll: true });
    opener = null;
  });
})();
