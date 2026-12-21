import { test, expect, devices, type Page } from "@playwright/test";

/**
 * LE TEXTE LAISSE LA PLACE A L'IMAGE, AU TELEPHONE (17/12, Sylvain : « sur
 * mobile, le texte vient par-dessus l'image et la mange »).
 *
 * Releve du meme jour (Pixel 7, build de production, cinq pages tous les
 * demi-ecrans, deux faces : `Downloads/nahual-texte-image-1712/avant/`) :
 * sur Services, Projets et Memoire, la colonne est UNE feuille continue,
 * 77 % de la largeur, du haut au bas de la page (le papier a 86 % de la
 * colonne entiere le jour ; des plaques separees de 28 px la nuit). La scene
 * ne vit plus que dans deux bandes laterales, et la tete du cerf passe sous
 * le texte presque toute la page.
 *
 * La regle (reco validee par Sylvain le 17/12, « oui ta reco ») : au
 * telephone, on alterne. Entre deux cartes, un silence ou l'on voit la
 * scene, et rien de la colonne ne le recouvre ; chaque carte garde sa
 * feuille, donc son contraste. En mode texte (la parole), rien ne change :
 * le texte s'y lit d'un trait, sans image a laisser passer. Au bureau non
 * plus : la colonne y tient deja le tiers gauche (10/09).
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
void _p;

const CARTES = ".contentPage > :is(.serviceCard, .projectCase)";

async function arriver(page: Page, chemin: string, face: "light" | "dark", couche?: "parole") {
  await page.addInitScript(
    ({ f, c }) => {
      localStorage.setItem("nahual-sound-choice", "off");
      localStorage.setItem("nahual-theme", f);
      if (c) localStorage.setItem("nahual-couche", c);
    },
    { f: face, c: couche ?? null },
  );
  await page.goto(`${chemin}?shaders-prod&veille=off`);
  if (couche) {
    await page.waitForFunction((c) => document.documentElement.getAttribute("data-couche") === c, couche);
    await page.waitForTimeout(800);
  } else {
    await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
    await page.waitForTimeout(1000);
  }
}

/**
 * Pour chaque paire de cartes qui se suivent : la hauteur de l'ecart, et ce
 * qu'on voit en son milieu, une fois amene au centre de l'ecran (la premiere
 * feuille de `main` assez dense pour cacher la scene, ou rien).
 */
async function ecarts(page: Page) {
  return page.evaluate(async (sel) => {
    const dense = (e: Element) => {
      const v = getComputedStyle(e).backgroundColor.match(/[\d.]+/g);
      if (!v) return false;
      return (v.length < 4 ? 1 : Number(v[3])) >= 0.3;
    };
    const cartes = [...document.querySelectorAll(sel)];
    const out: { ecart: number; feuille: string | null }[] = [];
    for (let i = 0; i + 1 < cartes.length; i++) {
      const a = cartes[i].getBoundingClientRect().bottom + scrollY;
      const b = cartes[i + 1].getBoundingClientRect().top + scrollY;
      window.scrollTo(0, (a + b) / 2 - innerHeight / 2);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const feuille = document
        .elementsFromPoint(innerWidth / 2, innerHeight / 2)
        .find((e) => e.closest("main") && dense(e));
      out.push({ ecart: Math.round(b - a), feuille: feuille ? `${feuille.tagName.toLowerCase()}.${feuille.className}` : null });
    }
    return { vh: innerHeight, ecarts: out };
  }, CARTES);
}

for (const face of ["light", "dark"] as const) {
  test.describe(`au telephone, face ${face === "light" ? "claire" : "nuit"}`, () => {
    test.use({ ...PIXEL_7 });
    for (const chemin of ["/fr/services", "/fr/projets", "/fr/memoire"]) {
      test(`${chemin} : entre deux cartes, la scene, et rien de la colonne dessus`, async ({ page }) => {
        test.setTimeout(200_000);
        await arriver(page, chemin, face);
        const m = await ecarts(page);
        expect(m.ecarts.length, "au moins deux cartes").toBeGreaterThan(0);
        for (const [i, e] of m.ecarts.entries()) {
          expect(e.ecart, `ecart ${i + 1} : un silence d'au moins un cinquieme d'ecran`).toBeGreaterThanOrEqual(m.vh * 0.2);
          expect(e.feuille, `ecart ${i + 1} : aucune feuille sur la scene`).toBeNull();
        }
      });
    }
  });
}

test.describe("la ou rien ne change", () => {
  test.describe("en mode texte, au telephone", () => {
    test.use({ ...PIXEL_7 });
    test("Projets se lit d'un trait : pas de silence entre les cartes", async ({ page }) => {
      test.setTimeout(120_000);
      await arriver(page, "/fr/projets", "light", "parole");
      const m = await ecarts(page);
      for (const e of m.ecarts) expect(e.ecart, "cartes serrees : moins d'un dixieme d'ecran").toBeLessThanOrEqual(m.vh * 0.1);
    });
  });

  test.describe("au bureau", () => {
    test.use({ viewport: { width: 1280, height: 800 } });
    test("Projets garde sa colonne au tiers gauche, cartes serrees", async ({ page }) => {
      test.setTimeout(200_000);
      await arriver(page, "/fr/projets", "light");
      const m = await ecarts(page);
      for (const e of m.ecarts) expect(e.ecart, "cartes serrees : moins d'un dixieme d'ecran").toBeLessThanOrEqual(m.vh * 0.1);
    });
  });
});
