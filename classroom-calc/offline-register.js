// The saved HTML is independent of service workers and also works from file://.
if (window.isSecureContext && /^https?:$/.test(location.protocol) && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    // Private browsing can disable offline storage; the downloadable HTML still works.
  });
}
