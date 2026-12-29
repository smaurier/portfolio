import { test, expect } from "@playwright/test";

/**
 * LA FACE CLAIRE NE SE QUITTE PAS D'UNE IMAGE (29/12, N20). `passage-continu`
 * garde les vingt passages, mais dans la nuit seulement (ses seuils y sont
 * calibres) ; la face claire attendait sa seconde execution (backlog F2).
 * Releve du 22/12, en ligne : en clair, quitter le Nord franchissait l'essentiel
 * de la traversee en UNE image (la brume du Nord s'efface, l'Est parait d'un
 * coup), quand la nuit fait le meme passage en fondu.
 *
 * Meme mesure que `passage-continu` : la toile reduite a 48 x 30 a chaque
 * image, sa luminance moyenne ; le plus grand pas d'une image a la suivante,
 * rapporte a l'ecart total du passage. Un fondu d'une seconde en franchit
 * quelques centiemes par image ; une bascule seche, presque tout.
 */
test.use({ colorScheme: "light" });

type Releve = { lum: number; chemin: string; t: number };

/** La part de l'ecart qu'une image peut franchir en face claire. */
const PART_MAX = 0.25;
const ECART_SIGNIFICATIF = 12;

const DEPUIS_LE_NORD = [
  { vers: "fr/services", quoi: "Nord vers Est" },
  { vers: "fr", quoi: "Nord vers Centre" },
  { vers: "fr/projets", quoi: "Nord vers Sud" },
  { vers: "fr/contact", quoi: "Nord vers Ouest" },
];

for (const { vers, quoi } of DEPUIS_LE_NORD) {
  test(`face claire, ${quoi} : aucune image ne franchit l'essentiel du passage`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.goto("/fr/memoire?shaders-prod&veille=off");
    await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 90_000 });
    await page.locator(`a[href="/${vers}"]`).first().hover({ force: true });
    await page.waitForTimeout(3500);
    await page.evaluate(() => {
      const w = window as unknown as { __toile: HTMLCanvasElement | null; __c2: CanvasRenderingContext2D; __suite: Releve[]; __stop: boolean };
      type Releve = { lum: number; chemin: string; t: number };
      w.__toile = document.querySelector("canvas");
      const mini = document.createElement("canvas");
      mini.width = 48;
      mini.height = 30;
      w.__c2 = mini.getContext("2d", { willReadFrequently: true })!;
      w.__suite = [];
      w.__stop = false;
      const tick = (t: number) => {
        if (w.__stop) return;
        if (w.__toile) {
          w.__c2.drawImage(w.__toile, 0, 0, 48, 30);
          const d = w.__c2.getImageData(0, 0, 48, 30).data;
          let s = 0;
          for (let i = 0; i < d.length; i += 4) s += (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000;
          w.__suite.push({ lum: s / (d.length / 4), chemin: location.pathname, t } as Releve);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await page.evaluate((url) => {
      const l = [...document.querySelectorAll("a")].find((a) => a.getAttribute("href") === url);
      if (l instanceof HTMLElement) l.click();
    }, "/" + vers);
    await page.waitForTimeout(4000);
    const suite: Releve[] = await page.evaluate(() => {
      const w = window as unknown as { __suite: Releve[]; __stop: boolean };
      w.__stop = true;
      return w.__suite;
    });
    expect(suite.length, "aucune image echantillonnee").toBeGreaterThan(60);
    const lums = suite.map((e) => e.lum);
    const ecart = Math.max(...lums) - Math.min(...lums);
    test.skip(ecart < ECART_SIGNIFICATIF, `ecart de ${ecart.toFixed(1)} : trop faible pour qu'une marche veuille dire quelque chose`);
    let pas = 0;
    let ou = 0;
    for (let i = 1; i < lums.length; i++) {
      const p = Math.abs(lums[i] - lums[i - 1]);
      if (p > pas) {
        pas = p;
        ou = i;
      }
    }
    const autour = lums.slice(Math.max(0, ou - 3), ou + 4).map((v, k) => `${Math.max(0, ou - 3) + k === ou ? ">" : " "}${v.toFixed(1)}`).join(" ");
    expect(pas / ecart, `plus grand pas ${pas.toFixed(1)} sur un ecart de ${ecart.toFixed(1)}, image ${ou} [${autour}], image de ${(suite[ou].t - suite[ou - 1].t).toFixed(0)} ms`).toBeLessThan(PART_MAX);
  });
}
