import { AgXToneMapping, type ToneMapping } from "three";

/**
 * UNE SEULE COURBE TONALE SUR LES DEUX CHEMINS (08/12/2026, L1 du backlog).
 *
 * Avant : sur bureau, la chaine de post-traitement (@react-three/postprocessing)
 * force `NoToneMapping` sur le moteur tant qu'elle est montee, et post-fx
 * n'avait aucun effet ToneMapping : la lumiere etait ecretee a 1, sans courbe,
 * terrain des lumieres brulees. Sur mobile et en eco, sans chaine, c'etait
 * ACES, le defaut de r3f. Le meme site sortait avec deux rendus.
 *
 * Choix de Sylvain (08/12) sur quatre courbes appliquees en direct sur quatre
 * scenes : AgX. Il garde la luminance moyenne du bureau (189 contre 186 de
 * jour, a l'identique la nuit : l'image sur laquelle la DA a ete composee),
 * compresse les hautes lumieres, et ne deplace pas les teintes comme ACES
 * (la patine maison dit « jamais ACES »). La LUT maison viendra par-dessus
 * avec la passe de patine (R1).
 *
 * Cette lib n'importe PAS `postprocessing` : elle est lue par la scene
 * principale, et ce paquet est charge en differe (persistent-scene, lazy).
 * La valeur du mode d'effet est donc ecrite ici en nombre, et le test la
 * compare a `ToneMappingMode.AGX` du paquet.
 */
export const COURBE_MOTEUR: ToneMapping = AgXToneMapping;

/** `ToneMappingMode.AGX` de postprocessing (verifie par le test). */
export const COURBE_EFFET: number | null = 7;

/**
 * LA COURBE DU BUREAU S'EFFACE EN FACE JOUR (08/12/2026, L1).
 *
 * Sur le moteur (mobile, eco), three applique la courbe PUIS le brouillard
 * (`tonemapping_fragment` avant `fog_fragment`) : le brouillard couleur papier
 * de la face jour ressort papier. Sur le bureau, la courbe passe en
 * post-traitement, apres tout : elle courbait aussi le brouillard, AgX le
 * grisait et le desaturait, et une couture grise apparaissait sous l'en-tete
 * (ciel (183, 178, 172) pour un papier (220, 208, 188)). Aucune exposition ne
 * le rattrapait : 210 a trois fois l'exposition, gris neutre.
 *
 * La courbe s'efface donc avec la part de reflet. Le jour garde l'image
 * composee avant L1, sans forte lumiere a bruler (le foyer y est eteint,
 * lib/reflet) ; la nuit garde AgX, et son gain de lisibilite.
 */
export function courbeOpaciteBureau(k: number): number {
  return 1 - Math.min(1, Math.max(0, k));
}
