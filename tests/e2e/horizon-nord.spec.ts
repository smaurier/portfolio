import { expect, test } from "@playwright/test";

/**
 * L'HORIZON DU NORD SE FOND DANS LA NUIT (12/12, F4e, lib/horizon-nord).
 * Au Nord, de nuit, les montagnes au-dela du brouillard se decoupaient en
 * aplats gris sur le ciel noir : mediane de luminance 47 dans leur bande,
 * a l'arrivee, au bureau (planche du 12/12 : 20 une fois fondues). L'oracle
 * lit la bande du haut de l'image, a droite du texte d'arrivee.
 */
test.use({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" });

test("au Nord, de nuit, les montagnes se fondent dans le ciel", async ({ page }) => {
  test.setTimeout(150_000);
  await page.addInitScript(() => {
    try {
      localStorage.setItem("nahual-theme", "dark");
      localStorage.setItem("nahual-eco", "0");
    } catch {}
  });
  await page.goto("/fr/memoire?veille=off");
  await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 120_000 });
  await page.waitForTimeout(6000);
  const bande = await page.screenshot({ clip: { x: 640, y: 105, width: 800, height: 110 } });
  const mediane = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const cx = c.getContext("2d") as CanvasRenderingContext2D;
    cx.drawImage(img, 0, 0);
    const d = cx.getImageData(0, 0, c.width, c.height).data;
    const l: number[] = [];
    for (let i = 0; i < d.length; i += 4) l.push(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
    l.sort((a, b) => a - b);
    return l[Math.floor(l.length / 2)];
  }, bande.toString("base64"));
  expect(mediane, `mediane de luminance de la bande des montagnes : ${mediane.toFixed(1)}`).toBeLessThan(30);
});
