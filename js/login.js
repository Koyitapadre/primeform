/* ============================================================
   PRIMEFORM · Arranque exclusivo de login.html
   ============================================================ */
(function () {
    if (!PF.Views || !PF.Views.Auth || !PF.Controllers || !PF.Controllers.Auth) return;

    PF.Views.Auth.render({
        onSubmit: function (payload, ctl) {
            PF.Controllers.Auth.authenticate(payload, ctl, async function () {
                if (!PF.Supabase || !PF.Supabase.loadSessionAndRole) {
                    window.location.replace('index.html');
                    return;
                }
                const info = await PF.Supabase.loadSessionAndRole();
                if (info && info.profile && info.profile.role === 'client') {
                    window.location.replace('perfil.html');
                } else {
                    window.location.replace('index.html');
                }
            });
        }
    });
})();