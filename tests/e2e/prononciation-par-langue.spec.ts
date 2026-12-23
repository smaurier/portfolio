import { test, expect, devices } from "@playwright/test";

/**
 * L'INFOBULLE DE PRONONCIATION EN FRANCAIS SEULEMENT (23/12, issue #285,
 * TXT-05). Sur /en et /es, les mots nahuatl portaient « Prononciation :
 * chiou-te-kout-li », en francais et en phonetique francaise, lu aussi par
 * les lecteurs d'ecran. La phonetique n'existe qu'en francais : l'infobulle
 * reste sur /fr et disparait ailleurs.
 */
const { defaultBrowserType: _ignore, ...bureau } = devices["Desktop Chrome"];
test.use({ ...bureau, viewport: { width: 1440, height: 900 } });

const titres = (route: string) => async ({ page }: { page: import("@playwright/test").Page }) => {
  await page.goto(`${route}?veille=off`);
  await page.locator('[lang="nah"]').first().waitFor({ state: "attached", timeout: 30_000 });
  return page.evaluate(() => [...document.querySelectorAll('[lang="nah"][title]')].map((e) => e.getAttribute("title") ?? ""));
};

for (const route of ["/en/codex", "/es/codex"]) {
  test(`${route} : aucune infobulle en francais sur les mots nahuatl`, async ({ page }) => {
    const t = await titres(route)({ page });
    expect(t.filter((x) => x.includes("Prononciation"))).toEqual([]);
  });
}

test("/fr/codex : l'infobulle de prononciation reste", async ({ page }) => {
  const t = await titres("/fr/codex")({ page });
  expect(t.some((x) => x.startsWith("Prononciation : "))).toBe(true);
});
