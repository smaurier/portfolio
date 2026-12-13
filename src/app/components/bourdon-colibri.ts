"use client";

import { useEffect, type MutableRefObject } from "react";
import { BOURDON, hauteurBourdon, niveauBourdon, panoramiqueBourdon } from "../../lib/bourdon-colibri";
import { colibriSonStore } from "./stag-scene/colibri-son-store";

/**
 * LE BOURDON DU COLIBRI (13/12, DA-1, lib/bourdon-colibri). Une dent de scie
 * au battement d'ailes, filtree en bande autour de 260 Hz (le bourdon, pas
 * le grondement), un fremissement de 7 Hz sur la hauteur ; niveau, hauteur
 * et panoramique suivent l'oiseau le plus proche (colibri-son-store). Monte
 * avec le son du Sud, comme le lit de chaleur ; s'eteint en fondu au depart.
 * Le niveau est expose dans `window.__nahualBourdon` (meme usage que
 * `__nahualSon` : la sonde et l'oracle le lisent, sans cout).
 */
export function useBourdonColibri(
  ctxRef: MutableRefObject<AudioContext | null>,
  masterRef: MutableRefObject<GainNode | null>,
  actif: boolean,
): void {
  useEffect(() => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!actif || !ctx || !master) return;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = BOURDON.battement;
    const fremissement = ctx.createOscillator();
    fremissement.frequency.value = 7;
    const fremissementGain = ctx.createGain();
    fremissementGain.gain.value = 1.5;
    fremissement.connect(fremissementGain).connect(osc.frequency);
    const bande = ctx.createBiquadFilter();
    bande.type = "bandpass";
    bande.frequency.value = 260;
    bande.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    const panneau = ctx.createStereoPanner();
    osc.connect(bande).connect(gain).connect(panneau).connect(master);
    osc.start();
    fremissement.start();
    const sonde = window as unknown as { __nahualBourdon?: { niveau: number } };
    let raf = 0;
    const suivre = () => {
      const niveau = niveauBourdon(colibriSonStore.distance);
      const t = ctx.currentTime;
      gain.gain.setTargetAtTime(niveau * BOURDON.niveauMax, t, 0.06);
      osc.frequency.setTargetAtTime(hauteurBourdon(colibriSonStore.vitesse), t, 0.08);
      panneau.pan.setTargetAtTime(panoramiqueBourdon(colibriSonStore.xEcran), t, 0.1);
      sonde.__nahualBourdon = { niveau: +niveau.toFixed(3) };
      raf = window.requestAnimationFrame(suivre);
    };
    raf = window.requestAnimationFrame(suivre);
    return () => {
      window.cancelAnimationFrame(raf);
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
      sonde.__nahualBourdon = { niveau: 0 };
      window.setTimeout(() => {
        for (const o of [osc, fremissement]) {
          try {
            o.stop();
          } catch {}
        }
        panneau.disconnect();
      }, 1200);
    };
  }, [actif, ctxRef, masterRef]);
}
