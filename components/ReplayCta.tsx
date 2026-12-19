"use client";

import PlayV3Button from "./PlayV3Button";
import { TicketIcon } from "./brand/icons";
import PrizeTicket, { usePhrase } from "./draw/PrizeTicket";
import { useDrawTickets } from "@/hooks/useDrawTickets";
import { isDrawRoundNow, MAX_TICKETS_PER_PLAY } from "@/lib/draw";
import { ticketStub } from "@/lib/replayPitch";
import { useWalletSession } from "@/lib/walletSession";
import type { ChallengeId, ModeId } from "@/lib/passages";

// Ladeo de cada boleta del talón: un puñado de boletas, no una fila de iconos.
const TILT = ["-rotate-[10deg]", "rotate-[4deg] -translate-y-0.5", "-rotate-[2deg]"];

/**
 * "Jugar otra" en la pantalla de resultado: la BOLETA (`PrizeTicket`) con el
 * pozo de hoy arriba y, en el talón, las boletas que dio o daría esta carrera
 * y el botón de pagar (modelo nerdos.fun, 2026-12-18).
 *
 * El botón es el MISMO `PlayV3Button` del inicio, con el mismo idioma y reto de
 * la carrera recién jugada: misma firma, pre-flight, nombre y errores.
 */
export default function ReplayCta({
  mode,
  challengeId,
  score,
  played,
  onReady,
}: {
  mode: ModeId;
  challengeId: ChallengeId;
  score: number;
  /** ¿La carrera que acaba de terminar fue gratis o pagada? `null` = no se sabe. */
  played: "free" | "paid" | null;
  onReady: (r: { txHash: string; passage: string; wasFree: boolean }) => void;
}) {
  const say = usePhrase();
  const draw = isDrawRoundNow();
  const wallet = useWalletSession();
  const tickets = useDrawTickets(mode, wallet.address, draw);
  const stub = draw ? ticketStub({ played, score }) : null;

  return (
    <PrizeTicket modeId={mode} draw={draw} tickets={tickets} rise>
      {stub && (
        <div className="flex items-center gap-3">
          <span className="flex shrink-0 text-white/35">
            {Array.from({ length: MAX_TICKETS_PER_PLAY }, (_, i) => (
              <span key={i} className={`${TILT[i] ?? ""} ${i > 0 ? "-ml-3.5" : ""}`}>
                {i < stub.filled ? (
                  <span
                    className="ticket-stamp block"
                    style={{ animationDelay: `${0.45 + i * 0.15}s` }}
                  >
                    <TicketIcon className="h-auto w-10" />
                  </span>
                ) : (
                  <TicketIcon ghost className="h-auto w-10" />
                )}
              </span>
            ))}
          </span>
          <p className="text-[0.82rem] font-semibold leading-snug text-white/90">
            {say(stub.phrase)}
            {stub.nudge && (
              <span className="mt-0.5 block text-xs text-white/70">{say(stub.nudge)}</span>
            )}
          </p>
        </div>
      )}

      <PlayV3Button
        mode={mode}
        challengeId={challengeId}
        onReady={onReady}
        variant="replay"
      />
    </PrizeTicket>
  );
}
