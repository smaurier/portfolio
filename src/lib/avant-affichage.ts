import { SCRIPT_THEME_AVANT_PAINT } from "./theme";
import { SCRIPT_COUCHE_AVANT_PAINT } from "./couche";
import { PHRASE_DU_JOUR_ATTR, SCRIPT_PHRASE_DU_JOUR_AVANT_PAINT } from "./phrase-du-jour";

/**
 * CE QUI SE POSE SUR <html> AVANT LE PREMIER AFFICHAGE (22/12, lot 1 de
 * l'audit a sept regards). La face, la couche et la phrase du jour : chacune
 * a son script, sa regle vit dans sa lib.
 *
 * Deux cas ou ces scripts ne tournent pas, et ou leurs attributs manquent :
 * - changer de langue remonte la mise en page racine sans recharger le
 *   document, et React vide alors les attributs de <html> ;
 * - la 404 est servie dans une coquille d'erreur, et la mise en page y est
 *   montee cote client : un script insere par React ne s'execute pas.
 * Sans ses attributs, le miroir dit le contraire de l'ecran, la couche
 * choisie disparait, et chaque lecture de la couche manquante sondait WebGL.
 * `scriptsARejouer` dit lesquels rejouer ; RejouerAvantAffichage les joue au
 * montage, avant l'affichage.
 */
export const AVANT_AFFICHAGE: readonly { attribut: string; script: string }[] = [
  { attribut: "data-theme", script: SCRIPT_THEME_AVANT_PAINT },
  { attribut: "data-couche", script: SCRIPT_COUCHE_AVANT_PAINT },
  { attribut: PHRASE_DU_JOUR_ATTR, script: SCRIPT_PHRASE_DU_JOUR_AVANT_PAINT },
];

/** Le script unique pose dans le <head> de la mise en page. */
export const SCRIPT_AVANT_AFFICHAGE = AVANT_AFFICHAGE.map((e) => e.script).join("");

/** Les scripts dont l'attribut manque sur la racine, dans l'ordre de pose. */
export function scriptsARejouer(estPose: (attribut: string) => boolean): string[] {
  return AVANT_AFFICHAGE.filter((e) => !estPose(e.attribut)).map((e) => e.script);
}
