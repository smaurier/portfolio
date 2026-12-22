import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright config (30/08). Tests E2E cibles sur le voile de chargement
 * PiedraSkeleton + LoadingSync : verrouillent le fix "je vois encore le
 * html avant" (retour Sylvain 30/08). Baseline sur laquelle etendre les
 * tests a11y RGAA + visual regression plus tard.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  timeout: 60_000,
  reporter: "list",
  use: {
    // E2E_BASE_URL (09/12) : rejouer un test contre une construction de
    // production (next start, ou le site en ligne). L'ordre des feuilles de
    // style y differe du serveur de developpement : le calque des etincelles
    // volantes captait le pointeur en production seulement.
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    trace: "on-first-retry",
    /**
     * ANGLE sur d3d11 (08/09). Sans ces drapeaux, Chromium sous Windows
     * rend la scene en LOGICIEL : l'image s'affiche quand meme, mais a
     * quelques images par seconde. Or presque toutes nos transitions sont
     * pilotees par image et non par horloge (le motif
     * `blend += (cible - blend) * 0.06` de useFrame), donc un fondu qui
     * prend une seconde a l'ecran prend une minute dans ce contexte, et
     * tout test qui attend un etat stable expire. Meme reglage que les
     * scripts de capture de .scratch.
     */
    /**
     * ⚠️ WINDOWS SEULEMENT (04/11/2026). `d3d11` est l'implementation
     * Direct3D d'ANGLE : elle n'existe pas ailleurs. Sur une machine
     * d'integration continue (Linux, sans carte graphique), ces drapeaux
     * demandent un backend absent ; on laisse alors Chromium choisir, ce
     * qui donne SwiftShader en logiciel. La scene y est lente mais elle
     * monte, ce qui suffit a une fumee. La barre de performance, elle,
     * garde `d3d11` en dur : elle ne mesure rien qui vaille sans GPU, et
     * ne tourne donc que sur la tour.
     */
    launchOptions: {
      args: process.platform === "win32" ? ["--use-angle=d3d11", "--use-gl=angle", "--ignore-gpu-blocklist"] : [],
    },
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] }, testIgnore: /webkit-fumee\.spec\.ts/ },
    /* LE MOTEUR DE SAFARI (15/09). La suite ne declarait qu'un navigateur, et
       le site n'avait jamais tourne sous WebKit. Un seul fichier y tourne,
       une fumee : la suite par defaut garde sa duree, et la panne grossiere
       ne peut plus passer inapercue. A lancer avec
       `npx playwright test --project=webkit`. */
    { name: "webkit", use: { ...devices["iPhone 14"] }, testMatch: /webkit-fumee\.spec\.ts/ },
  ],
  // N16 (22/12) : contre une construction de production (E2E_BASE_URL), aucun
  // serveur de dev. Il demarrait quand meme sur le port 3000 et compilait a cote
  // de la suite, sur la meme machine, pour une adresse que personne ne lisait.
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: "pnpm run dev",
        url: "http://localhost:3000",
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
