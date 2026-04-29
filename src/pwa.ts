export function registerServiceWorker(): void {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      // Relative path so registration works on GitHub Pages subdirectory deployments
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    });
  }
}
