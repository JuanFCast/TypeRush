"use client";

import { useEffect, useState } from "react";
import { celo } from "viem/chains";
import { useReadContract } from "wagmi";
import { useI18n } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n";
import { ENTRY_CURRENCIES, entryLabel } from "@/lib/gameV2";
import {
  GAMEV3_ABI,
  GAMEV3_ADDRESS,
  getToken,
  isV3Enabled,
  modeKey,
  type TokenId,
} from "@/lib/contractsV3";
import {
  isDevPractice,
  makeDevPlayId,
} from "@/lib/devPractice";
import {
  PLAY_ERROR_KEY,
  PLAY_STAGE_KEY,
  resolveEntryState,
  usePlayV3,
  type PlayStage,
} from "@/lib/playV3";
import { MINIPAY_ADD_CASH, useIsMiniPay } from "@/lib/minipay";
import { outboundLinkProps } from "@/lib/deeplink";
import { useWalletSession } from "@/lib/walletSession";
import { buildPassage, type ChallengeId, type ModeId } from "@/lib/passages";
import { useWelcomeGas } from "./WelcomeGasBridge";
import { isDrawRoundNow, MAX_TICKETS_PER_PLAY } from "@/lib/draw";
import TypeRushBolt from "./brand/TypeRushBolt";
import {
  initialDraft,
  nameVerdict,
  needsNameBeforePlay,
  statusFromResponse,
  type AliasStatus,
} from "@/lib/aliasGate";
import { ALIAS_MAX, ALIAS_MIN } from "@/lib/alias";
import { getPlayerName, savePlayerName } from "@/lib/player";

/** Error de nombre → clave del diccionario. */
const NAME_ERROR_KEY: Record<string, MessageKey> = {
  alias_too_short: "error.alias_too_short",
  alias_chars: "error.alias_chars",
  alias_taken: "error.alias_taken",
};

/**
 * Botón de jugar contra V3: firma `play()` y, solo si el servidor verificó la
 * transacción, entrega el texto y arranca la carrera.
 *
 * En V3 hasta la partida gratis es una transacción. Eso obliga a contar cada
 * paso —cambio de red, aprobación, firma, confirmación, registro— porque el
 * jugador está mirando su wallet y necesita saber qué le están pidiendo.
 *
 * **Quién decide si es gratis es el CONTRATO**, no la base de datos: aquí se lee
 * `hasFreePlay(modalidad, wallet)` para decir la verdad ANTES de firmar.
 * Mientras esa lectura no responda, el botón no promete nada gratis. Y aunque la
 * entrada sea gratis, la transacción la paga el jugador en comisión de red: eso
 * se dice, no se esconde.
 *
 * Con `NEXT_PUBLIC_APP_ENV=development` salta cadena y APIs: práctica local
 * ilimitada, sin cobro y sin ranking. Sin esa env (o en production) → V3 real.
 */
