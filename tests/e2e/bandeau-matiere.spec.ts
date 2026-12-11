import { test, expect, type Page } from "@playwright/test";

/**
 * LE BANDEAU GARDE SA MATIERE QUAND IL SE FERME (11/12, constat de Sylvain :
 * « la texture de l'obsidienne s'en va au scroll aussi sur le header, pas
 * ouf »).
 *
 * Le bandeau porte la matiere de sa face depuis le 13/09 : le poli de
 * l'obsidienne la nuit, le grain de l'amate le jour (`background-image`,
 * globals.css, « Les feuilles de pierre » et « Une feuille posee sur une
 * feuille »). Depuis le 14/09, il se ferme au premier defilement
 * (`html[data-defile] .header`). Cette regle-la etait ecrite avec le
 * raccourci `background`, qui remet `background-image` a `none` ; meme
 * priorite que les regles de matiere, et plus bas dans la feuille : elle
 * gagnait. Mesure le 10/12 en production et sur `dev` : la tuile cuite en
 * haut de page, `none` apres 24 px, dans les deux faces, sur les cinq pages.
 *
 * L'oracle garde les deux intentions a la fois : la matiere reste, et le
 * bandeau reste ferme (plus aucun texte ne se lit a travers lui, 14/09).
 */
test.use({ viewport: { width: 1280, height: 800 } });

async function entrer(page: Page, face: "dark" | "light") {
  await page.addInitScript((f) => {
    try {
      localStorage.setItem("nahual-theme", f);
      localStorage.setItem("nahual-sound-choice", "off");
      localStorage.setItem("nahual-sound-muted", "1");
    } catch {}
  }, face);
  await page.goto("/fr/memoire?shaders-prod&veille=off");
  const porte = page.getByRole("button", { name: "Entrer", exact: true });
  // La porte peut partir avec le voile, qui finit seul (porte-entree.tsx) :
  // clic borne, l'entree ne depend pas de lui.
  await porte.waitFor({ state: "visible", timeout: 60_000 }).catch(() => {});
  await porte.click({ timeout: 2_000 }).catch(() => {});
  await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 120_000 });
  await page.waitForFunction(
    (v) => !!document.documentElement.style.getPropertyValue(v),
    face === "light" ? "--grain-amate-doux" : "--poli-obsidienne-doux",
    { timeout: 60_000 },
  );
}

function fondDuBandeau(page: Page) {
  return page.evaluate(() => {
    const s = getComputedStyle(document.querySelector("header.header")!);
    // rgba(r, g, b, a) ou color(srgb r g b / a) : l'opacite est le dernier nombre.
    const nombres = s.backgroundColor.match(/[\d.]+/g) ?? [];
    const opaque = /rgba|\//.test(s.backgroundColor) ? Number(nombres[nombres.length - 1]) : 1;
    return { image: s.backgroundImage, opacite: opaque };
  });
}

for (const face of ["dark", "light"] as const) {
  test(`face ${face === "dark" ? "nuit" : "jour"} : le bandeau ferme garde sa matiere`, async ({ page }) => {
    test.setTimeout(180_000);
    await entrer(page, face);

    const enHaut = await fondDuBandeau(page);
    expect(enHaut.image, "en haut de page, le bandeau porte deja sa matiere").toContain("url(");

    await page.evaluate(() => window.scrollBy(0, 400));
    await page.waitForFunction(() => document.documentElement.hasAttribute("data-defile"), null, { timeout: 10_000 });

    const ferme = await fondDuBandeau(page);
    expect(ferme.image, "apres le premier defilement, la matiere est toujours la").toContain("url(");
    expect(ferme.opacite, "et le bandeau reste ferme : on ne lit rien a travers").toBeGreaterThanOrEqual(0.97);
  });
}
