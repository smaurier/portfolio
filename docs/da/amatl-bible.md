# La bible de l'amatl : dessiner et animer en style codex

*Écrite le 10/12/2026 (K4), à partir de ce qui était déjà décidé : la spec
des trois couches (`docs/superpowers/specs/2026-11-02-trois-couches-design.md`),
le style tranché le 08/12 et la vision de Sylvain du 07/12 : « une sorte de
dessin animé avec les persos designés en style codex ». Ce qui est marqué
« à vérifier » ne s'affirme nulle part sur le site.*

## 1. Le principe : le dessin d'abord, l'outil ensuite

Le rendu d'un dessin animé dépend des dessins. Un outil d'animation ne fait
que les mettre en mouvement. On sépare donc deux chantiers :

1. **dessiner** les personnages et les décors (section 3) ;
2. **les mettre en mouvement** (section 4).

## 2. Le style : *in tlilli in tlapalli*, « l'encre noire, l'encre rouge »

- **Le trait d'abord.** Un contour noir continu, d'épaisseur constante,
  joints arrondis. Il cerne chaque pièce. Pas de hachure, pas de trait de
  construction.
- **Les aplats ensuite.** Des couleurs opaques, sans dégradé ni modelé,
  posées dans le trait. Le volume ne se dessine pas : il se lit par la
  superposition des pièces et par leurs couleurs.
- **Le profil.** Les figures sont vues de côté, l'œil dessiné de face dans
  une tête de profil (une amande blanche, la pupille noire touchant le haut).
  Les membres sont des pièces distinctes, lisibles une à une.
- **Le papier.** Le fond est l'*amatl*, un papier d'écorce battue : la
  fibre se voit, en une seule image (jamais un filtre SVG animé).
- **La palette.** Celle du site, pour que les trois couches parlent la même
  langue : le doré de l'aube, le turquoise du midi, la cendre et le corail du
  crépuscule, le violet de la nuit, plus l'ocre et le brun du cerf, le blanc
  d'os des bois. Les pigments réels des codex (Magaloni Kerpel, *The Colors of
  the New World*, Getty, 2014) sont **à vérifier** avant d'en tirer une
  palette « attestée » ; en attendant, c'est notre palette, dite comme telle.

## 3. Dessiner sans être illustrateur

- **On dessine nos propres figures dans ce style. On ne décalque pas les
  codex.** Aucun dieu à l'écran, aucune iconographie sacrée recopiée, les
  Cihuateteo jamais dramatisées (règles de DA du site).
- **Des pièces, pas des images.** Chaque personnage est un ensemble de
  pièces nommées, chacune avec son pivot : le corps, le cou et la tête,
  l'oreille, les bois, chaque patte, la queue. C'est ce qui le rend animable.
- **Le trait épais se dessine bien en vectoriel.** Une ligne qu'on double
  (un trait noir large, puis un trait de couleur plus étroit par-dessus) donne
  un membre ou un bois cerné de noir, sans dessiner deux contours.
- **Pour aller plus loin** : explorer les variantes d'un personnage avec un
  générateur d'images, choisir, puis remettre au propre en vectoriel (des
  aplats cernés de noir se vectorisent très bien). Le garde-fou de cette
  section s'applique à chaque image retenue.

## 4. Animer sans être animateur : la marionnette de papier

- **Le découpage** (*cutout*) : chaque pièce tourne autour de son pivot.
  C'est l'esthétique même de l'amatl, des figures de papier, et c'est
  faisable en code (SVG et GSAP, déjà dans le site). Rive vient seulement si
  le découpage plafonne (des bois qui plient, une course souple).
- **La grammaire d'apparition** : le trait se pose (`stroke-dashoffset`),
  puis les aplats viennent en fondu. La même que la spec.
- **Le récit suit le défilement**, comme la scène : les quatre chapitres du
  Centre (l'approche, le regard, le face-à-face, les chemins) sont quatre
  poses de la marionnette.
- **Le mouvement réduit** : la planche s'ouvre fixe, sur une pose lisible ;
  le dessin animé ne se joue que sur demande, d'un bouton (13.8).
- **Le budget** : moins de 50 Ko de SVG par planche. Tranché autrement par
  Sylvain le 11/12, quand les poses du cerf n'y tenaient pas : environ 60 Ko
  pour ce que montre l'arrivée, le reste chargé ensuite, sans JavaScript
  (cahier, section 7).

## 5. Le premier essai

Le cerf du Centre, en pièces, animé au défilement, sur papier d'amatl, dans
les deux faces : `Downloads/nahual-e1-e2/amatl-essai/index.html` (planche
autonome, hors du site). Il sert à juger la voie (le découpage) avant d'aller
plus loin.
