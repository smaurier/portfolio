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
leur mode d'emploi, dans `amatl-essai/outils/` (cette version sort de
`centre6.cjs` ; la troisième, plus bas, de `centre7.cjs`).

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

**Renversé le 30/12/2026 (#281) : la nuit garde ses couleurs.** En encre seule,
la face nuit montrait partout un cerf en fil blanc sur l'indigo, la même
planche sur les cinq directions. Tranché par Sylvain le 28/12 : une planche
de nuit par direction, dans la palette du jour sur fond sombre. La peinture
ne dépend plus de la face (`peinture.ts`, `face.ts`) ; le ciel sourcé, le
crépuscule et l'aube restent. Ce qui suit sur la nuit en encre seule, ici et
dans les planches plus bas, décrit l'état d'avant.

**Le cadre décalé, sur la planche (31/12/2026, #281).** Au bureau et sur
tablette en paysage, la planche des pages glisse son sujet aux deux tiers,
comme la scène (l'arbitrage du 10/09 : « colonne à gauche, sujet à droite »,
`lib/frame-offset`). Centrée, elle passait sous la colonne : à 1024 px, le
chant de l'Est couvrait son soleil et son cerf, et les cartes du Sud et du
Nord couvraient le cerf à 1440. Ni au Centre (pas de colonne), ni au
téléphone, ni en portrait (la composition en colonne ; le chant s'y pose en
bas). Les cinq planches s'arrêtent aussi au-dessus de la bande des commandes
(96 px) : la truelle ne se pose plus sur le socle.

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

**Ce qui restait** (la pose face à face, le budget de poids, la
superposition avec la 3D) a été fait le même jour : voir ci-dessous.

### Troisième version (11/12, après-midi)

La planche actuelle sort de `centre7.cjs` (`centre.html`, d'un seul tenant)
et de `centre8.cjs` (`centre-deux-temps.html`, la version pour le site).

**Le dessin ne rétrécit plus** (Sylvain : « je n'aime pas trop que le dessin
se réduise »). Au IV, sur écran large, la caméra garde sa taille et fait le
tour de la croisée dans la course du soleil (Est, Sud, Ouest, Nord, retour au
centre) ; chaque route s'ouvre quand la caméra la regarde. En portrait, elle
suit la route qui descend. Les cartouches restent épinglés aux bords de
l'écran, comme des panneaux, dessinés par-dessus la scène, à environ 30 px de
haut (2.5.8).

**La planche reste vivante** (Sylvain : « que le dessin comme la
constellation restent animés après, avec la possibilité de couper ») : les
étoiles scintillent au hasard, chacune à son rythme ; le feu brûle ; le maïs
et l'herbe ondulent au vent ; le cerf relève la tête de temps en temps. Un
cartouche « Arrêter le mouvement » fige tout (2.2.2) ; en mouvement réduit,
tout part figé et le cartouche propose « Animer la planche ». Le feu limité à
quatre secondes de la deuxième version laisse la place à ce bouton.

**La pose face à face** tient le III (consigne :
`Same deer, same style, standing still, head turned toward the viewer, looking straight at us, calm.`).
Gemini a gardé le corps au pixel des autres poses (sabots, dos) : seule la
tête tourne vers nous, sans saut.

**Le poids, tranché par Sylvain : « 60 Ko d'abord, le reste après ».** La
page ne porte que ce que montre l'arrivée, le cerf debout : 38 Ko compressés.
Les autres dessins sont dans un fichier à part (`centre/planche-reste.svg`,
229 Ko), appelé par `<use href="fichier.svg#id">` : le navigateur le charge
seul, après la première image, sans JavaScript. Servie en http, la planche en
deux temps est identique au pixel près à celle d'un seul tenant. Ouverte
depuis le disque, Chrome refuse ces liens externes : pour regarder en local,
la version d'un seul tenant.

**Le test de superposition avec la 3D**, fait sur le site en ligne par le
navigateur du poste (qui a une carte graphique). À l'arrivée, le cerf de la
3D nous fait face ; au I, on le voit de trois quarts arrière, la tête à
gauche ; au II et au III, de trois quarts, la tête à droite. Posée sur la
capture du III à la même taille de fenêtre, la planche met son cerf à la même
place, tourné dans le même sens, les têtes presque l'une sur l'autre. Pour
une bascule sans couture (K5), la caméra devra pivoter d'environ un huitième
de tour (du trois-quarts au profil) et cadrer un peu plus large. La fin du
récit 3D montre déjà la rose des chemins dans l'orientation de la croisée.
Image : `amatl-essai/superposition-3d-amatl.png`. La capture du 09/12, qui
montrait le cerf de dos au Centre, n'est plus vraie en production.

## 8. La planche de l'Est (11/12)

Essai : `Downloads/nahual-e1-e2/amatl-essai/est.html` (d'un seul tenant) et
`est-deux-temps.html` (la version pour le site) ; les dessins vectorisés dans
`amatl-essai/est/` ; les outils (`est-prep.py`, `est-dard-un.py`, `est1.cjs`),
avec leur mode d'emploi, dans `amatl-essai/outils/`.

La description de la page (`sceneDescriptions.dore`) : le monde pris dans le
gel, le cerf sous la glace, le temps arrêté ; le soleil paraît, les dards de
l'aube volent, la glace éclate, la lumière est neuve. Les sources sont dans
`est-sources.md`. Ce qu'on montre, sans aucun dieu :
- **le gel qui courbe tout** (« tout s'est courbé sous le froid », d'après
  Andrews 2003 dans `est-sources.md`) : le maïs plié, la glace sur la scène ;
- **le soleil qui se lève rouge et vacille d'un côté à l'autre** (Codex de
  Florence VII, f. 2v, vérifié le 07/12), un disque sans visage ;
- **les dards de l'aube** (Leyenda de los Soles) : des dards, sans celui qui
  les lance ;
- **la glace qui éclate** en éclats, et la couleur qui revient.

Ni Itztlacoliuhqui, ni Tlahuizcalpantecuhtli, ni Tonatiuh ne sont dessinés.

**Le récit suit les temps de la page 3D** (`plans/est.md`) et les textes du
site (`common.seuils.dore`, `common.sceneDescriptions.dore`) :
- **I · Le gel** (jusqu'à 0,42) : la scène du Centre (la pierre, le cerf, le
  maïs gelé, l'herbe) est là en encre seule, sans couleur ; la glace se forme
  dessus, du sol vers le haut, et on voit le cerf à travers. Dans le gel, rien
  ne bouge.
- **Citlalpol, la grande étoile** (Vénus du matin) paraît pendant le gel. Le
  livre VII (chapitre 3, f. 8r ; Torres López 2020, p. 245) dit qu'à sa
  première sortie elle « se pierde cuatro veces » puis resplendit : elle
  s'éteint quatre fois, puis brille. Une étoile à quatre pointes, sans visage
  ni glyphe.
- **II · L'aube** : le soleil rouge monte derrière une bande d'horizon, un
  registre du codex au-dessus de la scène ; c'est la première couleur qui
  revient. Le lavis du ciel passe du bleu du gel au rouge de l'aube, puis à
  l'or, comme la brume de la 3D. Vers 0,5, trois dards partent de Citlalpol
  et manquent le soleil ; le dard du soleil répond et frappe la glace.
- **III · L'éclat**, en silence : les éclats de la glace volent depuis le
  point d'impact, toute la couleur revient en lavis désynchronisés, le maïs
  gelé laisse place au maïs droit et vert, le cerf lève la tête vers le
  soleil, un rayon d'or descend sur lui et l'or emplit les gravures de la
  pierre.
- **IV · La lumière est neuve** : le cerf nous regarde, puis la route du Sud
  s'ouvre (la suivante dans l'ordre du soleil, « Sud · Turquoise »), vers la
  droite sur écran large, vers le bas, sous la pierre, en portrait.
- En remontant sous 0,4, la glace se reforme et la couleur se retire, comme
  le regel de la 3D.

**La nuit** garde l'encre seule ; la glace n'y est plus que ses fissures ;
les étoiles se déplient depuis Citlalpol. **Après l'éclat, la planche reste
vivante** : le soleil vacille d'un côté à l'autre (livre VII), le maïs et
l'herbe ondulent, le cerf relève la tête ; le même bouton que le Centre
arrête tout. Sans JavaScript, la planche est à sa fin, peinte ; en mouvement
réduit, posée, et jouée sur demande.

**Le dard du soleil ne vise jamais le cerf.** Au premier essai, il frappait
au cou de l'animal, et on lisait « le soleil tire sur le cerf ». Il frappe la
glace à droite des bois : le soleil rompt le gel, il ne chasse pas.

**Le poids** : 203 Ko compressés d'un seul tenant. En deux temps, la page
porte ce que montre l'arrivée (l'encre de la scène gelée et la glace),
62 Ko ; les couleurs, les autres poses, le soleil, le dard et la route
arrivent ensuite (149 Ko). Vérifié identique au pixel près en http.

**Ce qu'on a appris en route** :
- le fond crème se reconnaît à sa chaleur (le rouge au-dessus du bleu) : le
  critère du Centre prenait la glace claire et le givre pour du fond, et les
  effaçait ;
- la glace est vectorisée éclat par éclat, pour qu'ils volent seuls, et en
  polygones : plus justes pour des éclats anguleux, et bien plus légers (de 47
  à 14 Ko compressés) ;
- le soleil perd sa bande d'horizon de Gemini : la planche dessine la sienne,
  derrière laquelle il monte.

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
Pour le dard, une première consigne (trois dards en diagonale) a donné trois
flèches au trait fin, pointe ombrée, ligatures et traits de vitesse : pas le
style du cerf. La consigne retenue demande un seul dard, à l'horizontale ; la
planche l'oriente le long de son vol, et il sert aux quatre vols :

```
Same style as the deer, same thick bold black outline: one single throwing dart, perfectly horizontal, pointing to the right. Long straight shaft in flat ochre with two thin red bands, a simple leaf-shaped black obsidian point, two small white and red feather tufts at the back end. Flat colors only, no shading, no texture, no rope bindings, no motion lines. Alone on a plain off-white background. No person, no hand, no deity, no text.
```

**Ce qui reste** : la planche du Sud ; mettre les planches sur le site, en
deux temps ; la bascule avec la 3D (K5).

## 9. La planche du Sud (11 et 12/12)

Essai : `Downloads/nahual-e1-e2/amatl-essai/sud.html` (d'un seul tenant) et
`sud-deux-temps.html` (la version pour le site) ; les dessins vectorisés dans
`amatl-essai/sud/` ; les outils (`sud-prep.py`, `sud1.cjs`), avec leur mode
d'emploi, dans `amatl-essai/outils/`.

La page (`common.seuils.turquoise`, `common.sceneDescriptions.turquoise`) :
« Tu entres dans le midi. Ici, ce qui brûle laisse une trace » ; le Sud,
Huitztlampa, terre des épines et des fleurs ; « Les guerriers morts reviennent
sur terre en colibris, butiner les fleurs » ; la scène prend des teintes de
mosaïque de turquoise. L'annonce : « Les guerriers morts accompagnent le
soleil jusqu'au midi ». (Jusqu'au 12/12, la page disait « Huitzilopochtli
veille sur ce qui pousse », sans source : `adossement-sources.md`, S3.) La 3D
(`plans/sud.md`) va de la nuit au midi : les colibris, les quatre cents
étoiles qui se dispersent, le serpent de feu qui frappe, la pierre qui
s'allume. Les sources sont dans `sud-sources.md`.

**Ce qu'on montre, sans aucun dieu** :
- **la nuit et ses quatre cents étoiles**, qui se dispersent quand le soleil
  monte au zénith : la lecture cosmique du mythe de Coatepec, le soleil qui
  triomphe chaque matin des étoiles (`sud-sources.md`). Les étoiles sont
  dessinées par la planche ;
- **le feu, pas le serpent** : le xiuhcoatl est une figure de l'iconographie
  sacrée, et le dessiner en style codex reviendrait à la recopier. On ne
  montre que son feu, qui tombe du soleil de midi et allume la pierre ;
- **ce qui brûle laisse une trace, et cette trace est turquoise** : en
  nahuatl, *xihuitl* dit à la fois la turquoise, l'herbe, la comète et
  l'année (Molina, 1571), et le feu passe dans ses composés : Xiuhtecuhtli,
  le seigneur du feu, et le xiuhcoatl (`sud-sources.md`). Là où le feu est passé, la pierre se couvre de
  mosaïque de turquoise, tesselle après tesselle : la rime inverse de la
  glace de l'Est, qui volait en éclats ;
- **les guerriers colibris** : au livre III du Codex de Florence (appendice,
  f. 29r), les guerriers morts deviennent après quatre ans des colibris, des
  loriots et des papillons, qui butinent les fleurs. Ils arrivent quand le
  nopal fleurit. Au livre VI (f. 141r), ce sont eux aussi qui accompagnent le
  soleil jusqu'au midi, avant de se disperser dans les fleurs ;
- **les épines et les fleurs** : un nopal en fleurs et un maguey, à la place
  du maïs.

Ni Huitzilopochtli, ni Coyolxauhqui, ni Coatlicue, ni le xiuhcoatl ; pas de
lune ; pas d'aigle sur le nopal (l'emblème de la fondation de Tenochtitlan) ;
pas de signe de l'année.

**Le récit**, calé sur les temps de la page 3D et sur les textes du site
(`common.seuils.turquoise`, `sceneDescriptions.turquoise`,
`cardinalAnnouncement.turquoise`) :
- **I · La nuit** (jusqu'à 0,28) : la scène en encre seule sous un lavis de
  nuit et ses quatre cents étoiles.
- **II · Le midi** (jusqu'à 0,52) : le soleil monte de derrière l'horizon, à
  l'est, jusqu'au zénith ; les étoiles fuient loin de lui et s'éteignent ; le
  ciel passe du bleu de nuit au turquoise, puis à la lumière de midi ; la
  couleur vient avec la lumière, élément après élément.
- **III · Le feu**, en silence : un trait de feu tombe du soleil sur la
  frise de la pierre ; cinq feux s'allument l'un après l'autre le long de la
  frise, brûlent, s'éteignent, et la mosaïque de turquoise se pose derrière
  eux, tesselle après tesselle. Le cerf lève la tête.
- **IV · « Les guerriers morts reviennent sur terre en colibris »** : deux colibris
  viennent aux fleurs du nopal et y battent des ailes, le bec sur la fleur ;
  le cerf nous regarde ; puis la route de l'Ouest s'ouvre (vers la droite sur
  écran large, vers le bas en portrait).
- En remontant sous 0,45, la trace s'efface et le feu attend de nouveau.

**La nuit** garde l'encre seule : la frise y montre le dessin des tesselles.
**Vivante** : les feux alternent leurs trois images, les colibris battent des
ailes et planent, le cerf relève la tête ; le même bouton arrête tout. Sans
JavaScript, la planche est à sa fin (le soleil au zénith, la turquoise
posée, les colibris aux fleurs) ; en mouvement réduit, posée, et jouée sur
demande.

**Le feu ne touche jamais le cerf.** Il tombe en courbe à gauche de l'animal
(derrière lui s'il l'effleure) et frappe la frise sur la première rosette, là
où s'allume le premier feu. Au premier essai, il tombait au bout de la
pierre, caché derrière le nopal : on ne le voyait pas arriver.

**Le poids** : 220 Ko compressés d'un seul tenant. En deux temps, la page
porte l'encre de la scène de nuit, 58 Ko ; le reste arrive ensuite (169 Ko) :
la couleur, le soleil, le feu, la mosaïque, les colibris et la route.
Vérifié identique au pixel près en http.

**Ce qu'on a appris en route** :
- la mosaïque n'est pas vectorisée : chaque tesselle est une cellule
  convexe, décrite par son contour et sa couleur, et la planche la cerne
  d'encre. C'est plus juste, et léger (9 Ko compressés pour deux cents
  tesselles) ;
- les deux poses du colibri doivent tomber l'une sur l'autre au pixel près,
  sinon l'oiseau saute à chaque battement : la seconde pose s'obtient en
  demandant à Gemini de **retoucher** la première, pas d'en dessiner une
  nouvelle (consigne plus bas) ;
- en SVG, un groupe caché (`visibility`) laisse paraître un enfant marqué
  visible : pour cacher un élément fait de poses, on le retire de
  l'affichage ;
- une transformation posée en CSS l'emporte sur l'attribut `transform` :
  ce que le script anime, il l'écrit dans le style.

Les consignes, dans la conversation Gemini du cerf. Le colibri vole pose à
pose, ailes hautes puis ailes basses ; l'espèce, le colibri circé (*Cynanthus
latirostris*, corps turquoise), est l'une de celles que `sud-sources.md`
retient pour le Mexique central :

```
Same style as the deer: a broad-billed hummingbird in flight, side view, hovering, wings raised high above its back. Emerald and turquoise body, blue throat, red bill with a black tip. Bold black outline, flat colors, no shading. Alone on a plain off-white background. No text.
```
La seconde pose, demandée d'abord comme un nouveau dessin
(`Same hummingbird, same size, same position, wings lowered below its body.`),
est revenue en autre oiseau, la tête décalée. La consigne retenue fait
retoucher l'image des ailes hautes, jointe de nouveau à la conversation :

```
Edit this exact image: keep the hummingbird exactly the same, same body, head, beak, eye, tail, feet, colors, position and size, same framing. Change only the two wings: lowered down below the body, at the bottom of the wingbeat. Nothing else changes.
```
```
Same style as the deer: a prickly pear cactus (nopal) with flat oval pads covered in small spines, a few yellow flowers and red fruits on the top pads, on a short ground line. Bold black outline, flat colors, no shading. Alone on a plain off-white background. No eagle, no snake, no text.
```
```
Same style as the deer: a maguey (agave) plant, a rosette of thick pointed leaves with spiny edges and sharp tips, on a short ground line. Bold black outline, flat colors, no shading. Alone on a plain off-white background. No text.
```
```
Same style as the rising sun: the noon sun as a full round red and gold disc with short straight pointed rays all around, the whole disc visible, no horizon. Bold black outline, flat colors. No face, no eyes, no deity, no glyphs. Plain off-white background, no text.
```
```
Same style as the ice: a rectangular panel of turquoise mosaic made of many small irregular flat tiles in several shades of turquoise, jade green and pale blue, thin black outlines between the tiles, flat colors, no shading. No figure, no face, no pattern, no glyphs. Alone on a plain off-white background, no text.
```
```
Same style as the fire: a streak of fire falling from the sky, drawn as a long wavy ribbon of red, orange and turquoise flames with curling tips, bold black outline, flat colors. Not an animal: no head, no eyes, no mouth, no scales. Plain off-white background, no text.
```

Le trait de feu est revenu en traînée de flammes, sans tête ni yeux : gardé.
Les feux de la frise sont les trois images du foyer du Centre.

**Ce qui reste** : la planche de l'Ouest ; mettre les planches sur le site,
en deux temps ; la bascule avec la 3D (K5).

## 10. La planche de l'Ouest (12/12)

Essai : `Downloads/nahual-e1-e2/amatl-essai/ouest.html` (d'un seul tenant) et
`ouest-deux-temps.html` (la version pour le site) ; les dessins vectorisés
dans `amatl-essai/ouest/` (le cerf couché dans `amatl-essai/centre/`, avec
les autres poses) ; les outils (`ouest-prep.py`, `ouest1.cjs`), avec leur mode
d'emploi, dans `amatl-essai/outils/`.

La page (`common.seuils.cendre`, `common.sceneDescriptions.cendre`) : « Tu
suis le soleil qui descend. Ce que tu portes descend avec lui » ;
Cihuatlampa, le crépuscule couleur de cendre ; « les Cihuateteo
raccompagnent le soleil » ; « la scène rougeoie doucement, puis s'éteint ».
La 3D (`plans/ouest.md`) : le jour tient, les feuilles portées par le vent,
le crépuscule de l'abricot au mauve, le soleil qui entre dans la terre, les
porteuses qui se posent au carrefour. Les sources sont dans
`ouest-sources.md`.

**Ce qu'on montre, sans aucun dieu** :
- **le soleil qui descend du zénith au couchant**, là où le Sud l'a laissé :
  les Cihuateteo le reçoivent au zénith et l'escortent jusqu'au couchant
  (Codex de Florence, [livre I, f. 4v](https://florentinecodex.getty.edu/book/1/folio/4v),
  et livre VI) ; à l'ouest, « le lieu de l'entrée du soleil » (livre VI), il
  entre dans la terre derrière l'horizon. L'escorte n'est pas dessinée : le
  soleil descend seul, et c'est le texte qui la dit ;
- **la couleur qui s'en va avec la lumière** : la planche commence peinte et
  finit en encre seule. L'Est faisait revenir la couleur, le Sud la faisait
  venir avec le midi ; l'Ouest la laisse partir. C'est « ce que tu portes
  descend avec lui », et « la scène rougeoie doucement, puis s'éteint » : le
  lavis du ciel passe de l'abricot au corail de l'Ouest, puis au mauve et à la
  cendre ;
- **le vent qui balaie la route** : Ehecatl, « le balayeur de la route »
  (livre I) ; des feuilles sèches traversent la planche vers le couchant, le
  maïs plie plus fort qu'ailleurs, comme le vent du site, déjà le plus fort à
  l'Ouest ;
- **les offrandes au carrefour** : on offrait aux Cihuateteo, au temple ou
  au carrefour, des pains en forme de papillon et d'éclair, de petits tamales
  et du maïs grillé en grains (livre I, f. 5r) ; leurs images, dans les
  oratoires de quartier, étaient parées de papiers (livre II, chapitre 19 ;
  `ouest-sources.md`). Les papiers posés au sol sont notre mise en scène.
  Au crépuscule, des offrandes apparaissent au pied de la pierre ; on ne
  montre pas pour qui ;
- **l'étoile du soir**, qui s'allume au-dessus du couchant une fois le soleil
  entré dans la terre (la règle de la 3D) : un astre simple, sans nom ;
- **le cerf qui se couche** quand la nuit tombe.

**Ce qu'on ne dessine pas** : les Cihuateteo (des femmes divinisées, une
figure sacrée ; leurs visages ne se recopient pas, et elles ne sont jamais
dramatisées) ; Xolotl ; la litière de plumes (attestée, Codex de Florence VI,
f. 141r, mais elle va avec ses porteuses, qu'on ne dessine pas) ;
les papillons (le livre III les donne aux guerriers, pas à elles) ; aucun
crâne ; ni bougies ni fleurs de cempasúchil, qui sont le Día de Muertos
d'aujourd'hui, pas les offrandes de carrefour.

**Le récit**, calé sur les temps de la page 3D et sur les textes du site
(`common.seuils.cendre`, `cardinalAnnouncement.cendre`,
`sceneDescriptions.cendre`) :
- **I · Le jour tient** (jusqu'à 0,29) : la planche se peint à l'arrivée, le
  soleil est au zénith, le vent porte dix feuilles d'est en ouest.
- **II · « Les Cihuateteo raccompagnent le soleil »** : le soleil descend vers
  la droite, le ciel vire à l'abricot ; le cerf le regarde.
- **III · Le crépuscule**, en silence : la scène rougeoie au corail, les
  offrandes paraissent au pied de la pierre, entre le maïs et le cerf ; la
  couleur se retire élément après élément (la pierre, le maïs, le cerf, les
  offrandes en dernier) ; à 0,72, le soleil entre dans la terre ; le cerf nous
  regarde.
- **IV · « La scène rougeoie doucement, puis s'éteint »** : l'encre seule sous
  un lavis de cendre, l'étoile du soir allumée au-dessus du couchant, le cerf
  couché ; puis la route du Nord (« Nord · Obsidienne ») s'ouvre, vers la
  droite sur écran large, vers le bas en portrait.

**La nuit** garde l'encre seule et fait briller l'étoile du soir. **Vivante** :
les feuilles volent et tournent, le maïs plie, le cerf relève la tête ; le
même bouton fige tout, et les feuilles s'arrêtent là où elles sont. Sans
JavaScript, la planche est à sa fin, comme les autres : ici, la nuit tombée,
en encre seule. En mouvement réduit, posée, et jouée sur demande.

**Le poids** : 183 Ko compressés d'un seul tenant. En deux temps, la page
porte l'encre de la scène du jour et le soleil, 50 Ko ; la couleur arrive
ensuite, avec le reste (141 Ko). Comme la planche se peint en lavis à
l'arrivée, ce second temps ne se voit pas. Vérifié identique au pixel près
en http.

**En route** : couché, le cerf déborde de sa boîte de 20 pixels par la queue ;
sa boîte glisse d'autant, sans rien changer au sol commun. Les offrandes,
d'abord à 100 de large, ne se lisaient pas : elles passent à 122.

Le soleil est celui du Sud (le même dessin). Les consignes, dans la
conversation Gemini du cerf (les trois ont donné du premier coup) :

```
Same deer, same style, lying down on the ground with its legs folded under its body, head raised, calm, seen from the side, facing right.
```
```
Same style as the deer: five dry autumn leaves of different shapes, scattered on the page and not touching each other, ochre, rust and brown, bold black outline, flat colors, no shading. Plain off-white background, no text.
```
```
Same style as the deer: offerings laid on the ground: a small stack of folded bark paper strips, three tamales wrapped in corn husks, two roasted corn cobs and a small clay bowl, on a short ground line. Bold black outline, flat colors, no shading. No person, no deity, no skull, no candles, no marigold flowers, no text.
```

**Les deux épis grillés sont une licence** (relu le 12/12) : l'*izquitl* du
livre I (f. 5r) est du maïs grillé en grains, pas des épis
(`adossement-sources.md`, O32). Le dessin reste pour l'instant ; si la planche
est reprise, la consigne qui suit met les grains dans le bol et ajoute les deux
pains attestés, en papillon et en éclair :

```
Same style as the deer: offerings laid on the ground: a small stack of folded bark paper strips, three tamales wrapped in corn husks, a small clay bowl filled with toasted maize kernels, and two flat breads, one shaped like a butterfly and one shaped like a zigzag lightning bolt, on a short ground line. Bold black outline, flat colors, no shading. No person, no deity, no skull, no candles, no marigold flowers, no text.
```

**Ce qui reste** : la planche du Nord ; mettre les planches sur le site, en
deux temps ; la bascule avec la 3D (K5).

## 11. La planche du Nord (12/12)

Essai : `Downloads/nahual-e1-e2/amatl-essai/nord.html` (d'un seul tenant) et
`nord-deux-temps.html` (la version pour le site) ; les dessins vectorisés
dans `amatl-essai/nord/` ; les outils (`nord-prep.py`, `nord1.cjs`), avec
leur mode d'emploi, dans `amatl-essai/outils/`.

La page (`common.seuils.obsidienne`, `common.sceneDescriptions.obsidienne`) :
« Tu arrives là où l'on garde. Ce qui a voyagé jusqu'ici ne s'efface pas » ;
Mictlampa, du côté des morts ; la scène devient nocturne, profonde. La 3D
(`plans/nord.md`) : le bassin d'eau calme, le vent aux lames d'obsidienne,
les flèches, Xolotl de braise, le miroir. Sa clôture ne mène à aucune
direction : elle ramène au Centre. Les sources sont dans `nord-sources.md`
(le livre III du Codex de Florence, relu le 07/12).

**Ce qu'on montre, sans aucun dieu**, en ne prenant que ce que Sahagún dit
lui-même (livre III, f. 25r-26v) :
- **le vent d'obsidienne** (*itzehecaian*, f. 25v), contre lequel on
  donnait au mort de quoi s'abriter : des lames d'obsidienne traversent la
  planche ;
- **la peinture qui s'efface, et ce qui la garde** : le chant du Nord,
  déjà cité par le site (*Cantares mexicanos*, chant XVIII, strophe 184,
  f. 12v), dit « así como borras las pinturas » ; la planche, qui est une
  peinture, s'efface sous le vent, mais une eau calme, au pied de la pierre,
  en garde le reflet entier. C'est la réponse de la page au chant : « ce qui
  a voyagé jusqu'ici ne s'efface pas » ;
- **les trois chiens de la rivière** (*chicunaoapan*, f. 26r-26v) : le chien
  blanc refuse de faire traverser (« je viens de me laver »), le noir aussi
  (« je viens de me salir ») ; seul le jaune, une cordelette de coton au cou,
  fait passer l'eau. Sahagún ne nomme pas ce chien : on ne l'appelle pas
  Xolotl. Le chien jaune vient près du cerf, et reste ;
- **le retour au Centre** : au bout, la route ne mène pas à une cinquième
  direction, elle ramène au foyer.

**Ce qu'on ne dessine pas** : Mictlantecuhtli, Mictecacihuatl, Xolotl ;
aucun squelette, aucun crâne ; pas la liste des neuf niveaux (elle ne vient
que du Codex Vaticanus A, et le site ne la récite pas) ; pas les flèches de
la 3D (*Temiminaloyan* appartient à cette liste, pas à Sahagún) ; pas le
chemin de cempasúchil (aucune attestation préhispanique : c'est la fleur des
ofrendas d'aujourd'hui) ; rien du sacrifice du chien que le texte rapporte.

**Le récit**, calé sur les temps de la page 3D et sur les textes du site
(`common.seuils.obsidienne`, `sceneDescriptions.obsidienne`, et le chant du
Nord dans la traduction que le site en donne, `src/lib/cantares.ts`) :
- **I · « Tu arrives là où l'on garde »** (jusqu'à 0,27) : la nuit, un ciel
  violet au-dessus de l'horizon ; la planche se peint à l'arrivée, et son
  reflet monte dans l'eau calme, au pied de la pierre.
- **II · « Comme tu brises les obsidiennes précieuses, comme tu effaces les
  peintures »** : le chant réunit lui-même les deux images. Les lames
  d'obsidienne traversent la planche, au ciel et devant la pierre, jamais sur
  le cerf ; une gomme, menée par le défilement, efface au-dessus de l'eau la
  bande de l'horizon, l'herbe, le maïs, puis la couleur de la pierre, qui
  garde son trait. Le cerf lève la tête dans le vent ; lui ne s'efface pas.
- **III · La rivière** (0,6) : « le chien blanc vient de se laver, le noir de
  se salir » ; les deux paraissent sur la rive, au pied de la pierre, la tête
  détournée ; puis le chien jaune, sa cordelette au cou, qui regarde le cerf.
- **IV · « Ce qui a voyagé jusqu'ici ne s'efface pas »** (0,8) : le blanc et
  le noir s'en vont ; le jaune est sur la pierre, près du cerf, qui nous
  regarde puis se couche. Au-dessus de l'eau, il ne reste que le trait de la
  pierre, le cerf et le chien ; le reflet garde toute la planche, en couleur.
  Puis la route du retour s'ouvre vers la gauche, d'où l'on vient, jusqu'au
  feu du Centre, sous le libellé du site : « Retour au Centre ».

**La nuit** garde l'encre seule, comme les autres planches, sauf le reflet,
qui garde sa couleur : c'est lui qui garde. **Vivante** : les lames filent
avec leurs traits de vent, l'eau ride, les étoiles scintillent, le feu du
foyer danse, le cerf relève la tête ; le même bouton fige tout. Sans
JavaScript, la planche est à sa fin, comme les autres : la peinture effacée
au-dessus de l'eau, le reflet entier, le chien jaune près du cerf couché, la
route ouverte. En mouvement réduit, posée, et jouée sur demande.

L'eau et le reflet sont dessinés par la planche : les mêmes dessins,
retournés sur la ligne de l'eau et un peu tassés (on voit l'eau d'en haut),
sans gomme ni lavis ; la gomme est l'inverse du pinceau, des passes noires
dans le masque de chaque élément, dans le sens du vent.

**Le poids** : 182 Ko compressés d'un seul tenant. En deux temps, la
page porte l'encre de la scène d'arrivée, 43 Ko ; la couleur, les
chiens, les lames, les autres poses et le foyer arrivent ensuite
(146 Ko). Vérifié identique au pixel près en http.

**En route** :
- les premières lames se lisaient comme des crayons (un fût à six pans, une
  pointe taillée) : une retouche les a faites éclats plats, pointus aux deux
  bouts ; dans la planche, elles sont encore affinées de moitié ;
- le chien blanc regardait vers le cerf : il est retourné en miroir ;
- un lavis violet sur toute la planche la rendait grise et sale : le violet
  ne tient plus que le ciel, au-dessus de l'horizon ;
- sur téléphone, le chien jaune touchait le bord : les chiens se serrent et
  le cadre s'élargit.

Les consignes, dans la conversation Gemini du cerf (les chiens ont donné du
premier coup, les lames à la retouche) :

```
Same style as the deer: three small dogs of the same size and the same breed (short fur, pointed ears, thin tail), sitting side by side on a short ground line, seen from the side, all three facing left. On the left a white dog, in the middle a black dog: both turn their heads away to the right. On the right a yellow-russet dog with a thin white cotton cord around its neck, looking straight ahead to the left. Bold black outline, flat colors, no shading. No person, no deity, no skull, no text. Plain off-white background.
```
```
Same style as the deer: six obsidian blades (long thin prismatic blades of black volcanic glass, each with a sharp edge and one thin grey shine line), of different lengths, scattered on the page and not touching each other. Bold black outline, flat colors, no shading. Plain off-white background, no text.
```
```
Edit this image: the blades must not look like pencils or crystals. Make each one a flat, thin, slightly curved sliver of black volcanic glass, a long narrow leaf shape pointed at both ends, with sharp edges and one thin grey shine line along its length. No hexagonal shaft, no sharpened pencil tip, no facets at the ends. Same six blades, same layout, same style.
```

**Les cinq planches sont faites. Ce qui reste** : les mettre sur le site, en
deux temps, avec la ligne de la page Crédits pour les dessins générés avec
Gemini ; la bascule avec la 3D (K5).
