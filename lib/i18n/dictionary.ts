/**
 * Todos los textos visibles de TypeRush, en español e inglés.
 *
 * El español es la base: `es` define las claves y `en` está obligado por el
 * tipo a traducirlas todas, así que una clave nueva sin traducir NO compila.
 *
 * Interpolación: `{nombre}` se reemplaza con lo que pase el llamador.
 *
 * Las claves `error.*` son especiales: las devuelven las funciones de `lib/`
 * (wallet, pagos, perfil) en vez de una frase hecha, para que el mensaje se
 * traduzca al idioma activo en el momento de pintarlo. Ver `isMessageKey`.
 */

export const es = {
  /* ------------------------------- Comunes ------------------------------- */
  "common.loading": "Cargando…",
  "common.cancel": "Cancelar",
  "common.checking": "Verificando…",
  "common.calculating": "Calculando…",

  /* ------------------------------ Metadata ------------------------------- */
  "meta.title": "TypeRush — carrera de mecanografía",
  "meta.description":
    "Escribe contra el reloj durante 45 segundos. Mide tu WPM, precisión y supera tu récord.",

  /* ------------------------------- Idioma -------------------------------- */
  "lang.aria": "Idioma de la aplicación",
  "lang.label": "Idioma",

  /* ------------------------- Cabecera / navegación ----------------------- */
  "header.tagline": "carrera de 45s",
  "nav.home": "Inicio",
  "nav.ranking": "Ranking",
  "nav.history": "Historial",
  "nav.you": "Tú",
  "sound.mute": "Silenciar sonidos",
  "sound.unmute": "Activar sonidos",

  /* ------------------------ Modalidades y retos -------------------------- */
  // Nombre del idioma que se TECLEA en cada modalidad (no el de la interfaz).
  "mode.es": "Español",
  "mode.en": "Inglés",
  "mode.es.description": "Motivación, noticias y stablecoins en español.",
  "mode.en.description": "Motivación e inglés cotidiano.",
  "challenge.motivacionEs.title": "Motivación",
  "challenge.motivacionEs.description": "Frases para darte impulso.",
  "challenge.noticiasEs.title": "Noticias",
  "challenge.noticiasEs.description": "Datos y avances del mundo.",
  "challenge.cryptoEs.title": "Stablecoins",
  "challenge.cryptoEs.description": "El mundo de las monedas digitales.",
  "challenge.funFactsEn.title": "Datos curiosos",
  "challenge.funFactsEn.description": "Cosas reales que no sabías.",
  "challenge.funnyEn.title": "Para reír",
  "challenge.funnyEn.description": "Frases locas para escribir rápido.",
  "challenge.motivationEn.title": "Motivación",
  "challenge.motivationEn.description": "Frases para no rendirte.",
  "challenge.dailyEn.title": "Inglés diario",
  "challenge.dailyEn.description": "Inglés de todos los días.",

  /* ------------------------------- Monedas ------------------------------- */
  "currency.usdt.sub": "dólares",
  "currency.copm.sub": "pesos",

  /* ------------------------------- Portada ------------------------------- */
  "home.badge.mainnet": "Celo Mainnet",
  "home.badge.minipay": "MiniPay",
  "home.badge.prizes": "Premios diarios",
  "home.title.line1": "Escribe rápido.",
  "home.title.line2": "Sube al ranking.",
  "home.title.line3": "Gana en Celo.",
  "home.sub.loading": "Carreras de {seconds} segundos",
  "home.sub.paid": "Carreras de {seconds} segundos · entrada 0,10 USDT",
  "home.sub.free": "Carreras de {seconds} segundos · primer intento gratis",
  "home.prize.title": "Premio real de hoy · el #1 se lo lleva todo",
  "home.prize.remaining": "quedan {time}",
  "home.free_used": "Intento gratis utilizado",
  "home.cta.free": "Jugar gratis",
  "home.cta.paid": "Jugar por 0,10 USDT",
  "home.note.free_used":
    "Tu intento gratis ya fue utilizado. Las siguientes carreras cuestan 0,10 USDT.",
  "home.note.default":
    "Sin registro: eliges alias y corres. Luego, entradas desde 0,10 USDT.",

  /* -------------------- Vista previa animada (RaceDemo) ------------------ */
  "demo.sentence":
    "La velocidad se entrena: una carrera a la vez y cada error corregido suma.",
  "demo.reduced": "Vista previa estática (movimiento reducido activado)",

  /* --------------------------- Pantalla de carrera ----------------------- */
  "race.time": "Tiempo",
  "race.wpm": "WPM",
  "race.accuracy": "Precisión",
  "race.errors": "Errores",
  "race.corrections_short": "Correc.",
  "race.input_label": "Campo de escritura",
  "race.tap_to_type": "Toca el texto para empezar a escribir",

  /* ------------------------------- Lobby --------------------------------- */
  "lobby.back": "Volver a los modos",
  "lobby.prize": "Premio para el #1",
  "lobby.prize_draw": "Premio de hoy · por sorteo",
  "draw.none": "Aún no hay boletas. Una partida pagada te mete al sorteo.",
  "draw.total": "{count} boletas en el sorteo de hoy",
  "draw.total_one": "1 boleta en el sorteo de hoy",
  "draw.mine": "{count} tuyas",
  "draw.mine_one": "1 tuya",
  "draw.one_ticket": "1 boleta",
  "draw.n_tickets": "{count} boletas",
  "draw.how.open": "¿Cómo funciona el sorteo?",
  "draw.how.close": "Cerrar",
  "draw.how.done": "¡Entendido!",
  "draw.how.s1.title": "Paga una partida, gana boletas",
  "draw.how.s1.text":
    "Cada partida pagada te da boletas para el sorteo de hoy. Mientras mejor escribas, más boletas ganas.",
  "draw.how.s1.t1": "Por terminar con puntos una partida pagada",
  "draw.how.s1.t_points": "Con {points} puntos o más (unas {wpm} PPM)",
  "draw.how.s1.note":
    "Hasta {max} boletas por partida, y puedes jugar todas las que quieras: se suman.",
  "draw.how.s2.title": "La gratis es para el ranking",
  "draw.how.s2.text":
    "Tu partida gratis del día te pone en el ranking, pero no da boletas. Al sorteo solo entran las pagadas.",
  "draw.how.s2.free": "Partida gratis",
  "draw.how.s2.free_gets": "Ranking",
  "draw.how.s2.paid": "Pagada · {amount}",
  "draw.how.s2.paid_gets": "Ranking + sorteo del premio",
  "draw.how.s3.title": "Una boleta se lleva todo el pozo",
  "draw.how.s3.text":
    "Cuando se acaba el tiempo de la ronda, se saca una boleta al azar. Su dueño se lleva el pozo completo de esa modalidad, directo a su wallet.",
  "draw.how.s3.example":
    "Ejemplo: hay {total} boletas y {mine} son tuyas. Tienes {pct} % de chance de ganar.",
  "draw.how.s3.note":
    "Se sortea unos {min} minutos después del cierre. Es público: en Historial puedes ver cómo salió cada ganador.",
  "draw.holders.title": "En el sorteo de hoy",
  "draw.holders.rule":
    "Cada partida pagada da 1 boleta, y 1 más por cada {points} puntos. Máximo {max} por partida.",
  "draw.holders.empty":
    "Nadie tiene boletas todavía. Una partida pagada te mete al sorteo.",
  "draw.holders.chance": "{pct} % de chance",
  "draw.holders.more": "Ver los {count}",
  "draw.holders.less": "Ver menos",
  "draw.proof.show": "¿Cómo se sorteó?",
  "draw.proof.hide": "Ocultar el sorteo",
  "draw.proof.loading": "Cargando el sorteo…",
  "draw.proof.error": "No pudimos cargar este sorteo.",
  "draw.proof.how":
    "El número ganador salió de un bloque de la red Celo creado después de cerrar la lista de boletas. Nadie podía saberlo antes.",
  "draw.proof.verified": "Volvimos a hacer la cuenta con la red Celo y coincide.",
  "draw.proof.winning": "Ganadora",
  "draw.proof.winning_value": "boleta {n} de {total}",
  "draw.proof.block": "Bloque",
  "draw.proof.seed": "Semilla",
  "draw.proof.range_one": "boleta {from}",
  "draw.proof.range": "boletas {from}–{to}",
  "lobby.win_both": "gana los dos",
  "lobby.play_free": "Jugar gratis",
  "lobby.next_free": "Próximo gratis en {time}",
  "lobby.paying": "Procesando pago…",
  "lobby.free_used": "Usaste tu tiro gratis. Elige moneda:",
  "lobby.pay": "Pagar {amount} {symbol}",
  "lobby.and_play": "y jugar",
  "card.selected": "Elegido",
  "card.your_best": "Tu mejor puntaje",
  "card.no_score": "Aún no tienes puntaje",

  /* ------------------- Tarjeta del reto diario (Jugar) ------------------- */
  "play.tag": "Reto diario",
  "play.title": "Carrera de {seconds} segundos",
  "play.support":
    "Escribe el texto exacto antes de que se acabe el tiempo. El puntaje más alto al cierre se lleva el pozo.",
  "play.support_draw":
    "Escribe el texto exacto antes de que se acabe el tiempo. Cada partida pagada te da de 1 a {max} boletas para el sorteo de hoy: a más puntaje, más boletas.",
  "play.prize.preparing": "Preparando el premio de hoy…",
  "play.prize.error": "No pudimos leer el premio de hoy.",
  "play.prize.retry": "Reintentar",
  "play.closes_in": "Cierra en {time}",
  "play.mode.label": "Idioma del texto",
  "play.challenge.label": "Reto",
  "play.entry.checking": "Comprobando tu entrada…",
  "play.entry.free": "Tienes tu intento gratis de hoy",
  "play.entry.paid": "Intento gratis usado · entrada {amount}",
  "play.entry.paid_draw":
    "Entrada {amount} · te da de 1 a {max} boletas · el 80 % va al premio",
  "play.entry.practice": "Partida de práctica, sin premio",
  "play.cta.paid": "Jugar por {amount}",
  "play.howto": "Cómo jugar",
  "entry.title": "¿Con qué quieres pagar?",
  "entry.sub": "Tu entrada entra al pozo de hoy. El #1 al cierre se lo lleva.",
  "entry.choose": "Pagar y jugar",
  "top3.title": "Top 3 de hoy",
  "top3.full": "Ver ranking completo",
  "top3.empty": "Todavía no ha jugado nadie esta ronda. Sé el primero.",

  /* --------------------------- Cómo jugar -------------------------------- */
  "howto.title": "Cómo jugar",
  "common.next": "Siguiente",
  "common.step": "Paso {n} de {total}",
  "howto.skip": "Saltar",
  "howto.try": "Quiero probar",
  "howto.play": "¡A jugar!",
  "howto.s1.title": "Un texto. {seconds} segundos.",
  "howto.s1.text":
    "Escribe exactamente lo que ves antes de que se acabe el tiempo. Más rápido y con menos errores, más puntos.",
  "howto.s2.title": "Pruébalo tú",
  "howto.s2.text": "Escribe esta frase, letra por letra.",
  "howto.s2.phrase": "vamos a correr",
  "howto.s2.hint": "Toca el texto y empieza a escribir.",
  "howto.s2.going": "Vas bien, sigue.",
  "howto.s2.wrong": "La letra roja está mal: bórrala y sigue.",
  "howto.s2.right": "¡Eso! Así se juega.",
  "howto.s2.skip": "Seguir sin probar",
  "howto.s3.title": "¿Te equivocaste? Borra y sigue",
  "howto.s3.text":
    "Los colores te dicen cómo vas. Cada error baja un poco tu puntaje, aunque lo corrijas.",
  "howto.s3.word": "correr",
  "howto.s3.wrong_letter": "t",
  "howto.s3.ok": "Bien",
  "howto.s3.ok_hint": "La letra es la correcta",
  "howto.s3.wrong": "Error",
  "howto.s3.wrong_hint": "Bórrala y escríbela de nuevo",
  "howto.s3.fixed": "Corregida",
  "howto.s3.fixed_hint": "Ya está bien, pero aquí fallaste",
  "howto.s4.title": "Listo, ¡a escribir!",
  "howto.s4.text":
    "Elige el idioma del texto y el reto que más te guste. Esto es lo que se juega cada día:",
  "howto.s4.fact_time":
    "segundos por carrera: tu puntaje sale de tu velocidad y tu precisión",
  "howto.s4.fact_free": "Una partida gratis al día en cada idioma, para el ranking",
  "howto.s4.fact_paid":
    "Cada partida pagada te da de 1 a {max} boletas para el sorteo del premio",

  /* -------------------- Toca para empezar (solo móvil) ------------------- */
  "tapstart.cta": "Toca para empezar",
  "tapstart.hint": "Así se abre el teclado antes de la cuenta regresiva.",

  /* ---------------------------- Cuenta regresiva ------------------------- */
  "countdown.warmup": "Calienta los dedos",
  "countdown.go": "¡YA!",
  "countdown.hint": "Escribe rápido, corrige errores y completa el texto.",

  /* ------------------------------ Resultado ------------------------------ */
  "result.new_best": "¡Nuevo récord!",
  "result.finished": "Carrera terminada",
  "result.wpm_caption": "palabras por minuto",
  "result.corrections": "Correcciones",
  "result.score": "Puntaje",
  "result.best_label": "Mejor puntaje:",
  "result.no_best": "Aún no tienes récord",
  "result.draw_free":
    "Las partidas gratis no entran al sorteo, pero sí al ranking de hoy.",
  "result.draw_none": "Esta partida no sumó puntos, así que no dio boletas.",
  "result.draw_one": "¡Ganaste 1 boleta para el sorteo de hoy!",
  "result.draw_many": "¡Ganaste {count} boletas para el sorteo de hoy!",
  "result.draw_next": "Llega a {points} puntos y ganas una boleta extra.",
  "result.draw_free_nudge": "Con este puntaje, una partida pagada te habría dado {count} boletas.",
  "result.draw_free_nudge_one": "Con este puntaje, una partida pagada te habría dado 1 boleta.",
  "result.wait": "Mira tu puntaje un momento…",
  "result.back_to_challenges": "Volver al reto",
  "result.play_again": "Jugar otra vez",
  "result.entry_free": "Te queda tu intento gratis de hoy.",
  "result.entry_paid": "La siguiente carrera cuesta {amount}.",
  "result.see_ranking": "Ver el ranking de la ronda",
  "result.see_ranking_short": "Ver ranking",
  "result.change_challenge": "Cambiar de reto",
  // Revancha desde el resultado: la boleta de "Jugar otra" (`lib/replayPitch.ts`).
  "replay.cta": "Jugar otra",
  "result.points_unit": "puntos",
  "result.best_short": "Tu récord",
  "replay.share": "El 80 % de cada entrada va al premio.",
  "replay.lead.empty": "Aún no hay boletas: tu próxima partida pagada podría llevárselo todo.",
  "replay.stub.would_one": "Pagando, {points} puntos te darían 1 boleta.",
  "replay.stub.would": "Pagando, {points} puntos te darían {count} boletas.",
  "replay.stub.rule": "Cada partida pagada te da de 1 a {max} boletas.",
  "result.back_home": "Volver al inicio",

  /* ------------------------------- Pago ---------------------------------- */
  "paid.confirmed": "¡Pago confirmado!",
  "paid.hint": "Estás en la ronda por el premio. Toca para empezar.",
  "paid.start": "¡Empezar!",
  "pay.step.preparing": "Preparando",
  "pay.step.confirm_wallet": "Confirma en tu wallet",
  "pay.step.confirming_network": "Confirmando en red",
  "pay.title.preparing": "Preparando el pago…",
  "pay.title.approving": "Autoriza el token en tu wallet",
  "pay.title.signing": "Esperando tu confirmación…",
  "pay.title.confirming": "Confirmando la transacción…",
  "pay.hint.wallet": "Aprueba la solicitud en MiniPay.",
  "pay.hint.wait": "Esto tarda solo unos segundos.",

  /* -------------------------- Fondos insuficientes ----------------------- */
  "funds.title": "Necesitas más {symbol}",
  "funds.body": "Para pagar la entrada necesitas {needed} {symbol}.",
  "funds.deposit": "Depositar saldo",
  "funds.send": "Envía {symbol} a tu wallet:",
  "funds.ok": "Entendido",

  /* ------------------------------- Alias --------------------------------- */
  "alias.title": "Elige tu alias",
  "alias.subtitle": "Necesitas un alias para jugar. Así apareces en los rankings.",
  "alias.placeholder": "Tu alias",
  "alias.gate.title": "Elige tu nombre para el ranking",
  "alias.gate.hint": "Así te verán los demás jugadores. Solo se pide una vez.",
  "alias.rules": "Entre 2 y 16 caracteres: letras, números, guion bajo o espacios.",
  "alias.save_and_play": "Guardar y jugar",
  "alias.continue_and_play": "Continuar y jugar",

  /* ------------------------------ Reclamo -------------------------------- */
  "claim.title": "¡Ganaste! Reclama tu premio",
  "claim.claiming": "Reclamando…",
  "claim.claimed": "Premio reclamado",
  "claim.claim": "Reclamar premio",

  /* ------------------------------ Ranking -------------------------------- */
  "ranking.title": "Ranking",
  "ranking.loading": "Cargando ranking…",
  "ranking.error": "No pudimos cargar el ranking ahora.",
  "ranking.top5": "Top 5 · {mode}",
  "ranking.empty": "Aún no hay partidas en este modo en el periodo de hoy.",
  "ranking.period": "Ronda actual",
  "ranking.your_position": "Tu posición",
  "ranking.no_score_mode":
    "Aún no tienes puntaje en {mode}. Juega una partida para aparecer aquí.",
  "ranking.you": "Tú",
  "ranking.live": "Ranking de hoy",
  "ranking.live_sub": "Los mejores puntajes de la ronda de hoy.",
  "ranking.live_sub_draw":
    "El premio se sortea entre quienes tienen boletas. El puntaje te da más boletas y tu puesto en el ranking.",
  "ranking.top_n": "Top {count} · {mode}",
  "ranking.see_full": "Ver ranking completo",
  "ranking.retry": "Reintentar",
  "ranking.players": "{count} jugando",
  "ranking.players_one": "1 jugando",
  "ranking.col_player": "Jugador",
  "ranking.anonymous": "Jugador",
  "ranking.col_wpm": "PPM",
  "ranking.col_score": "Puntaje",
  "ranking.mode_filter": "Modalidad",
  "ranking.wallet_missing_leader":
    "Va primero sin wallet vinculada: si la ronda cierra así, el premio se acumula para la siguiente.",
  "ranking.wallet_missing_me":
    "No tienes wallet vinculada. Si ganas, el premio no se te puede pagar: vincúlala desde Perfil para poder recibirlo.",
  "ranking.wallet_link": "Vincular wallet en Perfil",
  "ranking.wallet_missing_badge": "sin wallet",
  "ranking.wallet_ok_badge": "wallet lista",
  "ranking.back_to_play": "Volver a Jugar",

  /* ------------------------------ Historial ------------------------------ */
  "history.title": "Historial",
  "history.lead":
    "Rondas ya cerradas: quién ganó cada día y si el premio se pagó, con su transacción en Celo.",
  "history.clear": "Limpiar",
  "history.clear_confirm": "¿Borrar todo tu historial local?",
  "history.empty": "Aún no tienes partidas. Juega una carrera para ver tu historial.",
  "history.challenge_fallback": "Reto",
  "history.record": "Récord",
  "history.accuracy_short": "Prec.",

  /* ------------------------------ Ganadores ------------------------------ */
  "winners.payout.claimed": "Cobrado",
  "winners.payout.registered": "Por cobrar",
  "winners.payout.rollover": "Pozo acumulado",
  "winners.payout.pending": "Cerrando",
  "winners.error":
    "No pudimos cargar el historial de ganadores ahora. Inténtalo de nuevo en un momento.",
  "winners.empty":
    "Todavía no hay rondas cerradas. La primera aparecerá cuando cierre la ronda de hoy.",
  "winners.more": "Ver {count} más",
  "winners.no_winner": "Sin ganador",
  "winners.rolled": "Nadie pudo cobrarlo: el pozo pasó al día siguiente.",
  "winners.tx": "Ver transacción",
  "winners.points": "{score} pts",
  "winners.draw": "Ganó por sorteo entre {count} boletas",

  /* -------------------------------- Perfil ------------------------------- */
  "profile.title": "Tu perfil",
  "profile.name_label": "Nombre del jugador",
  "profile.name_hint": "Así aparecerás en los rankings de cada reto.",
  "profile.name_too_short": "El nombre necesita al menos {min} caracteres.",
  "profile.saved": "Guardado",
  "profile.save": "Guardar",
  "profile.local_profile": "Perfil local",
  "profile.language": "Idioma de la app",
  "profile.language_hint":
    "Cambia el idioma de toda la interfaz. Se conserva al navegar y al recargar.",
  "season.title": "Modo navidad",
  "season.hint": "Luces, nieve y el gorro de Papá Noel. Se apaga solo el 11 de enero.",
  "season.on": "Encendido",
  "season.off": "Apagado",
  "season.greeting": "¡Felices fiestas!",
  "profile.wallet_title": "Wallet para premios",
  "profile.wallet_desc":
    "Es la wallet donde recibes tu premio (USDT y COPm) si ganas el premio del día. En MiniPay es tu misma wallet: la vinculas una vez y listo.",
  "profile.wallet_need_name":
    "Primero guarda tu nombre de jugador arriba. La wallet se vincula a tu perfil en el servidor.",
  "profile.wallet_loading": "Cargando wallet…",
  "profile.balance": "Tu saldo",
  "profile.updating": "Actualizando…",
  "profile.refresh": "Actualizar",
  "profile.wallet_linked": "Vinculada para premios",
  "profile.change": "Cambiar",
  "profile.wallet_mismatch":
    "La wallet conectada no coincide con la guardada para premios.",
  "profile.detected": "Detectada:",
  "profile.linking": "Vinculando…",
  "profile.wallet_update": "Actualizar a la wallet conectada",
  "profile.wallet_link_minipay": "Vincular wallet para premios",
  "profile.wallet_connect": "Conectar y vincular wallet",
  "profile.no_provider":
    "Abre TypeRush dentro de MiniPay (o usa una extensión web3) para vincular tu wallet y recibir premios.",
  "profile.wallet_saved": "Wallet vinculada",

  /* --------------------- Herramienta de DEV (transferir) ----------------- */
  "dev.badge": "Dev",
  "dev.title": "Transferencia manual",
  "dev.description":
    "Envía COPm o USDT desde tu wallet conectada a cualquier dirección (Celo Mainnet). Confirmas en MiniPay. Herramienta de testing.",
  "dev.to_label": "Dirección destino",
  "dev.to_invalid": "Dirección 0x inválida.",
  "dev.amount_label": "Monto ({symbol})",
  "dev.balance_loading": "saldo…",
  "dev.balance": "saldo: {amount} {symbol}",
  "dev.decimal_hint": "Usa punto o coma para decimales (0.01 = 0,01).",
  "dev.amount_invalid": "El monto debe ser mayor a 0.",
  "dev.review_send": "Enviar",
  "dev.review_to": "a",
  "dev.confirm": "Confirmar",
  "dev.sending": "Enviando…",
  "dev.confirming": "Confirmando…",
  "dev.send": "Enviar",
  "dev.gas_hint":
    "La comisión de red la paga tu wallet conectada. En MiniPay se cobra en una stablecoin como USDT.",
  "dev.tx_sent": "Transacción enviada, confirmando…",
  "dev.sent": "Enviado",
  "dev.view_explorer": "Ver en el explorer",

  /* --------------------- Navegación de tres secciones --------------------- */
  "nav.play": "Jugar",
  "nav.profile": "Perfil",
  "nav.aria": "Navegación principal",

  /* ------------------------- Sesión y conexión ---------------------------- */
  "session.guest": "Jugador",
  "session.hello": "Hola, {name}",
  "session.login": "Entrar",
  "session.login_hint": "Entra con tu correo y te creamos una wallet, o conecta la tuya.",
  "session.connect": "Conectar wallet",
  "session.logout": "Cerrar sesión",
  "session.disconnect": "Desconectar wallet",
  "session.no_privy":
    "El acceso con correo aún no está configurado en este despliegue. Puedes conectar una wallet.",
  "session.gas.working": "Preparando tu wallet para jugar…",
  "session.gas.error":
    "No pudimos preparar tu wallet para pagar las comisiones de red.",
  "session.gas.retry": "Reintentar",

  /* ------------------------ Historial (secciones) ------------------------- */
  "history.tab.winners": "Ganadores",
  "history.tab.mine": "Tus premios",
  "history.filter.mode": "Modalidad",
  "history.filter.token": "Token",
  "history.filter.all": "Todas",
  "history.filter.all_tokens": "Todos",
  "history.payout.paid": "Pagado",
  "history.payout.pending": "Por pagar",
  "history.payout.failed": "Falló",
  "history.payout.rollover": "Pozo acumulado",
  "history.payout.closing": "Cerrando",
  "history.mine_empty":
    "Todavía no has ganado ninguna ronda. Cuando ganes, el premio llega solo a tu wallet.",
  "history.mine_guest": "Entra o conecta tu wallet para ver tus premios.",
  "history.round": "Ronda {day}",
  "history.retry": "Reintentar",
  "history.error": "No pudimos cargar el historial. Inténtalo de nuevo.",

  /* -------------------------- Perfil (bloques) ---------------------------- */
  "profile.stats.games": "Partidas",
  "profile.stats.wins": "Victorias",
  "profile.stats.best_wpm": "Mejor WPM",
  "profile.stats.best_accuracy": "Mejor precisión",
  "profile.stats.total_won": "Total ganado",
  "profile.recent": "Actividad reciente",
  "profile.recent_empty": "Aún no has jugado ninguna partida.",
  "profile.prizes": "Tus premios",
  "profile.prizes_note":
    "Los premios se envían solos a tu wallet al cerrar la ronda. No hay que reclamar nada.",
  "profile.prizes_more": "Ver historial completo",
  "profile.guard":
    "Entra o conecta tu wallet para ver tu perfil, tus marcas y tus premios.",
  "profile.wallet_kind": "Tipo de wallet",

  /* Cartera y saldos — solo lectura (CELO/USDT/COPm). Namespace propio,
     separado de profile.wallet_* (esas son del flujo VIEJO de vincular
     wallet para premios de V2, un concepto distinto). */
  "profile.balances.title": "Cartera y saldos",
  "profile.balances.hint":
    "Solo lectura: lo que hay en tu wallet activa, sin ninguna acción de enviar.",
  "profile.balances.celo": "CELO (gas)",
  "profile.balances.error": "No se pudieron leer los saldos.",
  "profile.balances.retry": "Reintentar",

  /* ------------------------- Jugada on-chain (V3) ------------------------- */
  // La entrada es gratis, pero la transacción NO: la comisión de red la paga el jugador.
  "v3.dev.cta": "Jugar (práctica)",
  "v3.dev.notice": "Modo desarrollo · no cobra · no entra al ranking",
  "v3.entry.free": "Sin costo de entrada · solo comisión de red",
  "v3.entry.free_draw":
    "Entrada gratis, solo comisión de red. Cuenta para el ranking, no para el sorteo.",
  "v3.stage.switching": "Cambiando a Celo…",
  "v3.stage.checking": "Comprobando tu jugada…",
  "v3.stage.approving": "Autoriza USDT para tus próximas carreras",
  "v3.stage.signing": "Firma la jugada en tu wallet",
  "v3.stage.confirming": "Confirmando en la red…",
  "v3.stage.registering": "Preparando tu texto…",
  "v3.error.no_wallet": "Conecta una wallet para jugar.",
  "v3.error.not_configured": "El juego on-chain aún no está activo.",
  "v3.error.no_gas":
    "Tu wallet no tiene saldo para pagar la comisión de red. Deposita USDT e inténtalo de nuevo.",
  "v3.error.rejected": "Cancelaste la firma.",
  "v3.error.insufficient": "No te alcanza el saldo para la entrada.",
  "v3.error.short_entry":
    "Te faltan {amount} {symbol} para la entrada y la comisión de red.",
  "v3.error.short_fee": "Te faltan {amount} {symbol} para la comisión de red.",
  "v3.error.register_failed":
    "Tu jugada se firmó, pero no pudimos registrarla. No se te cobrará de nuevo: vuelve a intentarlo.",
  "v3.error.failed": "No se pudo iniciar la partida.",

  /* ------------------------------- Wallet -------------------------------- */
  "wallet.kind.privy": "Wallet de TypeRush",
  "wallet.kind.minipay": "MiniPay",
  "wallet.kind.external": "Wallet externa",
  "wallet.kind.none": "Sin wallet",

  /* -------------------------------- Errores ------------------------------ */
  "error.attempt_validation":
    "No pudimos validar tu intento, revisa tu conexión e intenta de nuevo.",
  "error.alias_taken": "Ese alias ya está en uso. Prueba otro.",
  "error.alias_unverified":
    "No pudimos verificar disponibilidad ahora. Se guardó localmente.",
  "error.alias_too_short": "El alias necesita al menos {min} caracteres.",
  "error.alias_chars": "Usa solo letras, números, guion bajo o espacios.",
  "error.alias_no_wallet": "Conecta tu wallet para poder elegir alias.",
  "error.alias_needs_play":
    "Juega una partida y podrás ponerte alias: tu jugada es lo que confirma que la wallet es tuya.",
  "error.alias_save_failed": "No se pudo guardar el alias. Inténtalo otra vez.",
  "error.alias_reserved": "Elige un alias distinto de «{name}».",
  "error.alias_taken_wallet":
    "El alias «{name}» ya lo usa otro jugador. Elige otro nombre, guárdalo arriba, y luego asocia tu wallet.",
  "error.name_first":
    "Primero elige un nombre de jugador válido arriba y pulsa Guardar.",
  "error.wallet_invalid": "Dirección de wallet inválida.",
  "error.wallet_save_failed": "No se pudo guardar la wallet.",
  "error.no_connection": "No hay conexión con el servidor. Intenta más tarde.",
  "error.no_wallet":
    "No encontramos una wallet. Abre la app en MiniPay o usa un navegador con extensión compatible.",
  "error.minipay_wallet_read": "No pudimos leer tu wallet de MiniPay.",
  "error.connection_cancelled": "Conexión cancelada o sin cuentas disponibles.",
  "error.address_invalid": "La dirección recibida no es válida.",
  "error.wallet_connect_failed": "No se pudo conectar la wallet.",
  "error.pay_not_configured": "Los pagos aún no están configurados.",
  "error.currency_unsupported": "Moneda no soportada.",
  "error.open_in_minipay_pay": "Abre la app en MiniPay para pagar la entrada.",
  "error.token_disabled": "{symbol} no está habilitado.",
  "error.wallet_read": "No pudimos leer tu wallet.",
  "error.insufficient": "No tienes suficiente {symbol}.",
  "error.pay_unconfirmed": "El pago no se confirmó. Intenta de nuevo.",
  "error.pay_cancelled": "Cancelaste el pago.",
  "error.pay_failed": "No se pudo completar el pago.",
  "error.contract_not_configured": "El contrato no está configurado.",
  "error.open_in_minipay_claim": "Abre la app en MiniPay para cobrar tu premio.",
  "error.claim_unconfirmed": "El cobro no se confirmó. Intenta de nuevo.",
  "error.claim_cancelled": "Cancelaste el cobro.",
  "error.claim_failed": "No se pudo cobrar el premio.",
  "error.dest_invalid": "La dirección destino no es válida.",
  "error.amount_invalid": "El monto no es válido.",
  "error.transfer_reverted": "La transferencia revirtió on-chain.",
  "error.transfer_failed": "No se pudo enviar la transferencia.",
  "error.transfer_cancelled": "Cancelaste la transferencia.",
  "error.open_in_minipay_send": "Abre la app en MiniPay para enviar fondos.",

  /* -------------------- Estadísticas públicas (/perfil/estadisticas) ------ */
  // Enlace desde Perfil.
  "profile.stats_link.title": "Estadísticas de TypeRush",
  "profile.stats_link.desc": "Mira la actividad, los premios y el crecimiento del juego.",
  "profile.stats_link.cta": "Ver estadísticas",

  // Encabezado y estados globales de la página.
  "stats.title": "Estadísticas",
  "stats.meta_description":
    "Actividad, jugadores, carreras y premios de TypeRush, con las cifras leídas del contrato en Celo.",
  "stats.back": "Volver a Perfil",
  "stats.live": "En vivo · se actualiza al recargar",
  "stats.lead": "Cómo va TypeRush, con las cifras que sostienen cada número.",
  "stats.unavailable": "No disponible",
  "stats.no_data": "Aún sin datos",
  "stats.db_down":
    "No pudimos leer la base de datos. Las cifras de actividad no están disponibles ahora mismo.",
  "stats.chain_down":
    "No pudimos leer el contrato. Se conservan las cifras de la base de datos; el pozo y la ronda de hoy quedan sin dato.",
  "stats.truncated":
    "Hay más historial del que esta página puede recorrer de una vez. Los totales de todo el histórico quedan sin dato para no reportarlos cortos.",

  // Hoy.
  "stats.today.title": "Hoy",
  "stats.today.round": "Ronda {day}",
  "stats.today.dau": "Jugadores de hoy",
  "stats.today.dau_hint": "Wallets distintas que jugaron en la ronda abierta.",
  "stats.today.plays": "Carreras iniciadas",
  "stats.today.plays_hint": "Participaciones firmadas on-chain hoy, ES y EN juntas.",
  "stats.today.paid_free": "Pagas / gratis",
  "stats.today.paid_free_hint": "Gratis o pagada lo decide el contrato, no la app.",
  "stats.today.new": "Jugadores nuevos",
  "stats.today.new_hint": "Wallets cuya primera carrera V3 ocurrió hoy.",
  "stats.today.pools": "Pozo de hoy",
  "stats.today.pools_hint": "Premio actual de cada modalidad, leído del contrato.",
  "stats.today.best_score": "Mejor puntaje",
  "stats.today.mode_plays": "{plays} carreras · {players} jugadores",

  // Jugadores.
  "stats.players.title": "Jugadores",
  "stats.players.total": "Jugadores desde V3",
  "stats.players.total_hint":
    "Wallets únicas con al menos una carrera desde que arrancó GameV3.",
  "stats.players.wau": "Activos · 7 días",
  "stats.players.wau_hint": "Ventana inclusiva de siete días del juego.",
  "stats.players.mau": "Activos · 30 días",
  "stats.players.mau_hint": "Ventana inclusiva de treinta días del juego.",
  "stats.players.conversion": "Conversión a pago",
  "stats.players.conversion_hint": "{paid} de {total} wallets pagaron al menos una entrada.",
  "stats.players.distribution": "Carreras por jugador",
  "stats.players.distribution_hint": "Los cinco tramos suman exactamente todos los jugadores.",
  "stats.players.bucket.1": "1 carrera",
  "stats.players.bucket.2": "2 carreras",
  "stats.players.bucket.3-5": "3 a 5",
  "stats.players.bucket.6-10": "6 a 10",
  "stats.players.bucket.11+": "11 o más",
  "stats.players.bucket_value": "{players} ({pct} %)",
  "stats.players.retention": "Retención",
  "stats.players.retention_hint":
    "De quienes debutaron hace al menos N días, cuántos volvieron exactamente el día N. Quien todavía no ha tenido N días para volver no entra en la cuenta.",
  "stats.players.retention_day": "Día {n}",
  "stats.players.cohort": "{returned} de {cohort}",

  // Carreras.
  "stats.races.title": "Carreras",
  "stats.races.started": "Iniciadas",
  "stats.races.started_hint": "Participaciones cobradas on-chain, terminen o no.",
  "stats.races.completed": "Terminadas",
  "stats.races.completed_hint": "Carreras que entregaron un resultado válido.",
  "stats.races.completion": "Finalización",
  "stats.races.completion_hint": "Terminadas sobre iniciadas.",
  "stats.races.avg_wpm": "WPM promedio",
  "stats.races.avg_wpm_hint": "Solo de carreras terminadas.",
  "stats.races.avg_accuracy": "Precisión promedio",
  "stats.races.chart": "Últimos 30 días",
  "stats.races.chart_hint": "Carreras iniciadas por día del juego. Las barras oscuras son las terminadas.",
  "stats.races.chart_empty": "Todavía no hay carreras en los últimos 30 días.",
  "stats.races.chart_aria": "Carreras iniciadas y terminadas en cada uno de los últimos 30 días.",
  "stats.races.chart_point": "Día {day}: {started} iniciadas, {completed} terminadas.",
  "stats.races.by_mode": "Por modalidad",
  "stats.races.col_mode": "Modalidad",
  "stats.races.col_started": "Inic.",
  "stats.races.col_completed": "Term.",
  "stats.races.col_paid": "Pagas",
  "stats.races.col_players": "Jugad.",
  "stats.races.col_avg_wpm": "WPM prom.",
  "stats.races.col_best_wpm": "Mejor WPM",
  "stats.races.col_prizes": "Premios",

  // Economía.
  "stats.economy.title": "Economía",
  "stats.economy.fees": "Comisiones del protocolo",
  "stats.economy.fees_hint": "{pct} % de cada entrada pagada. La entrada completa no es ingreso.",
  "stats.economy.fees_hint_plain":
    "La parte de cada entrada que se queda el protocolo. La entrada completa no es ingreso.",
  "stats.economy.paid_out": "Premios pagados",
  "stats.economy.paid_out_hint": "Premio neto entregado en rondas ya liquidadas.",
  "stats.economy.biggest": "Premio más alto",
  "stats.economy.biggest_hint": "El mayor premio neto de una sola ronda.",
  "stats.economy.rounds": "Rondas pagadas",
  "stats.economy.rollovers": "Rondas acumuladas",
  "stats.economy.rollovers_hint":
    "Sin ganador válido el pozo pasa al día siguiente, intacto. No es un premio pagado.",
  "stats.economy.no_pnl":
    "No se muestra utilidad ni P&L. Con rondas acumuladas, restar premios de comisiones atribuiría el costo al día equivocado.",

  // On-chain.
  "stats.onchain.title": "On-chain",
  "stats.onchain.plays": "Jugadas verificadas",
  "stats.onchain.plays_hint": "Cada carrera es una transacción firmada, incluida la gratis.",
  "stats.onchain.wallets": "Wallets activas",
  "stats.onchain.days": "Días en cadena",
  "stats.onchain.days_hint": "Desde la primera carrera de V3.",
  "stats.onchain.usdt_out": "USDT entregado",
  "stats.onchain.usdt_in": "USDT de entrada",
  "stats.onchain.settlements": "Cierres de ronda",
  "stats.onchain.contract": "Ver el contrato en CeloScan",

  // Metodología.
  "stats.method.title": "Cómo se calculan",
  "stats.method.sources":
    "Las cifras salen de las participaciones y resultados de GameV3 guardados en la base de datos, y de lecturas directas al contrato en Celo mainnet.",
  "stats.method.day":
    "El día de la ronda lo dice el contrato, no el reloj del dispositivo. Cada ronda va de 00:00 a 00:00 UTC.",
  "stats.method.scope":
    "Solo se cuenta GameV3. El historial de V2 no se suma: sus identidades no eran wallets y mezclarlas contaría dos veces a la misma persona.",
  "stats.method.currency":
    "Todo el dinero está en USDT. COPm ya no se ofrece como entrada, y monedas distintas nunca se suman en una sola cifra.",
  "stats.method.missing":
    "«No disponible» quiere decir que esa lectura falló. Un 0 quiere decir que la consulta respondió y no había nada. No son lo mismo.",
  "stats.method.usdt_in":
    "El volumen de entrada no se muestra: haría falta el precio de entrada vigente en cada carrera del histórico, y hoy esos eventos no se indexan.",
  "stats.method.privacy":
    "No se publican wallets, alias ni listas de jugadores. Todo lo de esta página es agregado.",
  "stats.method.updated": "Generado el {date}",

  /* ------------------------- Legal y soporte ------------------------------ */
  // Los textos largos NO viven aquí: están en `lib/legal.ts`, que es donde se
  // pueden leer y revisar de corrido. Aquí solo los rótulos de navegación.
  "legal.back": "Volver a Perfil",
  "legal.updated": "Última actualización: {date}",
  "legal.terms.meta_description":
    "Condiciones de uso de TypeRush: cómo se juega, qué cuesta, cómo se paga el premio y de qué respondemos.",
  "legal.privacy.meta_description":
    "Qué datos guarda TypeRush, dónde los guarda, qué es público en la cadena y con quién se comparten.",
  "profile.legal.title": "Legal y soporte",
  "profile.legal.hint":
    "Cómo funciona el juego, qué guardamos y a quién escribir si algo falla.",
  "profile.legal.terms": "Términos de servicio",
  "profile.legal.privacy": "Política de privacidad",
  "profile.legal.support": "Soporte",
  "profile.legal.support_hint": "Escríbenos a {email}",
  "profile.legal.support_telegram": "Únete a nuestro grupo de Telegram",
  "profile.about.title": "Acerca de TypeRush",
  "profile.about.body":
    "TypeRush es un juego de mecanografía: carreras de {seconds} segundos en español o inglés. Cada día se reparte un pozo en USDT por modo: desde el 10 de diciembre de 2026 se sortea entre las partidas pagadas. Es un servicio independiente: no lo operan MiniPay, Opera ni Celo.",
  "profile.about.made_by": "Hecho por",
  "profile.about.network": "Red",
  "profile.about.contract": "Contrato",
  "profile.about.contract_link": "Ver en Celoscan",
} as const;

