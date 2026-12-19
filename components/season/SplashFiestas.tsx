import type { CSSProperties } from "react";

/** Contorno oscuro continuo + relleno, por pieza. */
function Piece({ d, fill }: { d: string; fill: string }) {
  return (
    <path
      d={d}
      fill={fill}
      stroke="#11231d"
      strokeWidth="30"
      strokeLinejoin="round"
      paintOrder="stroke"
    />
  );
}

/**
 * Entrada navideña. CONTINÚA la pantalla de carga de MiniPay (mismo fondo, y
 * el icono en el mismo sitio y tamaño en que MiniPay lo deja): al icono le cae
 * el gorro, la tecla se hunde al recibirlo, y "¡Felices fiestas!" se ESCRIBE
 * debajo, pequeño. Unos 2 s. Rediseñada el 2026-12-18: la anterior era una
 * pantalla verde con la tecla a medio ancho, y a Juan le pareció enorme.
 *
 * El gorro va en piezas (tela, borde y pompón) para que el pompón se balancee.
 * Es el mismo dibujo del gorro de Avíspate.
 *
 * Componente de SERVIDOR a propósito: HTML estático y CSS (solo transform y
 * opacity), cero JavaScript. El CSS lo muestra con `<html data-splash>`, que
 * pone el script del `<head>` (lib/season.ts) una vez por sesión.
 */
export default function SplashFiestas({ greeting }: { greeting: string }) {
  // Índice global de cada letra, agrupadas por palabra para no partirlas.
  const words = greeting.split(" ");
  const offsets = words.map((_, i) =>
    words.slice(0, i).reduce((n, w) => n + w.length + 1, 0),
  );

  return (
    <div
      className="splash-fiestas"
      aria-hidden
      style={{ "--letters": greeting.length } as CSSProperties}
    >
      {Array.from({ length: 10 }, (_, i) => (
        <span
          key={i}
          className="sp-flake"
          style={{
            left: `${(i * 53 + 5) % 100}%`,
            width: `${4 + (i % 3) * 2}px`,
            height: `${4 + (i % 3) * 2}px`,
            animationDelay: `${((i * 7) % 12) / 10}s`,
          }}
        />
      ))}

      <div className="sp-tile">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="sp-key" src="/brand/typerush-icon.webp" alt="" />
        {/* ⚠️ Lo que cae es el <span>, no el <svg>. Safari de iPhone (el de
            MiniPay) no aplica `transform` animado al <svg> raíz: solo animaba
            la opacidad, y el gorro aparecía ya puesto en vez de caer (video
            de Juan, 2026-12-18). Una caja HTML sí se mueve en todos. */}
        <span className="sp-hat">
          <svg
            className="sp-hat-art"
            viewBox="378 196 622 396"
            xmlns="http://www.w3.org/2000/svg"
          >
            <Piece
              fill="#e0232b"
              d="M683.4,240.8c.7-.1,1.4-.1,2.2-.1c10.7,.1,20.9,.5,31.4,3.3c.6,.2,1.3,.3,2,.5c24.1,6.6,46,18.1,66,33c2,1.5,4,3,6.1,4.5c9.4,6.8,18.2,14.2,26.9,22c1,.8,1.9,1.7,2.9,2.6c13.5,12.1,27.2,24.8,38.1,39.4c.9,1.2,1.8,2.3,2.7,3.5C891,387,891,387,891,400c-1.8,1.2-1.8,1.2-4.4,2.6c-10.7,6.2-18.8,15.1-25.6,25.4c-5.6-.5-9.4-2.6-14.1-5.4c-.7-.5-1.5-.9-2.2-1.4c-7-4.2-13.4-9-19.7-14.2c-1.1-.9-2.2-1.7-3.2-2.6c-5.8-4.5-5.8-4.5-7.8-6.4c0-.7,0-1.3,0-2c-.6-.2-1.1-.5-1.7-.7c-6.9-3.9-12.3-11.1-17.4-17.1c-23.8-27.4-50-53.6-85.1-65.5c-.8-.3-1.5-.5-2.3-.8c-4.8-1.6-9.4-2.4-14.5-2.9c-.3,.7-.7,1.3-1,2c.7,.2,1.4,.5,2.1,.7c3.5,1.5,6.4,3.6,9.4,5.8c.6,.4,1.2,.9,1.9,1.3c13.2,9.7,26.4,19.6,37.8,31.4c1.7,1.7,3.5,3.3,5.4,4.8c3.9,3.3,7.1,7.1,10.4,11c.4,.4,.4,.4,2.2,2.5c11.5,13.3,25.9,31.1,29.8,48.5c-4-.6-7.4-1.9-11-3.6c-37-16.5-79.7-22.7-120-23.4c-1,0-1.9,0-2.9-.1c-53.1-1-108.7,6.4-158.3,25.7c-2.9,1.1-5.7,1.9-8.8,2.4c14.3-47.2,47.6-91.4,81-127c.7-.7,1.3-1.4,2-2.1c28.3-29.7,69.6-48.1,110.4-48.1Z"
            />
            <Piece
              fill="#ffffff"
              d="M779,432c1,.5,2.1,1,3.1,1.5c20.7,10.7,36.7,27.1,43.9,49.3c.4,1.1,.7,2.1,1,3.2c.2,.7,.5,1.5,.7,2.3c3.5,12.3,2.2,27-2.7,38.7c-1.8,3.2-3.7,6.1-6,9c-5.1-.6-8.8-3-13.1-5.5C774.6,512.7,739.5,502.4,704,497c-.5-.1-.5-.1-3.2-.5c-35-5.2-71.9-4.1-106.8,.5c-1.1,.1-2.3,.3-3.4,.4c-54.2,7.2-109.5,23.7-154.8,55c-.7,.4-1.3,.9-2,1.3c-1.7,1.2-3.3,2.5-5,3.7c-2.8,1.6-2.8,1.6-5.5,1.6c-5-2.1-7-7.5-9.3-12.1c-5.5-14.4-2.3-31.9,3.5-45.5c17.4-36.7,53.7-57.5,90.4-71c77.2-27.4,172.4-34,251.9-6.8c7.3,2.8,13.3,5.5,19.2,8.4Z"
            />
            <g className="sp-pompom">
              <Piece
                fill="#ffffff"
                d="M939.8,418.5c9.7,6.6,16.7,15.1,19.7,26.6c2.1,12.7,.6,24.6-6.2,35.7c-7.3,9.9-16.7,17.5-29.1,20c-13.9,1.5-25-1.2-36.3-9.3c-9.1-7.3-14.3-17-15.9-28.5c-1.1-13.9,2.1-25.5,11.2-36.2c15.2-16,37.6-19.6,56.6-8.3Z"
              />
            </g>
          </svg>
        </span>
      </div>

      <p className="sp-greet">
        {words.map((word, w) => (
          <span key={w} className="sp-word">
            {[...word].map((ch, i) => (
              <span
                key={i}
                className="sp-letter"
                style={{ "--i": offsets[w] + i } as CSSProperties}
              >
                {ch}
              </span>
            ))}
          </span>
        ))}
        <span className="sp-caret" />
      </p>
    </div>
  );
}
