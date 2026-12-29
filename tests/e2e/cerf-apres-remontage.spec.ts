import { test, expect, devices } from "@playwright/test";

/**
 * LE CERF REVIENT QUAND LA SCENE SE REMONTE (22/12).
 *
 * Sylvain : « j'ai change a amate, et change les langues pour prendre fr.
 * Mais du coup le cerf n'est pas revenu ». Reproduit en prod
 * (`Downloads/nahual-cerf-2212`) : tout remontage du canvas (la planche puis
 * la scene, ou un changement de langue, qui remonte la mise en page
 * racine) perdait le cerf. Ses six maillages etaient la, visibles, hors de
 * la couche froide ; mais leur programme ne se liait plus : « Fragment
 * shader is not compiled », puis « 'uGlass' : redefinition ». Les
 * materiaux du cerf vivent dans le cache de useGLTF et survivent au canvas ;
 * FrostPatch, garde par un `useRef`, reposait le verre a chaque montage.
 *
 * L'oracle : la planche, puis la scene ; chaque maillage du cerf a un
 * programme LIE dans le nouveau contexte.
 */
test.use({ ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, colorScheme: "dark" });

type EtatCerf = { maillages: number; prets: number; lies: number; journal: string };

test("la planche puis la scene : le cerf a des programmes lies", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto("/fr?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  const truelle = page.getByRole("radiogroup", { name: "Couche du site" }).getByRole("radio", { checked: true });
  await truelle.focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForSelector("[data-amatl]", { timeout: 20_000 });
  await page.waitForTimeout(1500);
  await truelle.focus();
  await page.keyboard.press("ArrowLeft");
  await page.waitForSelector("[data-direction] canvas", { timeout: 20_000 });

  const lire = () =>
    page.evaluate((): EtatCerf => {
      type Mat = object;
      type Objet = { name?: string; isMesh?: boolean; material?: Mat | Mat[]; parent: Objet | null; traverse: (f: (o: Objet) => void) => void };
      type Gl = WebGL2RenderingContext;
      const st = (window as unknown as { __nahualR3f?: { scene: Objet; gl: { getContext: () => Gl; properties: { get: (m: Mat) => { currentProgram?: { program: WebGLProgram } } } } } }).__nahualR3f;
      const r: EtatCerf = { maillages: 0, prets: 0, lies: 0, journal: "" };
      if (!st) return r;
      const gl = st.gl.getContext();
      st.scene.traverse((o) => {
        if (!o.isMesh) return;
        let cerf = false;
        for (let p: Objet | null = o; p; p = p.parent) if (/^stag/i.test(p.name ?? "")) cerf = true;
        if (!cerf) return;
        r.maillages += 1;
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        const prog = m ? st.gl.properties.get(m).currentProgram : undefined;
        if (!prog) return;
        r.prets += 1;
        if (gl.getProgramParameter(prog.program, gl.LINK_STATUS)) r.lies += 1;
        else r.journal ||= String(gl.getProgramInfoLog(prog.program) ?? "").slice(0, 200);
      });
      return r;
    });

  // Le temps que la nouvelle scene charge, chauffe et dessine le cerf.
  await expect.poll(async () => (await lire()).prets, { message: "programmes du cerf crees dans le nouveau contexte", timeout: 60_000 }).toBeGreaterThan(0);
  await page.waitForTimeout(2000);
  const etat = await lire();
  expect(etat.maillages, "maillages du cerf dans la scene").toBeGreaterThan(0);
  expect(etat, "chaque programme du cerf est lie (sinon : le journal du compilateur)").toMatchObject({ lies: etat.prets, journal: "" });
});
