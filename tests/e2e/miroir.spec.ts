import { test, expect, devices } from "@playwright/test";
import { defilerDansLArc } from "./arc";

/**
 * LE MIROIR FUMANT (13/09) : les deux faces du monde.
 *
 * Oracles :
 *  - le disque d'obsidienne existe dans le bandeau, avec un libelle et un
 *    etat presse ;
 *  - le retourner joue la ceremonie puis pose la face claire sur <html> :
 *    fond de page clair, texte d'encre, contraste tenu (4,5:1) sur les
 *    cinq pages pour le titre et un paragraphe, mesure contre le fond
 *    reellement peint derriere eux ;
 *  - la face survit au rechargement (posee avant le premier paint : au
 *    premier rendu, deja claire) ;
 *  - sous mouvement reduit, pas de fumee, la face change tout de suite ;
 *  - au clavier, le disque se prend et se presse.
 */
/**
 * LA NUIT, EXPLICITEMENT (17/09, meme piege que passage-continu la veille).
 *
 * Depuis `a870a1b`, la face par defaut n'est plus la nuit : elle suit la
 * preference du visiteur (`lib/theme.faceInitiale`). Playwright n'en exprime
 * aucune, donc ce fichier recevait l'amate et attendait l'obsidienne. Quatre
 * tests de deux fichiers sont restes rouges depuis ce soir-la, sans que
 * personne les relance. Les tests de la face claire, eux, posent
 * `nahual-theme` en localStorage, qui prime sur la preference : ils ne
 * bougent pas.
 */
test.use({ ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 }, colorScheme: "dark" });

function luminance(rgb: string): number {
  const m = rgb.match(/\d+(\.\d+)?/g)?.map(Number) ?? [0, 0, 0];
  const c = m.slice(0, 3).map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contraste(a: string, b: string): number {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

async function attendre(page: import("@playwright/test").Page) {
  await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 90_000 });
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 30_000 }).catch(() => {});
  await page.waitForTimeout(1500);
}

test("le disque retourne le monde, la face survit au rechargement", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr?shaders-prod");
  await attendre(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const disque = page.locator("[data-theme-toggle]").first();
  // Pas d'etat enfonce : le libelle dit le geste a venir (23/12, #268).
  expect(await disque.getAttribute("aria-pressed")).toBeNull();
  const libelle = await disque.getAttribute("aria-label");
  expect(libelle).toMatch(/miroir/i);
  await disque.click();
  // La fumee joue : la face ne change qu'au milieu de la tenue.
  await expect(page.locator("canvas.miroirFumant")).toHaveAttribute("data-miroir", "en-cours");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light", { timeout: 5_000 });
  await page.waitForTimeout(2200);
  await expect(page.locator("canvas.miroirFumant")).not.toHaveAttribute("data-miroir", "en-cours");
  const libelleJour = await disque.getAttribute("aria-label");
  expect(libelleJour, "le libelle dit maintenant l'autre geste").not.toBe(libelle);
  const fond = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(luminance(fond), "le fond est du papier").toBeGreaterThan(0.7);
  const meta = await page.evaluate(() => document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.content);
  expect(meta).toBe("#f3ece0");

  await page.reload();
  const auPremierRendu = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  expect(auPremierRendu, "posee avant le premier paint").toBe("light");
  await attendre(page);
  await expect(page.locator("[data-theme-toggle]").first()).toHaveAttribute("aria-label", libelleJour ?? "");

  // Retour a la nuit au clavier.
  await page.locator("[data-theme-toggle]").first().focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark", { timeout: 5_000 });
});

for (const chemin of ["fr", "fr/services", "fr/projets", "fr/contact", "fr/memoire"]) {
  test(`/${chemin} : sur la face claire, titre et paragraphe tiennent 4,5:1 sur leur fond`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.addInitScript(() => { try { localStorage.setItem("nahual-theme", "light"); } catch {} });
    await page.goto("/" + chemin + "?shaders-prod");
    await attendre(page);
    // Au milieu du chapitre II de l'accueil (tenu de 0,54 a 0,62 de l'arc),
    // en fraction de l'ARC et non de la page (08/12) : depuis que l'arc va
    // jusqu'en bas, « la moitie de la page » tombait entre deux blocs.
    await defilerDansLArc(page, 0.58);
    await page.waitForTimeout(1500);
    const mesures = await page.evaluate(() => {
      const fondDe = (el: Element): string => {
        for (let n: Element | null = el; n; n = n.parentElement) {
          const bg = getComputedStyle(n).backgroundColor;
          const a = bg.match(/rgba?\(([^)]+)\)/)?.[1].split(",").map(Number);
          if (a && (a.length < 4 || a[3] > 0.6)) return bg;
        }
        return getComputedStyle(document.body).backgroundColor;
      };
      const out: { texte: string; couleur: string; fond: string }[] = [];
      // Le chant (`.cantar`) vit hors de <main> et, a mi-page de l'accueil,
      // c'est lui qui porte le texte : les chapitres du calque sont replies.
      for (const sel of ["h1", "main p", "[data-scene-overlay] p", ".cantar p"]) {
        const el = [...document.querySelectorAll<HTMLElement>(sel)].find((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 12 && (e.textContent ?? "").trim().length > 12 && getComputedStyle(e).visibility !== "hidden"; });
        if (el) out.push({ texte: (el.textContent ?? "").trim().slice(0, 30), couleur: getComputedStyle(el).color, fond: fondDe(el) });
      }
      return out;
    });
    expect(mesures.length).toBeGreaterThan(0);
    for (const m of mesures) {
      expect(contraste(m.couleur, m.fond), `« ${m.texte} » : ${m.couleur} sur ${m.fond}`).toBeGreaterThanOrEqual(4.5);
    }
  });
}

