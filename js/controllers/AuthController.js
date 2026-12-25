/* CONTROLADOR · Autenticación (Supabase Login / Registro / Redirección por rol) */
PF.Controllers.Auth = (function () {
    const V = PF.Views;

    function validate({ isRegister, email, pass, pass2 }) {
        if (!email || !pass) return 'Ingresá tu correo y contraseña';
        if (isRegister) {
            if (pass.length < 6) return 'La contraseña debe tener al menos 6 caracteres';
            if (pass !== pass2) return 'Las contraseñas no coinciden';
        }
        return '';
    }

    async function redirectByRole() {
        const info = await PF.Supabase.loadSessionAndRole();
        if (info && info.profile && info.profile.role === 'client') {
            window.location.replace('perfil.html');
            return;
        }
        window.location.replace('index.html');
    }

    async function authenticate(payload, ctl, onAuthenticated) {
        const err = validate(payload);
        if (err) {
            ctl.setError(err);
            return;
        }

        ctl.setBusy(true);
        try {
            if (payload.isRegister) {
                const res = await PF.Supabase.signUp(payload.email, payload.pass);
                if (res && res.needsEmailConfirm) {
                    ctl.switchToLogin('Cuenta creada. Revisá tu correo para confirmar y luego iniciá sesión.');
                    return;
                }
            } else {
                await PF.Supabase.signIn(payload.email, payload.pass);
            }

            V.Auth.hide();
            if (typeof onAuthenticated === 'function') {
                await onAuthenticated();
            } else {
                await redirectByRole();
            }
        } catch (e) {
            ctl.setBusy(false);
            const rawMsg = (e && e.message) ? e.message : 'No se pudo completar la operación';
            if (/Email not confirmed/i.test(rawMsg)) {
                ctl.setError('Tu correo aún no está confirmado. Revisá tu bandeja o pedile al entrenador que active tu cuenta.');
            } else if (/Invalid login credentials/i.test(rawMsg)) {
                ctl.setError('Correo o contraseña incorrectos (si acabás de crear la cuenta, verificá que esté confirmada en Supabase).');
            } else if (/autorizado|whitelist|Database error saving new user/i.test(rawMsg)) {
                ctl.setError('Este correo no está autorizado por el entrenador en PRIMEFORM.');
            } else {
                ctl.setError(rawMsg);
            }
        }
    }

    function goToLogin() {
        if (!window.location.pathname.toLowerCase().endsWith('/login.html') && !window.location.pathname.toLowerCase().endsWith('login.html')) {
            window.location.replace('login.html');
            return;
        }
        V.Auth.render({
            onSubmit: (payload, ctl) => authenticate(payload, ctl, redirectByRole)
        });
    }

    async function checkAndRoute({ onAdmin, onClient }) {
        if (!PF.Supabase || !PF.Supabase.ready()) {
            V.Auth.hide();
            onAdmin && onAdmin();
            return;
        }

        try {
            const { session, profile } = await PF.Supabase.loadSessionAndRole();
            if (!session) {
                goToLogin();
                return;
            }

            V.Auth.hide();
            if (profile && profile.role === 'client') {
                onClient && onClient(profile);
                return;
            }
            onAdmin && onAdmin(profile);
        } catch (e) {
            goToLogin();
        }
    }

    async function signOut() {
        if (PF.Supabase && PF.Supabase.signOut) {
            try { await PF.Supabase.signOut(); } catch (e) { /* nada */ }
        }
        window.location.replace('login.html');
    }

    return { checkAndRoute, authenticate, redirectByRole, goToLogin, signOut };
})();