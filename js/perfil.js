/* ============================================================
   PRIMEFORM · Arranque exclusivo de Perfil (Cliente)
   ============================================================ */
(function () {
    const C = PF.Controllers;

    function showPortal() {
        const g = document.getElementById('gate');
        if (g) { g.hidden = true; g.innerHTML = ''; }
        document.body.classList.remove('gated');
    }

    async function initPerfil() {
        if (!PF.Supabase || !PF.Supabase.ready()) {
            window.location.replace('login.html');
            return;
        }

        let session = null;
        let profile = null;

        try {
            const res = await PF.Supabase.loadSessionAndRole();
            session = res && res.session;
            profile = res && res.profile;
        } catch (e) {
            console.error('[PRIMEFORM perfil] Error verificando sesión:', e);
            window.location.replace('login.html');
            return;
        }

        if (!session) {
            window.location.replace('login.html');
            return;
        }

        if (profile && profile.role === 'admin') {
            window.location.replace('index.html');
            return;
        }

        // Ya sabemos que es un cliente autenticado: quitamos el blur de inmediato
        showPortal();

        const logoutBtn = document.getElementById('pfClientLogoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                try { await PF.Supabase.signOut(); } catch (e) { /* nada */ }
                window.location.replace('login.html');
            });
        }

        try {
            [C.Portal, C.Report, C.Legal, C.Pwa].forEach(c => c && c.init && c.init());
            PF.Events.on('modal:close', () => PF.Views.Modal.close());

            PF.Events.on('exercise:guide', ({ name }) => {
                if (!name || !PF.Views.ExerciseGuide) return;

                const storeExercises = (PF.Store && PF.Store.list) ? PF.Store.list('exercises') : [];
                const match = storeExercises.find(
                    ex => (ex.name || '').toLowerCase() === String(name).toLowerCase()
                );

                const libMatch = (!match && PF.ExerciseLibrary && PF.ExerciseLibrary.find)
                    ? PF.ExerciseLibrary.find(name)
                    : null;

                const exercise = match || libMatch || {
                    name,
                    tpl: 'squat',
                    group: 'General',
                    equip: '—',
                    desc: 'Guía general del ejercicio.',
                    builtin: false
                };

                PF.Views.ExerciseGuide.open(exercise);
            });

            const remote = await PF.Supabase.pullAll();
            if (PF.Store && PF.Store.loadEphemeral) {
                PF.Store.loadEphemeral(remote);
            }

            const cid =
                (PF.Supabase.clientId && PF.Supabase.clientId()) ||
                (remote && remote.clients && remote.clients[0] && remote.clients[0].id) ||
                null;

            if (C.Portal && C.Portal.setFixedClient) C.Portal.setFixedClient(cid);
            if (C.Portal && C.Portal.render) C.Portal.render(cid);

            PF.Pwa && PF.Pwa.register && PF.Pwa.register();
        } catch (e) {
            console.error('[PRIMEFORM perfil] Error cargando datos del cliente:', e);
            const portalBody = document.getElementById('portalBody');
            if (portalBody) {
                portalBody.innerHTML = `<div class="card" style="padding:20px"><h3>No se pudo cargar tu perfil</h3><p class="muted">${(e && e.message) ? e.message : 'Error al consultar tus datos en la nube.'}</p></div>`;
            }
            if (PF.Views && PF.Views.Toast) {
                PF.Views.Toast.show('Error al cargar los datos del perfil');
            }
        }
    }

    initPerfil();
})();