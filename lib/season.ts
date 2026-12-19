/**
 * Temporadas de la app. Hoy solo una: Navidad. Mismo modelo que Avíspate.
 *
 * Se enciende sola del 1 de diciembre al 10 de enero, con la fecha del TELÉFONO
 * del jugador, y se apaga sola el 11 de enero, sin desplegar nada. Encima:
 *   · el jugador puede apagarla o encenderla en Perfil (localStorage);
 *   · `?navidad=1` / `?navidad=0` en la URL la fuerza y queda guardado.
 *
 * Todo lo que cambia es CSS: `<html data-season="navidad">` enciende el gorro,
 * las luces, el acebo y la nieve (ver globals.css). El atributo lo pone
 * `SEASON_INIT_SCRIPT` en el `<head>` ANTES de pintar, así no hay destello.
 *
 * Sin imports: el layout (componente de servidor) lee el script de aquí.
 */

export const SEASON_KEY = "typerush.navidad"; // "on" | "off" | ausente = por fecha
export const SEASON_EVENT = "typerush-season";
/** sessionStorage: la entrada "¡Felices fiestas!" ya se vio en esta sesión. */
export const SPLASH_KEY = "typerush.splash";
/** Lo que dura la entrada (components/season/SplashFiestas.tsx), con su salida. */
export const SPLASH_MS = 2500;
/** Nunca antes de este tiempo tras el evento `load`. */
export const SPLASH_START_AFTER_LOAD_MS = 250;
/**
 * Y nunca antes de este tiempo desde que se abrió la app (`performance.now()`
 * cuenta desde el inicio de la navegación). MEDIDO en tres videos del iPhone de
 * Juan (2026-12-18): la pantalla de carga de MiniPay queda opaca ~1,55 s y
 * termina de irse ~1,7 s después de abrir, AUNQUE nuestra página ya haya
 * cargado. Con solo la regla del `load`, el gorro caía escondido detrás.
 */
export const SPLASH_START_MIN_MS = 2000;
/** Tope: si `load` no llega (algún recurso colgado), arranca igual a los 7 s. */
export const SPLASH_START_CAP_MS = 7000;

/** Del 1-dic al 10-ene, ambos incluidos (getMonth: 11 = diciembre). */
export function inChristmasWindow(d: Date = new Date()): boolean {
  return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 10);
}

/**
 * La misma regla que `isChristmas()`, en una línea para el `<head>`. Si cambias
 * una, cambia la otra (`tests/season.test.mjs` las compara).
 *
 * Además enciende la entrada UNA vez por sesión, en tres tiempos:
 *   · `data-splash="1"`: se ve, QUIETA (el icono, igual que en la carga de
 *     MiniPay). El gorro y el saludo, ocultos y SIN animación: no se pausan
 *     y reanudan, porque al reanudar Safari de iPhone a veces se saltaba la
 *     caída del gorro (globals.css lo explica).
 *   · `data-splash="run"`: corren cuando se cumplen LAS DOS: la página terminó
 *     de cargar (+250 ms) y pasaron 2 s desde que se abrió la app.
 *     ⚠️ No antes: MiniPay tapa la app con su pantalla de carga ~1,7 s desde
 *     que se abre (medido en tres videos del iPhone de Juan, 2026-12-18), y el
 *     gorro caía ESCONDIDO detrás; al quitarse MiniPay ya estaba puesto. Tope
 *     de 7 s por si `load` no llega.
 *   · `data-splash="out"`: a los SPLASH_MS de arrancar, o al primer toque; 300 ms
 *     en los que la capa sigue tapando, para que ese toque no caiga en un botón.
 */
export const SEASON_INIT_SCRIPT =
  `try{var r=document.documentElement,q=new URLSearchParams(location.search).get('navidad');` +
  `if(q==='1')localStorage.setItem('${SEASON_KEY}','on');` +
  `else if(q==='0')localStorage.setItem('${SEASON_KEY}','off');` +
  `var p=localStorage.getItem('${SEASON_KEY}'),d=new Date(),` +
  `w=d.getMonth()===11||(d.getMonth()===0&&d.getDate()<=10);` +
  `if(p==='on'||(p!=='off'&&w)){r.dataset.season='navidad';` +
  `if(!sessionStorage.getItem('${SPLASH_KEY}')){sessionStorage.setItem('${SPLASH_KEY}','1');r.dataset.splash='1';` +
  `var e=function(){var v=r.dataset.splash;if(v==='1'||v==='run'){r.dataset.splash='out';setTimeout(function(){delete r.dataset.splash},300)}};` +
  `var g=function(){if(r.dataset.splash==='1'){r.dataset.splash='run';setTimeout(e,${SPLASH_MS - 300})}};` +
  `var s=function(){var n=performance.now();setTimeout(g,Math.max(${SPLASH_START_AFTER_LOAD_MS},${SPLASH_START_MIN_MS}-n))};` +
  `document.readyState==='complete'?s():addEventListener('load',s);` +
  `setTimeout(g,${SPLASH_START_CAP_MS});` +
  `addEventListener('pointerdown',e,{capture:true,once:true})}}}catch(x){}`;

function readPref(): string | null {
  try {
    return window.localStorage.getItem(SEASON_KEY);
  } catch {
    return null;
  }
}

/** ¿Está encendida ahora? (preferencia del jugador; si no hay, la fecha). */
export function isChristmas(): boolean {
  const p = readPref();
  if (p === "on") return true;
  if (p === "off") return false;
  return inChristmasWindow();
}

/**
 * Encender o apagar desde Perfil. Volver a encenderla dentro de la fecha BORRA
 * la preferencia, para que el 11 de enero se apague sola igual.
 */
export function setChristmas(on: boolean): void {
  try {
    if (on && inChristmasWindow()) window.localStorage.removeItem(SEASON_KEY);
    else window.localStorage.setItem(SEASON_KEY, on ? "on" : "off");
  } catch {
    // Sin localStorage, el cambio dura lo que dure la página.
  }
  if (on) document.documentElement.dataset.season = "navidad";
  else delete document.documentElement.dataset.season;
  window.dispatchEvent(new Event(SEASON_EVENT));
}