test("mouvement reduit : pas de fumee, la face change tout de suite", async ({ browser }) => {
  test.setTimeout(150_000);
  // Contexte monte a la main : le `test.use` du fichier ne l'atteint pas,
  // la nuit se redemande ici.
  const ctx = await browser.newContext({ ...devices["Desktop Chrome"], reducedMotion: "reduce", viewport: { width: 1280, height: 800 }, colorScheme: "dark" });
  const page = await ctx.newPage();
  await page.goto("/fr?shaders-prod");
  await attendre(page);
  await page.locator("[data-theme-toggle]").first().click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light", { timeout: 800 });
  const fumee = await page.locator("canvas.miroirFumant").getAttribute("data-miroir");
  expect(fumee).toBeNull();
  await ctx.close();
});

test("la 404 sort du voile et prend la face memorisee", async ({ page }) => {
  // Next rend la page introuvable dans sa coquille d'erreur : les scripts en
  // ligne du layout n'y tournent pas et aucune scene ne pose data-loaded.
  // NotFoundReveal fait les deux au montage (T4 du miroir, 13/09).
  test.setTimeout(60_000);
  await page.addInitScript(() => { try { localStorage.setItem("nahual-theme", "light"); } catch {} });
  const reponse = await page.goto("/fr/nulle-part");
  expect(reponse?.status()).toBe(404);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light", { timeout: 10_000 });
  await expect(page.locator("html")).toHaveAttribute("data-loaded", "true", { timeout: 10_000 });
  await expect(page.locator("[data-veil]")).toBeHidden({ timeout: 10_000 });
  await expect(page.locator("main[data-not-found] h1").first()).toBeVisible();
  // ATTENDRE LA PEINTURE, PAS LA SUPPOSER (17/09). La lecture suivait
  // immediatement l'apparition du titre et tombait sur `rgba(0, 0, 0, 0)`,
  // que `luminance` rend a zero : le test echouait sur un fond transparent
  // et non sur un fond sombre. Mesure a froid : la 404 est bien sur le
  // papier, preference systeme claire ou sombre, une fois peinte.
  await expect
    .poll(async () => luminance(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)), {
      timeout: 10_000,
      message: "la 404 est sur le papier",
    })
    .toBeGreaterThan(0.7);
});

test("l'eclat designe le disque a la premiere visite, et seulement a elle", async ({ page }) => {
  // La sonde de visite type (13/09) a montre qu'aucun visiteur ne trouvait le
  // miroir : rien ne designait le disque. Une fois, quand le monde s'est
  // pose, la lumiere court sur son bord.
  test.setTimeout(150_000);
  await page.goto("/fr?shaders-prod");
  await attendre(page);
  const disque = page.locator("[data-theme-toggle]").first();
  await expect(disque).toHaveAttribute("data-eclat", "", { timeout: 10_000 });
  // Il ne dure pas : la session n'en garde qu'un.
  await expect(disque).not.toHaveAttribute("data-eclat", "", { timeout: 10_000 });

  // Qui a deja retourne le miroir connait le bouton : pas d'eclat.
  await page.evaluate(() => {
    try {
      sessionStorage.clear();
      localStorage.setItem("nahual-theme", "dark");
    } catch {}
  });
  await page.reload();
  await attendre(page);
  await page.waitForTimeout(3000);
  await expect(page.locator("[data-theme-toggle]").first()).not.toHaveAttribute("data-eclat", "");
});

// E15 (10/12, choix A) : l'interface ne decroche plus. Elle prend sa face
// avec le trace de la scene, au debut de la ceremonie, au lieu d'attendre la
// tenue de la fumee ; et toute la ceremonie tient en 1,2 s.
test("le miroir court : l'interface bascule avec le trace, et tout tient en 1,2 s", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr?shaders-prod&veille=off");
  await attendre(page);
  await page.evaluate(() => {
    const w = window as unknown as { __miroir: { clic: number; face?: number; fin?: number } };
    w.__miroir = { clic: 0 };
    new MutationObserver(() => {
      if (document.documentElement.getAttribute("data-theme") === "light" && w.__miroir.face === undefined) w.__miroir.face = performance.now();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const c = document.querySelector("canvas.miroirFumant")!;
    new MutationObserver(() => {
      if (!c.hasAttribute("data-miroir") && w.__miroir.clic > 0) w.__miroir.fin = performance.now();
    }).observe(c, { attributes: true, attributeFilter: ["data-miroir"] });
    document.querySelector("[data-theme-toggle]")!.addEventListener("click", () => (w.__miroir.clic = performance.now()), { capture: true });
  });
  await page.locator("[data-theme-toggle]").first().click();
  await page.waitForFunction(() => (window as unknown as { __miroir: { fin?: number } }).__miroir.fin !== undefined, null, { timeout: 10_000 });
  const m = await page.evaluate(() => (window as unknown as { __miroir: { clic: number; face: number; fin: number } }).__miroir);
  expect(m.face - m.clic, "l'interface prend la face au trace, pas sous la fumee").toBeLessThan(150);
  expect(m.fin - m.clic, "la ceremonie entiere").toBeLessThan(1600);
});
