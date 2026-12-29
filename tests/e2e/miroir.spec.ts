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
 *  - sous mouvement reduit, pas de passage, la face change tout de suite ;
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
  // Le passage joue (28/12 au soir : la transition de vue, plus de fumee).
  await expect(page.locator("html")).toHaveAttribute("data-miroir", "en-cours");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light", { timeout: 5_000 });
  await page.waitForTimeout(2200);
  await expect(page.locator("html")).not.toHaveAttribute("data-miroir", "en-cours");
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

test("mouvement reduit : pas de passage, la face change tout de suite", async ({ browser }) => {
  test.setTimeout(150_000);
  // Contexte monte a la main : le `test.use` du fichier ne l'atteint pas,
  // la nuit se redemande ici.
  const ctx = await browser.newContext({ ...devices["Desktop Chrome"], reducedMotion: "reduce", viewport: { width: 1280, height: 800 }, colorScheme: "dark" });
  const page = await ctx.newPage();
  await page.goto("/fr?shaders-prod");
  await attendre(page);
  await page.locator("[data-theme-toggle]").first().click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light", { timeout: 800 });
  expect(await page.locator("html").getAttribute("data-miroir")).toBeNull();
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

// LE PASSAGE, NET ET ENTIER (28/12 au soir). Sylvain sur la prod : « l'ecran
// de neige (comme a la tv hertzienne) grossier, c'est flou et moche [...]
// une transition lechee, et ne pas utiliser d'images grossieres ». La fumee
// etait un canvas a 1/2,5 de la resolution, agrandi et floute ; et le monde
// mettait encore des secondes a prendre sa lumiere apres elle (#276 :
// l'interface sombre sur un monde encore clair). Desormais : aucune image
// basse resolution, tout tient en 1,6 s, et a la fin du passage le monde a
// deja sa lumiere, dans les deux sens. Vu rouge sur la prod le 28/12 au soir.
const SCENE = { x: 660, y: 130, width: 560, height: 520 };
async function luminanceScene(page: import("@playwright/test").Page): Promise<number> {
  const png = await page.screenshot({ clip: SCENE });
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let somme = 0;
    let n = 0;
    for (let i = 0; i < d.length; i += 16) {
      somme += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
      n++;
    }
    return somme / n;
  }, png.toString("base64"));
}

test("le passage du miroir : aucune image grossiere, 1,6 s, et le monde a sa lumiere a la fin", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr?shaders-prod&veille=off");
  await attendre(page);
  await page.evaluate(() => {
    const w = window as unknown as { __miroir: { clic: number; fin?: number; enCours: boolean } };
    w.__miroir = { clic: 0, enCours: false };
    // La fin du passage : la fumee d'avant (canvas.miroirFumant) ou la transition de vue.
    new MutationObserver(() => {
      const c = document.querySelector("canvas.miroirFumant");
      const actif = document.documentElement.hasAttribute("data-miroir") || (c?.hasAttribute("data-miroir") ?? false);
      if (actif) w.__miroir.enCours = true;
      else if (w.__miroir.enCours && w.__miroir.fin === undefined) w.__miroir.fin = performance.now();
    }).observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ["data-miroir"] });
    document.querySelector("[data-theme-toggle]")!.addEventListener("click", () => {
      w.__miroir.clic = performance.now();
      w.__miroir.fin = undefined;
      w.__miroir.enCours = false;
    }, { capture: true });
  });
  for (const vers of ["light", "dark"]) {
    await page.locator("[data-theme-toggle]").first().click();
    await page.waitForFunction(() => (window as unknown as { __miroir: { fin?: number } }).__miroir.fin !== undefined, null, { timeout: 10_000 });
    const m = await page.evaluate(() => (window as unknown as { __miroir: { clic: number; fin: number } }).__miroir);
    await expect(page.locator("html")).toHaveAttribute("data-theme", vers);
    expect(m.fin - m.clic, `vers ${vers} : le passage entier`).toBeLessThan(1600);
    const aLaFin = await luminanceScene(page);
    await page.waitForTimeout(3000);
    const pose = await luminanceScene(page);
    expect(Math.abs(pose - aLaFin), `vers ${vers} : le monde a sa lumiere a la fin du passage (${aLaFin.toFixed(3)} puis ${pose.toFixed(3)})`).toBeLessThanOrEqual(0.03);
    expect(await page.locator("canvas.miroirFumant").count(), "aucune image basse resolution").toBe(0);
  }
});
