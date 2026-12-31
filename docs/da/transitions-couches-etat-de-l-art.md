# Les transitions entre les couches : état de l'art

*30/12/2026. Première étape du chantier des transitions entre la scène, la
planche et le texte. Trois recherches en parallèle (la 3D vers les lignes ;
les lignes vers le codex et le texte ; le chargement et le mouvement), puis
une lecture du code. Chaque fait porte sa source. **[lu]** : vu sur la page.
**[supposé]** : un jugement, à vérifier par un prototype ou une mesure.*

## 0. La demande, et ce qui existe

Sylvain, le 29/12 : “la 3D qui se déferait aux lignes de la 3D qui se
poserait en 2D et ces mêmes lignes qui feraient une transition organique
vers le style codex”, “puis on ferait l'inverse dans l'autre sens”, et
“quelque chose de sympa aussi pour passer du codex vers le texte”. Il
ajoute : “revenir à la 3D parfois ne la charge que très mal. Permettre une
animation entre les deux pourrait aussi peut-être permettre de donner un
peu de temps au contenu de charger.”

Ce que fait le code aujourd'hui (`lib/bascule-couche.ts`,
`stag-scene/use-bascule-couche.ts`, `stag-scene/persistent-scene.tsx`) :

- **De la scène à la planche** : la scène rend une image (`toDataURL`), on
  la fige au-dessus de la planche et on l'écarte comme une fouille
  (1 100 ms). Le `<Canvas>` est **démonté** : le contexte WebGL est libéré.
- **De la planche à la scène** : la planche reste au-dessus 1 200 ms, puis
  s'écarte. Le `<Canvas>` est **remonté** : contexte, géométries, textures,
  programmes et chaîne d'effets se recréent.
- **Vers le texte et depuis lui** : bascule directe, sans animation, et
  c'est voulu (`globals.css`, mode récit : “lecture calme, zéro
  animation”, pensé pour les troubles vestibulaires).
- **Sous mouvement réduit** : bascule directe partout.

Ce que la spec des trois couches (02/11, section 5) a posé et qui reste
vrai : jamais deux couches vivantes à la fois (le pire cas de perf) ; un
passage interruptible ; aucune morph sous mouvement réduit. Elle disait
aussi : “l'organique vient de la composition [...] jamais du shader”. La
demande du 29/12 revient sur ce dernier point. La section 6 dit à quel
prix.

## 1. Le retour vers la 3D : mesurer avant d'animer

