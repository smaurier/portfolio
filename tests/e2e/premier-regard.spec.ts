import { devices, expect, test, type Page } from "@playwright/test";
import { composer, luminanceRelative, parseCouleurCss, ratioDeContraste } from "../../src/lib/contraste-wcag";

/**
 * LE PREMIER REGARD (29/12, #278). Sylvain, sur la prod : « le probleme est
 * la carte qui prend toute la place, on doit faire quelque chose pour ca.
 * Le point focal doit aussi toujours rester le cerf. » Au telephone, la
 * carte du hero recouvrait le cerf ; au bureau, elle pesait plus que lui.
 *
 * Sa reco prise (« OK pour tout ») : la carte devient une legende. Le titre,
 * la ligne qui dit qui et quoi (E8) et l'appel se posent sur la scene, sans
 * plaque, lisibles par un fondu discret du cote du texte ; au telephone le
 * cerf monte dans le cadre, comme sur les quatre autres pages (N11), et le
 * texte tient le bas.
 *
 * Oracles, au premier cadre apres le voile, au bureau et au telephone, dans
 * les deux faces :
 * - aucun bloc de texte du hero ne croise le cerf ;
 * - au telephone, le cerf tient au moins 15 % de la hauteur (#278) ;
 * - le hero n'a pas de plaque (ni fond, ni image de fond) ;
 * - chaque texte tient 4,5:1 sur ce qui passe derriere lui (le texte
 *   masque, la capture lit la scene et le fondu, 95 % des points comptes).
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _p;
void _d;

type Boite = { x: number; y: number; w: number; h: number };

async function accueil(page: Page) {
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
  await page.goto("/fr?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(3000);
}

/** La boite du cerf a l'ecran, dans sa pose du moment : un maillage skinne
 *  calcule sa boite os compris (three r151+), les bois ont la leur ; le
 *  double du monde d'en bas (sous le sol) n'est pas compte. */
const boiteDuCerf = (page: Page) =>
  page.evaluate((): Boite | null => {
    type V3 = { x: number; y: number; z: number; clone: () => V3; project: (c: unknown) => V3; applyMatrix4: (m: unknown) => V3 };
    type Obj = {
      name?: string;
      isMesh?: boolean;
      isSkinnedMesh?: boolean;
      boundingBox?: { min: V3; max: V3 } | null;
      computeBoundingBox?: () => void;
      visible: boolean;
      parent: Obj | null;
      matrixWorld: unknown;
      position: { constructor: new (x?: number, y?: number, z?: number) => V3 };
      geometry?: { boundingBox: { min: V3; max: V3 } | null; computeBoundingBox: () => void };
      traverse: (f: (o: Obj) => void) => void;
    };
    const st = (window as unknown as { __nahualR3f?: { scene: Obj; camera: unknown } }).__nahualR3f;
    if (!st) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    st.scene.traverse((o) => {
      if (!o.isMesh || !o.visible) return;
      let cerf = false;
      for (let p: Obj | null = o; p; p = p.parent) if (/^stag/i.test(p.name ?? "")) cerf = true;
      if (!cerf) return;
      const V = o.position.constructor;
      let b: { min: V3; max: V3 } | null | undefined;
      if (o.isSkinnedMesh && o.computeBoundingBox) {
        o.computeBoundingBox();
        b = o.boundingBox;
      } else if (o.geometry) {
        o.geometry.computeBoundingBox();
        b = o.geometry.boundingBox;
      }
      if (!b) return;
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
        const w = new V(x, y, z).applyMatrix4(o.matrixWorld);
        if (w.y < -5) continue;
        const v = w.clone().project(st.camera);
        const sx = ((v.x + 1) / 2) * innerWidth;
        const sy = ((1 - v.y) / 2) * innerHeight;
        x0 = Math.min(x0, sx);
        x1 = Math.max(x1, sx);
        y0 = Math.min(y0, sy);
        y1 = Math.max(y1, sy);
      }
    });
    return x0 < Infinity ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
  });

/** Les trois textes du hero : le titre, la ligne qui dit qui et quoi, l'appel.
 *  Pour le titre et la ligne, la boite des glyphes (un titre de bloc occupe
 *  toute la largeur de sa colonne, ses mots non) ; pour l'appel, sa pilule. */
