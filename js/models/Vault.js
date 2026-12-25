/* ============================================================
   MODELO · Vault (Desactivado en modo 100 % Supabase)
   Limpia cualquier bóveda local previa y no guarda nada en localStorage.
   ============================================================ */
PF.Vault = (function () {
  const KEY = 'primeform_vault_v1';
  try { localStorage.removeItem(KEY); } catch (e) { /* nada */ }

  return {
    isEnabled() { return false; },
    active() { return false; },
    supported() { return !!(window.crypto && crypto.subtle); },
    async setup() { try { localStorage.removeItem(KEY); } catch (e) { } },
    async unlock() { throw new Error('sin-boveda'); },
    async verify() { return false; },
    save() { return Promise.resolve(); },
    lock() { },
    disable() { try { localStorage.removeItem(KEY); } catch (e) { } }
  };
})();