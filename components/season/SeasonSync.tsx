"use client";

import { useEffect } from "react";
import { isChristmas } from "@/lib/season";

/**
 * Red de seguridad del modo navidad. `data-season` lo pone el script del
 * `<head>`, pero si React tuviera que rehacer el árbol al hidratar, reescribiría
 * `<html>` con sus props y la Navidad se apagaría sin que nadie la tocara.
 */
export default function SeasonSync() {
  useEffect(() => {
    if (isChristmas()) document.documentElement.dataset.season = "navidad";
  }, []);
  return null;
}
