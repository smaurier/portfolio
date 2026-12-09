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

for (const face of ["light", "dark"] as const) {
  test(`mouvement reduit, face ${face} : la scene montre le cerf, et ne bouge pas`, async ({ browser }) => {
    test.setTimeout(180_000);
    const ctx = await browser.newContext({ ...PIXEL_7, colorScheme: face, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/fr?shaders-prod&veille=off");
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
        // La boite du cerf a l'arrivee : bois et corps, sans son ombre au sol.
        const x0 = Math.round(canvas.width * 0.4), x1 = Math.round(canvas.width * 0.6);
        const y0 = Math.round(canvas.height * 0.4), y1 = Math.round(canvas.height * 0.56);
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
