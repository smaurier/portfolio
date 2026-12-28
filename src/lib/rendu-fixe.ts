/**
 * L'IMAGE FIXE DU MOUVEMENT REDUIT (09/12, AU8, decide par Sylvain le 07/12 :
 * « une image fixe de la scene avec le cerf, rendue a l'arrivee »).
 *
 * Sous mouvement reduit (et en pause, et onglet cache), le canvas tourne « a
 * la demande » : il ne rend que sur invalidation. Il cessait apres les toutes
 * premieres images, et l'ecran restait vide, ni cerf ni decor.
 *
 * ⚠️ LA VRAIE CAUSE DU VIDE (mesuree le 09/12) : MountForDirection cache ses
 * enfants tant que les shaders ne sont pas chauds (ou leur repli echu, 4 s),
 * et la chauffe avance au rythme des images, qu'« a la demande » il n'y a pas.
 *
 * D'ou une SEANCE DE COMPOSITION, continue et hors de la vue : la toile
 * masquee, le temps fige au meme instant, une image par rafraichissement,
 * jusqu'a ce que la scene soit posee ; puis la toile se montre. Le visiteur ne
 * voit jamais que l'image finale. Continue, parce qu'entre deux salves
 * espacees les lissages qui avancent a chaque image (les couleurs qui glissent
 * vers leur cible) changeaient l'image, et le serpent du Sud, qui lit le temps
 * reel, s'y montrait ailleurs : ce serait une animation.
 *
 * ⚠️ r3f 9 ne fige le temps qu'en boucle `never` : en `demand`, `advance`
 * prend le temps reel de son horloge.
 *
 * Pur : la regle d'arret. Le composant (rendu-fixe.tsx) rend.
 */
export const RENDU_FIXE = {
  /** Une seance dure au moins ceci : le temps que le televersement et la compilation se fassent. */
  minMs: 600,
  /** Et jamais plus : une scene qui ne se pose pas ne tient pas la toile cachee sans fin. */
  maxMs: 8000,
  /** On regarde l'image toutes les tant d'images. */
  controleToutesLes: 12,
  /** Sous cette part d'image changee entre deux controles, c'est calme. */
  seuilCalme: 0.01,
  /** Deux controles calmes d'affilee : la scene est posee. */
  calmesRequis: 2,
  /**
   * L'instant fige, jamais avant celui-ci (s) (10/12, DA-2). La premiere
   * composition tombait a 0,01 s d'horloge : les fondus qui suivent le temps
   * n'avaient pas commence, et le Sud en face sombre se figeait noir ou
   * presque (le cerf a 1 % de sa zone). A 2 s ils ont fini ; 3 s de marge.
   */
  instantMin: 3,
} as const;

/** Composer seulement quand la boucle ne tourne pas d'elle-meme et que la page se voit. */
export function doitComposer(etat: { frameloop: "always" | "demand"; documentCache: boolean }): boolean {
  return etat.frameloop === "demand" && !etat.documentCache;
}

/**
 * La part de l'image qui a change entre deux controles, sur des luminances
 * reduites (24 x 24), avec une tolerance pour le bruit.
 */
export function partChangee(avant: readonly number[] | null, apres: readonly number[], tolerance = 8): number {
  if (!avant || avant.length !== apres.length) return 1;
  let changees = 0;
  for (let i = 0; i < apres.length; i += 1) if (Math.abs(apres[i] - avant[i]) > tolerance) changees += 1;
  return changees / apres.length;
}

/**
 * La seance continue-t-elle ?
 *
 * `retenus` (28/12, N18) : les objets visibles encore sur la couche froide.
 * Depuis la verite « pret » (21/12, lib/verite-pret), des shaders chauds ne
 * disent plus que le monde se dessine : il attend sur cette couche que son
 * groupe soit pret, et la camera ne l'y voit pas. La seance jugeait calme un
 * papier vide et le posait ; le monde paraissait apres, dans les images de
 * traine. Mesure sur /fr/services : pose a 12 859 ms, 87 objets retenus,
 * relaches a 12 864 ms.
 */
export function continuerLaComposition(
  e: { ecouleMs: number; chaud: boolean; repliMs: number; calmesDeSuite: number; retenus: number },
  r: { minMs: number; maxMs: number; calmesRequis: number } = RENDU_FIXE,
): boolean {
  if (e.ecouleMs >= r.maxMs) return false;
  if (e.retenus > 0) return true;
  if (!e.chaud && e.ecouleMs < e.repliMs) return true;
  if (e.ecouleMs < r.minMs) return true;
  return e.calmesDeSuite < r.calmesRequis;
}

/** L'instant ou l'image fixe se pose : celui de la visite, jamais avant `instantMin`. */
export function instantDePose(horloge: number, r = RENDU_FIXE): number {
  return Math.max(horloge, r.instantMin);
}
