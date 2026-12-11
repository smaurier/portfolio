# Le cahier de dessin de l'amatl (K4)

*10/12/2026. Suite de `amatl-bible.md`. Le premier essai du cerf avait la
technique d'un codex (trait, aplats, papier, profil) mais pas son dessin : il
faisait livre pour enfants. Ce cahier dit ce qu'il faut dessiner, et donne
les consignes prêtes à coller dans un générateur d'images. Sylvain explore et
choisit ; les dessins retenus sont remis au propre en vectoriel, découpés en
pièces, et branchés sur la mécanique de l'essai.*

## 1. Ce qui fait le style, d'après les sources

Les codex du groupe Borgia (Borgia, Fejérváry-Mayer, Vaticanus B), auxquels
le site se réfère déjà :

- **des formes cernées, des aplats** : la couleur est posée dans le trait,
  sans modelé ni ombre, avec peu de fond ;
- **le profil** : les figures sont de profil, jusqu'aux pieds ;
- **des figures qui épousent leur cadre** ;
- **la peau de cerf rendue par de petites hachures** (une notation de la
  matière, qu'on prend pour le pelage de notre cerf).

*À vérifier avant de l'affirmer* : la façon de dessiner l'œil (une tête de
profil avec un œil vu de face). C'est un choix de dessin tant qu'une source ne
le confirme pas (Boone, ou le commentaire d'un fac-similé du groupe Borgia).

Ce que nous ajoutons, et disons comme notre choix : des proportions trapues
et géométriques plutôt que naturalistes, un trait d'épaisseur constante,
la palette du site.

## 2. Ce qu'on ne dessine pas

- **Aucun dieu, aucune figure sacrée recopiée.**
- **Pas le signe du jour *Mazatl*** : dans les codex, le cerf est souvent une
  tête à bois seule ; c'est un signe du calendrier rituel, on ne le reprend
  pas. Notre cerf est entier, et c'est un personnage, pas un signe.
- **Pas de dégradé, pas d'ombre, pas de 3D, pas de rendu « dessin animé
  américain »** (yeux de faon, courbes molles).
- Les Cihuateteo jamais dramatisées (règle du site).

## 3. Le cerf (le premier)

**La fiche du personnage** : de profil, tourné vers la droite, entier, debout
sur une ligne de sol. Un cerf adulte, des bois à plusieurs andouillers.

**Les pièces** (chacune doit se lire seule, pour être découpée) : le corps ;
le cou et la tête ; l'oreille ; les bois ; chaque patte en deux segments
(cuisse, canon) et son sabot ; la queue.

**Les poses** (pour juger, pas pour animer : l'animation se fait ensuite) :
debout tête haute ; tête baissée qui broute ; un pas de marche.

**Les couleurs** : l'ocre et le brun pour le corps, le crème pour le ventre et
la queue, le blanc d'os pour les bois, le noir pour le trait et les sabots ;
le pelage en petites hachures noires, pas en taches.

### Les consignes à coller (en anglais, la langue que les générateurs suivent le mieux)

**La consigne de base**

```
A full-body adult deer in strict profile facing right, standing on a ground line,
drawn in the pictorial style of pre-Hispanic Mexican codices (Borgia group):
bold uniform black outlines of constant width, flat opaque colors with no shading
and no gradients, geometric and stocky proportions, legs in clear segments,
hooves as solid black wedges, antlers with several tines in bone white,
hide texture rendered as small black hash marks, ochre and brown body,
cream belly. Plain off-white background, no scenery, no text.
Clean vector-like illustration, every body part clearly separated by outlines.
```

**Les variantes de pose** (ajouter à la fin de la consigne de base)

```
Pose: head raised, alert, looking ahead.
```
```
Pose: head lowered to the ground, grazing.
```
```
Pose: mid-stride walking, one front leg lifted.
```

**La planche de pièces** (utile pour le découpage ; à essayer après le choix
d'un cerf)

```
Same deer as a paper cutout puppet sheet: the body, the neck with head, the ear,
the antlers, each leg in two segments, the hooves and the tail drawn as separate
pieces laid out side by side with space between them, same style, same colors,
plain background.
```

**Ce qu'on refuse** (si le générateur accepte une consigne négative)

```
no gods, no deities, no calendar glyphs, no day signs, no headdress, no human
figure, no shading, no gradient, no 3D, no photorealism, no cartoon fawn eyes,
no Disney style, no text, no watermark
```

### Ce que Sylvain fait, ce que je fais

1. Sylvain lance huit à douze variantes avec la consigne de base, garde deux
   ou trois cerfs, et les dépose dans `Downloads/nahual-e1-e2/amatl-dessins/`.
2. Je les remets au propre en vectoriel (des aplats cernés se vectorisent bien)
   et je les anime pose à pose (section 5). Le découpage en pièces ne sert
   plus qu'à alléger.
3. On juge à l'œil, sur le défilement, dans les deux faces.

## 4. Ensuite : que tout s'anime

L'histoire défile et tout se met en mouvement, pas seulement le cerf. Pour le
Centre (d'après sa description de scène) : le maïs qui pousse autour du cerf,
le disque de pierre gravé qui se trace, les braises du foyer, les quatre
chemins de couleur qui s'ouvrent. Puis une planche par direction, chacune avec
ses personnages : Xolotl le chien (l'Ouest et le Nord), les colibris (le Sud),
le soleil qui se lève sur la glace (l'Est). Chaque nouveau personnage passe par
le même cahier : fiche, pièces, consignes, choix, mise au propre.

## 5. La voie retenue (10/12)

**Le générateur : Gemini, gratuit.** Recraft (vectoriel natif) est payant, et
son offre gratuite interdit l'usage commercial. Gemini garde le même
personnage d'une image à l'autre : on part d'un cerf, puis on demande ses
autres poses dans la même conversation. C'est ce qui rend l'animation possible.

**Le cerf retenu** : celui aux pattes à anneaux, en cinq poses (debout, tête
levée vers le ciel, patte avant levée, grand pas, broute), rangées hors du
dépôt dans `Downloads/nahual-e1-e2/amatl-dessins/`. Gemini n'a pas de champ
négatif : la consigne de base et les refus vont ensemble, précédés de
`Create an image:`. Les poses se demandent ainsi :

```
Same deer, same style, head lowered to the ground, grazing.
```
```
Same deer, same style, mid-stride walking, one front leg lifted.
```
```
Same deer, same style, walking, the other front leg lifted, hind legs in the opposite position.
```
```
Same deer, same style, neck stretched upward, head raised very high, muzzle pointing to the sky, listening.
```

Une consigne timide donne un geste timide : « head raised high » n'a levé la
tête que d'un cran, il a fallu le cou tendu et le museau vers le ciel.

**La mise au propre** : vtracer (libre). Le fond crème part par zones : une
zone crème est du fond si elle touche le bord de l'image, ou si elle fait au
moins 2 500 px (les poches entre les pattes, fermées par la bande de sol).
Un retrait par la seule couleur trouait les bois, d'un blanc d'os presque
crème, et la face nuit le montrait. Réglages : `stacked`, `spline`,
`filter_speckle` 6, `color_precision` 5, `layer_difference` 28,
`path_precision` 1. Environ 60 Ko par pose, brut.

**L'animation : pose à pose au défilement**, comme un dessin animé à l'image
par image. Chaque chapitre a sa pose ; la marche est un cycle de quatre
dessins (patte levée, debout, grand pas, debout) pendant que le cerf avance.
Sous mouvement réduit, il reste debout. Essai :
`Downloads/nahual-e1-e2/amatl-essai/poses.html`. Sylvain : « J'aime beaucoup
déjà ».

**Le poids** : cinq poses font 70 Ko compressés, au-dessus des 50 Ko de la
bible. Essayé le 10/12 : Gemini garde le corps au pixel près d'une pose à
l'autre, mais une pièce posée sur un corps troué, en vectoriel, laisse des
coutures visibles de près, même en alignant les couleurs ; ramener tout le
dessin à une palette de 13 couleurs est pire (pattes rouges, escaliers). La
piste qui reste : couper les pièces le long des traits noirs, où une couture se
cache. Chantier à part.

**Ce qui reste** : le dessin est plus naturaliste que codex (un œil à
sourcil, un museau modelé) ; on le poussera avec une consigne du type
`make it more like a pre-Hispanic codex: more geometric and stocky, simpler
almond eye without eyebrow, flatter muzzle`. En face nuit, le trait noir se
perd sur le violet : le cerf se lit par ses couleurs.

**Les conditions de Google** (conditions d'utilisation du 30/07/2026, et la
règle d'usage de l'IA générative) : Google ne revendique pas la propriété des
images générées ; l'usage commercial n'y est ni accordé ni interdit en toutes
lettres ; la règle d'usage interdit de faire passer une image générée pour
l'œuvre d'un humain. **Décidé par Sylvain le 10/12 : une ligne de la page
Crédits (`/credits`, dans les trois langues) dit que les dessins sont générés
avec Gemini**, dès qu'un dessin arrive sur le site ; sa formulation s'écrira
avec lui. La règle d'usage est mise à jour le 05/01/2027 : la relire avant la
mise en ligne.

## 6. La planche du Centre (10 et 11/12)

> **Remplacée en partie le 11/12** : la disposition en cosmogramme est abandonnée au profit de la
> croisée flottante, et la nuit comme le petit écran ont leur propre disposition (section 7). Le
> reste de cette section tient (décor, arbres, liens, indicateur, trois couches).

Essai hors du site : `Downloads/nahual-e1-e2/amatl-essai/centre.html`. Les
outils qui la fabriquent (détourage, vectorisation, composition, vérification)
sont rangés à côté, dans `amatl-essai/outils/`.

**Le décor**, demandé à Gemini dans la conversation du cerf (même trait, mêmes
couleurs), chaque élément seul sur fond crème :
- le maïs en trois âges (pousse, jeune, adulte), qui pousse au défilement ;
- la pierre gravée vue de profil, qui devient le sol : des cercles, des
  grecques et des zigzags seulement, ni visage ni signe du calendrier ;
- le foyer en trois images, qui alternent ; ses pierres ont de petits visages
  et ses bûches font feu de camp, mais Sylvain le garde (« le feu ne gêne
  pas ») ;
- l'herbe sèche (des gerbes liées).

**La disposition : un cosmogramme**, d'après la page-monde du Codex
Fejérváry-Mayer (planche 1), la disposition seulement, sans ses dieux. La scène
tient dans le rectangle du centre ; quatre bras partent vers les directions,
**l'Est en haut**, comme dans le codex et comme la rose des chemins du site
(`lib/rose-chemins.ts`) : le Sud à droite, l'Ouest en bas, le Nord à gauche.
Les instruments gardent le vrai nord (la boussole, le quinconce du voile) ; la
3D du Centre regarde le Sud (`lib/cardinal-orientation.ts`).

**Les arbres des directions**, ceux du codex, identifiés par la Library of
Congress (`arbres-cardinaux.md`) : l'amapolli à l'Est, le cacaoyer au Sud, le
colorin à l'Ouest (notre lecture, pas une identification), le pochotl au Nord ;
pas d'arbre au centre, c'est le feu. Chaque arbre en T pousse du centre vers le
bord : debout en haut, couché sur les côtés, tête en bas en bas, comme sur le
fac-similé (vérifié le 11/12). Les dieux qui flanquent les arbres et les
oiseaux des coins, porteurs des signes d'année, ne sont pas repris. La consigne
commune, suivie de l'essence :

```
Same style as the deer: a single tree in profile on a short ground line, shaped like a T as in pre-Hispanic Mexican codices (a straight trunk, two main branches spreading sideways at the top), bold uniform black outline, flat opaque colors, no shading. Alone on a plain off-white background. No bird, no deity, no face, no glyphs, no calendar signs, no text. The tree is:
```

- Est : `a shaving brush tree (Pseudobombax ellipticum): green marbled bark, few leaves, large pink and white brush-like flowers with long stamens.`
- Sud : `a cacao tree: small tree, large glossy leaves, ochre and red cacao pods growing directly on the trunk.`
- Ouest : `a coral tree (Erythrina americana): twisted trunk, spikes of long bright red flowers.`
- Nord : `a kapok tree (Ceiba pentandra): swollen trunk with a few conical thorns, horizontal branches, wide flat crown.`

**Le récit au défilement** : I. la pierre se trace depuis le centre et le maïs
pousse dessus ; II. le cerf lève la tête ; III. il marche ; IV. la vue recule du
centre à la page entière, les bras s'ouvrent l'un après l'autre dans la course
du soleil, et le cerf broute. Sur téléphone, le cadrage reste serré sur le cerf
jusqu'au recul.

**Les bras sont des liens** vers les quatre pages (Services, Projets, Contact,
Mémoire), chacun avec son cartouche ; ils ne sont actifs qu'une fois ouverts.

**L'indicateur de défilement est obligatoire** (Sylvain, 10/12 : « sinon on
ne comprend pas ») : quatre empreintes, une par chapitre (encrées pour les
chapitres passés, battante pour le chapitre en cours, en contour pour ceux à
venir), et un cartouche « Continuer » cerné de noir et de rouge, qui mène au
chapitre suivant.

**Les trois couches** : sans JavaScript, la planche composée s'affiche (elle
est une figure, pas un mode) ; sous mouvement réduit, elle est posée et
immobile, et un cartouche « Jouer la planche » la joue sur demande ; son texte
d'accompagnement est la description du Centre (`sceneDescriptions.jade`), mot
pour mot ; la source est écrite sous la planche.

**Ce qui reste** :
- le style des bras, à trancher par Sylvain : la couleur adoucie sur tout le
  bras, ou, comme le codex, un fond papier cerné d'une bande colorée
  pointillée ;
- le trait d'abord, les aplats ensuite ;
- le poids : 372 Ko compressés, la bible vise 50 ;
- la rime avec la scène 3D pour la bascule (K5) : la caméra viendrait au
  profil de la planche, une rime de silhouette et non une identité au pixel.

## 7. La planche du Centre, deuxième version (11/12)

Essai : `Downloads/nahual-e1-e2/amatl-essai/centre.html` ; ses outils, avec
leur mode d'emploi, dans `amatl-essai/outils/` (la planche actuelle sort de
`centre6.cjs`).

**L'encre d'abord, la couleur ensuite** (*in tlilli in tlapalli*). Chaque
dessin est revectorisé en formes juxtaposées ; ses formes sombres font
l'encre, les autres la couleur. Un élément apparaît en traits, puis sa couleur
arrive en **lavis** qui s'étend d'un point (le cerf, le feu, les arbres depuis
leur pied) ou en **coups de pinceau** (la pierre en passes horizontales, le
maïs et l'herbe vers le haut), chacun avec son délai et sa durée : rien n'est
synchrone. La **fibre de l'amatl**, une seule image posée en multiplication,
donne du grain aux aplats.

**La nuit garde l'encre seule**, claire, et son ciel est **sourcé** : deux
constellations du livre VII du Codex de Florence (chapitre 3), d'après la
paléographie et la traduction de Torres López (*Estudios de Cultura Náhuatl*
59, 2020) : *mamalhuaztli*, qui « ressemble au foret à feu », au-dessus du
foyer, et *citlalxonecuilli*, le S enroulé aux deux bouts. L'article dit
l'identification des constellations discutée : nous dessinons la forme que dit
le texte, et la source sous la planche le dit comme notre lecture.

**La bascule entre le codex et les étoiles.** Vers la nuit : la peinture se
défait, le fond passe par un crépuscule corail (la couleur de l'Ouest), les
étoiles se déplient depuis le foyer, chacune vers sa place (le geste du
dépliage de la boussole du site), et les tracés se font. Vers le jour : les
étoiles se replient dans le foyer, une aube dorée (l'Est), puis la peinture se
refait. La planche s'ouvre dans la face du système et suit ses changements
(« le mode de l'utilisateur fait la loi »). En mouvement réduit, la bascule
est immédiate.

**La croisée flottante** (choix de Sylvain : la page-monde enfermait le ciel).
Plus de cadre : la scène flotte sur le papier. Au IV, quatre routes colorées
et pointillées partent du centre en croix, l'Est en haut, vers les arbres des
directions, debout, et leurs cartouches.

**La nuit a sa propre disposition** (Sylvain : « on n'est pas obligé d'avoir
la même disposition sur le light comme sur le dark ») : plus de ciel dans le
cadrage, une vue d'ensemble qui recule loin, et des chemins d'étoiles colorés
à la place des routes et des arbres. La bascule fait glisser l'une vers
l'autre.

**Le petit écran a la sienne : le chemin qui descend.** En portrait, la scène
reste grande en haut ; au IV, une route descend de la pierre et ouvre les
quatre stations dans l'ordre du soleil du site (Est, Sud, Ouest, Nord ;
`lib/foyer.ts`), en alternance ; la nuit, une traînée d'étoiles. Sans
JavaScript, une règle sur la forme de l'écran choisit. Sur téléphone, on perd
l'orientation du codex : c'est accepté.

**La planche suit les textes du site** (`home.chapters`) : I · L'approche,
II · Le regard et sa ligne, III · Face à face en silence (le cerf s'arrête et
attend), IV · Les chemins et sa ligne (le cerf part vers les chemins, puis
broute). L'indicateur dit « Descends le récit », comme la jauge du site.

**Ce qui a été réglé en route** :
- le feu ne s'anime que quatre secondes après un geste du visiteur (2.2.2) ;
- vus de loin, les cartouches des liens grossissent pour rester lisibles et
  touchables (au moins 25 px de haut, 2.5.8), sans sortir de l'écran ;
- le poids : chaque élément vectorisé depuis une image à environ 1,2 fois sa
  taille d'affichage, de 386 à 240 Ko compressés sans perte visible.

**Ce qui reste** : la pose « face à face » (consigne :
`Same deer, same style, standing still, head turned toward the viewer, looking straight at us, calm.`),
le budget de poids à trancher (les 50 Ko de la bible ne tiennent pas avec cinq
poses du cerf), et le test de superposition avec la 3D, qui demande une vraie
carte graphique. Une capture du 09/12 montre déjà qu'au Centre la 3D voit le
cerf de dos, puis tourne autour de lui : la bascule vers l'amatl se placera
au moment où la caméra passe de profil (K5).

## 8. La planche de l'Est, à préparer

La description de la page (`sceneDescriptions.dore`) : le monde pris dans le
gel, le cerf sous la glace, le temps arrêté ; le soleil paraît, les dards de
l'aube volent, la glace éclate, la lumière est neuve. Les sources sont dans
`est-sources.md`. Ce qu'on peut montrer sans aucun dieu :
- **le gel qui courbe tout** (« tout s'est courbé sous le froid », d'après
  Andrews 2003 dans `est-sources.md`) : le maïs plié, la glace sur la scène ;
- **le soleil qui se lève rouge et vacille d'un côté à l'autre** (Codex de
  Florence VII, f. 2v, vérifié le 07/12), un disque sans visage ;
- **les dards de l'aube** (Leyenda de los Soles) : des dards, sans celui qui
  les lance ;
- **la glace qui éclate** en éclats, et la couleur qui revient.

Ni Itztlacoliuhqui, ni Tlahuizcalpantecuhtli, ni Tonatiuh ne sont dessinés.

Les consignes, dans la conversation Gemini du cerf :

```
Same style as the deer: a large sheet of cracked ice drawn as separate angular shards, pale blue and white flat colors, thin white crack lines, bold black outline, no shading. Alone on a plain off-white background. No face, no deity, no text.
```
```
Same maize plant, same style, bent and drooping under frost, leaves curled down, pale blue and white frost crystals on the leaves.
```
```
Same style: the rising sun as a simple red disc with short straight pointed rays all around, half hidden behind a straight horizon line, bold black outline, flat colors. No face, no eyes, no deity, no eagle, no glyphs. Plain off-white background, no text.
```
```
Same style: three throwing darts (long thin shafts, sharp stone points, small feather fletchings) flying diagonally upward, bold black outline, flat colors. No person, no deity. Plain off-white background, no text.
```
