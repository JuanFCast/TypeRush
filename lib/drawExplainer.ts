/**
 * Cuándo se abre sola la explicación del sorteo. Vive aparte del componente
 * para que el lobby pueda decidirlo sin cargar la ventana (`dynamic()`).
 *
 * Se abre UNA vez a quien ya había visto el tutorial en una visita anterior: los
 * que aprendieron "el #1 se lo lleva todo" y, en su segunda visita, los nuevos.
 * Nunca se encadenan las dos ventanas.
 */
export const HOWTO_SEEN_KEY = "typerush.howto.v1";
export const DRAW_EXPLAINER_SEEN_KEY = "typerush.draw-explainer.v1";

/**
 * PPM aproximadas que dan 2 y 3 boletas con pocos errores (ver `TICKET_STEP`).
 * Orientan a quien no sabe qué es "500 puntos"; lo que cuenta es el puntaje.
 */
export const TICKET_WPM_HINT = [25, 33] as const;

export function markDrawExplainerSeen(): void {
  try {
    window.localStorage.setItem(DRAW_EXPLAINER_SEEN_KEY, "1");
  } catch {
    // Sin persistencia se cierra igual en esta visita.
  }
}
