import { defilerDansLArc } from "./arc";
import { test, expect, type Page } from "@playwright/test";

/**
 * LE GESTE DU MYTHE A LIEU A CHAQUE VISITE (09/09).
 *
 * Au Sud, au climax du midi, le serpent de feu pique sur la Piedra et
 * embrase l'anneau des deux xiuhcoatl graves. Le code le promet
 * explicitement a chaque visite : « si le serpent n'etait pas la (tirage 1/3
 * du vol errant), il surgit du lointain pour la charge ». Mesure du 09/09 :
 * trois visites normales, ZERO serpent dans le graphe, y compris 4,5 s apres
 * le franchissement du seuil. La branche du surgissement etait inatteignable,
 * derriere une garde placee au-dessus d'elle.
 *
 * Ce test verrouille toute la chaine, sans forcer la presence :
 * declenchement par le ciel, surgissement, charge, impact, gerbe de feu.
 *
 * `?scene=1` masque le texte. N16 (22/12) : la scene se lit par
 * `window.__nahualR3f`, posee en production sous `?shaders-prod` (le store
 * `window.__nahualXiuhcoatl` l'est toujours, meme motif que `__nahualFrost`) ;
 * le test tourne donc aussi sur une construction de production.
 */

type Snap = {
  at: boolean;
  hit: boolean;
  fire: number;
  stiffen: number;
  gate: number;
};

async function snap(page: Page): Promise<Snap> {
  return page.evaluate(() => {
    const s = (window as unknown as { __nahualXiuhcoatl?: Record<string, never> }).__nahualXiuhcoatl as
      | { strikeAt: number; strikeHit: number; heatGate: number; strike: { fire: number; stiffen: number } }
      | undefined;
    return {
      at: (s?.strikeAt ?? -1) >= 0,
      hit: (s?.strikeHit ?? -1) >= 0,
      fire: s?.strike.fire ?? 0,
      stiffen: s?.strike.stiffen ?? 0,
      gate: s?.heatGate ?? 0,
    };
  });
}

