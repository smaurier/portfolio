import Link from "next/link";
import type { ReactNode } from "react";
import { blocsDeTexte } from "@/lib/blocs-de-texte";

/**
 * Legal page generic (28/08 retour Sylvain). Rend title + intro +
 * sections, chaque section a un titre, un texte en blocs (paragraphes et
 * listes, lib/blocs-de-texte), des liens, ou les deux (28/12 : les voies
 * de recours de la declaration d'accessibilite). Meme layout que Codex,
 * sobre.
 */
type LegalSection = { title: string; text?: string; links?: { label: string; href: string }[] };

export default function LegalPage({
  dict,
  topExtra,
}: {
  dict: { title: string; intro: string; sections: LegalSection[] };
  topExtra?: ReactNode;
}) {
  return (
    <div className="contentPage codexPage">
      <h1>{dict.title}</h1>
      <p>{dict.intro}</p>
      {topExtra}
      {dict.sections.map((section, i) => (
        <section key={i} className="codexSection">
          <h2>{section.title}</h2>
          {section.text &&
            blocsDeTexte(section.text).map((bloc, j) =>
              "liste" in bloc ? (
                <ul key={j}>
                  {bloc.liste.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p key={j}>{bloc.paragraphe}</p>
              ),
            )}
          {section.links && (
            <ul className="codexDirections">
              {section.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
