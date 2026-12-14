import { readFileSync } from "node:fs";
import { test, expect, devices } from "@playwright/test";

/**
 * LE TITRE DE LA PAGE, DIT UNE SEULE FOIS (09/12, E13, panel de visiteurs :
 * Karim, VoiceOver, « une alerte vide » dans l'arbre).
 *
 * Mesure en ligne, de l'accueil vers Services : le lecteur d'ecran entendait
 * « Services » TROIS fois. L'alerte de Next.js (assertive, le titre du
 * document, qui coupe la ligne de seuil), le focus pose sur le h1 (RGAA
 * 12.8), et notre propre region de statut. Le focus suffit : c'est lui que
 * la recommandation d'Access42 demande, et il sert aussi le clavier.
 *
 * Oracle : apres le changement de page, le focus est sur le titre, et
 * aucune region annoncee (visible pour l'arbre) ne repete ce titre ; plus
 * d'alerte dans l'arbre. La ligne de seuil et le recit cardinal restent.
 */
// Le recit du Sud lu dans le dictionnaire, pas recopie : il a change le
// 12/12 (« les guerriers morts au lieu d'une veille sans source ») et ce
// test attendait encore « Huitzilopochtli » (rouge sur dev, vu le 14/12).
const SOUTH_STORY: string = JSON.parse(readFileSync("src/dictionaries/fr.json", "utf8")).common.cardinalAnnouncement.turquoise;
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _d;

test.use({ ...BUREAU, viewport: { width: 1440, height: 900 } });

test("au changement de page, le titre est dit par le focus, et par lui seul", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto("/fr?shaders-prod");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
  await page.waitForTimeout(1500);

  await page.evaluate(() => {
    const w = window as unknown as { __dits: string[] };
    w.__dits = [];
    const suivre = (el: Element) =>
      new MutationObserver(() => {
        const t = el.textContent?.trim();
        if (t && el.checkVisibility()) w.__dits.push(t);
      }).observe(el, { childList: true, subtree: true, characterData: true });
    document.querySelectorAll("[role=status],[role=alert],[aria-live]").forEach(suivre);
    const next = document.querySelector("next-route-announcer");
    const region = next?.shadowRoot?.firstElementChild;
    if (region) suivre(region);
  });

  // L'appel de l'accueil, qui mene aux realisations depuis le 10/12 (E12).
  await page.locator("main a[href$='/projets']:not(nav[data-rose] a)").first().focus();
  await page.keyboard.press("Enter");
  await page.waitForURL(/\/fr\/projets$/, { timeout: 60_000 });
  await page.waitForFunction(() => document.activeElement?.tagName === "H1", null, { timeout: 15_000 });
  await page.waitForTimeout(2500);

  const titre = (await page.locator("main h1").first().textContent())?.trim() ?? "";
  expect(titre, "la page d'arrivee a un titre").not.toBe("");
  const dits = await page.evaluate(() => (window as unknown as { __dits: string[] }).__dits);
  expect(dits.filter((d) => d.includes(titre)), `le titre « ${titre} » n'est repete par aucune region (dits : ${JSON.stringify(dits)})`).toEqual([]);
  expect(await page.locator("body").ariaSnapshot(), "plus d'alerte dans l'arbre").not.toMatch(/^\s*- alert\b/m);
  // Rien n'a disparu : la ligne de seuil et le recit cardinal parlent encore
  // (ceux du Sud : l'appel mene a Projets depuis le 10/12).
  expect(dits.some((d) => d.includes("brûle")), `la ligne de seuil parle encore (dits : ${JSON.stringify(dits)})`).toBe(true);
  expect(dits.some((d) => d.includes(SOUTH_STORY)), `le recit cardinal parle encore (dits : ${JSON.stringify(dits)})`).toBe(true);
});
