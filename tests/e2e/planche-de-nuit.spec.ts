import { devices, expect, test, type Page } from "@playwright/test";

/**
 * LA PLANCHE DE NUIT, UNE PAR DIRECTION (30/12/2026, #281, DA-07). Constat
 * d'audit : la face nuit montrait partout un cerf en fil blanc sur fond
 * indigo uniforme, sans couleur de direction. Tranche le 28/12 par Sylvain :
 * une planche de nuit par direction, dans la palette de la face jour sur fond
 * sombre.
 *
 * L'oracle de l'issue disait « au moins trois teintes » : mesure du 30/12,
 * le jour lui-meme n'en a que deux au Centre et a l'Est (l'ocre du cerf), et
 * le haut de l'Est et du Sud est a l'encre seule dans les deux faces (leur
 * recit commence ainsi, la couleur vient en defilant). On mesure donc le
 * long de l'arc (0,5 et 0,8), la nuit contre le jour de la meme direction :
 * la nuit porte de la couleur, et seulement des teintes de son jour.
 */
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _d;

const PAGES = { centre: "/fr", est: "/fr/services", sud: "/fr/projets", ouest: "/fr/contact", nord: "/fr/memoire" } as const;
const CASES = 12;

/** La part de chaque teinte (douze cases de 30 degres) parmi les points de la planche, comptes seulement s'ils sont colores. */
async function teintes(page: Page): Promise<number[]> {
  const png = await page.screenshot();
  return page.evaluate(
    async ({ b64, cases }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const cv = document.createElement("canvas");
      cv.width = img.naturalWidth;
      cv.height = img.naturalHeight;
      const c = cv.getContext("2d")!;
      c.drawImage(img, 0, 0);
      const { data } = c.getImageData(0, 0, cv.width, cv.height);
      const parts = new Array<number>(cases).fill(0);
      const total = data.length / 4;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
        if (max < 0.3 || d / max < 0.3) continue;
        let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
        h = (h * 60 + 360) % 360;
        parts[Math.floor(h / (360 / cases)) % cases] += 1 / total;
      }
      return parts;
    },
    { b64: png.toString("base64"), cases: CASES },
  );
}

const INSTANTS = [0.5, 0.8];

/** Le long de l'arc, la part la plus haute de chaque teinte. */
async function teintesDeLArc(page: Page, chemin: string): Promise<number[]> {
  const max = new Array<number>(CASES).fill(0);
  for (const t of INSTANTS) {
    await page.goto(`${chemin}?t=${t}&v=2&veille=off`);
    await expect(page.locator("[data-amatl] svg.amatl-planche")).toBeVisible({ timeout: 90_000 });
    await page.waitForTimeout(9000);
    (await teintes(page)).forEach((v, i) => (max[i] = Math.max(max[i], v)));
  }
  return max;
}

const lisible = (p: number[]) =>
  p
    .map((v, i) => `${i * 30}:${(v * 100).toFixed(2)}`)
    .filter((s) => !s.endsWith(":0.00"))
    .join(" ");

for (const [nom, chemin] of Object.entries(PAGES)) {
  test(`${nom} : la nuit garde la peinture de son jour`, async ({ browser }) => {
    test.setTimeout(300_000);
    const mesure = async (face: "light" | "dark") => {
      const ctx = await browser.newContext({ ...BUREAU, viewport: { width: 1280, height: 800 }, colorScheme: face });
      await ctx.addInitScript(() => localStorage.setItem("nahual-couche", "amatl"));
      const page = await ctx.newPage();
      const p = await teintesDeLArc(page, chemin);
      if (face === "dark") await expect(page.locator("[data-amatl] [data-face]").first()).toHaveAttribute("data-face", "nuit");
      await ctx.close();
      return p;
    };
    const jour = await mesure("light");
    const nuit = await mesure("dark");
    const part = nuit.reduce((s, v) => s + v, 0);
    expect(part, `la nuit porte de la couleur : ${lisible(nuit)}`).toBeGreaterThanOrEqual(0.01);
    expect(nuit.filter((v) => v >= 0.002).length, `au moins deux teintes : ${lisible(nuit)}`).toBeGreaterThanOrEqual(2);
    nuit.forEach((v, i) => {
      if (v >= 0.002) expect(jour[i], `la teinte ${i * 30} de la nuit est dans la palette du jour (${lisible(jour)})`).toBeGreaterThanOrEqual(0.0005);
    });
  });
}
