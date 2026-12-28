import { test, expect } from "@playwright/test";

/**
 * LE CLAVIER, DU HAUT AU BAS (11/09, A3 du backlog).
 *
 * Tout ce qui est dans la scene doit exister hors de la scene, et le
 * parcours au clavier doit suivre l'ordre du document, sans piege, avec un
 * focus visible (globals.css : `a:focus-visible`, `button:focus-visible`).
 * La cloture de page a son lien en tabIndex -1 et aria-hidden depuis le
 * 29/08 (le header offre la meme destination) : il ne compte pas.
 *
 * Deux oracles : la suite des elements atteints par Tab est exactement la
 * suite des focalisables visibles dans l'ordre du document ; et chacun,
 * une fois focalise au clavier, porte un contour (outline) non nul. Joue en
 * haut de page, puis apres l'acte de sortie (bas de page), ou le DOM a
 * change (chapitres reveles, cloture).
 */
type Releve = { tag: string; texte: string; outline: number; dansDoc: boolean };

async function waitForFocusTransitions(page: import("@playwright/test").Page): Promise<void> {
  await page.evaluate(async () => {
    const el = document.activeElement;
    if (!el) return;
    const finite = el
      .getAnimations()
      .filter((a) => a.effect?.getComputedTiming().endTime !== Infinity)
      .map((a) => a.finished.catch(() => undefined));
    await Promise.race([Promise.all(finite), new Promise((r) => setTimeout(r, 1500))]);
  });
}

/**
 * Le monde pose, pas seulement charge : entre `data-loaded` et
 * `data-foyer="done"`, le voile reste a l'ecran environ 2 s avec ses deux
 * portes du son, visibles et encore utiles (E10). Un releve pris dans cette
 * fenetre les comptait, puis le parcours ne les trouvait plus (14/12, 4
 * rouges sur 6).
 */
async function waitForSettledWorld(page: import("@playwright/test").Page): Promise<void> {
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(1500);
}

async function parcours(page: import("@playwright/test").Page, max: number): Promise<Releve[]> {
  const out: Releve[] = [];
  for (let i = 0; i < max; i++) {
    await page.keyboard.press("Tab");
    // La fin des transitions de focus (le lien d'evitement glisse en 0,2 s),
    // pas un delai fixe : en bas de page, la scene charge le fil principal
    // et 300 ms ne suffisaient pas toujours (14/12).
    await waitForFocusTransitions(page);
    const r = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body || el.tagName === "NEXTJS-PORTAL") return { tag: "BODY", texte: "", outline: 0, dansDoc: false };
      // Un radio natif invisible (la truelle, 28/12) : son anneau est dessine
      // sur le rond qui le porte, son label.
      const porteur = el.matches("input[type=radio]") && getComputedStyle(el).opacity === "0" ? (el.closest("label") ?? el) : el;
      const cs = getComputedStyle(porteur);
      const outline = cs.outlineStyle === "none" ? 0 : parseFloat(cs.outlineWidth || "0");
      const ombre = cs.boxShadow && cs.boxShadow !== "none" ? 1 : 0;
      // RGAA 10.7 : le focus doit etre visible, la forme est libre.
      // Les elements d'evitement (« Aller au contenu principal », « Lire le
      // site en texte » depuis le 13/12) sont hors ecran (translateY -140 %)
      // jusqu'au focus, ou ils descendent dans le cadre : arriver a l'ecran
      // est leur indication.
      const rect = el.getBoundingClientRect();
      const apparu = el.hasAttribute("data-evitement") && rect.top >= 0 && rect.bottom > 0 && rect.width > 1 ? 1 : 0;
      return { tag: el.tagName, texte: (el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 40), outline: Math.max(outline, ombre, apparu), dansDoc: true };
    });
    out.push(r);
    if (r.tag === "BODY" && i > 5) break;
  }
  return out;
}

