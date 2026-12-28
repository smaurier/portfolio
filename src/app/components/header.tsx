"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ObfuscatedEmail from "./obfuscated-email";
import ThemeToggle from "./theme-toggle";
import CardinalLink from "./stag-scene/cardinal-link";
import type { Dictionary, Locale } from "../../dictionaries";
import { getPageKeyFromSlug, getPath } from "../../lib/routes";
import { useFocusTrap } from "../../lib/use-focus-trap";
import { AUTHOR_GITHUB, AUTHOR_LINKEDIN } from "../../lib/seo";
import { verrouillerDefilement } from "./smooth-scroll";

const locales: Locale[] = ["fr", "en", "es"];
/* Lu apres le code visible (« FR Français ») : le nom accessible contient le
   libelle affiche (WCAG 2.5.3, axe label-content-name-mismatch, 08/12). */
const langNames: Record<Locale, string> = {
  fr: "Français",
  en: "English",
  es: "Español",
};

/**
 * Header partagé du site. Depuis le 25/08 (retour Sylvain : "on fait
 * un menu pour mobile ? car actuellement la navigation est
 * impossible"), un burger apparaît sous 768px et ouvre un panel
 * plein écran contenant toute la nav (liens de pages + langues +
 * liens externes). Desktop inchangé.
 *
 * État `open` local (useState) : le layout est un Server Component,
 * mais Header est déjà `use client` : pas de plomberie
 * supplémentaire nécessaire. Escape ferme, clic sur un lien ferme
 * (utile côté nav interne SPA : le composant reste monté après
 * navigation, il faut refermer explicitement), scroll du body
 * verrouillé tant que le panel est ouvert.
 */
