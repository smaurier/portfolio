# Les saccades, mesurées (12 et 13/12/2026, B3 et B4)

Sylvain, 12/12 : « j'ai toujours l'impression que le site saccade beaucoup ;
tu dois tester et enregistrer tout ça ». Puis : « tous les éléments ne sont
pas chargés à temps aussi ». Cette fiche garde les chiffres et l'audit, pour
comparer avant et après chaque correction.

## Les conditions

- La barre du dépôt (`pnpm run perf`, projet `perf-bureau`) : construction de
  production de `dev` (`982179b`, les cinq planches, la truelle, la bascule,
  le correctif B2), servie sur le port 3100 ; Chromium avec la carte
  graphique (`--use-angle=d3d11`) ; trois passes par moment, un balayage de
  six secondes du haut au bas de chaque page, après trois secondes
  d'arrivée.
- Le poste pro (P-E2026-34), chargé : le serveur de dev tournait à côté, la
  mémoire libre entre 5,9 et 6,9 Go. Les chiffres sont donc plutôt
  pessimistes ; ils se comparent entre eux sur ce poste, pas à la
  production.
- La couche mesurée est la scène 3D. Les planches de l'amatl ne sont pas
  encore dans la barre.
- L'accueil et Services manquent : la relance qui devait les mesurer a été
  arrêtée par Claude Code, la machine manquant de mémoire (13/12).

## Le défilement (perf-bureau)

« Au-delà » : images au-delà du budget ; « perdues » : images manquées ;
p5 : le 5e centile des images par seconde.

| page | passe | images à 60 Hz | au-delà | perdues | pire image | p5 | programmes de shaders |
|---|---|---|---|---|---|---|---|
| Projets | 1 | 92,2 % | 49 | 21 | 69,4 ms | 36,4 fps | 53 |
| Projets | 2 | 92,5 % | 47 | 28 | 85,8 ms | 35,7 fps | 53 |
| Projets | 3 | 92,7 % | 47 | 26 | 53,2 ms | 37 fps | 53 |
| Contact | 1 | 96,8 % | 22 | 18 | 184,1 ms | 42,8 fps | 61 |
| Contact | 2 | 94,4 % | 36 | 23 | 63,5 ms | 39,4 fps | 72 |
| Contact | 3 | 94 % | 39 | 22 | 83,8 ms | 38,8 fps | 67 |
| Mémoire | 1 | 87,1 % | 72 | 35 | 176,4 ms | 31,2 fps | 67 |
| Mémoire | 2 | 89,5 % | 62 | 19 | 45,4 ms | 33,8 fps | 67 |
| Mémoire | 3 | 89,4 % | 61 | 20 | 45,5 ms | 33,7 fps | 67 |

Les trois pages tiennent leur cliquet (sous le plafond connu), mais aucune
n'approche la cible (zéro image au-delà, zéro perdue).

**Ce que disent les pires images** (temps propre du fil principal) :
- Projets (85,8 ms) : 52,2 ms dans la boucle d'image de React Three Fiber
  (la fonction qui appelle les `useFrame` et le rendu), 12,7 ms de peinture,
  9,9 ms de recalcul de style.
- Contact (184,1 ms) : 88,8 ms dans la même boucle.
- Mémoire (176,4 ms) : 22 ms dans la boucle, 15,1 ms de recalcul de style.
- Sur Contact, le nombre de programmes de shaders passe de 61 à 72 d'une
  passe à l'autre : des shaders se compilent pendant le défilement.

## Le voile d'arrivée : un RECUL

`voile-attente` : au-delà 32 (meilleur connu 47), perdues **89** (meilleur
connu 58, plafond 82). Passes : 85,3 %, 80,8 %, 85,3 % d'images à 60 Hz ;
pire image 153,9 ms, entièrement dans une fonction d'un morceau du
voile. Le plafond est dépassé : en l'état, la barre bloquerait une poussée
sur `main` (`docs/harnais.md`, ligne 4). Reste à savoir si c'est la charge du
poste (le serveur de dev à côté) ou un vrai recul du code du jour : à
remesurer, poste au calme, avant toute promotion.

