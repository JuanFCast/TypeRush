/**
 * Iconos de interfaz de TypeRush (trofeo y usuario), en SVG y no en emoji.
 *
 * Un emoji lo dibuja cada sistema operativo a su manera y no hereda el color:
 * el mismo trofeo se veía dorado en la navegación, plano en el título del
 * historial y distinto en Windows. Estos heredan `currentColor` y son el mismo
 * recurso en la navegación, los títulos y los estados vacíos.
 *
 * El rayo de la marca vive aparte, en `TypeRushBolt`.
 */
export function TrophyIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M7 6H4.5a2.5 2.5 0 0 0 2.5 4.5M17 6h2.5a2.5 2.5 0 0 1-2.5 4.5" />
      <path d="M12 14v3m-3 3h6" />
    </svg>
  );
}

export function UserIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </svg>
  );
}

/** Barras de un gráfico: la página pública de estadísticas y su enlace. */
export function ChartIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M4 20h16" />
      <path d="M7 20v-6M12 20V6M17 20v-9" />
    </svg>
  );
}

/** Chevron de "esto lleva a otro sitio". Se rota con CSS si hace falta. */
export function ChevronRightIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="m9 5 7 7-7 7" />
    </svg>
  );
}

/**
 * Boleta del sorteo. Dibujo propio y no el emoji 🎟️, que en algunos teléfonos
 * sale como una línea negra: es el símbolo que el jugador tiene que reconocer
 * igual en el premio, en el ranking, en el resultado y en la explicación.
 */
export function TicketIcon({
  className = "",
  ghost = false,
}: {
  className?: string;
  /** Hueco de una boleta que aún no se tiene: solo el contorno punteado. */
  ghost?: boolean;
}) {
  const outline =
    "M3.5 1.5h23a2 2 0 0 1 2 2v3.2a3.4 3.4 0 0 0 0 6.6v3.2a2 2 0 0 1-2 2h-23a2 2 0 0 1-2-2v-3.2a3.4 3.4 0 0 0 0-6.6V3.5a2 2 0 0 1 2-2Z";
  if (ghost) {
    return (
      <svg viewBox="0 0 30 20" className={className} aria-hidden>
        <path
          d={outline}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeDasharray="3 2.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 30 20" className={className} aria-hidden>
      <path
        d={outline}
        fill="var(--color-celo)"
        stroke="var(--color-base-dark)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 4v12"
        stroke="var(--color-base-dark)"
        strokeWidth="1.5"
        strokeDasharray="2 2"
      />
      <path
        d="M13.2 4.2 7.4 10.9h3.3l-.9 4.9 5.9-6.8h-3.4Z"
        fill="var(--color-brand-deep)"
      />
    </svg>
  );
}
