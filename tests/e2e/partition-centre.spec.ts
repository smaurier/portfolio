// tests/e2e/partition-centre.spec.ts
import { test, expect, devices, type Page } from "@playwright/test";

/**
 * LA PARTITION DU CENTRE (11/10, spec 2026-10-10-partition-texte-design).
 *
 * Audit visuel du 10/10 : a t=0,15 trois panneaux de texte se lisaient
 * ensemble, a t=0,4 le chant cachait le cerf. Sylvain : « un seul panneau
 * a la fois [...] C'est l'image qui prevaut. »
 *
 * L'oracle lit le site, pas la lib : a sept instants de l'arc (`?t=`, lien
 * de l'instant v2), parmi TOUS les blocs nommes (`data-bloc` : le calque
 * fixe, le chant en flux, la cloture), au plus un est visible, c'est celui
 * de la partition, et au climax (0,76, dans le silence 0,74 -> 0,78) il
 * n'y en a aucun. Pour les chapitres, la cascade des mots est bien jouee
 * (RevealText pilote par la fenetre).
 *
 * 09/12 (E13) : le silence se nomme. « III · Face a face » tient juste avant
 * lui, en titre nu (ni carte, ni phrase), choix de Sylvain sur la planche.
 */
test.use({ ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } });

const ATTENDU: readonly [number, string | null][] = [
  [0.05, "hero"],
  [0.21, "chapitre-0"],
  [0.41, "chant"],
  [0.59, "chapitre-1"],
  [0.69, "chapitre-2"],
  [0.76, null],
  [0.86, "chapitre-3"],
  [0.98, "cloture"],
];

async function blocsVisibles(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const eff = (n: Element | null) => {
      let o = 1;
      for (; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity || "1");
      return o;
    };
    return [...document.querySelectorAll<HTMLElement>("[data-bloc]")]
      .filter((b) => {
        const cs = getComputedStyle(b);
        return cs.display !== "none" && cs.visibility !== "hidden" && eff(b) > 0.05;
      })
      .map((b) => b.dataset.bloc ?? "?");
  });
}

for (const [t, bloc] of ATTENDU) {
  test(`/fr?t=${t} : ${bloc ? `seul « ${bloc} » parle` : "le silence, l'image seule"}`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.goto(`/fr?t=${t}&v=2&shaders-prod`);
    await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 90_000 });
    // Le lien de l'instant defile une fois le voile tombe ; puis les
    // transitions d'opacite (0,6 s) et de la cloture (0,4 s) finissent.
    await page.waitForTimeout(2500);
    expect(await blocsVisibles(page), `a t=${t}`).toEqual(bloc ? [bloc] : []);
    if (bloc?.startsWith("chapitre")) {
      // Les RevealText du chapitre (kicker + ligne ; le titre seul du III) ont joue leur cascade.
      await expect(page.locator(`[data-bloc="${bloc}"] [class*="revealed"]`)).toHaveCount(bloc === "chapitre-2" ? 1 : 2);
    }
  });
}

/**
 * SUR TELEPHONE AUSSI (11/10, trouve sur la capture Pixel) : la sentinelle du
 * chant (chant-sentinel.tsx) eteint le calque fixe quand la figure entre
 * dans le cadre ; placee par sa fenetre, elle y est deja a 0,21, invisible.
 * Le chapitre I doit parler quand meme, et le chant a son tour.
 */
test.describe("Pixel 7", () => {
  const { defaultBrowserType: _d, ...PIXEL } = devices["Pixel 7"];
  test.use({ ...PIXEL });
  for (const [t, bloc] of [[0.21, "chapitre-0"], [0.41, "chant"], [0.59, "chapitre-1"]] as const) {
    test(`/fr?t=${t} sur Pixel : seul « ${bloc} » parle`, async ({ page }) => {
      test.setTimeout(150_000);
      await page.goto(`/fr?t=${t}&v=2&shaders-prod`);
      await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 90_000 });
      await page.waitForTimeout(2500);
      expect(await blocsVisibles(page), `a t=${t} sur Pixel`).toEqual([bloc]);
    });
  }
});

/**
 * LE SILENCE NOMME (09/12, E13). Le III est un titre nu : ni carte (aucun
 * fond derriere lui, la scene reste a nu), ni phrase. Et la liste lue par le
 * lecteur d'ecran compte quatre chapitres, dans la langue de la page.
 */
for (const face of ["light", "dark"] as const) {
  test(`/fr?t=0.69, face ${face} : « III · Face a face », titre nu, sans carte ni phrase`, async ({ page }) => {
    test.setTimeout(150_000);
    // Les deux faces donnent une matiere a tout bloc de scene (papier et
    // grain le jour, pierre polie la nuit, et leur ombre) : le titre seul
    // n'en porte aucune.
    await page.emulateMedia({ colorScheme: face });
    await page.goto("/fr?t=0.69&v=2&shaders-prod");
    await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 90_000 });
    await page.waitForTimeout(2500);
    const iii = page.locator('[data-bloc="chapitre-2"]');
    await expect(iii).toHaveText("III · Face à face");
    const cartes = await iii.evaluate((b) =>
      [b, ...b.querySelectorAll("*")].flatMap((e) => {
        const cs = getComputedStyle(e);
        const nom = String(e.className).slice(0, 40);
        return [
          cs.backgroundColor !== "rgba(0, 0, 0, 0)" ? `${nom} fond ${cs.backgroundColor}` : "",
          cs.backgroundImage !== "none" ? `${nom} matiere` : "",
          cs.boxShadow !== "none" ? `${nom} ombre` : "",
        ].filter(Boolean);
      }),
    );
    expect(cartes, "ni fond, ni matiere, ni ombre : pas de carte").toEqual([]);
    await expect(iii.locator('[class*="chapterLine"]'), "pas de phrase").toHaveCount(0);
  });
}

test("/en : the screen reader region has four chapter headings, in English", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/en?shaders-prod");
  await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 90_000 });
  const liste = page.getByRole("region", { name: "The stag's tale, four chapters" });
  // Un h2 par chapitre depuis le 23/12 (#267 : c'etaient des <strong> en liste).
  await expect(liste.getByRole("heading", { level: 2 })).toHaveCount(4);
  await expect(liste.getByRole("heading", { level: 2 }).nth(2)).toHaveText("III · Face to face");
});
