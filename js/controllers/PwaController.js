/* CONTROLADOR · Instalar como aplicación */
PF.Controllers.Pwa = (function () {
  const V = PF.Views; let ready = false;
  const dismissed = () => !!(PF.Meta && PF.Meta.get().installDismissed);
  function render() {
    if (V.Install && V.Install.renderCard) V.Install.renderCard();
    const canShowBanner = !!(
      PF.Config && PF.Config.mode !== 'clientes' && PF.Config.mode !== 'dev' &&
      PF.Pwa && typeof PF.Pwa.platform === 'function' &&
      PF.Pwa.platform() !== 'desktop' &&
      !PF.Pwa.isStandalone() &&
      !dismissed()
    );
    if (V.Install && V.Install.renderBanner) V.Install.renderBanner(canShowBanner);
  }
  function init() {
    if (ready) return; ready = true;
    PF.Events.on('pwa:help', () => V.Install.open());
    PF.Events.on('pwa:install', async () => { const r = await PF.Pwa.install(); if (r === 'accepted') { V.Modal.close(); V.Toast.show('Instalando… buscá el ícono de PRIMEFORM'); } });
    PF.Events.on('pwa:dismiss', () => { PF.Meta.set({ installDismissed: PF.Utils.today() }); V.Install.renderBanner(false); });
    PF.Pwa.onChange(render);
  }
  return { init, render };
})();
