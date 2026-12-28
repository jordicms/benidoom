// La edición portátil incluye los mismos recursos del servidor en etiquetas
// de datos. El juego y el cargador son idénticos en ambas ediciones.
const resources = typeof BENIDOOM_ASSETS === 'undefined' ? {} : BENIDOOM_ASSETS
export function asset(name) {
  return document.getElementById('asset-' + name)?.textContent || resources[name] || './' + name
}