export default function PlayV3Button({
  mode,
  challengeId,
  onReady,
  variant = "lobby",
}: {
  mode: ModeId;
  challengeId: ChallengeId;
  /** La transacción está verificada y el texto listo: a jugar. */
  onReady: (r: { txHash: string; passage: string; wasFree: boolean }) => void;
  /**
   * `replay` = el botón vive DENTRO de la boleta oscura de la pantalla de
   * resultado (`ReplayCta`, modelo nerdos.fun): dice "Jugar otra", el premio y
   * las boletas ya los cuenta la boleta, y los colores son los del fondo oscuro.
   * La firma, el pre-flight, el nombre y los errores son EXACTAMENTE los mismos.
   */
  variant?: "lobby" | "replay";
}) {
  const { t, locale } = useI18n();
  const wallet = useWalletSession();
  const inMiniPay = useIsMiniPay();
  const gas = useWelcomeGas();
  const { play } = usePlayV3();

  const [stage, setStage] = useState<PlayStage | null>(null);
  // Clave del mensaje + cifras (lo que falta), para que siga el idioma.
  const [error, setError] = useState<{
    key: MessageKey;
    vars?: Record<string, string>;
  } | null>(null);
  const [token, setToken] = useState<TokenId>("usdt");

  const practice = isDevPractice();
  const enabled = isV3Enabled();
  const address = wallet.address;

  // Nombre para el ranking (modelo de Avíspate, ver `lib/aliasGate.ts`): si la
  // wallet no tiene alias, se pide aquí, antes de firmar nada, y viaja con la
  // jugada. Sin él el ranking y el Historial eran una lista de "Jugador".
  const [aliasStatus, setAliasStatus] = useState<AliasStatus>({ kind: "unknown" });
  const [nameDraft, setNameDraft] = useState("");
  const [nameError, setNameError] = useState<MessageKey | null>(null);
  useEffect(() => {
    // localStorage no existe en el servidor: se lee aquí, no al pintar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNameDraft((d) => d || initialDraft(getPlayerName()));
  }, []);
  useEffect(() => {
    if (!enabled || practice || !address) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAliasStatus({ kind: "unknown" });
    fetch(`/api/wallet-alias?address=${address}`)
      .then(async (r) => statusFromResponse(r.ok, await r.json().catch(() => null)))
      .catch(() => ({ kind: "unreadable" }) as AliasStatus)
      .then((st) => {
        if (!cancelled) setAliasStatus(st);
      });
    return () => {
      cancelled = true;
    };
  }, [address, enabled, practice]);
  const needsName = needsNameBeforePlay(aliasStatus);

  // Partida gratis del día, según el CONTRATO. `undefined` = todavía no se sabe.
  // En práctica local no hace falta preguntarle a la cadena.
  const {
    data: freePlay,
    isFetching: freeLoading,
    refetch: refetchFree,
  } = useReadContract({
    address: GAMEV3_ADDRESS as `0x${string}`,
    abi: GAMEV3_ABI,
    functionName: "hasFreePlay",
    args: [modeKey(mode), (address ?? "0x") as `0x${string}`],
    chainId: celo.id,
    query: { enabled: enabled && Boolean(address) && !practice },
  });

  // Práctica local: antes del early-return de "no configurado", para poder
  // debuggear UI sin wallet ni contrato.
  if (practice) {
    return (
      <div className="flex flex-col gap-2">
        <p
          aria-live="polite"
          className="flex min-h-11 items-center justify-center rounded-xl border border-line bg-surface px-3 py-2 text-center text-sm font-bold text-ink"
        >
          {t("v3.dev.notice")}
        </p>
        <button
          type="button"
          onClick={() => {
            onReady({
              txHash: makeDevPlayId(),
              passage: buildPassage(challengeId),
              wasFree: true,
            });
          }}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-deep text-lg font-extrabold text-white shadow-pop transition active:scale-[0.98]"
        >
          <TypeRushBolt className="h-5 w-5" />
          {t("v3.dev.cta")}
        </button>
      </div>
    );
  }

  // ⚠️ Sin contrato configurado NO se devuelve `null`. Este es el único botón de
  // jugar que existe desde el 2026-08-09: devolver null dejaba el lobby sin
  // ningún botón y sin explicación, que es como se veía en local sin la
  // variable puesta. Se dice qué pasa y no se deja firmar.
  if (!enabled) {
    return (
      <button
        type="button"
        disabled
        className="flex h-14 w-full items-center justify-center rounded-2xl bg-brand-deep text-lg font-extrabold text-white opacity-40"
      >
        {t("v3.error.not_configured")}
      </button>
    );
  }

  // Sin wallet no hay nada que firmar: se dice, no se deja un botón muerto.
  const noWallet = !wallet.isConnected || !address;
  // La wallet embebida recién creada aún no tiene con qué pagar la comisión:
  // pedir la firma ahora solo produciría un error de wallet incomprensible.
  const waitingGas = wallet.isEmbedded && gas.state.kind === "working";
  const busy = stage !== null;

  // Tres estados y ni uno más: comprobando, gratis, o el precio real.
  const entryState = resolveEntryState({
    noWallet,
    free: freePlay as boolean | undefined,
    loading: freeLoading,
  });

  const currency =
    ENTRY_CURRENCIES.find((c) => c.id === token) ?? ENTRY_CURRENCIES[0];
  const price = `${entryLabel(currency, locale)} ${getToken(token).symbol}`;

  const replay = variant === "replay";
  const label =
    entryState === "free"
      ? t(replay ? "result.play_again" : "lobby.play_free")
      : entryState === "paid"
        ? replay
          ? t("replay.cta")
          : t("play.cta.paid", { amount: price })
        : t("common.checking");

  // En la ronda por sorteo se dice qué da cada partida JUSTO antes de pagarla.
  const draw = isDrawRoundNow();
  const support =
    entryState === "free"
      ? t(draw ? "v3.entry.free_draw" : "v3.entry.free")
      : entryState === "paid"
        ? t(draw ? "play.entry.paid_draw" : "play.entry.paid", {
            amount: price,
            max: MAX_TICKETS_PER_PLAY,
          })
        : t("play.entry.checking");

  /** ¿Puede esta wallet quedarse con el nombre? `null` si no se pudo preguntar. */
  const isNameFree = async (name: string): Promise<boolean | null> => {
    try {
      const r = await fetch(
        `/api/wallet-alias?address=${address}&alias=${encodeURIComponent(name)}`,
      );
      if (!r.ok) return null;
      const d = (await r.json()) as { available?: boolean };
      return typeof d.available === "boolean" ? d.available : null;
    } catch {
      return null;
    }
  };

  const start = async () => {
    setError(null);
    setNameError(null);
    setStage("checking");

    // Primero el nombre, con el dinero todavía en la wallet del jugador.
    let alias: string | undefined;
    if (needsName) {
      const verdict = nameVerdict(nameDraft, await isNameFree(nameDraft.trim()));
      if (!verdict.ok) {
        setStage(null);
        setNameError(NAME_ERROR_KEY[verdict.error] ?? "error.alias_chars");
        return;
      }
      alias = verdict.value;
      savePlayerName(alias);
    }

    const res = await play(mode, challengeId, token, setStage, alias);
    setStage(null);
    // La partida acaba de consumir (o no) la gratis del día: que el botón lo
    // refleje sin esperar a que alguien recargue la pantalla.
    void refetchFree();
    if (!res.ok) {
      // Con cifra cuando el pre-flight sabe cuánto falta: "te faltan 0,03 USDT"
      // dice qué hacer; "no te alcanza" solo dice que algo va mal.
      if (res.short) {
        const amount = (Number(res.short.cents) / 100).toLocaleString(locale, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
        setError({
          key: res.error === "insufficient" ? "v3.error.short_entry" : "v3.error.short_fee",
          vars: { amount, symbol: res.short.symbol },
        });
        return;
      }
      setError({ key: PLAY_ERROR_KEY[res.error] });
      return;
    }
    if (alias && (res.aliasOutcome === "saved" || res.aliasOutcome === "kept")) {
      setAliasStatus({ kind: "has", alias });
    }
    onReady({ txHash: res.txHash, passage: res.passage, wasFree: res.wasFree });
  };

  const needsDeposit =
    error !== null &&
    (error.key === "v3.error.insufficient" ||
      error.key === "v3.error.no_gas" ||
      error.key === "v3.error.short_entry" ||
      error.key === "v3.error.short_fee");

  return (
    <div className="flex flex-col gap-2">
      {/* La moneda solo se elige cuando de verdad se va a cobrar: en la partida
          gratis no hay nada que pagar y enseñar dos precios ahí engaña. Con
          una sola moneda disponible no hay nada que elegir — el precio ya
          se ve en el texto de abajo, así que la rejilla no se pinta. */}
      {entryState === "paid" && ENTRY_CURRENCIES.length > 1 && (
        <div className="grid grid-cols-2 gap-2">
          {ENTRY_CURRENCIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setToken(c.id as TokenId)}
              aria-pressed={token === c.id}
              disabled={busy}
              className={`min-h-11 rounded-xl border text-sm font-semibold transition ${
                token === c.id
                  ? "border-brand bg-brand-soft text-brand-deep"
                  : "border-line bg-surface text-muted"
              }`}
            >
              {entryLabel(c, locale)} {c.symbol}
            </button>
          ))}
        </div>
      )}

      {needsName && (
        <div
          className={`flex flex-col gap-1.5 rounded-xl border p-3 ${
            replay ? "border-white/15 bg-white/5" : "border-brand bg-brand-soft"
          }`}
        >
          <label
            htmlFor="play-alias"
            className={`text-sm font-bold ${replay ? "text-white" : "text-brand-deep"}`}
          >
            {t("alias.gate.title")}
          </label>
          <input
            id="play-alias"
            value={nameDraft}
            onChange={(e) => {
              setNameDraft(e.target.value);
              setNameError(null);
            }}
            maxLength={ALIAS_MAX}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            disabled={busy}
            placeholder={t("alias.placeholder")}
            className="h-11 rounded-xl border border-line bg-surface px-3 text-base text-ink outline-none focus:border-brand"
          />
          <p
            className={`text-xs ${
              nameError
                ? replay
                  ? "text-danger-soft"
                  : "text-danger"
                : replay
                  ? "text-white/70"
                  : "text-muted"
            }`}
            aria-live="polite"
          >
            {nameError ? t(nameError, { min: String(ALIAS_MIN) }) : t("alias.gate.hint")}
          </p>
        </div>
      )}

      {/* En la boleta el premio y las boletas ya están dichos: aquí sobraría. */}
      {!replay && (
        <p
          aria-live="polite"
          className="flex min-h-11 items-center justify-center rounded-xl border border-line bg-surface px-3 py-2 text-center text-sm font-bold text-ink"
        >
          {support}
        </p>
      )}

      <button
        type="button"
        onClick={() => void start()}
        disabled={
          busy ||
          noWallet ||
          waitingGas ||
          entryState === "checking" ||
          (needsName && nameDraft.trim().length < ALIAS_MIN)
        }
        className={
          replay
            ? // Sobre la boleta oscura: verde eléctrico con texto oscuro (8:1) y
              // un canto inferior que se hunde al tocarlo, como una tecla.
              "flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand px-4 py-2 text-lg font-extrabold text-base-dark shadow-[0_4px_0_#019a62] transition active:translate-y-[3px] active:shadow-[0_1px_0_#019a62] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-50"
            : "flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-deep text-lg font-extrabold text-white shadow-pop transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        }
      >
        {!stage && !waitingGas && !noWallet && (
          <TypeRushBolt className="h-5 w-5 shrink-0" />
        )}
        {stage
          ? t(PLAY_STAGE_KEY[stage])
          : waitingGas
            ? t("session.gas.working")
            : noWallet
              ? t("v3.error.no_wallet")
              : label}
        {/* El precio como ficha aparte: se lee de un vistazo, sin frase. */}
        {replay && !stage && !waitingGas && !noWallet && entryState === "paid" && (
          <span className="rounded-lg bg-base-dark/12 px-2 py-0.5 font-mono text-[0.95rem] font-extrabold tabular-nums">
            {price}
          </span>
        )}
      </button>

      {/* Debajo del botón, la verdad sobre esta entrada en una línea: la
          gratis cuesta comisión de red; la pagada alimenta el premio. */}
      {replay && entryState !== "checking" && !noWallet && (
        <p className="text-center text-xs font-semibold text-white/70" aria-live="polite">
          {entryState === "free" ? t("v3.entry.free") : t("replay.share")}
        </p>
      )}

      {error && (
        <div className="flex flex-col items-center gap-1.5" aria-live="polite">
          <p className={`text-center text-xs ${replay ? "text-danger-soft" : "text-danger"}`}>
            {t(error.key, error.vars)}
          </p>
          {needsDeposit && (
            /* ⚠️ Dentro de MiniPay este deeplink se abre en el PROPIO marco:
               pedir ventana nueva en su WebView puede acabar en una página de
               error, y este enlace aparece justo cuando alguien no puede jugar
               por saldo — es el peor momento para dejarlo en un callejón. La
               regla vive en `lib/deeplink.ts`, probada aparte. Fuera de
               MiniPay no cambia nada: sigue abriendo en pestaña nueva. */
            <a
              href={MINIPAY_ADD_CASH}
              {...outboundLinkProps(inMiniPay)}
              className={`min-h-11 px-3 text-center text-sm font-bold underline underline-offset-2 ${
                replay ? "text-white" : "text-brand-deep"
              }`}
            >
              {t("funds.deposit")}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
