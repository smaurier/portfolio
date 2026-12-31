import type { Boite } from "@/lib/trait/calage";

/**
 * LE CERF CALE, DU PASSAGE A LA PLANCHE (31/12/2026, lib/trait/calage). Le
 * passage au trait trouve le cerf 3D dans ses passes et le note ici ; la
 * planche, montee dessous, y pose son cerf jusqu'a ce que le passage le
 * lache, puis l'emmene a sa place. Un seul calage a la fois.
 */
type Calage = {
  /** Le cerf 3D a l'ecran, en pixels CSS. */
  boite: Boite;
  /** Il nous faisait face. */
  face: boolean;
  /** L'instant ou le passage l'a lache (performance.now), ou nul. */
  lache: number | null;
};

let calage: Calage | null = null;

export const poserLeCalage = (boite: Boite, face: boolean): void => {
  calage = { boite, face, lache: null };
};

export const lacherLeCalage = (maintenant: number): void => {
  if (calage && calage.lache === null) calage.lache = maintenant;
};

export const leCalage = (): Readonly<Calage> | null => calage;

export const finirLeCalage = (): void => {
  calage = null;
};
