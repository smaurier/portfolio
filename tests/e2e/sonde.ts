import { test, type Page } from "@playwright/test";

/**
 * LA PRECONDITION DE SONDE (N16, 22/12).
 *
 * Quelques mesures n'existent qu'avec la sonde (lib/sonde.ts) : ce que la
 * chauffe a compile (`__nahualChauffe`), les programmes nes en cours de
 * route (`__nahualTardifs`). La sonde est allumee sur le serveur de dev et
 * sur une construction faite avec `NEXT_PUBLIC_NAHUAL_SONDE=1`, jamais en
 * ligne. Sur une construction de production ordinaire, le test le dit et se
 * saute, au lieu de rougir sur une poignee absente sans rien mesurer.
 *
 * La scene elle-meme n'en a pas besoin : `__nahualR3f.scene` est posee en
 * production sous `?shaders-prod`. A appeler une fois `__nahualR3f` presente :
 * `__nahualScene`, le temoin de la sonde, nait dans le meme `onCreated`.
 */
export async function exigerLaSonde(page: Page): Promise<void> {
  const sonde = await page.evaluate(() => "__nahualScene" in window);
  test.skip(!sonde, "precondition : une construction avec la sonde (serveur de dev, ou NEXT_PUBLIC_NAHUAL_SONDE=1)");
}