export type MessageKey = keyof typeof es;

export const en: Record<MessageKey, string> = {
  /* ------------------------------- Common -------------------------------- */
  "common.loading": "Loading…",
  "common.cancel": "Cancel",
  "common.checking": "Checking…",
  "common.calculating": "Calculating…",

  /* ------------------------------ Metadata ------------------------------- */
  "meta.title": "TypeRush — typing race",
  "meta.description":
    "Type against the clock for 45 seconds. Track your WPM and accuracy, and beat your record.",

  /* ------------------------------ Language ------------------------------- */
  "lang.aria": "App language",
  "lang.label": "Language",

  /* -------------------------- Header / navigation ------------------------ */
  "header.tagline": "45s race",
  "nav.home": "Home",
  "nav.ranking": "Ranking",
  "nav.history": "History",
  "nav.you": "You",
  "sound.mute": "Mute sounds",
  "sound.unmute": "Turn sounds on",

  /* ------------------------- Modes and challenges ------------------------ */
  "mode.es": "Spanish",
  "mode.en": "English",
  "mode.es.description": "Motivation, news and stablecoins in Spanish.",
  "mode.en.description": "Motivation and everyday English.",
  "challenge.motivacionEs.title": "Motivation",
  "challenge.motivacionEs.description": "Sentences to give you a boost.",
  "challenge.noticiasEs.title": "News",
  "challenge.noticiasEs.description": "Facts and progress from around the world.",
  "challenge.cryptoEs.title": "Stablecoins",
  "challenge.cryptoEs.description": "The world of digital dollars.",
  "challenge.funFactsEn.title": "Fun facts",
  "challenge.funFactsEn.description": "Weird but true.",
  "challenge.funnyEn.title": "Just for laughs",
  "challenge.funnyEn.description": "Silly lines to type fast.",
  "challenge.motivationEn.title": "Motivation",
  "challenge.motivationEn.description": "Sentences to keep you going.",
  "challenge.dailyEn.title": "Daily English",
  "challenge.dailyEn.description": "Everyday English practice.",

  /* ----------------------------- Currencies ------------------------------ */
  "currency.usdt.sub": "dollars",
  "currency.copm.sub": "pesos",

  /* ------------------------------- Home ---------------------------------- */
  "home.badge.mainnet": "Celo Mainnet",
  "home.badge.minipay": "MiniPay",
  "home.badge.prizes": "Daily prizes",
  "home.title.line1": "Type fast.",
  "home.title.line2": "Climb the ranking.",
  "home.title.line3": "Win on Celo.",
  "home.sub.loading": "{seconds}-second races",
  "home.sub.paid": "{seconds}-second races · 0.10 USDT entry",
  "home.sub.free": "{seconds}-second races · first try free",
  "home.prize.title": "Today's real prize · #1 takes it all",
  "home.prize.remaining": "{time} left",
  "home.free_used": "Free try already used",
  "home.cta.free": "Play free",
  "home.cta.paid": "Play for 0.10 USDT",
  "home.note.free_used":
    "You already used your free try. Further races cost 0.10 USDT.",
  "home.note.default":
    "No sign-up: pick an alias and race. After that, entries from 0.10 USDT.",

  /* ------------------------ Animated preview (RaceDemo) ------------------ */
  "demo.sentence":
    "Speed is a skill you build: one race at a time and every fix counts.",
  "demo.reduced": "Static preview (reduced motion is on)",

  /* ----------------------------- Race screen ----------------------------- */
  "race.time": "Time",
  "race.wpm": "WPM",
  "race.accuracy": "Accuracy",
  "race.errors": "Errors",
  "race.corrections_short": "Fixes",
  "race.input_label": "Typing field",
  "race.tap_to_type": "Tap the text to start typing",

  /* -------------------------------- Lobby -------------------------------- */
  "lobby.back": "Back to modes",
  "lobby.prize": "Prize for #1",
  "lobby.prize_draw": "Today's prize · by draw",
  "draw.none": "No tickets yet. A paid race gets you in the draw.",
  "draw.total": "{count} tickets in today's draw",
  "draw.total_one": "1 ticket in today's draw",
  "draw.mine": "{count} yours",
  "draw.mine_one": "1 yours",
  "draw.one_ticket": "1 ticket",
  "draw.n_tickets": "{count} tickets",
  "draw.how.open": "How does the draw work?",
  "draw.how.close": "Close",
  "draw.how.done": "Got it!",
  "draw.how.s1.title": "Pay a race, earn tickets",
  "draw.how.s1.text":
    "Every paid race gives you tickets for today's draw. The better you type, the more tickets you get.",
  "draw.how.s1.t1": "For finishing a paid race with points",
  "draw.how.s1.t_points": "With {points} points or more (about {wpm} WPM)",
  "draw.how.s1.note":
    "Up to {max} tickets per race, and you can play as many as you like: they add up.",
  "draw.how.s2.title": "The free race is for the ranking",
  "draw.how.s2.text":
    "Your free race of the day puts you in the ranking, but it doesn't give tickets. Only paid races enter the draw.",
  "draw.how.s2.free": "Free race",
  "draw.how.s2.free_gets": "Ranking",
  "draw.how.s2.paid": "Paid · {amount}",
  "draw.how.s2.paid_gets": "Ranking + prize draw",
  "draw.how.s3.title": "One ticket takes the whole pot",
  "draw.how.s3.text":
    "When the round's time runs out, one ticket is drawn at random. Its owner takes that mode's whole pot, straight to their wallet.",
  "draw.how.s3.example":
    "Example: there are {total} tickets and {mine} are yours. You have a {pct}% chance to win.",
  "draw.how.s3.note":
    "The draw runs about {min} minutes after closing. It's public: in History you can see how every winner was drawn.",
  "draw.holders.title": "In today's draw",
  "draw.holders.rule":
    "Every paid race gives 1 ticket, plus 1 more for every {points} points. Up to {max} per race.",
  "draw.holders.empty": "Nobody has tickets yet. A paid race gets you in the draw.",
  "draw.holders.chance": "{pct}% chance",
  "draw.holders.more": "See all {count}",
  "draw.holders.less": "See less",
  "draw.proof.show": "How was it drawn?",
  "draw.proof.hide": "Hide the draw",
  "draw.proof.loading": "Loading the draw…",
  "draw.proof.error": "We couldn't load this draw.",
  "draw.proof.how":
    "The winning number came from a Celo block created after the ticket list was closed. Nobody could know it in advance.",
  "draw.proof.verified": "We redid the maths against Celo and it matches.",
  "draw.proof.winning": "Winner",
  "draw.proof.winning_value": "ticket {n} of {total}",
  "draw.proof.block": "Block",
  "draw.proof.seed": "Seed",
  "draw.proof.range_one": "ticket {from}",
  "draw.proof.range": "tickets {from}–{to}",
  "lobby.win_both": "win both",
  "lobby.play_free": "Play free",
  "lobby.next_free": "Next free try in {time}",
  "lobby.paying": "Processing payment…",
  "lobby.free_used": "You used your free try. Pick a currency:",
  "lobby.pay": "Pay {amount} {symbol}",
  "lobby.and_play": "and play",
  "card.selected": "Selected",
  "card.your_best": "Your best score",
  "card.no_score": "No score yet",

  /* ------------------- Daily challenge card (Play) ----------------------- */
  "play.tag": "Daily challenge",
  "play.title": "{seconds}-second race",
  "play.support":
    "Type the exact text before time runs out. The highest score at closing time takes the pot.",
  "play.support_draw":
    "Type the exact text before time runs out. Every paid race earns 1 to {max} tickets for today's draw: the higher your score, the more tickets.",
  "play.prize.preparing": "Getting today's prize ready…",
  "play.prize.error": "We couldn't read today's prize.",
  "play.prize.retry": "Try again",
  "play.closes_in": "Closes in {time}",
  "play.mode.label": "Text language",
  "play.challenge.label": "Challenge",
  "play.entry.checking": "Checking your entry…",
  "play.entry.free": "You still have today's free attempt",
  "play.entry.paid": "Free attempt used · entry {amount}",
  "play.entry.paid_draw":
    "Entry {amount} · earns 1 to {max} tickets · 80% goes to the prize",
  "play.entry.practice": "Practice race, no prize",
  "play.cta.paid": "Play for {amount}",
  "play.howto": "How to play",
  "entry.title": "How do you want to pay?",
  "entry.sub": "Your entry goes into today's pot. The #1 at closing takes it.",
  "entry.choose": "Pay and play",
  "top3.title": "Today's top 3",
  "top3.full": "See full ranking",
  "top3.empty": "Nobody has played this round yet. Be the first.",

  /* ----------------------------- How to play ----------------------------- */
  "howto.title": "How to play",
  "common.next": "Next",
  "common.step": "Step {n} of {total}",
  "howto.skip": "Skip",
  "howto.try": "Let me try",
  "howto.play": "Let's play!",
  "howto.s1.title": "One text. {seconds} seconds.",
  "howto.s1.text":
    "Type exactly what you see before time runs out. Faster and with fewer mistakes means more points.",
  "howto.s2.title": "Try it yourself",
  "howto.s2.text": "Type this phrase, letter by letter.",
  "howto.s2.phrase": "ready to race",
  "howto.s2.hint": "Tap the text and start typing.",
  "howto.s2.going": "You're doing great, keep going.",
  "howto.s2.wrong": "The red letter is wrong: erase it and go on.",
  "howto.s2.right": "That's it! That's the game.",
  "howto.s2.skip": "Continue without trying",
  "howto.s3.title": "Made a mistake? Erase and go on",
  "howto.s3.text":
    "The colours tell you how you're doing. Every mistake lowers your score a little, even if you fix it.",
  "howto.s3.word": "faster",
  "howto.s3.wrong_letter": "r",
  "howto.s3.ok": "Right",
  "howto.s3.ok_hint": "The letter is correct",
  "howto.s3.wrong": "Mistake",
  "howto.s3.wrong_hint": "Erase it and type it again",
  "howto.s3.fixed": "Fixed",
  "howto.s3.fixed_hint": "Correct now, but you missed it first",
  "howto.s4.title": "Ready, set, type!",
  "howto.s4.text":
    "Pick the text language and the challenge you like best. This is what's on every day:",
  "howto.s4.fact_time":
    "seconds per race: your score comes from your speed and accuracy",
  "howto.s4.fact_free": "One free race a day in each language, for the ranking",
  "howto.s4.fact_paid":
    "Every paid race gives you 1 to {max} tickets for the prize draw",

  /* --------------------------- Tap to start (mobile) ---------------------- */
  "tapstart.cta": "Tap to start",
  "tapstart.hint": "This opens the keyboard before the countdown.",

  /* ------------------------------ Countdown ------------------------------ */
  "countdown.warmup": "Warm up your fingers",
  "countdown.go": "GO!",
  "countdown.hint": "Type fast, fix your mistakes and finish the text.",

  /* ------------------------------- Result -------------------------------- */
  "result.new_best": "New record!",
  "result.finished": "Race finished",
  "result.wpm_caption": "words per minute",
  "result.corrections": "Corrections",
  "result.score": "Score",
  "result.best_label": "Best score:",
  "result.no_best": "No record yet",
  "result.draw_free": "Free races don't enter the draw, but they do count for today's ranking.",
  "result.draw_none": "This race scored no points, so it earned no tickets.",
  "result.draw_one": "You earned 1 ticket for today's draw!",
  "result.draw_many": "You earned {count} tickets for today's draw!",
  "result.draw_next": "Reach {points} points for an extra ticket.",
  "result.draw_free_nudge": "With this score, a paid race would have given you {count} tickets.",
  "result.draw_free_nudge_one": "With this score, a paid race would have given you 1 ticket.",
  "result.wait": "Take a moment to look at your score…",
  "result.back_to_challenges": "Back to the challenge",
  "result.play_again": "Play again",
  "result.entry_free": "You still have today's free attempt.",
  "result.entry_paid": "The next race costs {amount}.",
  "result.see_ranking": "See the round ranking",
  "result.see_ranking_short": "See ranking",
  "result.change_challenge": "Change challenge",
  "replay.cta": "Play again",
  "result.points_unit": "points",
  "result.best_short": "Your best",
  "replay.share": "80% of every entry goes into the prize.",
  "replay.lead.empty": "No tickets yet: your next paid race could take it all.",
  "replay.stub.would_one": "Paid, {points} points would get you 1 ticket.",
  "replay.stub.would": "Paid, {points} points would get you {count} tickets.",
  "replay.stub.rule": "Each paid race earns 1 to {max} tickets.",
  "result.back_home": "Back to home",

  /* ------------------------------- Payment ------------------------------- */
  "paid.confirmed": "Payment confirmed!",
  "paid.hint": "You're in the round for the prize. Tap to start.",
  "paid.start": "Start!",
  "pay.step.preparing": "Preparing",
  "pay.step.confirm_wallet": "Confirm in your wallet",
  "pay.step.confirming_network": "Confirming on-chain",
  "pay.title.preparing": "Preparing the payment…",
  "pay.title.approving": "Approve the token in your wallet",
  "pay.title.signing": "Waiting for your confirmation…",
  "pay.title.confirming": "Confirming the transaction…",
  "pay.hint.wallet": "Approve the request in MiniPay.",
  "pay.hint.wait": "This only takes a few seconds.",

  /* --------------------------- Insufficient funds ------------------------ */
  "funds.title": "You need more {symbol}",
  "funds.body": "You need {needed} {symbol} to pay the entry.",
  "funds.deposit": "Deposit funds",
  "funds.send": "Send {symbol} to your wallet:",
  "funds.ok": "Got it",

  /* -------------------------------- Alias -------------------------------- */
  "alias.title": "Choose your alias",
  "alias.subtitle":
    "You need an alias to play. It's how you show up in the rankings.",
  "alias.placeholder": "Your alias",
  "alias.gate.title": "Pick your name for the ranking",
  "alias.gate.hint": "That's how other players will see you. We only ask once.",
  "alias.rules":
    "Between 2 and 16 characters: letters, numbers, underscore or spaces.",
  "alias.save_and_play": "Save and play",
  "alias.continue_and_play": "Continue and play",

  /* -------------------------------- Claim -------------------------------- */
  "claim.title": "You won! Claim your prize",
  "claim.claiming": "Claiming…",
  "claim.claimed": "Prize claimed",
  "claim.claim": "Claim prize",

  /* ------------------------------- Ranking ------------------------------- */
  "ranking.title": "Ranking",
  "ranking.loading": "Loading ranking…",
  "ranking.error": "We couldn't load the ranking right now.",
  "ranking.top5": "Top 5 · {mode}",
  "ranking.empty": "No races in this mode yet in today's period.",
  "ranking.period": "Current round",
  "ranking.your_position": "Your position",
  "ranking.no_score_mode":
    "You don't have a score in {mode} yet. Play a race to show up here.",
  "ranking.you": "You",
  "ranking.live": "Today's ranking",
  "ranking.live_sub": "The best scores of today's round.",
  "ranking.live_sub_draw":
    "The prize is drawn among ticket holders. Your score earns you more tickets and your place in the ranking.",
  "ranking.top_n": "Top {count} · {mode}",
  "ranking.see_full": "See full ranking",
  "ranking.retry": "Retry",
  "ranking.players": "{count} playing",
  "ranking.players_one": "1 playing",
  "ranking.col_player": "Player",
  "ranking.anonymous": "Player",
  "ranking.col_wpm": "WPM",
  "ranking.col_score": "Score",
  "ranking.mode_filter": "Mode",
  "ranking.wallet_missing_leader":
    "Leading with no linked wallet: if the round closes like this, the prize rolls over to the next one.",
  "ranking.wallet_missing_me":
    "You have no linked wallet. If you win, the prize can't be paid to you: link one from Profile to be able to receive it.",
  "ranking.wallet_link": "Link a wallet in Profile",
  "ranking.wallet_missing_badge": "no wallet",
  "ranking.wallet_ok_badge": "wallet ready",
  "ranking.back_to_play": "Back to Play",

  /* ------------------------------- History ------------------------------- */
  "history.title": "History",
  "history.lead":
    "Closed rounds: who won each day and whether the prize was paid, with its transaction on Celo.",
  "history.clear": "Clear",
  "history.clear_confirm": "Delete all of your local history?",
  "history.empty": "No races yet. Play one to see your history.",
  "history.challenge_fallback": "Challenge",
  "history.record": "Record",
  "history.accuracy_short": "Acc.",

  /* ------------------------------- Winners ------------------------------- */
  "winners.payout.claimed": "Claimed",
  "winners.payout.registered": "To claim",
  "winners.payout.rollover": "Rolled over",
  "winners.payout.pending": "Closing",
  "winners.error":
    "We couldn't load the winners history right now. Please try again in a moment.",
  "winners.empty":
    "No closed rounds yet. The first one will show up when today's round closes.",
  "winners.more": "Show {count} more",
  "winners.no_winner": "No winner",
  "winners.rolled": "Nobody claimed it: the pot rolled over to the next day.",
  "winners.tx": "View transaction",
  "winners.points": "{score} pts",
  "winners.draw": "Won by draw among {count} tickets",

  /* ------------------------------- Profile ------------------------------- */
  "profile.title": "Your profile",
  "profile.name_label": "Player name",
  "profile.name_hint": "This is how you'll appear in each challenge's ranking.",
  "profile.name_too_short": "The name needs at least {min} characters.",
  "profile.saved": "Saved",
  "profile.save": "Save",
  "profile.local_profile": "Local profile",
  "profile.language": "App language",
  "profile.language_hint":
    "Changes the language of the whole interface. It sticks as you navigate and reload.",
  "season.title": "Christmas mode",
  "season.hint": "Lights, snow and the Santa hat. It turns itself off on January 11.",
  "season.on": "On",
  "season.off": "Off",
  "season.greeting": "Happy holidays!",
  "profile.wallet_title": "Prize wallet",
  "profile.wallet_desc":
    "This is the wallet where you get your prize (USDT and COPm) if you win the day's prize. In MiniPay it's your same wallet: link it once and you're done.",
  "profile.wallet_need_name":
    "Save your player name above first. The wallet is linked to your profile on the server.",
  "profile.wallet_loading": "Loading wallet…",
  "profile.balance": "Your balance",
  "profile.updating": "Refreshing…",
  "profile.refresh": "Refresh",
  "profile.wallet_linked": "Linked for prizes",
  "profile.change": "Change",
  "profile.wallet_mismatch":
    "The connected wallet doesn't match the one saved for prizes.",
  "profile.detected": "Detected:",
  "profile.linking": "Linking…",
  "profile.wallet_update": "Switch to the connected wallet",
  "profile.wallet_link_minipay": "Link wallet for prizes",
  "profile.wallet_connect": "Connect and link wallet",
  "profile.no_provider":
    "Open TypeRush inside MiniPay (or use a web3 extension) to link your wallet and receive prizes.",
  "profile.wallet_saved": "Wallet linked",

  /* ----------------------- DEV tool (manual transfer) -------------------- */
  "dev.badge": "Dev",
  "dev.title": "Manual transfer",
  "dev.description":
    "Send COPm or USDT from your connected wallet to any address (Celo Mainnet). You confirm in MiniPay. Testing tool.",
  "dev.to_label": "Destination address",
  "dev.to_invalid": "Invalid 0x address.",
  "dev.amount_label": "Amount ({symbol})",
  "dev.balance_loading": "balance…",
  "dev.balance": "balance: {amount} {symbol}",
  "dev.decimal_hint": "Use a dot or a comma for decimals (0.01 = 0,01).",
  "dev.amount_invalid": "The amount must be greater than 0.",
  "dev.review_send": "Send",
  "dev.review_to": "to",
  "dev.confirm": "Confirm",
  "dev.sending": "Sending…",
  "dev.confirming": "Confirming…",
  "dev.send": "Send",
  "dev.gas_hint":
    "Network fees are paid by your connected wallet. In MiniPay they are charged in a stablecoin such as USDT.",
  "dev.tx_sent": "Transaction sent, confirming…",
  "dev.sent": "Sent",
  "dev.view_explorer": "View on the explorer",

  /* ---------------------- Three-section navigation ------------------------ */
  "nav.play": "Play",
  "nav.profile": "Profile",
  "nav.aria": "Main navigation",

  /* ------------------------ Session and connection ------------------------ */
  "session.guest": "Player",
  "session.hello": "Hi, {name}",
  "session.login": "Sign in",
  "session.login_hint":
    "Sign in with your email and we'll create a wallet for you, or connect your own.",
  "session.connect": "Connect wallet",
  "session.logout": "Sign out",
  "session.disconnect": "Disconnect wallet",
  "session.no_privy":
    "Email sign-in isn't configured on this deployment yet. You can connect a wallet.",
  "session.gas.working": "Getting your wallet ready to play…",
  "session.gas.error": "We couldn't get your wallet ready to pay network fees.",
  "session.gas.retry": "Try again",

  /* -------------------------- History (sections) -------------------------- */
  "history.tab.winners": "Winners",
  "history.tab.mine": "Your prizes",
  "history.filter.mode": "Mode",
  "history.filter.token": "Token",
  "history.filter.all": "All",
  "history.filter.all_tokens": "All",
  "history.payout.paid": "Paid",
  "history.payout.pending": "To be paid",
  "history.payout.failed": "Failed",
  "history.payout.rollover": "Rolled over",
  "history.payout.closing": "Closing",
  "history.mine_empty":
    "You haven't won a round yet. When you do, the prize arrives in your wallet on its own.",
  "history.mine_guest": "Sign in or connect your wallet to see your prizes.",
  "history.round": "Round {day}",
  "history.retry": "Try again",
  "history.error": "We couldn't load the history. Please try again.",

  /* --------------------------- Profile (blocks) --------------------------- */
  "profile.stats.games": "Races",
  "profile.stats.wins": "Wins",
  "profile.stats.best_wpm": "Best WPM",
  "profile.stats.best_accuracy": "Best accuracy",
  "profile.stats.total_won": "Total won",
  "profile.recent": "Recent activity",
  "profile.recent_empty": "You haven't played any races yet.",
  "profile.prizes": "Your prizes",
  "profile.prizes_note":
    "Prizes are sent to your wallet automatically when the round closes. Nothing to claim.",
  "profile.prizes_more": "See full history",
  "profile.guard":
    "Sign in or connect your wallet to see your profile, your records and your prizes.",
  "profile.wallet_kind": "Wallet type",

  /* Wallet and balances — read-only (CELO/USDT/COPm). Its own namespace,
     separate from profile.wallet_* (that's the OLD V2 prize-wallet-linking
     flow, a different concept). */
  "profile.balances.title": "Wallet and balances",
  "profile.balances.hint":
    "Read-only: what's in your active wallet, with no send action.",
  "profile.balances.celo": "CELO (gas)",
  "profile.balances.error": "Couldn't read the balances.",
  "profile.balances.retry": "Retry",

  /* --------------------------- On-chain play (V3) ------------------------- */
  "v3.dev.cta": "Play (practice)",
  "v3.dev.notice": "Development mode · no charge · not ranked",
  "v3.entry.free": "No entry fee · network fee only",
  "v3.entry.free_draw":
    "Free entry, network fee only. It counts for the ranking, not the draw.",
  "v3.stage.switching": "Switching to Celo…",
  "v3.stage.checking": "Checking your play…",
  "v3.stage.approving": "Authorize USDT for your next races",
  "v3.stage.signing": "Sign the play in your wallet",
  "v3.stage.confirming": "Confirming on-chain…",
  "v3.stage.registering": "Getting your text ready…",
  "v3.error.no_wallet": "Connect a wallet to play.",
  "v3.error.not_configured": "On-chain play isn't live yet.",
  "v3.error.no_gas":
    "Your wallet has no balance to pay the network fee. Deposit USDT and try again.",
  "v3.error.rejected": "You cancelled the signature.",
  "v3.error.insufficient": "Not enough balance for the entry.",
  "v3.error.short_entry": "You need {amount} {symbol} more for the entry and the network fee.",
  "v3.error.short_fee": "You need {amount} {symbol} more for the network fee.",
  "v3.error.register_failed":
    "Your play was signed but we couldn't register it. You won't be charged again: please retry.",
  "v3.error.failed": "We couldn't start the race.",

  /* ------------------------------- Wallet -------------------------------- */
  "wallet.kind.privy": "TypeRush wallet",
  "wallet.kind.minipay": "MiniPay",
  "wallet.kind.external": "External wallet",
  "wallet.kind.none": "No wallet",

  /* -------------------------------- Errors ------------------------------- */
  "error.attempt_validation":
    "We couldn't validate your try. Check your connection and try again.",
  "error.alias_taken": "That alias is already taken. Try another one.",
  "error.alias_unverified":
    "We couldn't check availability right now. It was saved locally.",
  "error.alias_too_short": "The alias needs at least {min} characters.",
  "error.alias_chars": "Use only letters, numbers, underscore or spaces.",
  "error.alias_no_wallet": "Connect your wallet to choose an alias.",
  "error.alias_needs_play":
    "Play a race and you'll be able to set an alias: your play is what proves the wallet is yours.",
  "error.alias_save_failed": "Couldn't save the alias. Try again.",
  "error.alias_reserved": "Choose an alias other than “{name}”.",
  "error.alias_taken_wallet":
    "The alias “{name}” is already used by another player. Choose another name, save it above, and then link your wallet.",
  "error.name_first": "First choose a valid player name above and tap Save.",
  "error.wallet_invalid": "Invalid wallet address.",
  "error.wallet_save_failed": "We couldn't save the wallet.",
  "error.no_connection": "No connection to the server. Try again later.",
  "error.no_wallet":
    "We couldn't find a wallet. Open the app in MiniPay or use a browser with a compatible extension.",
  "error.minipay_wallet_read": "We couldn't read your MiniPay wallet.",
  "error.connection_cancelled": "Connection cancelled or no accounts available.",
  "error.address_invalid": "The address received is not valid.",
  "error.wallet_connect_failed": "We couldn't connect the wallet.",
  "error.pay_not_configured": "Payments aren't configured yet.",
  "error.currency_unsupported": "Currency not supported.",
  "error.open_in_minipay_pay": "Open the app in MiniPay to pay the entry.",
  "error.token_disabled": "{symbol} is not enabled.",
  "error.wallet_read": "We couldn't read your wallet.",
  "error.insufficient": "You don't have enough {symbol}.",
  "error.pay_unconfirmed": "The payment wasn't confirmed. Try again.",
  "error.pay_cancelled": "You cancelled the payment.",
  "error.pay_failed": "We couldn't complete the payment.",
  "error.contract_not_configured": "The contract isn't configured.",
  "error.open_in_minipay_claim": "Open the app in MiniPay to claim your prize.",
  "error.claim_unconfirmed": "The claim wasn't confirmed. Try again.",
  "error.claim_cancelled": "You cancelled the claim.",
  "error.claim_failed": "We couldn't claim the prize.",
  "error.dest_invalid": "The destination address is not valid.",
  "error.amount_invalid": "The amount is not valid.",
  "error.transfer_reverted": "The transfer reverted on-chain.",
  "error.transfer_failed": "We couldn't send the transfer.",
  "error.transfer_cancelled": "You cancelled the transfer.",
  "error.open_in_minipay_send": "Open the app in MiniPay to send funds.",

  /* ------------------ Public statistics (/perfil/estadisticas) ------------ */
  "profile.stats_link.title": "TypeRush statistics",
  "profile.stats_link.desc": "See the game's activity, prizes, and growth.",
  "profile.stats_link.cta": "View statistics",

  "stats.title": "Statistics",
  "stats.meta_description":
    "TypeRush activity, players, races and prizes, with the figures read straight from the contract on Celo.",
  "stats.back": "Back to Profile",
  "stats.live": "Live · refresh to update",
  "stats.lead": "How TypeRush is doing, with the sources behind every number.",
  "stats.unavailable": "Not available",
  "stats.no_data": "No data yet",
  "stats.db_down":
    "We couldn't read the database. Activity figures aren't available right now.",
  "stats.chain_down":
    "We couldn't read the contract. Database figures are still here; today's pot and round have no value.",
  "stats.truncated":
    "There is more history than this page can walk through at once. All-time totals are left blank rather than reported short.",

  "stats.today.title": "Today",
  "stats.today.round": "Round {day}",
  "stats.today.dau": "Players today",
  "stats.today.dau_hint": "Distinct wallets that played in the open round.",
  "stats.today.plays": "Races started",
  "stats.today.plays_hint": "Entries signed on-chain today, ES and EN together.",
  "stats.today.paid_free": "Paid / free",
  "stats.today.paid_free_hint": "Free or paid is decided by the contract, not the app.",
  "stats.today.new": "New players",
  "stats.today.new_hint": "Wallets whose first V3 race happened today.",
  "stats.today.pools": "Today's pot",
  "stats.today.pools_hint": "Current prize for each mode, read from the contract.",
  "stats.today.best_score": "Best score",
  "stats.today.mode_plays": "{plays} races · {players} players",

  "stats.players.title": "Players",
  "stats.players.total": "Players since V3",
  "stats.players.total_hint":
    "Unique wallets with at least one race since GameV3 started.",
  "stats.players.wau": "Active · 7 days",
  "stats.players.wau_hint": "Inclusive seven-day game window.",
  "stats.players.mau": "Active · 30 days",
  "stats.players.mau_hint": "Inclusive thirty-day game window.",
  "stats.players.conversion": "Paid conversion",
  "stats.players.conversion_hint": "{paid} of {total} wallets paid at least one entry.",
  "stats.players.distribution": "Races per player",
  "stats.players.distribution_hint": "The five buckets add up to exactly every player.",
  "stats.players.bucket.1": "1 race",
  "stats.players.bucket.2": "2 races",
  "stats.players.bucket.3-5": "3 to 5",
  "stats.players.bucket.6-10": "6 to 10",
  "stats.players.bucket.11+": "11 or more",
  "stats.players.bucket_value": "{players} ({pct} %)",
  "stats.players.retention": "Retention",
  "stats.players.retention_hint":
    "Of those who debuted at least N days ago, how many came back exactly on day N. Anyone who has not had N days to return yet is left out.",
  "stats.players.retention_day": "Day {n}",
  "stats.players.cohort": "{returned} of {cohort}",

  "stats.races.title": "Races",
  "stats.races.started": "Started",
  "stats.races.started_hint": "Entries charged on-chain, finished or not.",
  "stats.races.completed": "Completed",
  "stats.races.completed_hint": "Races that submitted a valid result.",
  "stats.races.completion": "Completion",
  "stats.races.completion_hint": "Completed over started.",
  "stats.races.avg_wpm": "Average WPM",
  "stats.races.avg_wpm_hint": "From completed races only.",
  "stats.races.avg_accuracy": "Average accuracy",
  "stats.races.chart": "Last 30 days",
  "stats.races.chart_hint": "Races started per game day. The darker bars are the completed ones.",
  "stats.races.chart_empty": "No races in the last 30 days yet.",
  "stats.races.chart_aria": "Races started and completed on each of the last 30 days.",
  "stats.races.chart_point": "Day {day}: {started} started, {completed} completed.",
  "stats.races.by_mode": "By mode",
  "stats.races.col_mode": "Mode",
  "stats.races.col_started": "Start.",
  "stats.races.col_completed": "Compl.",
  "stats.races.col_paid": "Paid",
  "stats.races.col_players": "Players",
  "stats.races.col_avg_wpm": "Avg. WPM",
  "stats.races.col_best_wpm": "Best WPM",
  "stats.races.col_prizes": "Prizes",

  "stats.economy.title": "Economy",
  "stats.economy.fees": "Protocol fees",
  "stats.economy.fees_hint": "{pct} % of each paid entry. The full entry is not revenue.",
  "stats.economy.fees_hint_plain":
    "The share of each entry the protocol keeps. The full entry is not revenue.",
  "stats.economy.paid_out": "Prizes paid",
  "stats.economy.paid_out_hint": "Net prize handed out in rounds already settled.",
  "stats.economy.biggest": "Biggest prize",
  "stats.economy.biggest_hint": "The largest net prize from a single round.",
  "stats.economy.rounds": "Rounds paid",
  "stats.economy.rollovers": "Rounds rolled over",
  "stats.economy.rollovers_hint":
    "With no valid winner the pot moves to the next day, untouched. That is not a prize paid.",
  "stats.economy.no_pnl":
    "No profit or P&L is shown. With rolled-over rounds, subtracting prizes from fees would put the cost on the wrong day.",

  "stats.onchain.title": "On-chain",
  "stats.onchain.plays": "Verified plays",
  "stats.onchain.plays_hint": "Every race is a signed transaction, the free one included.",
  "stats.onchain.wallets": "Active wallets",
  "stats.onchain.days": "Days on chain",
  "stats.onchain.days_hint": "Since the first V3 race.",
  "stats.onchain.usdt_out": "USDT paid out",
  "stats.onchain.usdt_in": "USDT in",
  "stats.onchain.settlements": "Round settlements",
  "stats.onchain.contract": "View the contract on CeloScan",

  "stats.method.title": "How these are calculated",
  "stats.method.sources":
    "The figures come from GameV3 entries and results stored in the database, and from direct reads of the contract on Celo mainnet.",
  "stats.method.day":
    "The round's day comes from the contract, not the device clock. Each round runs from 00:00 to 00:00 UTC.",
  "stats.method.scope":
    "Only GameV3 is counted. V2 history is not added in: its identities were not wallets, and mixing them would count the same person twice.",
  "stats.method.currency":
    "All money is in USDT. COPm is no longer offered as an entry, and different currencies are never added into a single figure.",
  "stats.method.missing":
    "«Not available» means that read failed. A 0 means the query answered and there was nothing. They are not the same thing.",
  "stats.method.usdt_in":
    "Entry volume is not shown: it would need the entry price in force for each historical race, and those events are not indexed today.",
  "stats.method.privacy":
    "No wallets, aliases or player lists are published. Everything on this page is aggregated.",
  "stats.method.updated": "Generated on {date}",

  /* --------------------------- Legal and support -------------------------- */
  "legal.back": "Back to Profile",
  "legal.updated": "Last updated: {date}",
  "legal.terms.meta_description":
    "TypeRush terms of use: how the game works, what it costs, how the prize is paid and what we are liable for.",
  "legal.privacy.meta_description":
    "What data TypeRush stores, where it stores it, what is public on-chain and who it is shared with.",
  "profile.legal.title": "Legal and support",
  "profile.legal.hint":
    "How the game works, what we store, and who to write to if something breaks.",
  "profile.legal.terms": "Terms of Service",
  "profile.legal.privacy": "Privacy Policy",
  "profile.legal.support": "Support",
  "profile.legal.support_hint": "Write to us at {email}",
  "profile.legal.support_telegram": "Join our Telegram group",
  "profile.about.title": "About TypeRush",
  "profile.about.body":
    "TypeRush is a typing game: {seconds}-second races in English or Spanish. Every day each mode has a USDT prize pool: since December 10, 2026 it is drawn among paid races. It is an independent service, not operated by MiniPay, Opera or Celo.",
  "profile.about.made_by": "Made by",
  "profile.about.network": "Network",
  "profile.about.contract": "Contract",
  "profile.about.contract_link": "View on Celoscan",
};
