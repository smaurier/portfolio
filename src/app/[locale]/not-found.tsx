import NotFoundReveal from "../components/not-found-reveal";
import { IntrouvableLangues, type LigneIntrouvable } from "../components/introuvable-langues";

/**
 * LA 404 DANS LE MONDE (13/09, X14 de l'audit). Avant : la page blanche
 * par defaut de Next, sans bandeau ni scene. Ici la page vit dans le
 * layout de la langue (bandeau, scene persistante derriere, pied de page),
 * et dit la chose en trois langues : `not-found` ne recoit pas la langue
 * de la route, et une 404 est justement une route qu'on n'a pas su lire.
 * Depuis le 09/12 (V2), la langue est lue dans l'adresse quand elle s'y
 * trouve (/fr/…) : de vieux liens y menent, une page vaut mieux que trois.
 * Les cinq directions sont offertes en retour : c'est la boussole du site.
 * Le 10/12 (V2, choix de Sylvain : B2), une phrase pour ceux qui cherchent
 * l'ancien site du meme nom, d'ou viennent la plupart de ces vieux liens.
 */
const LIGNES: readonly LigneIntrouvable[] = [
  { lang: "fr", titre: "Ce chemin n'existe pas", texte: "Aucune des cinq directions ne mène ici. Le cerf t'attend au foyer.", ancien: "Tu cherches peut-être l'ancien Nahual ? Ce nom de domaine est désormais celui de Sylvain Maurier.", retour: "Revenir au Centre", href: "/fr" },
  { lang: "en", titre: "This path does not exist", texte: "None of the five directions leads here. The stag waits for you at the hearth.", ancien: "Looking for the former Nahual? This domain name now belongs to Sylvain Maurier.", retour: "Back to the Centre", href: "/en" },
  { lang: "es", titre: "Este camino no existe", texte: "Ninguna de las cinco direcciones lleva aquí. El venado te espera en el hogar.", ancien: "¿Buscas quizá el antiguo Nahual? Este nombre de dominio es ahora el de Sylvain Maurier.", retour: "Volver al Centro", href: "/es" },
];

export default function NotFound() {
  return (
    <main id="main" className="contentPage" tabIndex={-1} data-not-found="">
      <NotFoundReveal />
      <p className="notFoundCode" aria-hidden="true">404</p>
      <IntrouvableLangues lignes={LIGNES} />
    </main>
  );
}
