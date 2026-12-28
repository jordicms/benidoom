// La edición portátil incluye los mismos recursos del servidor en etiquetas
// de datos. El juego y el cargador son idénticos en ambas ediciones.
export function asset(name) {
  return document.getElementById('asset-' + name)?.textContent || './' + name
}
