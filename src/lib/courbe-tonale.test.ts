import { describe, expect, it } from "vitest";
import { AgXToneMapping } from "three";
import { ToneMappingMode } from "postprocessing";
import { COURBE_EFFET, COURBE_MOTEUR, courbeOpaciteBureau } from "./courbe-tonale";

/**
 * UNE SEULE COURBE TONALE SUR LES DEUX CHEMINS (08/12/2026, L1 du backlog).
 *
 * Sur bureau, la chaine de post-traitement force `NoToneMapping` sur le
 * moteur tant qu'elle est montee, et post-fx n'avait aucun effet ToneMapping :
 * la lumiere etait ecretee a 1, sans courbe. Sur mobile et en eco, sans
 * chaine, c'etait ACES, le defaut de r3f. Le meme site avait deux rendus.
 * Choix de Sylvain sur quatre courbes appliquees en direct : AgX, qui garde
 * la luminance moyenne du bureau (l'image composee) et compresse les hautes
 * lumieres (« pas de lumieres brulees »).
 */
describe("la courbe tonale", () => {
  it("le moteur (mobile, eco) est en AgX", () => {
    expect(COURBE_MOTEUR).toBe(AgXToneMapping);
  });

  it("la chaine d'effets (bureau) est en AgX elle aussi : une seule courbe", () => {
    expect(COURBE_EFFET).toBe(ToneMappingMode.AGX);
  });
});

describe("la courbe du bureau s'efface en face jour", () => {
  /**
   * Sur le moteur (mobile, eco), three applique la courbe PUIS le brouillard :
   * le brouillard couleur papier de la face jour ressort papier. Sur le
   * bureau, la courbe passe en post-traitement, APRES tout : elle courbait
   * aussi le brouillard, AgX le grisait et le desaturait, une couture grise
   * apparaissait sous l'en-tete (ciel (183, 178, 172) pour un papier
   * (220, 208, 188)), et aucune exposition ne le rattrapait (210 a 3x). La
   * courbe s'efface donc avec la part de reflet : le jour garde l'image
   * composee, sans forte lumiere a bruler (foyer eteint) ; la nuit garde AgX.
   */
  it("la nuit, la courbe est pleine", () => {
    expect(courbeOpaciteBureau(0)).toBe(1);
  });

  it("en plein jour, la courbe du bureau s'efface", () => {
    expect(courbeOpaciteBureau(1)).toBe(0);
    expect(courbeOpaciteBureau(0.5)).toBeCloseTo(0.5, 10);
  });
});
