import type { Dictionary } from "@/dictionaries";
import { renderWithNahuatl } from "@/lib/nahuatl";
import { toNahuatlNumeral } from "@/lib/nahuatl-numerals";
import RevealOnScroll from "@/app/components/stag-scene/reveal-on-scroll";
import ParoleAppelee from "./parole-appelee";

// Chiffres romains : numérotation nahua codex sur les chapitres
// memoire (27/08 Codex S4). Signature "manuscrit numéroté" cohérente
// avec l'ontologie codex nahua (les codex historiques numéraient leurs
// pages en glyphes). Limité à Memoire (7 chapitres) : sur Services
// (2 offres) ou Projets (3 cases) ça ferait pédant.
function toRoman(n: number): string {
  const values = [10, 9, 5, 4, 1];
  const symbols = ["X", "IX", "V", "IV", "I"];
  let result = "";
  for (let i = 0; i < values.length; i++) {
    while (n >= values[i]) {
      result += symbols[i];
      n -= values[i];
    }
  }
  return result;
}

/**
 * La page Memoire : douze pierres, une epitaphe chacune.
 *
 * 18/12 (N12, suite de Projets) : au telephone, en scene, on lit les noms
 * des pierres ; chaque epitaphe attend qu'on touche sa volute, et parle
 * dans la feuille (ParoleAppelee). Partout ailleurs, tout reste en ligne.
 */
export default function MemoirePage({ dict }: { dict: Dictionary["memoire"] }) {
  return (
    <div className="contentPage">
      <RevealOnScroll />
      <h1>{renderWithNahuatl(dict.title)}</h1>
      <p>{renderWithNahuatl(dict.intro)}</p>

      {dict.entries.map((entry, i) => (
        <div className="serviceCard memoireCard" key={entry.title}>
          <span className="cardIndex" aria-hidden>{toRoman(i + 1)}</span>
          <h2>{renderWithNahuatl(entry.title)}</h2>
          <ParoleAppelee titre={renderWithNahuatl(entry.title)} appel={dict.appel} fermer={dict.fermer}>
            <p>{renderWithNahuatl(entry.text)}</p>
          </ParoleAppelee>
          {/* Epitaphe refletee (02/09, element C de la fiche Mictlampa) :
            * le reflet menteur de la carte dans le tezcatl. Inverse
            * verticalement, masque, et le miroir compte dans la langue
            * des morts (numeral nahuatl atteste, jamais une traduction
            * inventee). Decoratif : aria-hidden, rien de perdu pour les
            * lecteurs d'ecran. Un seul mot depuis le 28/12 (#282) : la ligne
            * entiere, retournee et pale, se lisait comme un bug de rendu ;
            * le numeral seul se lit comme un ornement. */}
          <span className="cardReflection" aria-hidden>
            {toNahuatlNumeral(i + 1)}
          </span>
        </div>
      ))}

      {/* Crédit respectueux motifs cardinaux (28/08 option A) : l'ajout
        * de motifs iconographiques mésoaméricains sur le site nécessite
        * une mention explicite : évocation stylisée, pas reproduction,
        * hommage familial. Prévention appropriation culturelle. */}
      <p className="creditNote">{dict.creditNote}</p>
    </div>
  );
}
