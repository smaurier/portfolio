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
bible. La piste : le corps est le même dans presque toutes les poses ; le
garder une fois et ne changer que les pattes et la tête. Le pose à pose pour
le dessin, la marionnette pour le poids.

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
