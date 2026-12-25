/* VISTA · Modal accesible: open({title, body, onSave, saveLabel}) · close()
   Escape cierra, Enter envía, el foco queda dentro y se devuelve al cerrar. */
PF.Views.Modal = (function () {
  const $ = id => document.getElementById(id);
  let onSave = null, lastFocus = null, busy = false;

  const isOpen = () => {
    const m = $('modal');
    return !!(m && m.classList.contains('show'));
  };

  const focusables = () => {
    const m = $('modal');
    if (!m) return [];
    return Array.from(m.querySelectorAll('button:not([disabled]),input:not([type=hidden]),select,textarea,[tabindex]:not([tabindex="-1"])'))
      .filter(el => el.offsetParent !== null);
  };

  function open(o) {
    const m = $('modal');
    if (!m) return;
    lastFocus = document.activeElement;
    busy = false;
    if ($('modalTitle')) $('modalTitle').textContent = o.title || '';
    if ($('modalBody')) $('modalBody').innerHTML = o.body || '';
    const saveBtn = $('modalSave');
    if (saveBtn) {
      saveBtn.textContent = o.saveLabel || 'Guardar';
      saveBtn.hidden = typeof o.onSave !== 'function';
    }
    onSave = o.onSave || null;
    m.classList.add('show');
    const f = $('modalBody') && $('modalBody').querySelector('input:not([type=hidden]),select,textarea');
    setTimeout(() => { if (f) f.focus(); }, 30);
  }

  function close() {
    const m = $('modal');
    if (m) m.classList.remove('show');
    onSave = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  const saveBtn = $('modalSave');
  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      if (!onSave || busy) return;
      busy = true;
      Promise.resolve().then(() => onSave()).then(
        r => { if (r === false) busy = false; else setTimeout(() => { busy = false; }, 350); },
        () => { busy = false; }
      );
    });
  }

  document.addEventListener('keydown', e => {
    if (!isOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') {
      e.preventDefault();
      if ($('modalSave') && !$('modalSave').hidden) $('modalSave').click();
      return;
    }
    if (e.key === 'Tab') {
      const f = focusables();
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  const modalBody = $('modalBody');
  if (modalBody) {
    ['input', 'change'].forEach(ev => {
      modalBody.addEventListener(ev, e => {
        if (PF.Views.FormFields && PF.Views.FormFields.clearError) {
          PF.Views.FormFields.clearError(e.target);
        }
      });
    });
  }

  return { open, close, isOpen };
})();