## La remesure, poste au calme (13/12) : la première série était faussée

Le 13/12, le serveur de dev arrêté (faute de mémoire) et 8,3 Go libres, la
même barre donne d'autres chiffres. Pour savoir ce qui revient au premier
correctif (`--scene-lum` aux pas visibles, `lib/scene-lum.ts`), le code
d'avant a été remesuré dans les mêmes conditions, juste après.

| page | code d'avant (au-delà / perdues par passe, images à 60 Hz) | avec le correctif |
|---|---|---|
| Accueil | 4/1, 0/0, 1/0 ; 99,4 à 100 % | 27/10, 3/1, 0/0 ; 96,1 à 100 % |
| Services | 14/16, 1/0, 6/1 ; 98 à 99,9 % | 3/3, 0/0, 0/0 ; 99,6 à 100 % |
| Projets | 2/10, 1/0, 3/0 ; 99,6 à 99,9 % | 2/13, 12/102, 13/14 ; 97,7 à 99,7 % |
| Contact | 3/0, 1/1, 12/73 ; 97,9 à 99,9 % | 4/5, 1/1, 0/0 ; 99,4 à 100 % |
| Mémoire | 9/9, 0/0, 0/1 ; 98,7 à 100 % | 1/0, 0/0, 2/0 ; 99,7 à 100 % |

**Ce qu'on en tire, honnêtement :**
- Les deux colonnes se valent : sur ce poste, avec la carte graphique, l'écart
  est dans le bruit. Le correctif est gardé (il retire 80 % des recalculs de
  style de toute la page, sans toucher au contraste puisqu'il arrondit vers
  le haut), mais **son effet n'est pas mesurable ici** ; c'est sur un
  téléphone (`perf-telephone`, processeur ralenti) qu'il faudrait le voir.
- **La première série était faussée par la charge du poste** : au calme, le
  défilement tient 98 à 100 % des images à 60 Hz sur les cinq pages, et le
  voile ne recule plus (28 perdues pour un plafond de 82, avec le correctif).
  Ce n'est donc pas une raison de bloquer une promotion.
- **Ce qui reste, et qui saccade vraiment** : des à-coups isolés, une fois
  par série, de 1 à 1,4 s (Projets 1 060 ms, Contact 1 375 ms) ou de 150 à
  260 ms. C'est la piste : une compilation de shaders ou une pause du
  ramasse-miettes en plein défilement (sur Contact, les programmes passent
  de 60 à 70 d'une passe à l'autre). Les causes 1, 2 et 4 de l'audit.
- Ce que Sylvain voit sur le serveur de dev est grossi par lui : chaque
  morceau s'y compile à la première visite.

## L'audit (lecture des 61 boucles d'image, 13/12)

Les cinq causes les plus probables, par effet attendu :

1. **Des shaders compilés en plein défilement.** La chauffe compile malgré
   tout après 2,5 s de défilement continu (`shader-warmup.tsx:352-357`),
   nourrie par le pré-montage de la direction suivante
   (`mount-for-direction.tsx:309-321`) et par les recompilations au retour
   sur une direction dont les matériaux ont été libérés. Une compilation
   coûte 20 à 120 ms (le commentaire du code). C'est ce que montre la hausse
   des programmes sur Contact.
2. **Les matériaux de Xolotl hors de la chauffe** : changés à la volée selon
   la direction (`xolotl-companion.tsx:376, 707, 725`), et leur couche de
   chauffe écrasée (l. 378, 728) ; un matériau physique à squelette compile
   alors à la première image visible, au passage de l'Ouest au Nord.
