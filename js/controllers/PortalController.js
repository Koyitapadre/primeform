/* CONTROLADOR · Vista de cliente */
PF.Controllers.Portal = (function () {
  const V = PF.Views;
  let fixedClientId = null;

  function setFixedClient(id) {
    fixedClientId = id || null;
  }

  function render(overrideClientId) {
    const isClientRole = !!(PF.Supabase && PF.Supabase.role && PF.Supabase.role() === 'client');
    const targetId = overrideClientId || fixedClientId || (isClientRole ? (PF.Supabase.clientId && PF.Supabase.clientId()) : V.Portal.selected());

    if (!isClientRole) {
      V.Portal.renderPicker(PF.Store.list('clients'));
    }

    const idToUse = targetId || (isClientRole ? null : V.Portal.selected());
    V.Portal.render(PF.Selectors.portalFor(idToUse), { viewer: isClientRole });
  }

  function init() {
    PF.Events.on('portal:select', () => {
      if (!fixedClientId) render();
    });
  }

  return { init, render, setFixedClient };
})();