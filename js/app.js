/* ============================================================
   PRIMEFORM · Arranque unificado (Admin / Cliente / Enlace)
   ============================================================ */
(function () {
  const C = PF.Controllers;

  function bootAdmin() {
    document.body.classList.remove('viewer-mode');
    if (C.Portal && C.Portal.setFixedClient) C.Portal.setFixedClient(null);
    [
      C.App, C.Clients, C.Workouts, C.Measures, C.Nutrition, C.Checkins,
      C.Library, C.Portal, C.Learn, C.Legal, C.Share, C.Sync, C.Pwa,
      C.Report, C.Settings, C.Security
    ].forEach(c => c && c.init && c.init());
    C.Security.start();
    PF.Pwa && PF.Pwa.register && PF.Pwa.register();
    C.Pwa && C.Pwa.render && C.Pwa.render();
  }

  function bootClient() {
    const file = (window.location.pathname.split('/').pop() || '').toLowerCase();
    if (file !== 'perfil.html') {
      window.location.replace('perfil.html');
      return;
    }
    if (C.Portal && C.Portal.init) C.Portal.init();
  }

  window.addEventListener('hashchange', () => {
    if (C.Share && C.Share.isLink && C.Share.isLink()) location.reload();
  });

  if (C.Share && C.Share.isLink && C.Share.isLink()) {
    PF.Views.Auth && PF.Views.Auth.hide && PF.Views.Auth.hide();
    C.Share.startViewer && C.Share.startViewer();
    return;
  }

  if (PF.Supabase && PF.Supabase.ready && PF.Supabase.ready()) {
    PF.Supabase.loadSessionAndRole()
      .then(({ session, profile }) => {
        if (!session) {
          const file = (window.location.pathname.split('/').pop() || '').toLowerCase();
          if (file !== 'login.html') window.location.replace('login.html');
          return;
        }
        PF.Views.Auth && PF.Views.Auth.hide && PF.Views.Auth.hide();
        if (profile && profile.role === 'client') bootClient();
        else bootAdmin();
      })
      .catch(() => {
        const file = (window.location.pathname.split('/').pop() || '').toLowerCase();
        if (file !== 'login.html') window.location.replace('login.html');
      });
    return;
  }

  bootAdmin();
})();