// Applique le thème avant le premier affichage, pour éviter un flash de couleur.
// Fichier séparé (et non un script en ligne) pour respecter la CSP « script-src 'self' ».
// Même logique que src/services/themeService.js.
(function () {
  var preference = 'system';
  try {
    var saved = window.localStorage.getItem('react-quiz:theme');
    if (saved === 'light' || saved === 'dark' || saved === 'system') preference = saved;
  } catch {
    // Stockage indisponible : on garde « system ».
  }
  var dark =
    preference === 'dark' ||
    (preference === 'system' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);
  var theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
})();
