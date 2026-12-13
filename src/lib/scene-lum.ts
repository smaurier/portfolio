/**
 * LA LUMINOSITE DE LA SCENE, AUX PAS VISIBLES (13/12/2026, B3).
 * Mesure : docs/da/mesures-perf-2026-12-12.md (cause 3).
 *
 * `--scene-lum` est ecrite sur la racine du document par le rig de lumiere
 * (reveal-lighting) ; elle regle l'opacite des panneaux qui suivent la scene
 * (0,3 x lum, globals.css « UN FOND QUI SUIT LA SCENE »). Chaque ecriture
 * recalcule le style de toute la page : sur les pires images du defilement,
 * 10 a 15 ms de recalcul. Au pas de 0,01, l'ecart d'opacite (0,3 %) ne se
 * voyait pas et coutait cent ecritures par arc ; au pas de 0,05, vingt
 * ecritures, pour 1,5 % d'opacite au plus.
 *
 * Arrondie VERS LE HAUT : la variable existe pour le contraste (les panneaux
 * se densifient quand la scene s'eclaircit derriere eux, audit du 10/09,
 * 4,5:1). Un panneau n'est donc jamais moins dense qu'avec la valeur exacte.
 */
export const PAS_SCENE_LUM = 0.05;

export function pasDeLuminosite(lum: number): number {
  const borne = Math.min(1, Math.max(0, lum));
  return Math.max(0, Math.round(Math.ceil(borne / PAS_SCENE_LUM - 1e-9) * PAS_SCENE_LUM * 100) / 100);
}