export default function Header({ locale, dict }: { locale: Locale; dict: Dictionary["common"] }) {
  const pathname = usePathname() || `/${locale}`;
  // Retrouve la page courante (pas juste le slug brut) pour que le switcher
  // de langue pointe vers l'équivalent traduit, pas vers un slug qui n'existe
  // pas dans l'autre langue (/es/servicios -> /en/services, pas /en/servicios).
  const currentSlug = pathname.split("/")[2];
  const currentKey = currentSlug ? getPageKeyFromSlug(locale, currentSlug) : undefined;

  const hrefFor = (target: Locale) => (currentKey ? getPath(target, currentKey) : `/${target}`);

  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const mobilePanelRef = useRef<HTMLDivElement>(null);
  // Focus trap RGAA 7.3 : quand le panel mobile est ouvert, Tab
  // reste confine dedans + focus initial sur premier lien + return
  // focus au bouton burger a la fermeture.
  useFocusTrap(mobilePanelRef, open);

  useEffect(() => {
    if (!open) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", handleKey);
    // La page ne defile pas derriere le panneau (22/12, #252 : <body> seul
    // ne suffisait pas, voir lib/verrou-defilement).
    const liberer = verrouillerDefilement();
    return () => {
      document.removeEventListener("keydown", handleKey);
      liberer();
    };
  }, [open]);

  return (
    <header className="header">
      <div className="header_up">
        <ul aria-label={dict.navExternalLabel}>
          <li>
            <Link href={AUTHOR_LINKEDIN}>LinkedIn</Link>
          </li>
          <li>
            <Link href={AUTHOR_GITHUB}>GitHub</Link>
          </li>
          <li>
            <ObfuscatedEmail placeholder={dict.showEmail} />
          </li>
        </ul>
        {/* Langues et disque d'obsidienne ensemble a droite (13/09, retour
            Sylvain « le selecteur de langage est tres mal place ») : le
            bandeau est en space-between, un troisieme enfant poussait les
            langues au centre. */}
        <div className="header_right">
        <ul className="langSwitcher" aria-label={dict.langSwitcherLabel}>
          {locales.map((l) => (
            <li key={l}>
              <Link
                href={hrefFor(l)}
                hrefLang={l}
                lang={l}
                aria-current={l === locale ? "true" : undefined}
                className={l === locale ? "langActive" : undefined}
              >
                {l.toUpperCase()}<span className="sr-only"> {langNames[l]}</span>
              </Link>
            </li>
          ))}
        </ul>
        {/* Le disque d'obsidienne : le miroir se retourne ici (13/09). */}
        <ThemeToggle labels={dict.theme} />
        </div>
      </div>
      <div className="header_bottom">
        <CardinalLink
          href={`/${locale}`}
          className="logoLink"
          onClick={close}
          aria-label={locale === "fr" ? "Nahual · Retour à l'accueil" : locale === "en" ? "Nahual · Back to home" : "Nahual · Volver al inicio"}
        >
          <Image src="/img/mini-logo.svg" alt="" width={32} height={32} />
          <span className="logoText">Nahual</span>
        </CardinalLink>
        {/* Ordre narratif 28/08 retour Sylvain : Accueil → Mémoire
            (racines, ce qui a été gardé) → Services (offre) → Projets
            (preuves) → Contact (canal). Codex retiré du menu principal
            (accessible via footer). */}
        <nav aria-label={dict.navMainLabel}>
          <ul>
            <li>
              <CardinalLink href={`/${locale}`}>{dict.nav.home}</CardinalLink>
            </li>
            <li>
              <CardinalLink href={getPath(locale, "memoire")}>{dict.nav.memoire}</CardinalLink>
            </li>
            <li>
              <CardinalLink href={getPath(locale, "services")}>{dict.nav.services}</CardinalLink>
            </li>
            <li>
              <CardinalLink href={getPath(locale, "projets")}>{dict.nav.projects}</CardinalLink>
            </li>
            <li>
              <CardinalLink href={getPath(locale, "contact")}>{dict.nav.contact}</CardinalLink>
            </li>
          </ul>
        </nav>
        <button
          type="button"
          className="mobileMenuButton"
          aria-expanded={open}
          aria-controls="mobile-menu-panel"
          aria-label={open ? dict.closeMenu : dict.openMenu}
          onClick={() => setOpen((prev) => !prev)}
        >
          <span className={`burgerIcon ${open ? "burgerIconOpen" : ""}`} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          {/* Le mot (10/12, E11) : les trois barres seules ne se lisaient pas pour tout le monde. */}
          <span className="mobileMenuWord">{dict.menuWord}</span>
        </button>
      </div>

      {/* Panel mobile : rendu conditionnel plutôt qu'un display:none
          permanent pour éviter que les liens soient dans l'ordre de
          tabulation quand le panel est fermé sur mobile. */}
      {open && (
        <div ref={mobilePanelRef} id="mobile-menu-panel" className="mobilePanel" data-lenis-prevent role="dialog" aria-modal="true" aria-label={dict.navMobileLabel}>
          <nav className="mobileNav" aria-label={dict.navMainLabel}>
            <ul>
              <li>
                <CardinalLink href={`/${locale}`} onClick={close}>{dict.nav.home}</CardinalLink>
              </li>
              <li>
                <CardinalLink href={getPath(locale, "memoire")} onClick={close}>{dict.nav.memoire}</CardinalLink>
              </li>
              <li>
                <CardinalLink href={getPath(locale, "services")} onClick={close}>{dict.nav.services}</CardinalLink>
              </li>
              <li>
                <CardinalLink href={getPath(locale, "projets")} onClick={close}>{dict.nav.projects}</CardinalLink>
              </li>
              <li>
                <CardinalLink href={getPath(locale, "contact")} onClick={close}>{dict.nav.contact}</CardinalLink>
              </li>
              {/* Le Codex, le petit manuel du site (28/12, #274) : au bureau
                  il est au pied de page, toujours en vue ; au telephone, le
                  pied de page est a 5 000 px, le menu est le seul chemin. */}
              <li>
                <Link href={getPath(locale, "codex")} onClick={close}>{dict.nav.codex}</Link>
              </li>
            </ul>
          </nav>

          <ul className="mobileExternal">
            <li>
              <Link href={AUTHOR_LINKEDIN} onClick={close}>LinkedIn</Link>
            </li>
            <li>
              <Link href={AUTHOR_GITHUB} onClick={close}>GitHub</Link>
            </li>
            <li>
              <ObfuscatedEmail placeholder={dict.showEmail} />
            </li>
          </ul>

          <ul className="mobileLangSwitcher" aria-label={dict.langSwitcherLabel}>
            {locales.map((l) => (
              <li key={l}>
                <Link
                  href={hrefFor(l)}
                  hrefLang={l}
                  lang={l}
                  aria-current={l === locale ? "true" : undefined}
                  onClick={close}
                >
                  {l.toUpperCase()}<span className="sr-only"> {langNames[l]}</span>
                </Link>
              </li>
            ))}
          </ul>
          <ThemeToggle labels={dict.theme} className="themeToggleMobile" />
        </div>
      )}
    </header>
  );
}
