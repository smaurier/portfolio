import { devices, expect, test, type Page } from "@playwright/test";

/**
 * LES NOMS DE LA ROSE A COTE DU DESSIN, PAS DESSUS (29/12, N9). En planche,
 * a la fin de l'accueil, la rose des chemins se posait sur le dessin : la
 * bande jaune traversait « Centre · Tlalxicco » et « Services », « Contact »
 * tombait sur la frise, « Projets » sur les bois du cerf. Releve du 13/12,
 * toujours en ligne le 28/12.
 *
 * La regle des cartographes (Ordnance Survey, Esri, Penn State) : un nom ne
 * se pose pas sur le trait ; on l'essaie a d'autres places autour de son
 * point, et un halo fin de la couleur du papier ne sert que de filet.
 *
 * L'oracle : la rose masquee, la capture lit ce qu'il y a sous chaque nom ;
 * pas plus de 8 % de sa boite ne tombe sur un trait du dessin (un point qui
 * s'ecarte nettement du fond dominant de la planche), au bureau et au
 * telephone, dans les deux faces. Vu rouge le 29/12 dans les quatre cas.
 *
 * UNE EXCEPTION, NOMMEE : « Contact » au bureau. La frise tient toute la
 * largeur sous le cerf, aucune place libre n'existe pres de son point ; la
 * regle prevoit alors le halo du papier, et c'est lui qu'on verifie.
 */
const SUR_LA_FRISE: Record<string, string[]> = { bureau: ["Contact"], telephone: [] };
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _p;
void _d;

const NOMS = '[data-bloc="cloture"] :is(p, [data-nom])';

async function finDeLAccueilEnPlanche(page: Page) {
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "amatl"));
  await page.goto("/fr?veille=off");
  const planche = page.locator('[data-amatl="jade"] svg.amatl-planche');
  // Le voile, comme un visiteur : « Entrer en silence » s'il s'offre, jusqu'a la planche.
  for (let i = 0; i < 120 && !(await planche.isVisible().catch(() => false)); i++) {
    const porte = page.getByRole("button", { name: /^Entrer en silence|^Entrer$/ }).first();
    if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(400);
  }
  await expect(planche).toBeVisible({ timeout: 30_000 });
  for (let k = 1; k <= 12; k++) {
    await page.evaluate((f) => window.scrollTo(0, document.documentElement.scrollHeight * f), k / 12);
    await page.waitForTimeout(200);
  }
  await expect(page.locator("html")).toHaveAttribute("data-fin-atteinte", "true", { timeout: 15_000 });
  // La planche suit avec son inertie (#329), la rose se deplie (1,6 s).
  await page.waitForTimeout(3500);
}

for (const [nom, appareil] of [["telephone", PIXEL_7], ["bureau", { ...BUREAU, viewport: { width: 1440, height: 900 } }]] as const) {
  for (const face of ["light", "dark"] as const) {
    test.describe(`${nom}, face ${face === "dark" ? "nuit" : "jour"}`, () => {
      test.use({ ...appareil, colorScheme: face });

      test("aucun nom de la rose ne tombe sur un trait du dessin", async ({ page }) => {
        test.setTimeout(150_000);
        await finDeLAccueilEnPlanche(page);
        const boites = await page.locator(NOMS).evaluateAll((els) =>
          els
            .filter((e) => e.getBoundingClientRect().width > 0)
            .map((e) => {
              const plage = document.createRange();
              plage.selectNodeContents(e);
              const r = plage.getBoundingClientRect();
              return { nom: (e.textContent ?? "").trim(), x: r.x, y: r.y, w: r.width, h: r.height, halo: (getComputedStyle(e).textShadow.match(/px,/g) ?? []).length + 1 };
            }),
        );
        expect(boites.length, "le nom du Centre et les quatre chemins").toBe(5);
        await page.addStyleTag({ content: `${NOMS}, ${NOMS} * { color: transparent !important; text-shadow: none !important; -webkit-text-stroke: 0 !important; text-decoration-color: transparent !important; }` });
        await page.waitForTimeout(300);
        // Le fond dominant de la planche : la teinte la plus frequente de tout le cadre.
        const plein = await page.screenshot();
        const fond = await page.evaluate(async (b64) => {
          const img = new Image();
          img.src = `data:image/png;base64,${b64}`;
          await img.decode();
          const cv = document.createElement("canvas");
          cv.width = img.naturalWidth;
          cv.height = img.naturalHeight;
          const c2 = cv.getContext("2d")!;
          c2.drawImage(img, 0, 0);
          const { data } = c2.getImageData(0, 0, cv.width, cv.height);
          const compte = new Map<number, number>();
          for (let i = 0; i < data.length; i += 4 * 7) {
            const cle = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
            compte.set(cle, (compte.get(cle) ?? 0) + 1);
          }
          const cle = [...compte.entries()].sort((a, b) => b[1] - a[1])[0][0];
          return [((cle >> 8) & 15) * 16 + 8, ((cle >> 4) & 15) * 16 + 8, (cle & 15) * 16 + 8];
        }, plein.toString("base64"));
        const fautes: string[] = [];
        for (const b of boites) {
          if (SUR_LA_FRISE[nom].includes(b.nom)) {
            expect(b.halo, `« ${b.nom} » sur la frise porte le halo du papier`).toBeGreaterThanOrEqual(5);
            continue;
          }
          const png = await page.screenshot({ clip: { x: Math.max(0, b.x), y: Math.max(0, b.y), width: Math.max(1, b.w), height: Math.max(1, b.h) } });
          const part = await page.evaluate(
            async ({ b64, fond }) => {
              const img = new Image();
              img.src = `data:image/png;base64,${b64}`;
              await img.decode();
              const cv = document.createElement("canvas");
              cv.width = img.naturalWidth;
              cv.height = img.naturalHeight;
              const c2 = cv.getContext("2d")!;
              c2.drawImage(img, 0, 0);
              const { data } = c2.getImageData(0, 0, cv.width, cv.height);
              let trait = 0;
              let n = 0;
              for (let i = 0; i < data.length; i += 4) {
                const d = Math.abs(data[i] - fond[0]) + Math.abs(data[i + 1] - fond[1]) + Math.abs(data[i + 2] - fond[2]);
                if (d > 120) trait++;
                n++;
              }
              return trait / n;
            },
            { b64: png.toString("base64"), fond },
          );
          if (part > 0.08) fautes.push(`« ${b.nom} » : ${(part * 100).toFixed(0)} % de sa boite sur le dessin`);
        }
        expect(fautes, `fond de la planche ${fond.join(",")}`).toEqual([]);
      });
    });
  }
}
