import { test, expect, devices } from "@playwright/test";

/**
 * LES LIBELLES DE LA TRUELLE (28/12, issue #261). Ils faisaient 10 px a 65 %,
 * debordaient de la pilule sous l'espacement de texte (WCAG 1.4.12, RGAA
 * 10.12), et toucher « Scene » depuis « Texte » ne faisait rien : il fallait
 * glisser. Vus rouges sur la prod le 28/12.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
void _p;
test.use({ ...PIXEL_7 });

async function entrer(page: import("@playwright/test").Page) {
  await page.goto("/fr/services?shaders-prod&veille=off");
  for (let i = 0; i < 200; i++) {
    if ((await page.evaluate(() => document.documentElement.getAttribute("data-foyer"))) === "done") break;
    const porte = page.getByRole("button", { name: /^Entrer en silence|^Entrer$/ }).first();
    if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(500);
  }
  await page.waitForTimeout(1000);
}

test("chaque libelle se lit (12 px au moins) et change la couche au toucher", async ({ page }) => {
  test.setTimeout(150_000);
  await entrer(page);
  const truelle = page.getByRole("region", { name: "Couche du site" });
  const taille = await truelle.locator("[aria-hidden] span").first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(taille).toBeGreaterThanOrEqual(12);
  for (const [libelle, couche] of [["Planche", "amatl"], ["Texte", "parole"], ["Scène", "scene"]] as const) {
    await truelle.getByText(libelle, { exact: true }).tap();
    await expect(page.locator("html"), `toucher « ${libelle} »`).toHaveAttribute("data-couche", couche, { timeout: 8_000 });
  }
});

test("sous l'espacement de texte (WCAG 1.4.12), les libelles restent lisibles : ni coupes, ni chevauches", async ({ page }) => {
  // Garde du changement de taille (10 -> 12 px) : vert sur la prod avant, il
  // n'a pas vu rouge ; il empeche que les mots agrandis se recouvrent.
  test.setTimeout(150_000);
  await entrer(page);
  await page.addStyleTag({ content: "* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }" });
  const fautes = await page.getByRole("region", { name: "Couche du site" }).evaluate((t) => {
    const mots = [...t.querySelectorAll("[aria-hidden] span")] as HTMLElement[];
    const boites = mots.map((s) => s.getBoundingClientRect());
    const out: string[] = [];
    for (let i = 1; i < boites.length; i++) if (boites[i].left < boites[i - 1].right - 0.5) out.push(`${mots[i - 1].textContent} chevauche ${mots[i].textContent}`);
    // La pilule et ses mots : rien ne les coupe (la page, elle, peut cacher
    // son defilement horizontal sans toucher a un element fixe).
    for (const e of [t as HTMLElement, t.querySelector("[aria-hidden]") as HTMLElement]) {
      const o = getComputedStyle(e).overflowX;
      if (o === "hidden" || o === "clip") out.push(`coupe par ${e.className || e.tagName}`);
    }
    return out;
  });
  expect(fautes).toEqual([]);
});
