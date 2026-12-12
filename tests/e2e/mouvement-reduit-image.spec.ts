import { test, expect, devices } from "@playwright/test";

/**
 * L'IMAGE FIXE DU MOUVEMENT REDUIT (09/12, AU8, decide par Sylvain le 07/12 :
 * « une image fixe de la scene avec le cerf »).
 *
 * Constat du 07/12, revu le 09/12 : sous mouvement reduit, la scene est vide
 * dans les deux faces, ni cerf ni decor. La scene est pourtant montee (21
 * objets, le cerf compris) : le canvas tourne « a la demande » et cessait de
 * rendre avant qu'elle soit posee.
 *
 * Oracle : on lit le canvas de la scene lui-meme (le texte HTML pose
 * par-dessus n'y est pas), et l'on compte les pixels qui s'ecartent du fond
 * la ou se tient le cerf, au centre de l'image d'arrivee.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
void _p;

// Les cinq pages (10/12, DA-2) : le constat du 20/09 (« pose-au-repos.md ») disait
// l'Est et le Sud illisibles sous mouvement reduit.
for (const chemin of ["/fr", "/fr/services", "/fr/projets", "/fr/contact", "/fr/memoire"])
for (const face of ["light", "dark"] as const) {
  test(`mouvement reduit, ${chemin}, face ${face} : la scene montre le cerf, et ne bouge pas`, async ({ browser }) => {
    test.setTimeout(180_000);
    const ctx = await browser.newContext({ ...PIXEL_7, colorScheme: face, reducedMotion: "reduce" });
    // K4 (12/12) : sous mouvement reduit, l'accueil s'ouvre sur l'amatl (la
    // planche du Centre, gardee par amatl-accueil.spec). L'image fixe de la
    // scene reste celle de qui a choisi la scene : un choix memorise
    // l'emporte sur le mouvement reduit (couche-degradation.spec).
    if (chemin === "/fr") await ctx.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
    const page = await ctx.newPage();
    await page.goto(`${chemin}?shaders-prod&veille=off`);
    await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
    // La seance de composition (lib/rendu-fixe) dit quand l'image est posee.
    await page.waitForFunction(() => document.documentElement.getAttribute("data-rendu-fixe") === "pose", null, { timeout: 20_000 });
    await page.waitForTimeout(500);

    const lire = () =>
      page.evaluate(() => {
        const canvas = [...document.querySelectorAll("canvas")].sort((a, b) => b.width * b.height - a.width * a.height)[0];
        const c2 = document.createElement("canvas");
        c2.width = canvas.width;
        c2.height = canvas.height;
        const ctx2 = c2.getContext("2d")!;
        ctx2.drawImage(canvas, 0, 0);
        // La boite du cerf A L'ECRAN (10/12, DA-2) : ses pieds et sa tete (1,6
        // plus haut) projetes par la camera. Une boite fixe, calee sur le
        // Centre, ratait le cerf du Sud (plus bas : 53 a 64 % de la hauteur).
        // Les 70 % du haut : bois et corps, sans son ombre au sol.
        type V3 = { x: number; y: number; clone(): V3; add(v: V3): V3; project(c: unknown): V3 };
        type Noeud = { name: string; visible: boolean; parent: Noeud | null; position: { constructor: new (x?: number, y?: number, z?: number) => V3 }; getWorldPosition(v: V3): V3; traverse(f: (o: Noeud) => void): void };
        const r3f = (window as unknown as { __nahualR3f: { scene: Noeud; camera: unknown } }).__nahualR3f;
        const visible = (o: Noeud | null): boolean => !o || (o.visible && visible(o.parent));
        let cerf: Noeud | null = null;
        r3f.scene.traverse((o) => {
          if (!cerf && o.name === "Stag" && visible(o)) cerf = o;
        });
        const c = cerf as Noeud | null;
        const V = c?.position.constructor;
        const pied = c && V ? c.getWorldPosition(new V()) : null;
        const ecran = (v: V3 | null) => (v ? v.clone().project(r3f.camera) : null);
        const p = ecran(pied), t = pied && V ? ecran(pied.clone().add(new V(0, 1.6, 0))) : null;
        const px = (ndc: number, n: number) => Math.round(Math.min(n, Math.max(0, ((ndc + 1) / 2) * n)));
        const py = (ndc: number, n: number) => Math.round(Math.min(n, Math.max(0, ((1 - ndc) / 2) * n)));
        const x0 = p ? px(p.x - 0.18, canvas.width) : Math.round(canvas.width * 0.4), x1 = p ? px(p.x + 0.18, canvas.width) : Math.round(canvas.width * 0.6);
        const y0 = t ? py(t.y, canvas.height) : Math.round(canvas.height * 0.4);
        const y1 = t && p ? py(t.y + (p.y - t.y) * 0.7, canvas.height) : Math.round(canvas.height * 0.56);
        const { data } = ctx2.getImageData(x0, y0, x1 - x0, y1 - y0);
        // Le fond de la boite : la mediane des luminances ; un pixel compte
        // quand il s'en ecarte franchement (le cerf, ses bois, le mais).
        const lums: number[] = [];
        for (let i = 0; i < data.length; i += 4) lums.push(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]);
        const triees = [...lums].sort((a, b) => a - b);
        const fond = triees[Math.floor(triees.length / 2)];
        const ecart = lums.filter((l) => Math.abs(l - fond) > 28).length / lums.length;
        let somme = 0;
        for (let i = 0; i < data.length; i += 97) somme = (somme + data[i] * (i % 251)) % 1_000_003;
        return { ecart, empreinte: somme };
      });

    const avant = await lire();
    expect(avant.ecart, `face ${face} : le cerf se detache du fond (part de pixels ${avant.ecart.toFixed(3)})`).toBeGreaterThan(0.04);
    // Et c'est une image FIXE : deux secondes plus tard, rien n'a bouge.
    await page.waitForTimeout(2000);
    const apres = await lire();
    expect(apres.empreinte, "l'image ne bouge pas").toBe(avant.empreinte);
    await ctx.close();
  });
}
