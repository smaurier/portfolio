# Xolotl, direction par direction (N2)

**État des lieux du 09/12/2026, relevé dans le code et dans les fichiers de
sources.** Ce document ne fixe pas le rôle de Xolotl : c'est le personnage
qu'on suit, son rôle s'écrit dans la voix de Sylvain (N2 lui revient dans
l'ancien backlog). Il pose ce qui existe, ce que les sources permettent, et
les questions à trancher, pour que l'écriture parte de faits.

## Ce qu'il fait aujourd'hui

| direction | page | Xolotl | où c'est décidé |
| --- | --- | --- | --- |
| Centre (jade) | Accueil | jamais | `lib/xolotl-spawn.ts` |
| Est (doré) | Services | jamais ; l'Est a sa propre étoile, Vénus du matin, d'où partent les dards de l'aube (toujours quand Vénus est réellement du matin, sinon une fois sur trois) | `xolotl-spawn.ts`, `frost-world.tsx` |
| Sud (turquoise) | Projets | jamais : le Sud a son propre passage, le xiuhcoatl (Sylvain, 04/09) | `xolotl-spawn.ts` |
| Ouest (cendre) | Contact | toujours quand Vénus est réellement l'étoile du soir, sinon une fois sur trois ; il ne part qu'une fois le soleil entré dans la terre ; l'étoile du soir s'allume dans les deux cas | `xolotl-spawn.ts`, `lib/venus.ts`, règle de Sylvain du 06/09 |
| Nord (obsidienne) | Mémoire | toujours : le Mictlan est son royaume | `xolotl-spawn.ts` (03/09) |

Le geste, partout le même (`xolotl-companion.tsx`) : il traverse la scène de
gauche à droite, en fond derrière le cerf, en ligne droite, 14 s de marche
entre deux fondus de 3 s ; 10 s après l'arrivée la première fois, 15 s
ensuite. Un loup low-poly (Quaternius, CC0) en obsidienne semi-transparente.
Un tirage par session et par direction.

Ce qui en reste dans le texte : « Xolotl est passé, et tu l'as vu. » quand il
a traversé en entier (classe `xolotl-witnessed` sur `body`, mémorisée) ;
« Ce chien ? Tu l'as vu passer ? Visite le Codex. » ; l'entrée
`codex.xolotl`, « le chien du crépuscule ».

Il n'apparaît jamais sous mouvement réduit (il n'est pas dans l'image fixe
d'AU8), ni en mode récit, ni pour un robot.

## Ce que les sources permettent

- **Vénus du soir, jumeau de Quetzalcoatl** : interprétation majoritaire
  (Milbrath), contestée (Sprajc, Taube). Le site la dit comme une lecture
  (`ouest-sources.md`, corrigé le 07/12).
- **Le chien qui fait traverser le fleuve** : Sahagún (Codex de Florence,
  III, f. 26r-26v) parle d'un chien jaune, sans le nommer. L'appeler Xolotl
  est notre lecture, et le texte public le dit (`nord-sources.md`).
- **Psychopompe** : attesté seulement en littérature secondaire.
- **L'œil perdu de Xolotl au centre de la Pierre du Soleil** : sans source,
  à ne pas reprendre tel quel (`centre-sources.md`).

## Questions pour Sylvain

1. Le personnage qu'on suit ne se montre que dans deux pages sur cinq, et
   jamais à l'accueil. Est-ce le rôle voulu (le chien qu'on mérite de voir),
   ou doit-il laisser une trace ailleurs (un pas, une ombre, un son) ?
2. Sous mouvement réduit, il disparaît du site. Faut-il une trace fixe
   (dans l'image fixe, ou dans l'amatl à venir) ?
3. Le geste est le même au Nord et à l'Ouest. Faut-il deux gestes : guider
   le soleil sous la terre à l'Ouest, faire traverser le fleuve au Nord ?
