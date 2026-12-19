"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useDrawTickets } from "@/hooks/useDrawTickets";
import { isDrawRoundNow } from "@/lib/draw";
import { DRAW_EXPLAINER_SEEN_KEY, HOWTO_SEEN_KEY } from "@/lib/drawExplainer";
import { useWalletSession } from "@/lib/walletSession";
import type { ChallengeId, ModeId } from "@/lib/passages";
import DailyChallengeCard from "./DailyChallengeCard";
import HowToPlay from "./HowToPlay";
import LeaderboardPreview from "./LeaderboardPreview";

const DrawExplainer = dynamic(() => import("@/components/draw/DrawExplainer"), {
  ssr: false,
});

type Props = {
  modeId: ModeId;
  onModeChange: (id: ModeId) => void;
  challengeId: ChallengeId;
  onChallengeChange: (id: ChallengeId) => void;
  /** El botón de jugar. Uno solo, y siempre el de V3. */
  playCta: ReactNode;
};

/**
 * Lobby de Jugar: la app abre directamente en el reto del día, no en una
 * portada de marketing. Una sola unidad (premio, idioma, reto, botón y top 3,
 * con la boleta de `PrizeTicket`) y el tutorial encima la primera vez.
 */
export default function HomeLobby({ playCta, ...card }: Props) {
  const [howTo, setHowTo] = useState(false);
  const [drawHow, setDrawHow] = useState(false);
  // Desde la ronda 20798 el pozo se sortea entre las partidas pagadas.
  const draw = isDrawRoundNow();
  const wallet = useWalletSession();
  const tickets = useDrawTickets(card.modeId, wallet.address, draw);

  // Primera visita: el tutorial se abre solo. A quien ya lo había visto en otra
  // visita se le abre, una vez, la explicación del sorteo: nunca las dos
  // ventanas seguidas. Se lee en un effect porque
  // localStorage no existe en el servidor, y UNA sola vez por visita: al correr
  // dos veces, la segunda vería el tutorial recién marcado y abriría ambas.
  const decided = useRef(false);
  useEffect(() => {
    if (decided.current) return;
    decided.current = true;
    try {
      if (window.localStorage.getItem(HOWTO_SEEN_KEY)) {
        if (isDrawRoundNow() && !window.localStorage.getItem(DRAW_EXPLAINER_SEEN_KEY)) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setDrawHow(true);
        }
        return;
      }
      window.localStorage.setItem(HOWTO_SEEN_KEY, "1");
      setHowTo(true);
    } catch {
      // Almacenamiento bloqueado (webview restringido): sin tutorial
      // automático, que se abre igual desde "Cómo jugar".
    }
  }, []);

  return (
    <div className="screen-in flex flex-1 flex-col gap-4">
      <DailyChallengeCard
        {...card}
        playCta={playCta}
        draw={draw}
        tickets={tickets}
        onShowHowTo={() => setHowTo(true)}
        onShowDraw={() => setDrawHow(true)}
      >
        <LeaderboardPreview modeId={card.modeId} tickets={tickets} />
      </DailyChallengeCard>

      {howTo && <HowToPlay onClose={() => setHowTo(false)} />}
      {drawHow && <DrawExplainer onClose={() => setDrawHow(false)} />}
    </div>
  );
}
