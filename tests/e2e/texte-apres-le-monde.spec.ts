import { test, expect, devices } from "@playwright/test";

/**
 * LE TEXTE D'ARRIVEE ENTRE QUAND LE MONDE EST LA (29/12, #277, le temps 3).
 * Releve du 22/12 : pendant un voyage, le texte de la page d'arrivee etait
 * monte avant que la 3D l'ait rejoint ; les cartes du Sud flottaient en gris
 * translucide sur la glace de l'Est (3,3 s). La cause : apres la sortie, le
 * cadre du contenu restait a 0,3 d'opacite, et le nouveau contenu s'y posait
 * des le changement de route, bien avant que la destination soit chaude.
 *
 * Reco prise (“OK pour tout”), sur l'etat de l'art des transitions (le
 * navigateur garde la derniere image de l'ancienne page jusqu'a ce que la
 * nouvelle soit prete ; web.dev, W3C) : le nouveau texte reste cache tant
 * que le monde d'arrivee n'a pas pose son foyer (la chauffe, puis le premier
 * rang de `lib/depart-du-monde`, 700 ms), puis il entre.
 *
 * L'oracle, Est vers Sud, processeur bride (le defaut dependait de la
 * charge) : aucune image ou le contenu de la page d'arrivee se voit (cadre a
 * plus de 0,05) avant que la destination soit chaude et que son foyer soit
 * pose.
 */
test.use({ ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, colorScheme: "dark" });

const FOYER_POSE_MS = 600; // le rang du foyer finit a 700 ms ; 100 ms de marge pour l'horloge

type Image = { t: number; chemin: string; opacite: number };

test("Est vers Sud : le texte du Sud n'entre qu'une fois le monde du Sud pose", async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => {
    const w = window as unknown as { __images?: Image[]; __chaudes?: { t: number; direction: string }[]; __enregistre?: boolean };
    type Image = { t: number; chemin: string; opacite: number };
    w.__images = [];
    w.__chaudes = [];
    window.addEventListener("nahual:shaders-warm", (e) => {
      w.__chaudes!.push({ t: performance.now(), direction: String((e as CustomEvent<{ direction?: string }>).detail?.direction) });
    });
    const boucle = () => {
      if (w.__enregistre) {
        const cadre = document.querySelector<HTMLElement>("[data-nepantla-frame]");
        w.__images!.push({ t: performance.now(), chemin: location.pathname, opacite: cadre ? parseFloat(getComputedStyle(cadre).opacity) : 1 } as Image);
      }
      requestAnimationFrame(boucle);
    };
    requestAnimationFrame(boucle);
  });
  await page.goto("/fr/services?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(4000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const clic = await page.evaluate(() => {
    (window as unknown as { __enregistre?: boolean }).__enregistre = true;
    const lien = [...document.querySelectorAll<HTMLAnchorElement>("a[data-cardinal-direction]")].find((a) => /\/fr\/projets\/?$/.test(a.getAttribute("href") ?? ""));
    lien!.click();
    return performance.now();
  });
  await page.waitForURL(/\/fr\/projets/, { timeout: 30_000 });
  await page.waitForTimeout(8000);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  const destination = await page.evaluate(() => document.querySelector("main[data-direction]")?.getAttribute("data-direction") ?? "");
  const { images, chaudes } = await page.evaluate(() => {
    const w = window as unknown as { __images: Image[]; __chaudes: { t: number; direction: string }[] };
    return { images: w.__images, chaudes: w.__chaudes };
  });

  const arrivee = images.find((i) => /\/fr\/projets/.test(i.chemin));
  expect(arrivee, "la route a change").toBeTruthy();
  // La destination est chaude au premier evenement pour elle apres le clic ;
  // si elle l'etait deja, le monde se pose des le changement de route.
  const chaude = chaudes.find((c) => c.direction === destination && c.t >= clic)?.t ?? arrivee!.t;
  const pose = Math.max(chaude, arrivee!.t) + FOYER_POSE_MS;
  const trop = images.filter((i) => /\/fr\/projets/.test(i.chemin) && i.t < pose && i.opacite > 0.05);
  expect(
    trop.map((i) => `${Math.round(i.t - arrivee!.t)} ms apres la route : cadre a ${i.opacite.toFixed(2)}`).slice(0, 4),
    `texte du Sud visible avant son monde (chaud a +${Math.round(chaude - arrivee!.t)} ms)`,
  ).toEqual([]);
  // Et il finit par entrer.
  expect(images.at(-1)!.opacite, "le texte d'arrivee est entre").toBeGreaterThan(0.95);
});
