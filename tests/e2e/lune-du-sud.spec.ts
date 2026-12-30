import { devices, expect, test, type Page } from "@playwright/test";
import { composer, ratioDeContraste, parseCouleurCss } from "../../src/lib/contraste-wcag";

/**
 * LA LUNE DU SUD N'EST PLUS COUPEE PAR LA LIGNE DE SEUIL (29/12, #284 DA-12).
 * L'audit : « Sud 0 % (face nuit) : saut de luminosite a y = 178 px dans le
 * disque de la lune ». La ligne de tete des pages echo vivait sur une plaque
 * translucide a bord net ; a 1280 x 720 son bord passait au milieu de la
 * lune, et le jour la feuille de papier en cachait le haut. Mesure : au Sud
 * de nuit, la plaque n'apportait rien au contraste (14,9:1 avec, 14,4:1
 * sans) ; elle ne servait qu'aux ciels clairs (l'aube a l'Est, le couchant
 * a l'Ouest, 3,3 a 4,1:1 sans elle).
 *
 * Le meme geste que la legende du hero (#278) : plus de plaque, un voile
 * fondu de la couleur du panneau, qui ne vient que quand le ciel s'eclaire.
 * Sans la plaque, le contraste a montre le second defaut : a 9 deg, le haut
 * de la lune touchait la premiere ligne a 1280 x 720 (1,8:1 sur le disque).
 * Elle descend a 5 deg, entre les collines (lib/direction-light).
 * Oracles, au premier cadre apres le voile :
 * - au Sud, la lune est la meme avec ou sans la ligne (aucun voile sur elle) ;
 * - la ligne n'a pas de plaque (ni fond, ni image de fond) ;
 * - sur les quatre pages, la ligne tient 4,5:1 sur ce qui passe derriere
 *   elle (le texte masque, la capture lit la scene et le voile, 95 % des
 *   points comptes, comme premier-regard).
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _p;
void _d;
const PORTABLE = { ...BUREAU, viewport: { width: 1280, height: 720 } };

async function arriver(page: Page, chemin: string) {
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
  await page.goto(`${chemin}?shaders-prod&veille=off`);
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(2500);
}

type Disque = { x: number; y: number; r: number };

/** La lune a l'ecran : le plus grand disque bleute du ciel. */
const laLune = (page: Page) =>
  page.evaluate((): Disque | null => {
    type V3 = { x: number; y: number; z: number; clone: () => V3; add: (v: V3) => V3; project: (c: unknown) => V3; applyQuaternion: (q: unknown) => V3 };
    type Obj = { isSprite?: boolean; visible: boolean; parent: Obj | null; material?: { map?: unknown; opacity: number; color: { r: number; b: number } }; getWorldPosition: (v: V3) => V3; getWorldScale: (v: V3) => V3 };
    const st = (window as unknown as { __nahualR3f?: { scene: { traverse: (f: (o: Obj) => void) => void }; camera: { position: { constructor: new (x?: number, y?: number, z?: number) => V3 }; quaternion: unknown } } }).__nahualR3f;
    if (!st) return null;
    const V = st.camera.position.constructor;
    let lune: Disque | null = null;
    st.scene.traverse((o) => {
      // Bleutee la nuit, d'encre bleue le jour : jamais le soleil ni son halo.
      if (!o.isSprite || !o.material?.map || o.material.opacity < 0.5 || o.material.color.b < o.material.color.r) return;
      for (let p: Obj | null = o; p; p = p.parent) if (!p.visible) return;
      const w = o.getWorldPosition(new V());
      const s = w.clone().project(st.camera);
      if (s.z > 1 || Math.abs(s.x) > 1 || Math.abs(s.y) > 1) return;
      const echelle = o.getWorldScale(new V());
      const bord = w.clone().add(new V(echelle.x / 2, 0, 0).applyQuaternion(st.camera.quaternion)).project(st.camera);
      const d = { x: ((s.x + 1) / 2) * innerWidth, y: ((1 - s.y) / 2) * innerHeight, r: (Math.abs(bord.x - s.x) / 2) * innerWidth };
      if (d.r < 0.12 * innerHeight && (!lune || d.r > lune.r)) lune = d;
    });
    return lune;
  });

/** Les pixels d'une boite de l'ecran, en [r, g, b], un sur trois. */
async function pixels(page: Page, clip: { x: number; y: number; width: number; height: number }) {
  const png = await page.screenshot({ clip });
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const cv = document.createElement("canvas");
    cv.width = img.naturalWidth;
    cv.height = img.naturalHeight;
    const c2 = cv.getContext("2d")!;
    c2.drawImage(img, 0, 0);
    const { data } = c2.getImageData(0, 0, cv.width, cv.height);
    const out: { x: number; y: number; c: [number, number, number] }[] = [];
    for (let i = 0; i < data.length; i += 4 * 3) {
      const k = i / 4;
      out.push({ x: k % cv.width, y: Math.floor(k / cv.width), c: [data[i], data[i + 1], data[i + 2]] });
    }
    return out;
  }, png.toString("base64"));
}