3. **`--scene-lum` écrit sur la racine du document depuis la boucle
   d'image**, dès que la luminosité bouge de 0,01, donc pendant tout le
   défilement (`reveal-lighting.tsx:197`) : un recalcul de style de tout le
   document, et la repeinture des panneaux en `backdrop-filter` qui la
   lisent. C'est ce que montrent les 10 à 15 ms de recalcul de style.
4. **La pression sur le ramasse-miettes** : environ mille objets par image à
   l'Ouest (`cihuateteo.tsx:669-709`), les feuilles (`west-leaves.tsx:151`),
   les étoiles du Sud (`centzon-stars.tsx:199`), et une signature de chaîne
   par matériau à chaque image sur toutes les pages
   (`shader-warmup.tsx:254`).
5. **La reconstruction du cache de vent de l'herbe** sur une seule image, à
   la fin de chaque rotation cardinale (`grass.tsx:290-305`) ; et le
   démontage de la direction quittée, 2,5 s après la navigation, souvent
   pendant le premier défilement.

## L'ordre de correction proposé

Du moins risqué au plus délicat, chacun mesuré avant et après sur cette
barre :

1. `--scene-lum` : n'écrire qu'aux pas visibles (cause 3). **Fait le 13/12**
   (`lib/scene-lum.ts`, testé) ; effet non mesurable sur le bureau, à voir
   sur téléphone.
2. Les matériaux de Xolotl dans la chauffe (cause 2). **Vérifiée et écartée
   le 13/12** : sur une construction de production avec les sondes
   (`NEXT_PUBLIC_NAHUAL_SONDE=1`), Xolotl forcé (`?xolotl=1`), le passage de
   Contact à Mémoire ne fait naître aucun programme au rendu (les programmes
   nouveaux comptés par leur identifiant, moins ceux de la chauffe ; un
   simple compte trompe, la page quittée libérant les siens). Rien à
   corriger ici.
3. Les allocations par image des boucles chaudes (cause 4). **Pas en tête
   des pires images** : aucune pause du ramasse-miettes n'apparaît dans leur
   décompte ; des pauses de cette taille (1 à 1,4 s) ne viennent pas de là.
   Gardée pour plus tard, surtout pour l'Ouest et les téléphones.
