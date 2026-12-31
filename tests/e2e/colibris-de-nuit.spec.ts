import { devices, expect, test } from "@playwright/test";

/**
 * LES COLIBRIS DE NUIT (30/12/2026). Sylvain : “on doit prevoir une
 * alternative pour les colibris de nuit pour la scene ou on doit les faire
 * lumineux, ce n'est pas possible !”. La nuit, au Sud, les colibris etaient
 * des formes sombres sur un ciel sombre. Ils brillent desormais de leurs
 * couleurs et portent une petite lueur (lib/passage-colibri,
 * lumiereDesColibris). On projette chaque oiseau a l'ecran et l'on compare
 * son point le plus clair au ciel autour de lui.
 */
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _d;

test.use({ ...BUREAU, viewport: { width: 1440, height: 900 }, colorScheme: "dark" });

test("au Sud, la nuit, les colibris brillent sur le ciel", async ({ page }) => {
  test.setTimeout(150_000);
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
  await page.goto("/fr/projets?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(2500);
  const points = await page.evaluate(() => {
    type O = { isMesh?: boolean; visible: boolean; userData: { uniforms?: { uHue?: unknown } }; getWorldPosition: (v: unknown) => { clone: () => { project: (c: unknown) => { x: number; y: number; z: number } } }; position: { constructor: new () => unknown } };
    const st = (window as unknown as { __nahualR3f: { scene: { traverse: (f: (o: O) => void) => void }; camera: unknown } }).__nahualR3f;
    const out: { x: number; y: number }[] = [];
    st.scene.traverse((o) => {
      if (!o.isMesh || !o.visible || !o.userData.uniforms?.uHue) return;
      const V = o.position.constructor;
      const v = o.getWorldPosition(new V()).clone().project(st.camera);
      if (v.z > 1 || Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.95) return;
      out.push({ x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight });
    });
    return out;
  });
  expect(points.length, "des colibris a l'ecran").toBeGreaterThanOrEqual(3);
  const png = await page.screenshot();
  const eclats = await page.evaluate(
    async ({ b64, pts }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const cv = document.createElement("canvas");
      cv.width = img.naturalWidth;
      cv.height = img.naturalHeight;
      const c = cv.getContext("2d")!;
      c.drawImage(img, 0, 0);
      const k = cv.width / innerWidth;
      const lum = (x: number, y: number) => {
        const d = c.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data;
        return (0.2126 * d[0] + 0.7152 * d[1] + 0.0722 * d[2]) / 255;
      };
      return pts.map(({ x, y }) => {
        let max = 0;
        for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) max = Math.max(max, lum(x + dx, y + dy));
        const ciel: number[] = [];
        for (let a = 0; a < 16; a++) ciel.push(lum(x + 22 * Math.cos((a * Math.PI) / 8), y + 22 * Math.sin((a * Math.PI) / 8)));
        ciel.sort((p, q) => p - q);
        return { max, ciel: ciel[8] };
      });
    },
    { b64: png.toString("base64"), pts: points },
  );
  const brillent = eclats.filter((e) => e.max >= 0.4 && e.max - e.ciel >= 0.18).length;
  expect(brillent, `oiseaux qui brillent sur le ciel : ${JSON.stringify(eclats.map((e) => [e.max.toFixed(2), e.ciel.toFixed(2)]))}`).toBeGreaterThanOrEqual(3);
});
