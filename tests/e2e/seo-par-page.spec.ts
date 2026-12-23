import { test, expect } from "@playwright/test";

/**
 * CHAQUE PAGE SA CANONIQUE ET SA DESCRIPTION, ET LE BON TITRE A L'ACCUEIL
 * (23/12, issues #286 et #287). La canonique de /fr/services etait /fr : les
 * moteurs devaient ignorer la page. Les pages secondaires portaient toutes
 * la description de l'accueil. Le titre de l'accueil disait « Nahual .
 * studio de creation », un point que des lecteurs d'ecran lisent « point ».
 * Lecture du HTML servi, sans navigateur.
 */
async function lire(request: import("@playwright/test").APIRequestContext, route: string) {
  const html = await (await request.get(route)).text();
  const attr = (re: RegExp) => html.match(re)?.[1] ?? null;
  return {
    titre: attr(/<title>([^<]*)<\/title>/),
    canonique: attr(/<link rel="canonical" href="([^"]+)"/),
    description: attr(/<meta name="description" content="([^"]*)"/),
  };
}

test("le titre de l'accueil porte le point median, en trois langues", async ({ request }) => {
  for (const route of ["/fr", "/en", "/es"]) {
    const { titre } = await lire(request, route);
    expect.soft(titre, route).toMatch(/^Nahual · /);
  }
});

test("les pages secondaires ont leur canonique et leur description", async ({ request }) => {
  const accueil = await lire(request, "/fr");
  const vues = new Set<string>();
  for (const route of ["/fr/services", "/fr/projets", "/fr/contact", "/fr/memoire", "/en/services", "/es/servicios"]) {
    const p = await lire(request, route);
    expect.soft(p.canonique, `${route} : canonique`).toBe(`https://nahual.fr${route}`);
    expect.soft(p.description, `${route} : description propre`).not.toBe(accueil.description);
    if (p.description) vues.add(p.description);
  }
  expect.soft(vues.size, "six descriptions differentes").toBe(6);
});