4. La politique de la chauffe pendant le défilement (cause 1) : un arbitrage
   entre la vitesse de la navigation et la douceur du défilement, à trancher
   avec Sylvain. **La piste la plus probable des à-coups de 1 à 1,4 s** :
   le balayage de la barre dure six secondes, et la chauffe compile malgré
   tout après 2,5 s de défilement continu les programmes de la direction
   suivante, pré-montée trois secondes après le voile. La reco (13/12) :
   pré-monter la direction suivante à la fin de la page (quand la clôture
   paraît) ou à l'intention (survol, focus d'un lien), plus trois secondes
   après le voile ; garder la patience comme filet. **Vérifiée et écartée
   le 13/12, la reco retirée** : depuis le 16/09, la direction suivante se
   pré-monte surtout derrière le voile (`PRET_EVENT`, le seul moment
   gratuit d'une visite), les trois secondes ne sont qu'un filet ; la
   déplacer en bas de page serait pire. Et surtout, rejoué sur la
   construction avec les sondes (trois passes sur Contact, le scénario de
   la barre), le journal de la chauffe montre ses compilations environ
   3,5 s AVANT le défilement, et AUCUNE pendant : toutes les images longues
   du défilement (100 à 1 050 ms) sont « sans action », zéro programme
   créé.

## Ce qui reste, et la suite (13/12)

Les trois causes « logicielles » de l'audit sont écartées par la mesure
pour les à-coups. Sur leurs pires images, le fil principal ne travaille que
quelques millisecondes (la boucle de la 3D, 10 à 30 ms) : le temps se perd
hors du JavaScript, probablement dans le processus graphique (premiers
dessins d'un programme ou d'un état, travail du pilote D3D11 sous ANGLE,
envoi de textures au premier usage). Les à-coups changent de place d'une
passe à l'autre (au début du défilement, ou à la fin), ce qui va avec un
travail asynchrone.

La règle du dépôt (CLAUDE.md, 3 : un rouge sans cause en trente minutes
devient une note) s'applique : la suite est **une trace du processus
graphique** (trace Chrome avec les catégories GPU, sur la construction de
production, un défilement de Contact), bornée dans le temps, un autre jour
qu'une passe de DA. Et la mesure du profil téléphone, qui reste à faire.

## La trace du processus graphique (13/12, bornée à une demi-heure)

Construction de production, carte graphique (`--use-angle=d3d11`),
défilement de Contact (le scénario de la barre), trace Chrome avec les
catégories graphiques. Douze images longues de 67 à 233 ms côté page.

- Côté page, le fil principal ne porte qu'une tâche longue (un rappel
  d'image de 120 ms).
- **Côté processus graphique, 16 tâches longues sur son fil principal,
  jusqu'à 238 ms, 1,76 s en tout sur six secondes** : toutes des
  exécutions de commandes WebGL (`CommandBuffer::Flush`, catégorie
  `WebGL`). Sous ANGLE (décodeur passthrough), la trace ne détaille pas
  l'intérieur : le temps est dans le pilote, à exécuter les dessins d'une
  image, par pics irréguliers (14 pics de 42 à 238 ms).

**Conclusion** : les à-coups sont du travail graphique par pics (le coût de
certaines images pour la carte graphique), ni du JavaScript, ni une
compilation de la chauffe. Les pistes, pour une prochaine session :
1. **`preserveDrawingBuffer: true`** sur le canvas (`persistent-scene.tsx`) :
   il oblige le navigateur à copier toute l'image à chaque frame au lieu de
   l'échanger. Il servait au bouton photo, retiré le 02/11 ; il sert
   désormais à la capture de la bascule (K5), qui peut se faire autrement
   (lire l'image juste après un rendu). A/B simple à mesurer.
2. Des mesures de temps graphique par passe (requêtes de temps
   `EXT_disjoint_timer_query`) : l'ombre VSM et son flou, la chaîne de
   post-traitement, les particules et les mèches de l'Ouest, pour savoir
   laquelle fait les pics.
3. La mémoire graphique : sur ce poste, la carte est probablement
   intégrée et partage la mémoire vive ; une pression mémoire ferait des
   pics de ce genre.

## La piste 1 mesurée : le tampon conservé n'y est pour rien (13/12, soir)

PR #199 (`perf/b3-tampon-non-conserve`) : la photo et la bascule lisent
l'image juste après un rendu (`lire-scene.ts`), ce qui permet
`preserveDrawingBuffer: false`. Mesure en passes alternées sur une seule
construction de production (un interrupteur temporaire, jamais commité,
rendait le tampon conservé), Contact et Mémoire, cinq tours, six secondes
de défilement par passage, carte graphique. Poste au calme : aucune autre
session au travail, processeur à 10 %, la machine virtuelle WSL arrêtée.

| variante | images | images longues (plus de 50 ms) | excès total | médiane du pire |
|---|---|---|---|---|
| tampon conservé (le site actuel) | 3 599 | 0 | 0 ms | 33 ms |
| tampon non conservé (#199) | 3 588 | 3 | 183 ms | 33 ms |

Les trois images longues tombent toutes sur Contact, au premier passage
des tours 1 et 3 ; trois contre zéro sur 3 600 images, le hasard le fait
une fois sur quatre. **Aucun écart mesurable : #199 est fermée sans
fusion**, comme décidé avant la mesure. Elle se rouvre si un téléphone
saccade : c'est sur les cartes graphiques à tuiles des téléphones que
conserver le tampon coûte, en théorie.

**Ce que la mesure dit de plus** : au calme, les deux pages tiennent
60 images par seconde (354 à 362 images en six secondes à chaque passage,
pire image de 17 à 67 ms, une seule à 100 ms). Les pics de 67 à 233 ms de
la trace ci-dessus, prise sur le poste chargé, ne reviennent pas : ils
venaient, au moins en partie, des autres travaux qui se partageaient la
carte graphique. Les pistes 2 (temps graphique par passe) et 3 (mémoire
graphique) n'ont donc plus de pic à expliquer au bureau : elles ne se
rouvrent que si un pic revient poste au calme. Reste le profil téléphone,
jamais mesuré.

## Le vrai téléphone (13/12, soir)

Redmi Note 9 Pro (Android 12, Chrome 158, écran 60 Hz, 392 px, densité
2,75), piloté depuis le PC par le débogage sans fil ; il lit le build de
production de `dev` (6bc2313) servi par le PC. Couche scène (celle de ce
téléphone, rien n'est forcé), téléphone froid (27 °C). Le scénario de la
barre : arrivée, puis balayage de six secondes, mesuré deux fois : tôt (de
3 à 9 s, avant que les paliers de `lib/paliers` aient le droit de juger) et
après 30 s (paliers posés : éco sur toutes les pages).

| page | à l'arrivée, images/s | pire image | après 30 s (éco), images/s | pire image |
|---|---|---|---|---|
| Accueil | 11 | 268 ms | 17 (une passe figée 7 s, non expliquée) | 201 ms |
| Services | 10 | 251 ms | 16 | 284 ms |
| Projets | 11 | 284 ms | 18 | 167 ms |
| Contact | 13 à 14 | 317 ms | 21 | 234 ms |
| Mémoire | 9 | 334 ms | 14 | 301 ms |

**Ce qu'on en tire :**
- **Le téléphone saccade vraiment, et c'est sa carte graphique.** L'émulé du
  même soir (Pixel 7, processeur divisé par quatre, carte du PC) tient 30 à
  60 images/s sur les mêmes pages : il ne sert pas à juger le mobile.
- C'est pire que le 04/10 : le 5e centile était de 8 à 10 images/s, il est
  de 4 à 7 à l'arrivée.
- Les paliers font leur travail (éco partout après 30 s, la cadence à peu
  près doublée), mais **l'éco ne suffit pas à cette carte** : 14 à
  21 images/s. Et les dix premières secondes, celles de la première
  impression, se passent en pleine qualité, à 10 images/s.
- L'émulé a rougi sur Services (de 0 à 2 images perdues à 45 à 117, une
  image de 179 ms dont 82 ms de recalcul de styles) : noté, pas enquêté,
  `perf-telephone` rapporte sans bloquer.

**Les suites possibles, à trancher :**
1. Partir bas sur un téléphone : commencer en sobre ou en éco et remonter si
   la cadence tient, au lieu de juger dix secondes en pleine qualité. La
   première impression passerait de 10 à 15-20 images/s, pour peu de code
   (`lib/paliers`).
2. L'A/B de la PR #199 sur ce téléphone : sur une carte à tuiles, conserver
   le tampon peut coûter ; la branche est gardée.
3. Ce que coûte l'éco sur cette carte, élément par élément : les temps
   graphiques par passe, sur le téléphone cette fois.
4. Quand même l'éco ne tient pas 30 images/s, proposer la couche amatl :
   c'est une décision de DA, pas de performance.

## B2 vérifié (13/12)

Sur la construction de production, carte graphique allumée, navigation
par le menu de page en page en 3D (Accueil, Services, Projets, Contact,
Mémoire, Accueil) : le cerf est là à chaque arrivée. Le défaut de montage
corrigé le 12/12 (PR #177) était la cause ; ce que Sylvain voyait sur le
serveur de dev s'y ajoutait.
5. Le cache de vent de l'herbe et le moment du démontage (cause 5).

Et à ajouter à la barre : le défilement des cinq pages sur la couche amatl.