**Le rechargement est attendu.** La documentation de react-three-fiber
le dit : “think twice before you mount/unmount things”, remonter oblige à
réinitialiser les tampons et à recompiler les matériaux ; elle conseille de
basculer `visible` plutôt que de démonter ([r3f, pitfalls](https://r3f.docs.pmnd.rs/advanced/pitfalls)) **[lu]**.
Notre bascule démonte. Ce que Sylvain voit au retour est donc probablement
ce que la doc annonce. C'est une hypothèse tant que ce n'est pas mesuré.

**Garder le canvas monté, sans qu'il dessine.** `frameloop="never"`
existe : la boucle de r3f s'arrête complètement, `invalidate()` ne fait plus
rien, et seul `advance()` rend une image (code source de r3f,
`packages/fiber/src/core/loop.ts`) **[lu]**. Le canvas caché ne coûte alors
plus de calcul, seulement sa mémoire GPU **[supposé]**. Le retour devient
un simple `setFrameloop("always")`.
*Contre* : la mémoire tenue pendant toute la planche, sur un téléphone
modeste ; et la spec du 02/11 avait libéré le contexte pour la tenue de la
planche. Les deux se mesurent.

**Si on garde le démontage**, il y a deux leviers :
- `renderer.compileAsync(scene, camera)` (three.js, PR #19752, 2023) : avec
  `KHR_parallel_shader_compile`, il compile sans bloquer avant le premier
  rendu **[lu]**. Ses limites : l'extension manque dans Firefox (MDN), le
  lien bloque encore le fil principal sous WebKit (bug 251514), et il faut
  compiler avec les mêmes lumières que le rendu final, car elles changent la
  clé du cache **[lu]**.
- **Les textures** : leur envoi (`texImage2D`) reste un blocage, que
  `compileAsync` ne couvre pas ; les textures compressées (KTX2)
  l'atténuent **[lu]**.

**Pourquoi l'animation ne peut pas être le remède.** Si la compilation
tombe pendant la transition, c'est la transition qui saccade, au moment
même où l'on veut charmer **[supposé, d'après les blocages lus ci-dessus]**.
Aucune étude chiffrée trouvée sur l'attente perçue pendant une animation.
Nielsen Norman Group : 0,1 s paraît instantané, 1 s garde le fil de la
pensée, 10 s perd l'attention ([NN/g](https://www.nngroup.com/articles/response-times-3-important-limits/)) **[lu]**.
Une transition de 1 à 2 s se remarque déjà, elle ne cache pas un
chargement de plusieurs secondes.

**Les mesures à faire d'abord** (étape 2 du chantier), sur le bureau et sur
le Redmi :
1. le panneau Performance sur un aller-retour planche vers scène : les
   longues tâches (plus de 50 ms) au retour, leur durée, leur moment ;
2. `performance.now()` autour du montage du canvas, du premier rendu, de la
   compilation, de la fin des textures ;
3. `renderer.info` (`programs.length`, `memory.geometries`,
   `memory.textures`) au premier aller-retour puis au dixième, pour voir si
   la mémoire monte (des fuites au démontage sont rapportées : r3f #3093,
   forum three.js du 22/09/2026) **[lu]** ;
4. A/B : canvas démonté contre canvas monté en `frameloop="never"`, temps
   de retour et mémoire, et la tenue de la planche dans les deux cas ;
5. cache froid contre cache chaud : Chrome garde sur disque les programmes
   compilés, clés par le source des shaders **[lu]**, ce qui pourrait
   expliquer le “parfois”.

## 2. De la 3D aux lignes

| Technique | Ce qu'elle donne | Coût | Contre |
| --- | --- | --- | --- |
| Sobel sur profondeur et normales, le style Moebius ([Maxime Heckel, 26/03/2024](https://blog.maximeheckel.com/posts/moebius-style-post-processing)) **[lu]** | un trait d'encre irrégulier, silhouettes (profondeur) et arêtes internes (normales), épaisseur réglable | deux rendus de plus par image et un filtre plein écran **[déduit du code lu]** | le triple du travail géométrique : intenable en continu sur le Redmi |
| Sobel sur la luminance ([Codrops, crayon, 29/11/2022](https://tympanus.net/codrops/2022/11/29/sketchy-pencil-effect-with-three-js-post-processing/)) **[lu]** ; `SobelOperatorShader` de three.js | un trait de crayon, grain par bruit | une seule passe | rate les arêtes entre deux zones de même valeur |
| Coque inversée (Hi-Fi Rush ; [Codrops, The Sleepers, 10/07/2026](https://tympanus.net/codrops/2026/07/10/the-sleepers-creating-an-atmospheric-webgl-experience-with-lightweight-techniques/)) **[lu]** | un contour épais et net autour des maillages | un second dessin des maillages, pas de passe plein écran | épaisseur uniforme, pas de trait sur le relief du terrain |
| Arêtes géométriques, `EdgesGeometry` et `LineSegments2` **[extrait de doc]** | de vraies polylignes, d'épaisseur en pixels | calcul fait une fois, quasi gratuit ensuite | seulement les arêtes vives : bon pour le cerf, pas pour un paysage |
| `Outline` de pmndrs ([doc](https://react-postprocessing.docs.pmnd.rs/effects/outline)) **[lu]** | une surbrillance d'objet choisi | demi-résolution par défaut | lit comme une sélection, pas comme un dessin |

**Ce que font les films.** Sur *Paperman* (Disney, 2012), l'outil Meander
attache des traits 2D à un personnage 3D : ils suivent son animation mais
restent dessinés ([Disney Animation, Meander](https://disneyanimation.com/technology/meander-1/)) **[lu]**.
Sur *Spider-Verse* (2018), des lignes d'encre sont attachées au
personnage ; un modèle appris sur les dessins des artistes en propose une
première pose, que les artistes poussent à la main ([fxguide, “Ink Lines
and Machine Learning”, Pav Grochola, Sony Imageworks](https://www.fxguide.com/?p=246246)) **[lu]**.
Leçon commune : **le trait est un objet 2D piloté par la 3D, pas un
filtre**. C'est exactement le passage que nous voulons : du trait calculé
vers le trait dessiné.

**Le retrait de la couleur.** The Sleepers révèle la couleur par un seuil
sur une texture : un pixel passe quand la progression dépasse sa valeur
(`step`), un échantillon par pixel **[lu]**. À l'envers, la couleur se
retire selon un masque. Notre papier d'amate existe déjà en texture
(`public/amatl/fibre.webp`) : la couleur pourrait se retirer **le long des
fibres du papier** **[supposé, une idée, pas un précédent]**.

**L'aplatissement.** On éloigne la caméra en refermant le champ pour garder
le sujet à la même taille, puis on bascule sur une caméra orthographique
cadrée pareil (fil three.js, 06/09/2019) **[lu]**. Coût nul, et la matrice
reste standard, donc les ombres et les effets aussi **[supposé]**.
*Contre* : c'est le travelling compensé de *Vertigo*, fait pour donner le
vertige. Un déclencheur vestibulaire connu (zoom de grands objets, MDN ;
WebKit) **[lu]**.

**Vectoriser les lignes en direct** : personne ne le fait sur le web, et
c'est trop lourd sur mobile (marching squares, Potrace, puis simplification)
**[extrait, supposé pour le coût]**. Les films ne vectorisent pas non plus :
leurs courbes existent déjà.

**Aucun site primé** faisant passer une scène du réel au croquis n'a été
trouvé et confirmé. Une piste non regardée : la page “3D sketches”
d'Awwwards.

## 2 bis. Styliser le trait (30/12)

Devant la planche d'intention, Sylvain : “le tracé fait grossier [...] de
la 3d a la 2d, on pourrait peut etre styliser non ?”. Le Sobel brut de la
section 2 donne un trait épais et baveux, et bruité : chaque brin d'herbe
fait un trait, l'herbe devient une masse noire.

**Le trait à rejoindre.** Covarrubias, sur les codex mixtèques : les scènes
sont “painted in flat colours, outlined with a remarkably precise and even
black or red line” (*Indian Art of Mexico & Central America*, 1957, extrait
publié par [Mexicolore](https://www.mexicolore.co.uk/aztecs/writing/mixtec-designs)) **[lu]**.
Le même passage décrit le support, “folded into regular squares like a
screen” : le paravent **[lu]**. Le “frame line” de Donald Robertson (1959),
cité pour ce trait qui cerne les aplats, n'a pas été lu dans son texte : à
vérifier avant de le citer. Le défaut du trait actuel n'est donc pas d'être
égal : c'est d'être sale.

| Technique | Ce qu'elle donne | Coût | Contre |
| --- | --- | --- | --- |
| Identifiants de surface ou d'objet (Omar Shehata, [2022](https://omar-shehata.medium.com/better-outline-rendering-using-surface-ids-with-webgl-e13cdab1fd94)) **[extrait]** | des contours propres, sans les faux bords des normales et de la profondeur | un rendu de plus | il faut numéroter les maillages ; des défauts là où les objets se touchent ([Red Blob Games](https://www.redblobgames.com/x/1942-isometric/)) **[extrait]** |
| Épaisseur par sommet, *Guilty Gear Xrd* ([Arc System Works](https://docswell.com/s/ASW_Academy/5LVY67-GG-Toonline-Eng)) **[lu]** | un trait “au stylo” : fin sur les détails, épais sur les grands volumes, mis à l'échelle par la distance | une coque inversée | réglé à la main, sommet par sommet |
| Quels traits tracer ([Cole et al., 2008](https://gfx.cs.princeton.edu/proj/ld3d/)) **[extrait]** | les contours occultants portent 50 à 65 % des traits des dessinateurs | un calcul sur le maillage | hors de portée sur des images figées **[supposé]** |
| XDoG ([Winnemöller, 2012](https://users.cs.northwestern.edu/~sco590/winnemoeller-cag2012.pdf)) **[extrait]** | un trait d'encre et des valeurs, sur la couleur | une passe, très parallèle | bruité sur les textures, ici l'herbe |
| Vectoriser une fois ([Potrace en JS](https://github.com/kilobtye/potrace)), puis tracer d'épaisseur variable ([perfect-freehand](https://github.com/steveruizok/perfect-freehand) : `thinning`, `taper`) **[lu]** | des courbes lisses, un trait effilé aux bouts | aucun chiffre trouvé | à mesurer sur le Redmi ; une fois au geste, pas en direct (section 2) |

**Les essais, sur la vraie scène de l'accueil**, en face claire et en face
obscure, calculés sur ses vraies passes :
- **A, aujourd'hui** : le Sobel brut ;
- **B, le trait égal** : les bords d'objet (une couleur par maillage, les
  décors plats fondus dans le sol), les fortes ruptures de profondeur et
  les arêtes vives, réduits à un squelette d'un pixel puis tracés d'une
  seule épaisseur ; l'herbe sort des passes et revient en touffes de trois
  brins, clairsemées ;
- **C, le pinceau** : le même squelette, plus épais près et à l'ombre,
  effilé aux bouts ;
- **D, le lavis** : XDoG sur la couleur.

Ce qu'ils montrent :
- les identifiants d'objet font l'essentiel : sans eux l'herbe (20 086
  brins) noie tout, et le carré de pierre sous le cerf dessinait un trapèze
  tant qu'il avait son propre identifiant ;
- la planche de nuit est déjà un trait, couleur d'os sur l'indigo : de nuit,
  le passage va du trait au trait ;
- D reste bruité dans l'herbe, de jour comme de nuit ;
- en gros plan, le squelette fait des marches ; la vectorisation et le
  lissage les effacent **[supposé]**.

**Reco : B, le trait égal**, à l'épaisseur du contour de la planche, de
jour comme de nuit : c'est le trait des codex. *Contre* : plus raide que C
en gros plan, et les montagnes lointaines y pèsent autant que le cerf. C a
plus de main, mais sa modulation par la lumière vient de l'illustration
occidentale, pas du codex. *Coût* : un quatrième rendu au geste (les
identifiants), puis le squelette et la vectorisation, une fois, dans un
worker **[supposé, à mesurer sur le Redmi]**.

**Sylvain choisit C, le pinceau** (30/12). Ce qui le porte : le passage
devient une progression, de la 3D au dessin à la main (C), puis au codex
(le trait égal de la planche) ; avec B, l'étape du milieu serait déjà le
codex. Ses contres : une épaisseur minimale pour le trait lointain (sinon il
scintille) ; de nuit, l'ombre vient du foyer et non de la lumière du jour ;
un coût par point à mesurer sur le Redmi.

## 3. Des lignes au codex

**Pas de morph trait pour trait** : le morphing de chemins (MorphSVG,
Flubber) suppose deux formes proches, et deux dessins différents donnent de
la bouillie **[supposé, cohérent avec la doc MorphSVG]**. Confirmé comme
piste : une encre qui boit les traits pendant que ceux de la planche se
tracent.

**L'encre qui boit**, par ordre de préférence :
1. un masque de bruit seuillé sur un seul quad WebGL, le moins cher
   ([GL Transitions](https://tympanus.net/codrops/discover/gl-transitions/), une seule variable de progression) **[supposé pour le coût]** ;
2. une tache vidéo en masque : le plus beau pour un poids fixe, décodage
   variable sur mobile **[supposé]** ;
3. le filtre SVG `feTurbulence` : rendu fluide sur ordinateur, poussif sur
   iOS, parfois un onglet rechargé sous Safari ([forum GreenSock](https://greensock.com/forums/topic/33075-gsap-and-feturbulence-mobile-performance/)) ;
   bogue de charge ouvert chez Mozilla (1845890) **[lu, ce sont des
   témoignages]**.

**Le tracé.** DrawSVG est gratuit depuis 2025, avec tout GSAP ([Webflow](https://webflow.com/blog/gsap-becomes-free)) **[lu]** ; `stroke-dashoffset`
fait la même chose à la main. Nos planches ont 250 à 350 chemins dans leur
premier fichier (`public/amatl/centre.svg`, `sud.svg`), plus 0,7 à 1,3 Mo
dans le second. Tout tracer en même temps saturerait un téléphone
**[supposé]** : seuls les contours maîtres (le cerf, les grandes masses,
une trentaine) se tracent, et les aplats arrivent par le masque d'encre.

**L'ancre : le cerf.** Les View Transitions ne servent pas ici : le cerf 3D
est dans un canvas, ce n'est pas un élément du document qu'on puisse
nommer ([Chrome, View Transitions en même document](https://developer.chrome.com/docs/web-platform/view-transitions/same-document)) **[lu pour l'API, supposé pour notre cas]**.
L'ancre se fait par projection : la position et la taille du cerf 3D à
l'écran, et le cerf de la planche calé dessus (le principe FLIP). Material
appelle cela un *container transform* : un seul élément change de forme, le
reste suit un même axe ([Material Motion](https://material.io/design/motion/the-motion-system.html)) **[lu]**.

## 4. Du codex au texte

**Le sens est sourcé.** Molina (1571) glose *tlacuilo* par “escriuano, o
pintor” ([Online Nahuatl Dictionary, Wired Humanities](https://nahuatl.wired-humanities.org/node/172706)) **[lu]**.
Écrire et peindre sont un seul geste : des traits peints qui se couchent en
lignes d'écriture ont une source.

**Aucun précédent.** Les codex numériques de référence (le Codex de
Florence du Getty, 2023, transcriptions et traductions sur IIIF ; le Codex
Mendoza de la Bodleian) posent l'image et le texte côte à côte : rien ne
passe de l'une à l'autre par l'animation **[lu en partie : les pages du
Getty sont revenues tronquées]**. Aucun Codex Borgia animé trouvé. Le
passage est à inventer.

**Les pièces techniques :**
- **Le texte reste du vrai texte.** Un découpage par ligne (SplitText,
  gratuit depuis 2025) ; attendre `document.fonts.ready` ; ne pas animer des
  centaines de lettres ; masquer les copies découpées aux lecteurs d'écran.
  L'auteur de la démo Codrops prévient que son balisage n'est pas accessible
  ([Codrops, 14/05/2025](https://tympanus.net/codrops/2025/05/14/from-splittext-to-morphsvg-5-creative-demos-using-free-gsap-plugins/)) **[lu]**.
- **Un trait par ligne** : un coup de pinceau se trace là où la ligne de
  texte va vivre, puis le texte apparaît dessus, ligne après ligne
  **[supposé]**. À l'inverse, les lignes se relèvent en traits.
- **Le conteneur** : la View Transition en même document fonctionne ici,
  car la planche et le texte sont deux éléments du document (Chrome 111,
  Firefox 144, Safari 18) **[lu]**. Le site l'utilise déjà pour le miroir
  (#330).
- **Le paravent qui se replie** : le codex est un paravent plié en
  accordéon. En CSS 3D, quelques panneaux et un `rotateY` par charnière, peu
  coûteux ([Codrops, 14/01/2020](https://tympanus.net/codrops/2020/01/14/3d-folding-technique/) ;
  [Josh Comeau](https://joshwcomeau.com/react/folding-the-dom/) : l'ombre qui
  s'accentue avec le pli) **[lu]**.
  *Contre* : la rotation est un déclencheur vestibulaire cité par WebKit
  ([WebKit, 2017](https://webkit.org/blog/7551/responsive-design-for-motion/)) **[lu]**,
  et l'on entre justement dans la couche refuge.

## 5. Le mouvement et l'accessibilité

- **WCAG 2.3.3, Animation from Interactions** (AAA) : la transition est
  déclenchée par une interaction et n'est pas essentielle, donc elle doit
  pouvoir être évitée : `prefers-reduced-motion` ou une préférence du site
  ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)) **[lu]**.
  Le site le fait déjà (bascule directe).
- **WCAG 2.2.2, Pause, Stop, Hide** : ne vise pas une transition de moins de
  5 s lancée par l'utilisateur ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)) **[lu]**.
  Le critère RGAA 13.8 (contenu en mouvement) est le correspondant ; son
  texte officiel n'a pas été relu dans cette recherche.
- **À la place, sous mouvement réduit** : un fondu court plutôt qu'un saut
  (Smashing Magazine, 2020) **[extrait]**. Les mouvements à risque dans notre
  cas : le zoom, l'aplatissement de perspective, la rotation de caméra, la
  translation d'une grande surface.
- **Les durées** : au-delà de 1 s, l'attente se remarque (NN/g) **[lu]**.
  Material plafonne ses plus longues transitions à 1 000 ms **[non vérifié
  sur la page officielle]**. Une bascule de couche n'est pas un geste
  d'interface ordinaire, mais à 9-14 images par seconde sur le Redmi, une
  transition de 2 s non interruptible se vit comme un blocage. La nôtre est
  déjà interruptible : à garder.

## 6. La recommandation, et son contre

**Figer la 3D en trois calques, puis tout faire en 2D.** Au geste sur la
truelle (le design du 02/11 fige déjà une image à ce moment), la scène rend
**une fois** trois images : la couleur, la profondeur, les normales. Puis le
canvas se met en pause, et toute la transition travaille sur des images
fixes, en un seul quad :
1. la couleur se retire le long des fibres du papier ;
2. les lignes montent, calculées par le filtre de Moebius sur la profondeur
   et les normales **figées** : le trait de la vraie 3D, sans rien rendre
   d'autre ;
3. l'image de traits glisse et se met à l'échelle pour que le cerf tombe
   sur le cerf de la planche ;
4. l'encre boit les traits pendant que les contours maîtres de la planche
   se tracent, et que ses aplats arrivent par le même masque.

Le retour joue la même chose à l'envers, à condition que la scène soit
prête à la fin : c'est ce que la mesure doit établir. Le codex vers le
texte : **le paravent**, choisi par Sylvain le 30/12 devant la planche
d'intention. La planche se replie en accordéon et découvre le texte, en
moins d'une seconde. Ma reco était un trait par ligne, sans rotation : le
contre du paravent reste la rotation (section 5), et sous mouvement réduit
la bascule reste directe. Les deux faces, claire et obscure, sont à tenir.
**Construit le 30/12** (`lib/paravent`, `components/amatl/paravent.tsx`) :
quatre copies de la planche, chacune tournant autour de son bord gauche,
posées image par image (le mode récit coupe les animations CSS). Le pli part
après la première image peinte des panneaux : les masques de la planche de
nuit, copiés quatre fois, coûtaient 0,4 s à peindre et mangeaient tout le
pli. Vers la planche, le paravent attend qu'elle ait posé son premier
cadrage avant de la copier.

**La scène vers la planche, construite le 30/12** (`lib/trait`,
`passage-au-trait.tsx`), d'abord sans le calage du cerf (fait le 31/12, plus
bas). Au geste, la scène en pause
rend quatre passes hors écran (normales, profondeur, une couleur par objet,
l'herbe), lues sans bloquer le pipeline ; un worker en tire le trait du
pinceau (environ 110 ms pour 1440 × 900 au bureau) ; un seul quad WebGL joue
le passage au-dessus de la planche, qui apparaît là où l'encre a bu. Ce que
le film a appris :
- compiler les programmes des passes au geste figeait l'écran 700 ms : ils
  se compilent désormais sous le voile, avec les chauffes annexes ;
- la cible hors écran rend en linéaire : le worker ramène les passes en
  sRGB, où les seuils de l'essai ont été réglés ;
- la couleur se retire dès le geste, sur sa propre horloge ; le trait monte
  quand il est là, l'encre attend la planche ;
- au téléphone, l'herbe a moins de brins : elle se reconnaît à son nom, pas
  à son nombre.

**Le cerf calé, construit le 31/12** (`lib/trait/calage`,
`components/amatl/calage-planche.ts`), reco appliquée : seul le cerf bouge,
de face puis de profil. Les passes rendent le cerf seul (rien devant lui :
au Nord en gros plan, des fleurs cachent ses pattes) ; sa silhouette donne
ses pieds et sa hauteur à l'écran, et s'il nous fait face (plus haut que
large). La planche, montée dessous, pose son cerf sur ces pieds, à cette
hauteur, dans sa pose de face (le corps de profil, la tête vers nous) tant
que le passage dure ; le passage fini, il va à sa place en 1,1 s, et reprend
sa pose à mi-chemin. Le reflet du Nord suit. Pris dans la glace de l'Est, il
ne quitte pas son bloc : pas de calage. Mesure du jour : l'écart n'était
plus de 2,2 fois (le cerf de la planche fait 0,97 à 1,3 fois le cerf 3D à
l'accueil) ; c'est la place et la pose qui sautaient. *Contres* : le retour
de la planche vers la scène n'a pas de calage (la planche part avant que le
trait de la scène se dessine, les deux cerfs ne sont jamais à l'écran
ensemble) ; le cerf de face de la planche garde le corps de profil.
Oracle : `tests/e2e/cerf-cale.spec.ts`, mesuré contre les sommets du cerf
3D projetés un à un.

**Le retour de la planche vers la scène, construit le 30/12** : le même
quad, à l'envers. La planche attend que la scène ait rendu (#343), puis
l'encre se retire et découvre le papier ; le trait, tiré de la scène
revenue, s'y dessine en se posant ; la couleur revient le long des fibres,
lue à chaque image sur la scène vivante, pour que la fin tombe sur la 3D qui
reprend, sans saut. Il remplace le dégagement de gauche à droite.

**Le retour du texte vers la scène, construit le 30/12** : le même retour,
parti d'une feuille vide. La page devient papier tout de suite ; la scène se
monte dessous (le mode récit l'avait démontée) ; la feuille attend qu'elle
ait rendu et chauffé ses programmes (au plus 4 s : avant, ses modèles restent
cachés, et le trait ne trouvait que le sol) ; puis son trait se dessine et sa
couleur revient. *Contre* : environ 1,4 s de feuille blanche au bureau, le
temps de remonter la scène ; la garder montée sous le texte irait contre le
choix du mode récit (le calme, la batterie).

**Pourquoi celle-là** : elle respecte la règle du 02/11, jamais deux couches
vivantes, car la 3D ne rend qu'une fois ; le prix est le même sur le
bureau et sur le Redmi, puisque c'est un filtre sur des images fixes ; le
trait est celui de la vraie 3D, comme le demande Sylvain ; et elle réutilise
le chemin de capture qui existe.

**Son contre** :
- **la 3D ne bouge plus pendant qu'elle se défait** : pas d'aplatissement
  de caméra, c'est l'image qui se pose. C'est le prix de la tenue sur
  téléphone. La variante “3D vivante” (lignes calculées en direct,
  aplatissement par la caméra, sur le bureau seulement) donnerait un geste
  plus spectaculaire, avec deux rendus de plus par image et un risque de
  vertige ;
- **un à-coup au départ** : trois rendus d'un coup, peut-être 200 à 300 ms
  sur le Redmi **[supposé, à mesurer]**, au moment du geste ;
- **le chantier est gros** : un filtre, un masque, un tracé et un calage du
  cerf, pour cinq planches qui ont chacune leur cerf et leur composition ;
- **ce n'est plus “jamais du shader”** : l'organique vient en partie du
  filtre. La composition (le cerf à la même place, les masses qui riment)
  reste la condition pour que le filtre ne fasse pas effet de démo.

## 7. La suite

1. ~~Mesurer le retour vers la 3D~~ : fait le 30/12 ; la scène reste
   montée en pause sous la planche, qui part quand la scène a rendu (#343).
2. ~~Une planche de 6 à 8 images~~ : faite le 30/12 avec la vraie matière
   du site. Elle a montré deux choses : le cerf 3D de l'accueil nous fait
   face quand celui de la planche est de profil (la planche a une pose de
   face) ; et le cerf de la planche est 2,2 fois plus grand que le cerf 3D,
   donc caler l'un sur l'autre zoome toute l'image (un mouvement à risque,
   section 5) et le trait figé s'y épaissit.
3. ~~Choisir le trait~~ : C, le pinceau (section 2 bis). Construire, dans
   l'ordre : ~~le paravent de la planche au texte et retour~~ (fait le
   30/12) ; ~~la scène vers la planche avec le trait choisi~~ (fait le 30/12)
   et ~~le calage du cerf~~ (fait le 31/12 : de face puis de profil, seul le
   cerf bouge, section 6) ; les retours : ~~de la planche vers la
   scène~~ et ~~du texte vers la scène~~ (faits le 30/12). Chaque fois dans
   les deux faces. À mesurer sur le Redmi.
4. **Ensuite, un audit et un nouvel état de l'art** de ce qui aura été
   construit, pour voir ce qui s'améliore encore (demande de Sylvain).

## Références à regarder

1. **Paperman** (Disney, 2012) : le trait 2D qui suit une 3D sans être un
   filtre. Regarder sa stabilité pendant les rotations.
2. **La démo Moebius de Maxime Heckel** (lien section 2) : le trait de la
   profondeur et des normales, et son tremblement.
3. **The Sleepers** (Codrops, juillet 2026) : la révélation par masque de
   seuil, à lire à l'envers pour nous.
4. **Into the Spider-Verse** (2018) : l'encre nette, poussée à la main,
   qui change avec l'angle.
5. **GL Transitions** (Codrops) : le catalogue des transitions par
   masque, une seule variable de progression.
6. **Folding the DOM** (Josh Comeau) : le pli et son ombre, pour le
   paravent.
7. **Le Codex de Florence numérique** (Getty) : comment l'édition de
   référence tient l'image et le texte, côte à côte.
