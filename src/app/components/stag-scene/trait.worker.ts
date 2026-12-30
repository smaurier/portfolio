/// <reference lib="webworker" />

import { passesEnSrgb, traitPinceau, type Lumiere, type Passes } from "@/lib/trait/pinceau";

/**
 * LE TRAIT HORS DU FIL PRINCIPAL (30/12/2026). Les passes de la scene
 * arrivent (passes-du-trait), le trait du pinceau repart, en alpha : le fil
 * principal joue pendant ce temps le debut du passage.
 */
self.onmessage = (e: MessageEvent<{ id: number; passes: Passes; lumiere: Lumiere; graine: number }>) => {
  const encre = traitPinceau(passesEnSrgb(e.data.passes), { lumiere: e.data.lumiere, graine: e.data.graine });
  (self as unknown as DedicatedWorkerGlobalScope).postMessage({ id: e.data.id, encre }, [encre.buffer]);
};
