/**
 * UN CLIC PENDANT UN VOYAGE (23/12, issue #253, ROB-02). Avant, tout clic
 * cardinal arrive pendant un voyage etait ignore sans un mot : les liens de
 * l'en-tete restent cliquables, et l'on restait sur la page d'avant.
 *
 * La regle : sans voyage en cours, on part ; vers la direction deja en
 * route, on ignore (double clic, touche repetee) ; vers une autre, on la
 * garde, et le dernier clic l'emporte a la fin du voyage en cours.
 */
export type DecisionVoyage = "partir" | "ignorer" | "attendre";

export function demandeDeVoyage<D>(enRoute: D | null, demandee: D): DecisionVoyage {
  if (enRoute === null) return "partir";
  return enRoute === demandee ? "ignorer" : "attendre";
}