async function focalisablesVisibles(page: import("@playwright/test").Page): Promise<string[]> {
  return page.evaluate(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'));
    return els
      .filter((el) => {
        if (el.getAttribute("tabindex") === "-1" || el.closest('[aria-hidden="true"]') || el.closest("nextjs-portal")) return false;
        if ((el as HTMLButtonElement).disabled) return false;
        // Un groupe radio n'est qu'un arret de tabulation, sur le cran coche
        // (la truelle depuis le 28/12) : les fleches font le reste.
        const radio = el as HTMLInputElement;
        if (radio.type === "radio" && !radio.checked && document.querySelector(`input[type=radio][name="${radio.name}"]:checked`)) return false;
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden") return false;
        const r = el.getBoundingClientRect();
        // Les liens d'evitement (sr-only) sont focalisables sans surface : on les garde.
        return r.width > 0 || r.height > 0 || el.classList.contains("sr-only-focusable") || cs.position === "absolute";
      })
      .map((el) => `${el.tagName} ${(el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 40)}`);
  });
}

for (const bas of [false, true]) {
  test(`parcours au clavier ${bas ? "apres l'acte de sortie" : "en haut de page"} : ordre du document et focus visible`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.goto("/fr/services");
    await waitForSettledWorld(page);
    if (bas) {
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(2500);
    }
    // Le site pose le focus sur main a l'arrivee (lien d'evitement, annonceur
    // de route), et Chrome garde ce point de depart meme apres un blur : on
    // pose le focus au clavier sur le premier lien du document, comme un
    // lecteur qui reprend du haut.
    await page.evaluate(() => (document.querySelector("a[href]") as HTMLElement | null)?.focus());
    await page.keyboard.press("Shift+Tab");
    const attendus = await focalisablesVisibles(page);
    const releves = await parcours(page, Math.min(attendus.length, 40));
    const atteints = releves.filter((r) => r.dansDoc).map((r) => `${r.tag} ${r.texte}`);
    expect(atteints.length, "des elements sont atteints au clavier").toBeGreaterThan(8);
    // L'ordre : la suite atteinte est un prefixe de la suite du document.
    expect(atteints, "l'ordre de tabulation suit le document").toEqual(attendus.slice(0, atteints.length));
    const sansContour = releves.filter((r) => r.dansDoc && r.outline === 0).map((r) => `${r.tag} ${r.texte}`);
    expect(sansContour, "chaque element focalise au clavier a un contour visible").toEqual([]);
  });
}

/**
 * COHERENCE DU FOCUS ENTRE BOUTONS FLOTTANTS (01/11). Son, boussole,
 * controles de scene et fermeture d'etude partagent tous le meme
 * traitement :focus-visible (bordure --accent + fond plus dense, cf
 * sound-design.module.css, scene-controls.module.css). Le bouton mode
 * recit — lui-meme une fonction d'accessibilite — etait le seul des cinq
 * a n'avoir AUCUNE regle :focus-visible : le clavier n'y recevait que
 * l'anneau par defaut du navigateur, visible (clavier.spec.ts le prouve
 * deja) mais visuellement incoherent avec ses voisins. On compare
 * directement sa bordure focalisee a celle du bouton son : meme famille
 * de composant, meme traitement attendu.
 */
// 12/12 (K2) : le bouton du mode recit est devenu le cran du texte de la truelle ; c'est elle qui prend sa place.
test("la truelle porte le meme anneau de focus que le bouton son", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr/services");
  await waitForSettledWorld(page);

  const lecture = page.getByRole("radiogroup", { name: "Couche du site" }).getByRole("radio", { checked: true });
  // Le bouton du son seul : « Entrer avec le son » repondait aussi a /le son/i.
  const son = page.getByRole("button", { name: /^(Activer|Couper) le son$/ });

  await lecture.focus();
  const bordureLecture = await lecture.evaluate((el) => getComputedStyle(el.closest('[role="region"]')!).borderColor);
  await son.focus();
  const bordureSon = await son.evaluate((el) => getComputedStyle(el).borderColor);

  expect(bordureLecture, `lecture=${bordureLecture} vs son=${bordureSon}`).toBe(bordureSon);
});
