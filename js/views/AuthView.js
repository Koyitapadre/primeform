/* VISTA · Pantalla de inicio de sesión y activación de cuenta */
PF.Views.Auth = (function () {
    const $ = id => document.getElementById(id);

    function hide() {
        if (PF.Views.Gate) PF.Views.Gate.hide();
        const g = $('gate');
        if (g) {
            g.hidden = true;
            g.innerHTML = '';
        }
        document.body.classList.remove('gated');
    }

    function render({ onSubmit, initialError = '' }) {
        if (PF.Views.Gate) PF.Views.Gate.hide();
        const g = $('gate');
        if (!g) { onSubmit && onSubmit(null); return; }

        let isRegister = false;

        g.innerHTML = `
      <div class="gatebox" role="dialog" aria-modal="true" aria-labelledby="gLoginTitle">
        <img class="gatelogo" src="assets/logo-full.webp" alt="PRIMEFORM" width="320" height="211">
        <h1 id="gLoginTitle">Iniciar sesión</h1>
        <p id="gLoginDesc">Ingresá con tu cuenta de <b>administrador</b> o de <b>cliente</b> para acceder a PRIMEFORM.</p>
        <div class="field">
          <label for="pfLoginEmail">Correo electrónico</label>
          <input id="pfLoginEmail" type="email" autocomplete="email" placeholder="correo@ejemplo.com">
        </div>
        <div class="field">
          <label for="pfLoginPass">Contraseña</label>
          <input id="pfLoginPass" type="password" autocomplete="current-password">
        </div>
        <div class="field" id="pfConfirmWrap" hidden>
          <label for="pfLoginPass2">Confirmar contraseña</label>
          <input id="pfLoginPass2" type="password" autocomplete="new-password">
        </div>
        <div class="err" id="pfLoginErr" role="alert">${PF.Utils && PF.Utils.esc ? PF.Utils.esc(initialError) : initialError}</div>
        <button class="btn primary" id="pfLoginBtn" type="button">Entrar</button>
        <div style="margin-top:12px;text-align:center">
          <button class="linkbtn" id="pfToggleAuthMode" type="button">¿Primera vez como cliente? Creá tu contraseña</button>
        </div>
      </div>`;
        g.hidden = false;
        document.body.classList.add('gated');

        const titleEl = $('gLoginTitle');
        const descEl = $('gLoginDesc');
        const emailEl = $('pfLoginEmail');
        const passEl = $('pfLoginPass');
        const confirmWrap = $('pfConfirmWrap');
        const pass2El = $('pfLoginPass2');
        const errEl = $('pfLoginErr');
        const btnEl = $('pfLoginBtn');
        const toggleBtn = $('pfToggleAuthMode');

        function syncModeUI() {
            errEl.textContent = '';
            errEl.style.color = '';
            pass2El.value = '';
            confirmWrap.hidden = !isRegister;
            if (isRegister) {
                titleEl.textContent = 'Activar cuenta de cliente';
                descEl.innerHTML = 'Ingresá el <b>correo autorizado</b> por tu entrenador y creá tu contraseña.';
                passEl.setAttribute('autocomplete', 'new-password');
                btnEl.textContent = 'Crear contraseña y entrar';
                toggleBtn.textContent = 'Ya tengo contraseña · Iniciar sesión';
            } else {
                titleEl.textContent = 'Iniciar sesión';
                descEl.innerHTML = 'Ingresá con tu cuenta de <b>administrador</b> o de <b>cliente</b> para acceder a PRIMEFORM.';
                passEl.setAttribute('autocomplete', 'current-password');
                btnEl.textContent = 'Entrar';
                toggleBtn.textContent = '¿Primera vez como cliente? Creá tu contraseña';
            }
        }

        const ctl = {
            setError(msg, isSuccess = false) {
                errEl.style.color = isSuccess ? '#4ade80' : '';
                errEl.textContent = msg;
            },
            setBusy(busy) {
                btnEl.disabled = busy;
                btnEl.textContent = busy
                    ? (isRegister ? 'Creando cuenta…' : 'Ingresando…')
                    : (isRegister ? 'Crear contraseña y entrar' : 'Entrar');
            },
            switchToLogin(notice = '') {
                isRegister = false;
                syncModeUI();
                if (notice) ctl.setError(notice, true);
                btnEl.disabled = false;
            }
        };

        toggleBtn.addEventListener('click', () => {
            isRegister = !isRegister;
            syncModeUI();
            emailEl.focus();
        });

        const handleSubmit = () => {
            ctl.setError('');
            onSubmit({
                isRegister,
                email: (emailEl.value || '').trim().toLowerCase(),
                pass: passEl.value || '',
                pass2: pass2El.value || ''
            }, ctl);
        };

        btnEl.addEventListener('click', handleSubmit);
        [emailEl, passEl, pass2El].forEach(inp => inp.addEventListener('keydown', e => {
            if (e.key === 'Enter') handleSubmit();
        }));
        emailEl.focus();
    }

    return { render, hide };
})();