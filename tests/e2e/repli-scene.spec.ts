import { test, expect, devices } from "@playwright/test";

/**
 * LE REPLI DE LA SCENE (09/12, R4). Quand le contexte WebGL se perd (pilote
 * qui plante, memoire saturee, onglet longtemps en fond sur un telephone),
 * la scene tombe : la page passe au mode recit, le contenu reste. Le repli
 * ne s'ecrit jamais, le focus ne bouge pas, un statut bref l'annonce une fois.
 *
 * On tue la scene a la main : `WEBGL_lose_context.loseContext()` sur le
 * contexte de la scene, exactement ce que le navigateur fait quand il le
 * reprend.
 */
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _d;

test.use({ ...BUREAU, viewport: { width: 1280, height: 800 } });

test("la scene tombe : le recit prend le relais, sans memoire, sans voler le focus, et le dit", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto("/fr?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
  await page.waitForTimeout(1500);

  // Un element qui reste en mode recit (les commandes de scene, elles, s'en vont avec la scene).
  const logo = page.getByRole("link", { name: /Retour à l'accueil/ });
  await logo.focus();
  await page.evaluate(() => {
    const gl = (window as unknown as { __nahualR3f: { gl: { getContext: () => WebGLRenderingContext } } }).__nahualR3f.gl.getContext();
    gl.getExtension("WEBGL_lose_context")!.loseContext();
  });

  await expect(page.locator("body"), "le recit prend le relais").toHaveClass(/reading-mode/, { timeout: 5000 });
  await expect(page.getByRole("status").filter({ hasText: "le récit prend le relais" }), "un statut l'annonce").toHaveCount(1);
  expect(await page.evaluate(() => window.localStorage.getItem("nahual-reading-mode")), "le repli ne s'ecrit pas").not.toBe("1");
  await expect(logo, "le focus n'a pas bouge").toBeFocused();
  // 28/12, #255 : l'attribut dit la couche reelle (la truelle disait deja
  // « Texte », `data-couche` restait sur « scene ») ; le choix memorise, lui,
  // ne bouge pas.
  await expect(page.locator("html"), "l'attribut suit le repli").toHaveAttribute("data-couche", "parole");
  expect(await page.evaluate(() => window.localStorage.getItem("nahual-couche")), "le choix memorise ne bouge pas").not.toBe("parole");

  // La visite suivante retente la scene.
  await page.reload();
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
  await expect(page.locator("body")).not.toHaveClass(/reading-mode/);
});

/**
 * UN MODELE QUI NE VIENT PAS (30/12, #255, ROB-06). Le repli est propre (le
 * recit prend le relais), mais l'echec du chargement sortait aussi en erreur
 * non rattrapee : “Could not load /models/agave.glb: Failed to fetch”.
 */
test("un modele qui ne vient pas : le recit prend le relais, sans erreur non rattrapee", async ({ page }) => {
  test.setTimeout(180_000);
  const erreurs: string[] = [];
  page.on("pageerror", (e) => erreurs.push(`${e.message}\n${(e.stack ?? "").split("\n").slice(0, 8).join("\n")}`));
  await page.route("**/models/agave.glb", (r) => r.abort("failed"));
  await page.goto("/fr?shaders-prod&veille=off");
  await expect(page.locator("body"), "le recit prend le relais").toHaveClass(/reading-mode/, { timeout: 60_000 });
  await page.waitForTimeout(3000);
  expect(erreurs, erreurs.join("\n---\n")).toEqual([]);
});