const luminance = ([r, g, b]: [number, number, number]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

for (const face of ["dark", "light"] as const) {
  for (const [nom, appareil] of [["1280 x 720", PORTABLE], ["1440 x 900", { ...BUREAU, viewport: { width: 1440, height: 900 } }]] as const) {
    test.describe(`Sud, ${nom}, face ${face === "dark" ? "nuit" : "jour"}`, () => {
      test.use({ ...appareil, colorScheme: face });

      test("la ligne de seuil ne voile pas la lune", async ({ page }) => {
        test.setTimeout(150_000);
        await arriver(page, "/fr/projets");
        const lune = await laLune(page);
        expect(lune, "la lune est dans le cadre").not.toBeNull();
        const r = lune!.r * 0.85;
        const clip = { x: Math.round(lune!.x - r), y: Math.round(lune!.y - r), width: Math.round(2 * r), height: Math.round(2 * r) };
        const dans = (p: { x: number; y: number }) => Math.hypot(p.x - r, p.y - r) < r;
        const avec = (await pixels(page, clip)).filter(dans);
        await page.addStyleTag({ content: "[data-seuil-tete] { visibility: hidden !important; }" });
        await page.waitForTimeout(300);
        const sans = (await pixels(page, clip)).filter(dans);
        const ecarts = avec.map((p, i) => Math.abs(luminance(p.c) - luminance(sans[i].c))).sort((a, b) => a - b);
        const pire = ecarts[Math.floor(ecarts.length * 0.95)];
        expect(pire, `la ligne assombrit la lune (lune en ${Math.round(lune!.x)}, ${Math.round(lune!.y)}, rayon ${Math.round(lune!.r)})`).toBeLessThan(0.02);
      });
    });
  }
}

/** La boite du texte de la ligne visible (la face cachee est en display: none). */
const texteDeLaLigne = (page: Page) =>
  page.evaluate(() => {
    const el = document.querySelector("[data-seuil-tete]")!;
    const span = [...el.querySelectorAll("span")].find((s) => s.checkVisibility()) ?? el;
    const rg = document.createRange();
    rg.selectNodeContents(span);
    const rs = [...rg.getClientRects()].filter((q) => q.width > 0);
    const x = Math.min(...rs.map((q) => q.left));
    const y = Math.min(...rs.map((q) => q.top));
    const s = getComputedStyle(el);
    return { x: Math.max(0, x), y: Math.max(0, y), width: Math.max(...rs.map((q) => q.right)) - x, height: Math.max(...rs.map((q) => q.bottom)) - y, couleur: s.color, fond: s.backgroundColor, image: s.backgroundImage };
  });

const PAGES = [
  ["Est", "/fr/services"],
  ["Sud", "/fr/projets"],
  ["Ouest", "/fr/contact"],
  ["Nord", "/fr/memoire"],
] as const;

for (const [nom, appareil, face] of [
  ["1280 x 720", PORTABLE, "dark"],
  ["telephone", PIXEL_7, "dark"],
  ["1280 x 720", PORTABLE, "light"],
] as const) {
  test.describe(`la ligne de tete, ${nom}, face ${face === "dark" ? "nuit" : "jour"}`, () => {
    test.use({ ...appareil, colorScheme: face });
    for (const [direction, chemin] of PAGES) {
      test(`${direction} : sans plaque, elle se lit sur la scene`, async ({ page }) => {
        test.setTimeout(150_000);
        await arriver(page, chemin);
        const t = await texteDeLaLigne(page);
        expect(t.image, "pas d'image de fond").toBe("none");
        expect(parseCouleurCss(t.fond)[3], "pas de fond").toBe(0);
        await page.addStyleTag({ content: "[data-seuil-tete], [data-seuil-tete] * { color: transparent !important; text-shadow: none !important; }" });
        await page.waitForTimeout(300);
        const encre = parseCouleurCss(t.couleur);
        const ratios = (await pixels(page, t)).map((p) => ratioDeContraste(composer(encre, p.c), p.c)).sort((a, b) => a - b);
        const p5 = ratios[Math.floor(ratios.length * 0.05)];
        expect(p5, `la ligne de ${direction} sur la scene`).toBeGreaterThanOrEqual(4.5);
      });
    }
  });
}
