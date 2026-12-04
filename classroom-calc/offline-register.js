// The hosted calculator loads the protected system on each visit. Devices that
// installed an older release receive its worker's final cleanup update.
if (window.isSecureContext && /^https?:$/.test(location.protocol) && 'serviceWorker' in navigator) {
  const scope = new URL('./', location.href).href;
  navigator.serviceWorker.getRegistration(scope).then(registration => {
    if (registration?.scope === scope) return registration.update();
  }).catch(() => {});
}
