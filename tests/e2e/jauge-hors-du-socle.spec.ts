import { devices, expect, test } from "@playwright/test";

/**
 * LA JAUGE NE SE POSE PAS SUR LE SOCLE (31/12/2026, #281). Constat d'audit :
 * en couche Planche, a l'accueil, « I II III IV » chevauchait le socle grave
 * du cerf a 25 % et 50 % du recit. Au bureau, la jauge est en bas au centre,
 * ou la planche pose sa pierre ; le dessin s'arrete donc au-dessus d'elle.
 */
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _d;

for (const [l, h] of [[1440, 900], [1280, 720]] as const) {
  for (const face of ["light", "dark"] as const) {
    test(`${l} x ${h}, face ${face === "light" ? "jour" : "nuit"} : la jauge hors du socle`, async ({ browser }) => {
      test.setTimeout(180_000);
      const ctx = await browser.newContext({ ...BUREAU, viewport: { width: l, height: h }, colorScheme: face });
      await ctx.addInitScript(() => localStorage.setItem("nahual-couche", "amatl"));
      const page = await ctx.newPage();
      for (const t of [0.25, 0.5]) {
        await page.goto(`/fr?t=${t}&v=2&veille=off`);
        await expect(page.locator("[data-amatl] svg.amatl-planche")).toBeVisible({ timeout: 90_000 });
        // L'inertie de la planche (lib/amatl/suivi) et la pierre qui se pose.
        await page.waitForTimeout(4000);
        const jauge = await page.getByRole("navigation", { name: "Aller à un chapitre" }).boundingBox();
        const pierre = await page.locator("[data-amatl] #am-g-pierre").boundingBox();
        expect(jauge, "la jauge est la").not.toBeNull();
        expect(pierre, "le socle est la").not.toBeNull();
        const bas = Math.round(pierre!.y + pierre!.height);
        expect(bas, `a ${t} : le socle finit a ${bas}, la jauge commence a ${Math.round(jauge!.y)}`).toBeLessThanOrEqual(jauge!.y);
      }
      await ctx.close();
    });
  }
}

/**
 * LES COMMANDES NE SE POSENT PAS SUR LE SOCLE DES PAGES (31/12, meme jour).
 * Sur les pages, la planche glisse son sujet aux deux tiers comme la scene
 * (lib/amatl/moteur, decalerVue) : son socle ne doit pas passer sous la
 * truelle ni la boussole, en bas a droite.
 */
const PAGES = { est: "/fr/services", sud: "/fr/projets", ouest: "/fr/contact", nord: "/fr/memoire" } as const;
for (const [l, h] of [[1440, 900], [1024, 768]] as const) {
  test(`${l} x ${h} : sur les pages, ni la truelle ni la boussole sur le socle`, async ({ browser }) => {
    test.setTimeout(240_000);
    const ctx = await browser.newContext({ ...BUREAU, viewport: { width: l, height: h }, colorScheme: "light" });
    await ctx.addInitScript(() => localStorage.setItem("nahual-couche", "amatl"));
    const page = await ctx.newPage();
    for (const [nom, chemin] of Object.entries(PAGES)) {
      await page.goto(`${chemin}?t=0.6&v=2&veille=off`);
      await expect(page.locator("[data-amatl] svg.amatl-planche")).toBeVisible({ timeout: 90_000 });
      await page.waitForTimeout(4000);
      // Le socle du Nord n'est pas encore pose a cet instant : rien a couvrir.
      const socle = await page.locator("[data-amatl] :is(#am-g-pierre, #am-pierre)").first().boundingBox();
      if (!socle) continue;
      for (const [quoi, loc] of [["la truelle", page.getByRole("radiogroup", { name: "Couche du site" })], ["la boussole", page.locator("nav[data-boussole]")]] as const) {
        const b = await loc.boundingBox();
        if (!b) continue;
        const croise = b.x < socle!.x + socle!.width && socle!.x < b.x + b.width && b.y < socle!.y + socle!.height && socle!.y < b.y + b.height;
        expect(croise, `${nom} : ${quoi} ${JSON.stringify(b)} sur le socle ${JSON.stringify(socle)}`).toBe(false);
      }
    }
    await ctx.close();
  });
}

