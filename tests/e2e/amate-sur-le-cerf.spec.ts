import { devices, expect, test } from "@playwright/test";

/**
 * LES BANDELETTES D'AMATE SONT DU PAPIER NOUE AU CERF (29/12, #284, DA-14).
 * Au Nord, elles se lisaient comme des piquets de bois plantes dans le corps.
 * Deux causes mesurees : les ancrages etaient decales DANS LE MONDE (0,05 a
 * 0,31 de la peau, deja au repos ; quand le cerf broute, une bande pendait
 * dans le vide devant lui) ; et une chaine dans un vent uniforme se fige en
 * droite (ecart a la corde : 0,3 a 2 % de sa longueur).
 *
 * L'oracle, a 0, 50 et 100 % du Nord : chaque bande part d'un point de la
 * peau (sommets skinnes du cerf, ou des bois) ; et sur une seconde, chacune
 * ondule (ecart a la corde d'au moins 4 % de sa longueur).
 */
test.use({ ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, colorScheme: "dark" });

const SUR_LA_PEAU = 0.02;
const ONDULE = 0.04;

test("au Nord, chaque bande d'amate part de la peau du cerf et ondule", async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
  await page.goto("/fr/memoire?shaders-prod&veille=off");
  for (let i = 0; i < 160; i++) {
    if ((await page.evaluate(() => document.documentElement.getAttribute("data-foyer"))) === "done") break;
    const porte = page.getByRole("button", { name: /^Entrer en silence|^Entrer$/ }).first();
    if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(400);
  }
  await page.waitForTimeout(2500);
  let fait = 0;
  for (const cible of [0, 0.5, 1]) {
    for (let k = 1; k <= 8; k++) {
      const f = fait + ((cible - fait) * k) / 8;
      await page.evaluate((f) => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f), f);
      await page.waitForTimeout(200);
    }
    fait = cible;
    await page.waitForTimeout(3000);
    const releve = await page.evaluate(async () => {
      type V3 = { x: number; y: number; z: number; clone(): V3; sub(o: V3): V3; length(): number; dot(o: V3): number; multiplyScalar(k: number): V3; distanceTo(o: V3): number; fromBufferAttribute(a: unknown, i: number): V3 };
      type O = { name: string; visible: boolean; parent: O | null; isMesh?: boolean; isSkinnedMesh?: boolean; geometry: { attributes: { position: { count: number; getX(i: number): number; getY(i: number): number; getZ(i: number): number } } }; material: { map?: { isDataTexture?: boolean } }; localToWorld(v: V3): V3; getVertexPosition(i: number, v: V3): V3 };
      const { scene } = (window as unknown as { __nahualR3f: { scene: O & { traverse(f: (o: O) => void): void; position: { constructor: new (x?: number, y?: number, z?: number) => V3 } } } }).__nahualR3f;
      const V = scene.position.constructor;
      const peau: V3[] = [];
      const v = new V();
      scene.traverse((o) => {
        if (o.isSkinnedMesh && /^Stag_\d$/.test(o.name)) {
          for (let i = 0; i < o.geometry.attributes.position.count; i++) {
            o.getVertexPosition(i, v);
            o.localToWorld(v);
            if (v.y > -5) peau.push(v.clone());
          }
        } else if (o.isMesh && o.name === "Stag_Horns") {
          for (let i = 0; i < o.geometry.attributes.position.count; i++) {
            v.fromBufferAttribute(o.geometry.attributes.position, i);
            o.localToWorld(v);
            if (v.y > -5) peau.push(v.clone());
          }
        }
      });
      // Les rubans d'amate : 9 points, 2 sommets par point, papier cuit en DataTexture.
      const rubans: O[] = [];
      scene.traverse((o) => {
        if (o.isMesh && o.geometry?.attributes?.position?.count === 18 && o.material?.map?.isDataTexture && o.parent?.visible) rubans.push(o);
      });
      const milieu = (o: O, k: number) => {
        const p = o.geometry.attributes.position;
        return new V((p.getX(2 * k) + p.getX(2 * k + 1)) / 2, (p.getY(2 * k) + p.getY(2 * k + 1)) / 2, (p.getZ(2 * k) + p.getZ(2 * k + 1)) / 2);
      };
      const courbure = (o: O) => {
        const a = milieu(o, 0);
        const ab = milieu(o, 8).sub(a);
        const l = ab.length();
        let pire = 0;
        for (let k = 1; k < 8; k++) {
          const am = milieu(o, k).sub(a);
          pire = Math.max(pire, am.sub(ab.clone().multiplyScalar(am.dot(ab) / (l * l))).length());
        }
        return pire / l;
      };
      const distances = rubans.map((o) => {
        const a = milieu(o, 0);
        let d = Infinity;
        for (const s of peau) d = Math.min(d, s.distanceTo(a));
        return d;
      });
      const ondule = rubans.map(() => 0);
      for (let f = 0; f < 30; f++) {
        await new Promise((r) => requestAnimationFrame(() => r(null)));
        rubans.forEach((o, i) => (ondule[i] = Math.max(ondule[i], courbure(o))));
      }
      return { n: rubans.length, distances, ondule };
    });
    const ou = `a ${cible * 100} % du Nord`;
    expect(releve.n, `${ou} : sept bandes`).toBe(7);
    for (const [i, d] of releve.distances.entries()) expect(d, `${ou}, bande ${i} : son ancrage est a ${d.toFixed(3)} de la peau`).toBeLessThan(SUR_LA_PEAU);
    for (const [i, c] of releve.ondule.entries()) expect(c, `${ou}, bande ${i} : ecart a la corde ${(c * 100).toFixed(1)} %`).toBeGreaterThan(ONDULE);
  }
});
