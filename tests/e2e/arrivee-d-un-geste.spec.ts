import { test, expect, devices } from "@playwright/test";

/**
 * LE MONDE SORT DE TERRE D'UN SEUL GESTE (21/12, temps 2).
 *
 * Sylvain : « tous les elements sur chaque scene n'arrivent pas au meme
 * moment ». Mesure du 21/12 (planche `Downloads/nahual-temps2-2112`), Centre
 * vers Services, processeur bride : le monde de l'Est remontait de 14
 * unites a 6 % par IMAGE (75 images pour finir, 7,5 s a 10 images par
 * seconde), d'un bloc, donc le plat et le lointain (le lisere d'aube au ras
 * de l'horizon) en fin de course ; et le monde du Centre, qui part, ne
 * rentrait jamais sous la terre : sa cible restait a 1 jusqu'au demontage.
 *
 * Trois oracles, lus sur les groupes de `MountForDirection` (ceux qui
 * portent le drapeau `nahualPlusTard`), image par image :
 *  1. le monde qui arrive est sorti en 1,2 s au plus apres son premier
 *     mouvement, quelle que soit la cadence ;
 *  2. le ciel sort apres le foyer : quand le monde du foyer est pose, celui
 *     du ciel est encore sous la terre ;
 *  3. le monde qui part rentre sous la terre avant d'etre demonte.
 */
test.use({ ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, colorScheme: "dark" });

type Releve = { t: number; groupes: { id: number; y: number; visible: boolean; plusTard: boolean; ciel: boolean }[] };

const PROFONDEUR = 14;

test("Centre vers Services : un seul geste, le ciel en dernier, le Centre rentre sous la terre", async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => {
    type Objet = { name?: string; visible: boolean; position: { y: number }; userData: Record<string, unknown>; children: Objet[]; traverse: (f: (o: Objet) => void) => void };
    const w = window as unknown as { __nahualR3f?: { scene: Objet }; __releves?: Releve[]; __enregistre?: boolean };
    type Releve = { t: number; groupes: { id: number; y: number; visible: boolean; plusTard: boolean; ciel: boolean }[] };
    const ids = new WeakMap<Objet, number>();
    const ciel = new WeakMap<Objet, boolean>();
    let n = 0;
    w.__releves = [];
    const boucle = () => {
      const scene = w.__nahualR3f?.scene;
      if (scene && w.__enregistre) {
        const groupes: Releve["groupes"] = [];
        scene.traverse((o) => {
          if (typeof o.userData?.nahualPlusTard !== "boolean") return;
          if (!ids.has(o)) ids.set(o, ++n);
          if (!ciel.get(o)) {
            let trouve = false;
            o.traverse((e) => { if (e.name === "LisereAube" || e.name === "EtoileDuMatin") trouve = true; });
            ciel.set(o, trouve);
          }
          groupes.push({ id: ids.get(o)!, y: o.position.y, visible: o.visible, plusTard: o.userData.nahualPlusTard as boolean, ciel: !!ciel.get(o) });
        });
        w.__releves!.push({ t: performance.now(), groupes });
      }
      requestAnimationFrame(boucle);
    };
    requestAnimationFrame(boucle);
  });
  await page.goto("/fr?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(4000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.evaluate(() => {
    (window as unknown as { __enregistre?: boolean }).__enregistre = true;
  });
  await page.waitForTimeout(600);
  const clic = await page.evaluate(() => {
    const lien = [...document.querySelectorAll<HTMLAnchorElement>('a[data-cardinal-direction="dore"]')].find((a) => a.getAttribute("href"));
    lien!.click();
    return performance.now();
  });
  await page.waitForTimeout(9000);
  const releves = await page.evaluate(() => (window as unknown as { __releves: Releve[] }).__releves);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });

  // Le monde du Centre : pose avant le clic. Il part ; son drapeau ne
  // devient vrai qu'au changement de route, apres le voyage.
  const duCentre = new Set<number>();
  for (const r of releves) {
    if (r.t >= clic) break;
    for (const g of r.groupes) if (!g.plusTard && g.y >= -0.001) duCentre.add(g.id);
  }
  expect(duCentre.size, "le monde du Centre, pose avant le clic").toBeGreaterThanOrEqual(1);

  // Les mondes qui arrivent : la destination (drapeau faux), hors du Centre.
  const arrivants = new Map<number, { ciel: boolean; debut: number | null; pose: number | null }>();
  for (const r of releves) {
    for (const g of r.groupes) {
      if (g.plusTard || r.t < clic || duCentre.has(g.id)) continue;
      const a = arrivants.get(g.id) ?? { ciel: g.ciel, debut: null, pose: null };
      if (a.debut === null && g.visible && g.y > -PROFONDEUR + 0.01) a.debut = r.t;
      if (a.debut !== null && a.pose === null && g.y >= -0.001) a.pose = r.t;
      a.ciel = a.ciel || g.ciel;
      arrivants.set(g.id, a);
    }
  }
  const sortis = [...arrivants.values()].filter((a) => a.debut !== null);
  expect(sortis.length, "des mondes de l'Est sont sortis de terre").toBeGreaterThanOrEqual(2);
  expect.soft(sortis.every((a) => a.pose !== null), "chaque monde de l'Est s'est pose dans les 9 s").toBe(true);
  // Un monde qui ne s'est pas pose compte jusqu'a la fin du releve.
  const finDuReleve = releves[releves.length - 1].t;
  for (const a of sortis) a.pose ??= finDuReleve;
  const debut = Math.min(...sortis.map((a) => a.debut!));
  const fin = Math.max(...sortis.map((a) => a.pose!));
  // 1,2 s de geste, plus deux images a 10 images par seconde de marge.
  expect.soft(Math.round(fin - debut), "le geste d'arrivee entier, en ms").toBeLessThanOrEqual(1400);

  const auCiel = sortis.filter((a) => a.ciel);
  const auFoyer = sortis.filter((a) => !a.ciel);
  expect(auCiel.length, "le monde du ciel de l'Est (lisere d'aube, etoile)").toBe(1);
  const foyerPose = Math.max(...auFoyer.map((a) => a.pose!));
  expect.soft(auCiel[0].pose! - foyerPose, "le ciel se pose apres le foyer, en ms").toBeGreaterThan(200);

  // Le monde qui part rentre sous la terre avant d'etre demonte.
  let auPlusBas = 0;
  for (const r of releves) {
    if (r.t < clic) continue;
    for (const g of r.groupes) if (duCentre.has(g.id)) auPlusBas = Math.min(auPlusBas, g.y);
  }
  expect.soft(auPlusBas, "le monde qui part est rentre sous la terre").toBeLessThanOrEqual(-PROFONDEUR * 0.9);
});
