/* CONTROLADOR · App: navegación dinámica (AJAX/fetch + History API), re-dibujado y utilidades */
PF.Controllers.App = (function () {
  const V = PF.Views;
  const PAGE_ROUTES = {
    dashboard: 'index.html',
    clients: 'clientes.html',
    workouts: 'entrenamientos.html',
    progress: 'progreso.html',
    nutrition: 'nutricion.html',
    checkins: 'revisiones.html',
    library: 'biblioteca.html',
    portal: 'perfil.html',
    settings: 'ajustes.html'
  };

  let navSeq = 0;

  function controllerForPage(page) {
    const C = PF.Controllers;
    return {
      dashboard: C.Dashboard,
      clients: C.Clients,
      workouts: C.Workouts,
      progress: C.Measures,
      nutrition: C.Nutrition,
      checkins: C.Checkins,
      library: C.Library,
      portal: C.Portal,
      settings: C.Settings
    }[page] || null;
  }

  function renderAll() {
    const C = PF.Controllers;
    const sections = [
      ['dashboard', C.Dashboard],
      ['clients', C.Clients],
      ['workouts', C.Workouts],
      ['progress', C.Measures],
      ['nutrition', C.Nutrition],
      ['checkins', C.Checkins],
      ['library', C.Library],
      ['portal', C.Portal],
      ['settings', C.Settings]
    ];
    sections.forEach(([pageId, ctrl]) => {
      if (document.getElementById('page-' + pageId) && ctrl && ctrl.render) {
        ctrl.render();
      }
    });
  }

  function syncNavState(targetUrl) {
    const currentFile = (new URL(targetUrl, window.location.href).pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.nav a, .tabbar a').forEach(link => {
      const href = (link.getAttribute('href') || '').split('#')[0].split('?')[0].toLowerCase();
      const linkFile = href.split('/').pop();
      link.classList.toggle('active', Boolean(linkFile && linkFile === currentFile));
    });
  }

  async function loadPageDynamic(url, { push = true } = {}) {
    const seq = ++navSeq;
    const contentEl = document.querySelector('.content');
    if (!contentEl || window.location.protocol === 'file:') {
      window.location.href = url;
      return;
    }

    try {
      const res = await fetch(url, { credentials: 'same-origin' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const html = await res.text();
      if (seq !== navSeq) return;

      const doc = new DOMParser().parseFromString(html, 'text/html');
      const nextContent = doc.querySelector('.content');
      if (!nextContent) {
        window.location.href = url;
        return;
      }

      contentEl.innerHTML = nextContent.innerHTML;
      if (doc.title) document.title = doc.title;

      const nextCrumb = doc.getElementById('crumb');
      const curCrumb = document.getElementById('crumb');
      if (nextCrumb && curCrumb) curCrumb.textContent = nextCrumb.textContent;

      if (push) {
        const resolved = new URL(url, window.location.href);
        if (resolved.href !== window.location.href) {
          history.pushState({ pfUrl: resolved.href }, '', resolved.href);
        }
      }

      syncNavState(url);
      V.Layout.closeMenu && V.Layout.closeMenu();
      renderAll();
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch (e) {
      window.location.href = url;
    }
  }

  function navigate(page) {
    if (document.getElementById('page-' + page)) {
      V.Layout.showPage(page);
      const ctrl = controllerForPage(page);
      if (ctrl && ctrl.render) ctrl.render();
      else renderAll();
      return;
    }
    const target = PAGE_ROUTES[page];
    if (target) loadPageDynamic(target, { push: true });
  }

  function bindDynamicLinks() {
    if (document.body.dataset.pfAjaxBound) return;
    document.body.dataset.pfAjaxBound = '1';

    document.addEventListener('click', e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = e.target.closest('a[href]');
      if (!anchor) return;
      if (anchor.hasAttribute('download') || anchor.getAttribute('target') === '_blank') return;

      const rawHref = anchor.getAttribute('href') || '';
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return;

      const resolved = new URL(anchor.href, window.location.href);
      if (resolved.origin !== window.location.origin) return;

      e.preventDefault();
      loadPageDynamic(resolved.href, { push: true });
    });

    window.addEventListener('popstate', () => {
      loadPageDynamic(window.location.href, { push: false });
    });
  }

  function requireClients() {
    if (PF.Store.hasClients()) return true;
    V.Toast.show('Primero agregá un cliente');
    return false;
  }

  /* Borrado seguro: confirmación propia (+ palabra a escribir si es muy destructivo) y «Deshacer» durante 10 s.
     o: { title, message, items, warning, typed, okLabel, done, run } */
  function confirmDelete(o) {
    V.Confirm.ask({
      title: o.title, message: o.message, items: o.items, warning: o.warning, typed: o.typed, okLabel: o.okLabel || 'Eliminar',
      onConfirm() {
        const snap = PF.Store.snapshot();
        o.run();
        const rev = PF.Store.revision();
        V.Toast.show(o.done || 'Eliminado', {
          action: {
            label: 'Deshacer', run() {
              if (PF.Store.revision() !== rev) { V.Toast.show('No se puede deshacer: hubo otros cambios después'); return; }
              PF.Store.restore(snap); V.Toast.show('Eliminación deshecha');
            }
          }
        });
      }
    });
  }

  const who = r => { const c = PF.Store.find('clients', r.clientId); return c ? c.name : 'Cliente'; };

  function deleteRecord(kind, id) {
    const r = PF.Store.find(kind, id); if (!r) return;
    const U = PF.Utils;
    const T = {
      workouts: { title: 'Eliminar rutina', message: `«${r.name}» de ${who(r)}`, items: [`${(r.exercises || []).length} ejercicios`], okLabel: 'Eliminar rutina', done: 'Rutina eliminada' },
      nutrition: { title: 'Eliminar objetivo nutricional', message: `${who(r)} · actualizado ${U.fmtDate(r.date)}`, okLabel: 'Eliminar objetivo', done: 'Objetivo nutricional eliminado' },
      checkins: { title: 'Eliminar revisión', message: `${who(r)} · ${U.fmtDate(r.date)}`, okLabel: 'Eliminar revisión', done: 'Revisión eliminada' },
      measures: { title: 'Eliminar evaluación', message: `${who(r)} · ${U.fmtDate(r.date)}`, warning: 'El progreso y los gráficos del cliente se recalcularán sin este registro.', okLabel: 'Eliminar evaluación', done: 'Evaluación eliminada' },
      exercises: { title: 'Eliminar ejercicio propio', message: `«${r.name}»`, warning: 'Las rutinas que ya lo usan conservarán el nombre, pero sin la guía de la biblioteca.', okLabel: 'Eliminar ejercicio', done: 'Ejercicio eliminado' }
    }[kind];
    if (!T) return;
    confirmDelete({ ...T, run: () => PF.Store.remove(kind, id) });
  }

  // Pinta los errores debajo de cada campo del formulario abierto
  function fail(form, result) {
    V.Forms.showErrors(form, result.errors || {});
    V.Toast.show('Revisá los campos marcados en rojo');
    return false;
  }

  function init() {
    bindDynamicLinks();
    syncNavState(window.location.href);
    PF.Store.subscribe(renderAll);
    PF.Events.on('nav', d => navigate(d.page));
    PF.Events.on('menu:toggle', () => V.Layout.toggleMenu());
    PF.Events.on('modal:close', () => V.Modal.close());
    PF.Events.on('toast:action', () => V.Toast.runAction());
  }

  return { init, renderAll, navigate, loadPageDynamic, requireClients, deleteRecord, confirmDelete, fail };
})();