test.describe("la frappe du xiuhcoatl", () => {
  test.describe.configure({ timeout: 180_000 });

  test("sans forcer sa presence, le serpent vient, frappe, et le feu part", async ({ page }) => {
    await page.goto("/fr/projets?scene=1&shaders-prod");
    await page.waitForFunction(
      () => !!(window as unknown as { __nahualR3f?: unknown }).__nahualR3f,
      null,
      { timeout: 60_000 },
    );
    await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, {
      timeout: 60_000,
    });
    await page.waitForTimeout(4000);

    const before = await snap(page);
    expect(before.at, "aucune frappe avant d'avoir scrolle").toBe(false);
    expect(before.hit, "aucun impact avant d'avoir scrolle").toBe(false);

    // Un enregistreur de MAXIMUM dans la page. La fenetre ou la gerbe
    // depasse 0,8 ne dure que ~170 ms (montee 0,05 s, decroissance 0,72 s) :
    // un sondage image par image peut l'enjamber sur une machine chargee, et
    // le test devenait instable. On veut savoir si le pic a EU LIEU, pas
    // s'il avait lieu a l'instant ou l'on regardait.
    await page.evaluate(() => {
      const w = window as unknown as {
        __peak?: { fire: number; stiffen: number; gate: number };
        __nahualXiuhcoatl?: { heatGate: number; strike: { fire: number; stiffen: number } };
      };
      w.__peak = { fire: 0, stiffen: 0, gate: 0 };
      const tick = () => {
        const s = w.__nahualXiuhcoatl;
        const p = w.__peak;
        if (s && p) {
          p.fire = Math.max(p.fire, s.strike.fire);
          p.stiffen = Math.max(p.stiffen, s.strike.stiffen);
          p.gate = Math.max(p.gate, s.heatGate);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

    // 80 % DE L'ARC : au-dela du seuil du climax (0,7), le ciel arme la
    // charge. C'etait « 1,6 fenetre » jusqu'au 20/09 -- sur Projets, dont
    // l'arc fait desormais 7,1 fenetres, 1,6 n'en represente plus que 22 %
    // et la frappe ne partait pas. Ce test passait rouge de lui-meme.
    await defilerDansLArc(page, 0.8);

    await page.waitForFunction(() => {
      const s = (window as unknown as { __nahualXiuhcoatl?: { strikeAt: number } }).__nahualXiuhcoatl;
      return (s?.strikeAt ?? -1) >= 0;
    }, null, { timeout: 20_000 });

    // LE POINT DU TEST : meme quand le tirage n'a pas mis le serpent dans le
    // ciel, il doit surgir pour la charge.
    //
    // L'oracle est `presence` dans le store, et non la presence de l'objet
    // dans le graphe : le groupe est TOUJOURS monte, avec `visible={false}`,
    // donc le chercher dans le graphe ne prouve rien. `presence` est le fondu
    // d'arrivee ecrit par le composant : il ne monte que s'il est vraiment la
    // et vraiment montre.
    await page.waitForFunction(() => {
      const s = (window as unknown as { __nahualXiuhcoatl?: { presence: number } }).__nahualXiuhcoatl;
      return (s?.presence ?? 0) > 0.05;
    }, null, { timeout: 20_000 });

    // L'impact, puis la gerbe : l'enveloppe ne doit pas etre enjambee par une
    // saccade (cf `advanceStrike`, lib/strike-sequence).
    await page.waitForFunction(() => {
      const s = (window as unknown as { __nahualXiuhcoatl?: { strikeHit: number } }).__nahualXiuhcoatl;
      return (s?.strikeHit ?? -1) >= 0;
    }, null, { timeout: 30_000 });

    // La sequence complete dure ~3,1 s apres l'impact ; on laisse passer.
    await page.waitForTimeout(4000);

    const peak = await page.evaluate(
      () => (window as unknown as { __peak: { fire: number; stiffen: number; gate: number } }).__peak,
    );
    const presence = await page.evaluate(
      () => (window as unknown as { __nahualXiuhcoatl: { presence: number } }).__nahualXiuhcoatl.presence,
    );
    expect(presence, "le serpent est visible dans la scene").toBeGreaterThan(0.05);
    // Avant le correctif du 09/09, la gerbe culminait a 0,03 sur 1 : toute
    // l'enveloppe etait consommee dans l'image ou l'horloge sautait.
    expect(peak.fire, "la gerbe de feu a atteint son pic").toBeGreaterThan(0.8);
    // Le raidissement du serpent ANNONCE le coup : sans lui, le geste arrive
    // sans prevenir. Il ne se voyait jamais avant le correctif.
    expect(peak.stiffen, "le serpent s'est raidi avant de frapper").toBeGreaterThan(0.8);
    // La porte de chaleur ne s'ouvre qu'apres l'impact.
    expect(peak.gate, "l'air tremble apres l'impact").toBeGreaterThan(0.9);
  });

  test("la frappe attend que le lecteur ait passe tout le texte (N10)", async ({ page }) => {
    // N10, 14/12 : Sylvain, « il va falloir travailler le moment de la
    // frappe, c'est pas net ». La bande d'images du jour : la frappe partait
    // au seuil du midi, en pleine lecture, et la colonne s'effacait sous les
    // yeux du lecteur. Par le lien « Radar » du sommaire, on avait a peine le
    // temps de lire le titre de la carte. Desormais la frappe attend le
    // silence de la fin de page, ou il n'y a plus de texte a enlever.
    // Sans `scene=1`, qui masque le texte : ici c'est le texte qu'on regarde.
    // `veille=off` : le test reste longtemps sans geste. `data-foyer` : le
    // contenu n'entre dans l'arbre d'accessibilite qu'une fois le voile leve.
    await page.goto("/fr/projets?veille=off");
    await page.waitForFunction(() => document.documentElement.dataset.foyer === "done", null, {
      timeout: 120_000,
    });
    await page.waitForTimeout(2500);

    // L'instant ou la frappe part, et ou sont alors la colonne et le chant :
    // enregistre dans la page, a l'image pres, pour ne pas dependre du sondage.
    type StrikeStart = { columnBottom: number; chantBottom: number; bannerBottom: number };
    await page.evaluate(() => {
      const w = window as unknown as {
        __strikeStart?: StrikeStart | null;
        __nahualXiuhcoatl?: { strikeAt: number };
      };
      w.__strikeStart = null;
      const tick = () => {
        if (!w.__strikeStart && (w.__nahualXiuhcoatl?.strikeAt ?? -1) >= 0) {
          w.__strikeStart = {
            columnBottom: document.querySelector(".contentPage")?.getBoundingClientRect().bottom ?? 0,
            chantBottom: document.querySelector(".chantEcho")?.getBoundingClientRect().bottom ?? 0,
            bannerBottom: document.querySelector("header")?.getBoundingClientRect().bottom ?? 0,
          };
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    const strikeStart = () =>
      page.evaluate(() => (window as unknown as { __strikeStart: StrikeStart | null }).__strikeStart);

    // Le sommaire mene au Radar, au-dela du seuil du midi : sa carte est a l'ecran.
    await page.getByRole("navigation", { name: "Les quatre projets" }).getByRole("link", { name: /Radar/ }).click();
    await page.waitForTimeout(6000);
    expect(await strikeStart(), "aucune frappe tant que la carte du Radar est a l'ecran").toBeNull();

    // L'ecran de silence entre la colonne et le chant (DA-5) : le chant n'est
    // pas encore lu, la frappe ne doit pas lui passer devant.
    await page.evaluate(() => {
      const column = document.querySelector(".contentPage")!.getBoundingClientRect();
      const banner = document.querySelector("header")!.getBoundingClientRect().bottom;
      window.scrollTo({ top: window.scrollY + column.bottom - banner + 24, behavior: "instant" });
    });
    await page.waitForTimeout(6000);
    expect(await strikeStart(), "aucune frappe avant que le chant soit passe").toBeNull();

    // Le lecteur va au bout : tout le texte est derriere lui, le serpent frappe.
    await defilerDansLArc(page, 1);
    await page.waitForFunction(
      () => (window as unknown as { __strikeStart: unknown }).__strikeStart !== null,
      null,
      { timeout: 20_000 },
    );
    const start = await strikeStart();
    expect(start, "la frappe part").not.toBeNull();
    const textBehind = start !== null && start.columnBottom <= start.bannerBottom && start.chantBottom <= start.bannerBottom;
    expect(textBehind, `la colonne et le chant sont passes quand la frappe part (${JSON.stringify(start)})`).toBe(true);
  });

  test("en scene seule, le texte est deja tu : la frappe part au midi (N10)", async ({ page }) => {
    // `scene=1` masque le texte mais garde la hauteur de la page (le scroll
    // pilote l'arc) : la colonne est toujours la, invisible. Il n'y a rien a
    // attendre, la frappe ne doit pas etre repoussee a la fin de page.
    await page.goto("/fr/projets?scene=1&veille=off");
    await page.waitForFunction(() => document.documentElement.dataset.foyer === "done", null, {
      timeout: 120_000,
    });
    await page.waitForTimeout(2500);
    await defilerDansLArc(page, 0.6);
    await page.waitForFunction(
      () => ((window as unknown as { __nahualXiuhcoatl?: { strikeAt: number } }).__nahualXiuhcoatl?.strikeAt ?? -1) >= 0,
      null,
      { timeout: 15_000 },
    );
  });

  test("le contenu s'ecarte pendant la frappe, puis revient", async ({ page }) => {
    // Mesure du 09/09 : au point de scroll ou la frappe se declenche, les
    // cartes de projets couvraient TOUT le centre de l'ecran. Le geste le
    // plus spectaculaire du site se jouait derriere un mur de texte opaque.
    await page.goto("/fr/projets?scene=1");
    await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, {
      timeout: 60_000,
    });
    await page.waitForTimeout(4000);

    // On enregistre l'opacite MINIMALE atteinte par le contenu, pour la meme
    // raison que le pic du feu : la fenetre est courte et un sondage peut
    // l'enjamber.
    await page.evaluate(() => {
      const w = window as unknown as { __minOpacity?: number };
      w.__minOpacity = 1;
      const tick = () => {
        const el = document.querySelector(".contentPage") ?? document.querySelector("[class*='contentPage']");
        if (el) {
          const o = Number(getComputedStyle(el).opacity || "1");
          w.__minOpacity = Math.min(w.__minOpacity ?? 1, o);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

    await defilerDansLArc(page, 0.8);
    await page.waitForFunction(() => document.documentElement.dataset.strike === "1", null, {
      timeout: 30_000,
    });

    // La frappe finit, et le contenu doit revenir : sinon on aurait echange
    // un defaut contre un pire, du texte disparu pour de bon.
    await page.waitForFunction(() => document.documentElement.dataset.strike === undefined, null, {
      timeout: 30_000,
    });
    await page.waitForTimeout(900);

    const min = await page.evaluate(() => (window as unknown as { __minOpacity: number }).__minOpacity);
    expect(min, "le contenu s'est bien efface pendant la frappe").toBeLessThan(0.3);

    const back = await page.evaluate(() => {
      const el = document.querySelector(".contentPage") ?? document.querySelector("[class*='contentPage']");
      return el ? Number(getComputedStyle(el).opacity || "1") : -1;
    });
    expect(back, "le contenu est revenu apres la frappe").toBeGreaterThan(0.9);
  });
});
