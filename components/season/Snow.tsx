import type { CSSProperties } from "react";

const FLAKES = 26;

/** Azar determinista 0–99 por copo y propiedad: sin él caen en filas. */
const mix = (i: number, salt: number) => ((i + 1) * (i + salt) * 7919) % 101 % 100;

/**
 * Nieve del modo navidad: CSS puro, solo `transform`, sin JavaScript por cuadro.
 * Siempre está en la página y el CSS la muestra solo en temporada.
 *
 * Va DELANTE del contenido para que se note, pero no recibe toques y queda
 * debajo de la cabecera y de las ventanas. La monta `AppShell` solo cuando hay
 * marco: durante la carrera no existe, nada se mueve sobre el texto que se
 * teclea.
 *
 * Posiciones deterministas por índice: servidor y cliente coinciden.
 */
export default function Snow() {
  return (
    <div aria-hidden className="snow">
      {Array.from({ length: FLAKES }, (_, i) => {
        const glyph = i % 3 === 0;
        return (
          <span
            key={i}
            className={glyph ? "flake flake-glyph" : "flake"}
            style={
              {
                left: `${(i * 100) / FLAKES}%`,
                "--s": `${4 + (i % 4) * 1.5}px`,
                "--dur": `${11 + mix(i, 3) / 10}s`,
                "--delay": `-${mix(i, 17) / 5}s`,
                "--drift": `${((i % 5) - 2) * 22}px`,
                opacity: glyph ? 0.8 : 0.55 + (i % 3) * 0.15,
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
