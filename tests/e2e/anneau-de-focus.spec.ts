import { test, expect, devices, type Page } from "@playwright/test";
import { composer, parseCouleurCss, ratioDeContraste, type Rgb } from "../../src/lib/contraste-wcag";

/**
 * L'ANNEAU DE FOCUS SE VOIT DANS LES DEUX FACES (23/12, issue #263, A11Y-02,
 * WCAG 1.4.11 et 2.4.7). L'anneau etait un jade fixe (#00c078) : 7:1 sur la
 * nuit, mais 1,4 a 1,9:1 sur le papier de la face jour, pour 3:1 requis.
 * L'oracle lit la couleur de l'anneau du controle focalise au clavier et la
 * compare au fond compose derriere lui.
 */
const { defaultBrowserType: _ignore, ...bureau } = devices["Desktop Chrome"];
test.use({ ...bureau, viewport: { width: 1440, height: 900 } });

async function passerLeVoile(page: Page) {
  for (let i = 0; i < 120; i++) {
    if ((await page.evaluate(() => document.documentElement.getAttribute("data-foyer"))) === "done") return;
    const porte = page.getByRole("button", { name: /^Entrer en silence|^Entrer$/ }).first();
    if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(500);
  }
}

const CIBLES = [
  { nom: "lien Accueil de l'en-tete", selecteur: "header nav a" },
  { nom: "lien de langue", selecteur: '.langSwitcher a[hreflang="en"]' },
  { nom: "lien du pied de page", selecteur: "footer a" },
];

for (const face of ["light", "dark"] as const) {
  test(`face ${face === "light" ? "jour" : "nuit"} : l'anneau de focus fait au moins 3:1 contre son fond`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.addInitScript((f) => localStorage.setItem("nahual-theme", f), face);
    await page.goto("/fr?veille=off");
    await passerLeVoile(page);
    // La modalite clavier : sans elle, un focus programme ne montre pas :focus-visible.
    await page.keyboard.press("Tab");
    for (const cible of CIBLES) {
      const lu = await page.evaluate((sel) => {
        const el = document.querySelector<HTMLElement>(sel);
        if (!el) return null;
        el.focus();
        const anneau = getComputedStyle(el).outlineColor;
        const fonds: string[] = [];
        for (let e: Element | null = el; e; e = e.parentElement) fonds.push(getComputedStyle(e).backgroundColor);
        return { anneau, style: getComputedStyle(el).outlineStyle, fonds, page: getComputedStyle(document.body).backgroundColor };
      }, cible.selecteur);
      expect(lu, `${cible.nom} trouve`).not.toBeNull();
      expect(lu!.style, `${cible.nom} : un anneau est trace`).not.toBe("none");
      // Le fond reellement derriere : les couches composees, de la page vers l'element.
      let fond: Rgb = composer(parseCouleurCss(lu!.page), [255, 255, 255]);
      for (const c of [...lu!.fonds].reverse()) fond = composer(parseCouleurCss(c), fond);
      const ratio = ratioDeContraste(composer(parseCouleurCss(lu!.anneau), fond), fond);
      expect.soft(Math.round(ratio * 100) / 100, `${cible.nom} : anneau ${lu!.anneau} sur son fond`).toBeGreaterThanOrEqual(3);
    }
  });
}
