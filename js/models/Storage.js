/* ============================================================
   MODELO · Storage (Modo 100 % Nube / Sin persistencia local)
   No lee ni escribe en localStorage: todos los datos viven en memoria
   durante la sesión y se persisten exclusivamente en Supabase.
   ============================================================ */
PF.Storage = (function () {
  const LEGACY_KEYS = ['primeform_fitness_v01', 'primeform_meta_v1', 'primeform_vault_v1'];

  function purgeLocal() {
    try {
      LEGACY_KEYS.forEach(k => localStorage.removeItem(k));
    } catch (e) { /* nada */ }
  }

  purgeLocal();

  return {
    KEY: 'primeform_fitness_v01',
    available() { return true; },
    read() { purgeLocal(); return {}; },
    write() { purgeLocal(); return true; },
    clear() { purgeLocal(); }
  };
})();

/* Preferencias en memoria (no escribe en localStorage) */
PF.Meta = (function () {
  let mem = { accepted: PF.Utils ? PF.Utils.today() : '2026-01-01', legalV: (PF.Legal && PF.Legal.VERSION) || '1' };
  return {
    KEY: 'primeform_meta_v1',
    get() { return { ...mem }; },
    set(patch) { mem = { ...mem, ...(patch || {}) }; }
  };
})();