const textesDuHero = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-bloc="hero"] :is(h1, p, a)')].map((e) => {
      let r: { left: number; top: number; right: number; bottom: number } = e.getBoundingClientRect();
      if (e.tagName !== "A") {
        const plage = document.createRange();
        plage.selectNodeContents(e);
        const rs = [...plage.getClientRects()].filter((q) => q.width > 0 && q.height > 0);
        if (rs.length) r = { left: Math.min(...rs.map((q) => q.left)), top: Math.min(...rs.map((q) => q.top)), right: Math.max(...rs.map((q) => q.right)), bottom: Math.max(...rs.map((q) => q.bottom)) };
      }
      return { nom: (e.textContent ?? "").trim().slice(0, 24), x: r.left, y: r.top, w: r.right - r.left, h: r.bottom - r.top, couleur: getComputedStyle(e).color };
    }),
  );

const croise = (a: Boite, b: Boite) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

for (const [nom, appareil] of [["telephone", PIXEL_7], ["bureau", { ...BUREAU, viewport: { width: 1440, height: 900 } }]] as const) {
  for (const face of ["dark", "light"] as const) {
    test.describe(`${nom}, face ${face === "dark" ? "nuit" : "jour"}`, () => {
      test.use({ ...appareil, colorScheme: face });

      test("le cerf reste le point focal : la legende ne le couvre pas, il se voit", async ({ page }) => {
        test.setTimeout(150_000);
        await accueil(page);
        const cerf = await boiteDuCerf(page);
        expect(cerf, "le cerf est dans la scene").not.toBeNull();
        const vh = page.viewportSize()!.height;
        for (const t of await textesDuHero(page)) {
          expect(croise(t, cerf!), `« ${t.nom} » croise le cerf (${JSON.stringify(cerf)})`).toBe(false);
        }
        if (nom === "telephone") expect(cerf!.h / vh, "part de la hauteur tenue par le cerf").toBeGreaterThanOrEqual(0.15);
      });

      test("la legende n'a pas de plaque, et chaque texte se lit sur la scene", async ({ page }) => {
        test.setTimeout(150_000);
        await accueil(page);
        const plaque = await page.locator('[data-bloc="hero"]').evaluate((e) => {
          const s = getComputedStyle(e);
          return { image: s.backgroundImage, couleur: s.backgroundColor };
        });
        expect(plaque.image, "pas d'image de fond").toBe("none");
        expect(parseCouleurCss(plaque.couleur)[3], "pas de fond").toBe(0);

        const textes = await textesDuHero(page);
        // On masque le texte (et le trait de l'appel) : la capture lit ce qui
        // passe derriere, scene et fondu compris.
        await page.addStyleTag({ content: '[data-bloc="hero"] :is(h1, p, a, a *) { color: transparent !important; text-shadow: none !important; border-color: transparent !important; }' });
        await page.waitForTimeout(300);
        for (const t of textes) {
          const clip = { x: Math.max(0, t.x), y: Math.max(0, t.y), width: Math.max(1, t.w), height: Math.max(1, t.h) };
          const png = await page.screenshot({ clip });
          const fonds = await page.evaluate(async (b64) => {
            const img = new Image();
            img.src = `data:image/png;base64,${b64}`;
            await img.decode();
            const cv = document.createElement("canvas");
            cv.width = img.naturalWidth;
            cv.height = img.naturalHeight;
            const c2 = cv.getContext("2d")!;
            c2.drawImage(img, 0, 0);
            const { data } = c2.getImageData(0, 0, cv.width, cv.height);
            const out: [number, number, number][] = [];
            for (let i = 0; i < data.length; i += 4 * 3) out.push([data[i], data[i + 1], data[i + 2]]);
            return out;
          }, png.toString("base64"));
          const encre = parseCouleurCss(t.couleur);
          const ratios = fonds.map((f) => ratioDeContraste(composer(encre, f), f)).sort((a, b) => a - b);
          const p5 = ratios[Math.floor(ratios.length * 0.05)];
          expect(p5, `« ${t.nom} » sur la scene (fond median ${luminanceRelative(fonds[Math.floor(fonds.length / 2)]).toFixed(3)})`).toBeGreaterThanOrEqual(4.5);
        }
      });
    });
  }
}
