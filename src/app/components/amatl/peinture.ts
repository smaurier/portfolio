import { borne, douce } from "@/lib/amatl/moteur";

/**
 * LA PEINTURE D'UNE PLANCHE (12/12/2026, K4) : in tlilli in tlapalli.
 * Chaque element apparait d'abord en traits (l'encre) ; sa couleur vient
 * apres, en LAVIS qui s'etend d'un point ou en COUPS DE PINCEAU qui
 * balaient la forme, chacun a son delai et sa duree (ecrits sur sa forme
 * par le generateur : data-delai, data-duree). La nuit, un element qui
 * apparait reste en traits : il se peindra au retour du jour.
 *
 * Imperatif par nature (une boucle d'images sur des masques SVG) ; ce qui se
 * decide (ou en est le recit) vit dans lib/amatl, pur et teste.
 */
type Forme = { el: SVGElement; facon: "lavis" | "pinceau"; delai: number; duree: number };
type Etat = { peint: boolean; de: number; a: number; debut: number; duree: number };

export class Peinture {
  private readonly formes = new Map<string, Forme>();
  private readonly etats = new Map<string, Etat>();
  private readonly actifs = new Set<string>();
  private raf = 0;

  constructor(
    racine: Element,
    private readonly reduit: () => boolean,
    private readonly nuit: () => boolean,
    /** Quand un element s'en va : sa couleur disparait d'un coup (le Centre, l'Est), ou se retire en lavis (le Sud, l'Ouest). */
    private readonly retrait: "net" | "lavis" = "net",
  ) {
    racine.querySelectorAll<SVGElement>('[id^="am-lv-"]').forEach((el) => {
      this.formes.set(el.id.slice("am-lv-".length), {
        el,
        facon: el.classList.contains("lavis") ? "lavis" : "pinceau",
        delai: Number(el.dataset.delai ?? 300),
        duree: Number(el.dataset.duree ?? 2000),
      });
    });
  }

  private appliquer(id: string, v: number): void {
    const f = this.formes.get(id);
    if (!f) return;
    if (f.facon === "lavis") f.el.style.transform = `scale(${v.toFixed(3)})`;
    else f.el.style.strokeDashoffset = (1 - v).toFixed(3);
  }

  private etat(id: string): Etat {
    let s = this.etats.get(id);
    if (!s) this.etats.set(id, (s = { peint: false, de: 0, a: 0, debut: 0, duree: 1 }));
    return s;
  }

  private boucle = (now: number): void => {
    for (const id of this.actifs) {
      const s = this.etat(id);
      const u = borne((now - s.debut) / s.duree);
      this.appliquer(id, now < s.debut ? s.de : s.de + (s.a - s.de) * douce(u));
      if (u >= 1) this.actifs.delete(id);
    }
    this.raf = this.actifs.size ? requestAnimationFrame(this.boucle) : 0;
  };

  private lancer(id: string, de: number, a: number, delai: number, duree: number): void {
    Object.assign(this.etat(id), { de, a, debut: performance.now() + delai, duree });
    this.actifs.add(id);
    if (!this.raf) this.raf = requestAnimationFrame(this.boucle);
  }

  /** L'element est-il la (et donc peint, ou en train de l'etre) ? */
  peindre(id: string, visible: boolean): void {
    if (!this.formes.has(id)) return;
    const s = this.etat(id);
    if (visible === s.peint) return;
    s.peint = visible;
    if (!visible && this.retrait === "lavis" && !this.reduit() && !this.nuit()) {
      this.lancer(id, 1, 0, Math.random() * 300, 500 + Math.random() * 300);
      return;
    }
    if (!visible || this.reduit() || this.nuit()) {
      this.actifs.delete(id);
      this.appliquer(id, visible && !this.nuit() ? 1 : 0);
      return;
    }
    const f = this.formes.get(id)!;
    this.lancer(id, 0, 1, f.delai, f.duree);
  }

  /**
   * La bascule de face : vers la nuit, la peinture se defait (chaque element
   * a son rythme) ; vers le jour, elle se refait. En mouvement reduit, sans
   * transition.
   */
  basculer(versNuit: boolean, delaiJour = 0): void {
    for (const [id, s] of this.etats) {
      if (!s.peint) continue;
      if (this.reduit()) {
        this.actifs.delete(id);
        this.appliquer(id, versNuit ? 0 : 1);
      } else if (versNuit) this.lancer(id, 1, 0, Math.random() * 500, 700 + Math.random() * 500);
      else this.lancer(id, 0, 1, delaiJour + 250 + Math.random() * 900, this.formes.get(id)!.duree);
    }
  }

  /** Retire la couleur de tout ce qui est peint, sauf `sauf` (le regel de l'Est). */
  defaire(sauf: readonly string[]): void {
    for (const [id, s] of this.etats) {
      if (!s.peint || sauf.includes(id)) continue;
      s.peint = false;
      if (this.reduit()) {
        this.actifs.delete(id);
        this.appliquer(id, 0);
      } else this.lancer(id, 1, 0, Math.random() * 300, 500 + Math.random() * 300);
    }
  }

  arreter(): void {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.actifs.clear();
  }
}
