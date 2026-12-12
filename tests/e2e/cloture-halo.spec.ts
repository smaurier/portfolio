import { devices, expect, test, type Page } from "@playwright/test";

/**
 * LE HALO DES CLOTURES TIENT SOUS CHAQUE LETTRE (12/12, PE-pan). Depuis E3
 * (09/12), le nom de la direction et le lien de la suite se posent sur
 * l'image sans carte, avec un halo de la couleur du panneau ; un halo large
 * compte comme le fond du texte (WCAG 1.4.3, Understanding). Mesure aux
 * pixels, la scene figee : le fond (halo compris) la ou chaque glyphe est
 * peint. Au telephone, en face jour, le point median « · » des titres
 * tombait a 3,3-3,95:1 sur toute sa surface, et « Nord » a 17 % sous le
 * seuil : un glyphe minuscule a un halo minuscule, le flou s'etale a partir
 * de peu de pixels. L'oracle : dans chaque mot, au plus 5 % des pixels de
 * lettre sous 4,5:1.
 */
const { defaultBrowserType: _db, ...PIXEL_7 } = devices["Pixel 7"];
test.use({ ...PIXEL_7 });

async function figer(page: Page, oui: boolean) {
  await page.evaluate((o) => {
    const racines = (window as unknown as { __racines?: { getState: () => { setFrameloop: (m: string) => void } }[] }).__racines ?? [];
    for (const r of racines) r.getState().setFrameloop(o ? "never" : "always");
  }, oui);
}

for (const [chemin, face] of [
  ["fr/memoire", "light"],
  ["fr/contact", "light"],
  ["fr/memoire", "dark"],
] as const) {
  test(`cloture de /${chemin}, face ${face} : chaque mot tient sous ses lettres`, async ({ page, context }) => {
    test.setTimeout(150_000);
    await page.addInitScript((f) => {
      try {
        localStorage.setItem("nahual-theme", f);
        localStorage.setItem("nahual-eco", "0");
      } catch {}
      const w = window as unknown as { __racines: unknown[]; __THREE_DEVTOOLS__: EventTarget };
      w.__racines = [];
      const dt = new EventTarget();
      dt.addEventListener("observe", (e) => {
        const o = (e as CustomEvent).detail as { isScene?: boolean; __r3f?: { root?: unknown } };
        if (!o?.isScene) return;
        const t = setInterval(() => {
          const r = o.__r3f?.root;
          if (r && !w.__racines.includes(r)) {
            w.__racines.push(r);
            clearInterval(t);
          }
        }, 200);
      });
      w.__THREE_DEVTOOLS__ = dt;
    }, face);
    await page.goto(`/${chemin}?veille=off`);
    await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 120_000 });
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const mots = page.locator('nav[class*="closure"] h2 > span');
    await expect(mots.first()).toBeVisible();
    await page.waitForTimeout(3000);
    await figer(page, true);
    await page.waitForTimeout(150);
    const rects = await mots.evaluateAll((els) =>
      els.map((el) => {
        const r = document.createRange();
        r.selectNodeContents(el);
        return { texte: (el.textContent ?? "").trim(), boites: [...r.getClientRects()].map((b) => ({ x: b.left, y: b.top, x2: b.right, y2: b.bottom })) };
      }),
    );
    const couleur = await mots.first().evaluate((el) => getComputedStyle(el).color);
    const avec = await page.screenshot({ scale: "css" });
    const style = await page.addStyleTag({ content: "*{color:transparent!important;-webkit-text-fill-color:transparent!important;transition:none!important}" });
    await page.waitForTimeout(150);
    const sans = await page.screenshot({ scale: "css" });
    await style.evaluate((n) => (n as Element).remove());
    await figer(page, false);
    const aide = await context.newPage();
    await aide.setContent("<canvas></canvas>");
    const mesures = await aide.evaluate(
      async ({ a, s, rects, couleur }) => {
        const lire = async (b64: string) => {
          const img = new Image();
          img.src = "data:image/png;base64," + b64;
          await img.decode();
          const c = document.querySelector("canvas") as HTMLCanvasElement;
          c.width = img.width;
          c.height = img.height;
          const cx = c.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;
          cx.drawImage(img, 0, 0);
          return { d: cx.getImageData(0, 0, img.width, img.height).data, w: img.width };
        };
        const A = await lire(a);
        const S = await lire(s);
        const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
        const L = (r: number, g: number, b: number) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
        const [tr, tg, tb] = (couleur.match(/[\d.]+/g) ?? []).map(Number);
        const lt = L(tr, tg, tb);
        return rects.map(({ texte, boites }) => {
          let lettres = 0;
          let sous = 0;
          for (const bx of boites)
            for (let y = Math.floor(bx.y); y < Math.ceil(bx.y2); y++)
              for (let x = Math.floor(bx.x); x < Math.ceil(bx.x2); x++) {
                const i = (y * A.w + x) * 4;
                if (Math.abs(A.d[i] - S.d[i]) + Math.abs(A.d[i + 1] - S.d[i + 1]) + Math.abs(A.d[i + 2] - S.d[i + 2]) <= 30) continue;
                lettres++;
                const lf = L(S.d[i], S.d[i + 1], S.d[i + 2]);
                if ((Math.max(lt, lf) + 0.05) / (Math.min(lt, lf) + 0.05) < 4.5) sous++;
              }
          return { texte, lettres, part: lettres ? sous / lettres : 0 };
        });
      },
      { a: avec.toString("base64"), s: sans.toString("base64"), rects, couleur },
    );
    await aide.close();
    const rapport = mesures.map((m) => `« ${m.texte} » ${(m.part * 100).toFixed(1)} % sous 4,5:1 (${m.lettres} px)`).join(" ; ");
    expect(mesures.every((m) => m.lettres > 0), `un mot sans pixel de lettre : ${rapport}`).toBe(true);
    expect(Math.max(...mesures.map((m) => m.part)), rapport).toBeLessThanOrEqual(0.05);
  });
}
