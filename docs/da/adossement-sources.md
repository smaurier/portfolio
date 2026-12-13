# Adosser le site à ses sources

*Commencé le 12/12/2026. Chaque affirmation culturelle ou historique que le
site fait au visiteur, relue contre les sources primaires publiques, avec son
niveau et un verdict. Le site est cité en ce moment par Mexicolore (« Link of
the Month », décembre 2026) : des enseignants le lisent. Ce document propose ;
les textes du site ne changent qu'au go de Sylvain, une correction à la fois.*

## Comment lire ce document

**Niveau de l'affirmation** :

- **documenté** : un texte primaire le dit (folio cité) ;
- **partiellement attesté** : une partie est dans les sources, une partie non ;
- **reconstruction** : déduit des sources par les spécialistes, sans texte qui
  le dise ;
- **moderne** : une lecture savante du XXᵉ siècle, ou une invention du site ;
- **faux** : contredit par les sources.

**Verdict** : **colle** · **à nuancer** (vrai en partie, ou dit plus fort que
la source) · **ne colle pas** (contredit) · **citer mieux** (juste, mais une
source plus précise ou plus forte existe).

**Ce qui a été relu le 12/12** :

- le Codex de Florence sur le site du Getty Research Institute
  (<https://florentinecodex.getty.edu/>) : le nahuatl, l'espagnol de Sahagún
  et la traduction anglaise d'Anderson et Dibble, folio par folio ;
- l'*Historia general* dans l'édition Bustamante, Mexico, 1829, tomes I et II,
  texte intégral sur archive.org
  ([t. I](https://archive.org/details/historiagenerald01saha),
  [t. II](https://archive.org/details/historiagenerald02saha)) ;
- Alonso de Molina, *Vocabulario*, 1571, par le Nahuatl Dictionary de
  l'Université d'Oregon (<https://nahuatl.wired-humanities.org/>).

Ce qui n'a **pas** été relu ce jour-là est dit sur la ligne (« non relu »).

## 1. Où le site parle de culture

Les pages (`src/lib/routes.ts`) : l'accueil (Centre, jade), Services (Est,
doré), Projets (Sud, turquoise), Contact (Ouest, cendre), Mémoire (Nord,
obsidienne), le Codex (les cinq directions), les Crédits.

| Fichier | Ce qu'il dit au visiteur |
|---|---|
| `src/dictionaries/fr.json` (le français fait foi ; `en.json` et `es.json` en sont les traductions et suivent chaque correction) | `common.direction`, `common.seuils`, `common.seuilsNuit`, `common.sceneDescriptions`, `common.cardinalAnnouncement`, `common.traces.lines`, `common.cantar`, `common.xolotlSeen`, `closure.*`, `lab.loadingPhrases`, `home.chapters`, `memoire.intro`, `memoire.entries`, `memoire.creditNote`, tout `codex.*` (cosmos, quatre directions, soleils, ollin, tonalpohualli, monde, entités, Xolotl, totem, respect, inspirations, sources), `credits.sections`, `metadata.description` |
| `src/lib/cantares.ts` | un chant des *Cantares mexicanos* par direction, cité sous la scène et en mode lecture |
| `src/lib/tonalpohualli.ts`, `src/lib/footer-aztec-year.ts` | les noms et les gloses des jours et des années |
| `docs/da/centre-sources.md`, `est-sources.md`, `sud-sources.md`, `ouest-sources.md`, `nord-sources.md`, `cantares-choix.md`, `cihuateteo-entree-sortie.md` | les bases documentaires de chaque direction |
| `docs/da/amatl-cahier-dessin.md` | ce que dessinent les planches de l'amatl (§ 9 Sud, § 10 Ouest) |

Ordre de la relecture : le Sud et l'Ouest d'abord (les planches de l'amatl en
cours s'appuient dessus), puis l'Est, le Centre, le Nord, et enfin le Codex
général (soleils, tonalpohualli, entités, sources) et les gloses du calendrier.

## 2. Le Sud · Huitztlampa (page Projets)

### Ce que disent les sources primaires

- **Codex de Florence III, chapitre 1** : à Coatepec, près de Tula, vit Coatl
  icue, mère des Centzonuitznaua ; leur sœur aînée est Coyolxauhqui ; Coatl
  icue fait pénitence en balayant
  ([f. 1r](https://florentinecodex.getty.edu/book/3/folio/1r)). Une boule de
  plumes descend sur elle, elle la met à sa taille et conçoit ; ses enfants
  décident de la tuer
  ([f. 1v](https://florentinecodex.getty.edu/book/3/folio/1v)).
  Huitzilopochtli naît au moment où ils arrivent au sommet, armé de son
  bouclier, de ses dards et de son propulseur bleu (*xiuhatlatl*), des
  rayures bleues sur les cuisses et les bras ; un certain Tochancalqui allume
  le xiuhcoatl, que l'espagnol de Sahagún décrit comme « una culebra, hecha
  de teas » (un serpent fait de torches) ; Huitzilopochtli transperce
  Coyolxauhqui et lui tranche la tête ; son corps tombe en morceaux au pied de
  la montagne ([f. 3r](https://florentinecodex.getty.edu/book/3/folio/3r)).
  Il chasse les quatre cents quatre fois autour de la montagne ; les rares
  survivants s'enfuient **vers le sud**, et le manuscrit du Palais royal
  ajoute que ce lieu s'appelle Uitztlampa
  ([f. 3v](https://florentinecodex.getty.edu/book/3/folio/3v)).
- **La lecture astrale n'est pas dans le texte.** Ni la lune ni les étoiles
  n'apparaissent dans le chapitre. Anderson et Dibble les donnent en note
  (f. 1r, note 3), en citant Alfonso Caso, *The Aztecs, People of the Sun*,
  1958, p. 53 : les étoiles « conduites par la lune », et le soleil
  Huitzilopochtli « armé d'un rayon de lumière ». Dans le même Codex, la lune
  est Tecuciztecatl (livre VII, chapitre 2).
- **Codex de Florence III, appendice** : après quatre ans, les guerriers morts
  deviennent colibris, loriots et papillons, et viennent sucer les fleurs sur
  la terre ([f. 29r](https://florentinecodex.getty.edu/book/3/folio/29r)).
- **Codex de Florence VI** : de l'aube à midi, ce sont les guerriers morts qui
  escortent le soleil ; à midi, ils le remettent aux femmes et se dispersent
  en suçant les fleurs
  ([f. 141r](https://florentinecodex.getty.edu/book/6/folio/141r)).
- **Molina, 1571** : « xiuitl. año, cometa, turquesa e yerua » (II, f. 159v),
  [Nahuatl Dictionary, *xihuitl*](https://nahuatl.wired-humanities.org/content/xihuitl).
- **Les couleurs des directions** varient selon les sources. L'[*Historia de los mexicanos por sus pinturas*](https://archive.org/details/historia-de-los-mexicanos-por-sus-pinturas), éd. García Icazbalceta, 1891, relue
  le 13/12, ne donne aucune direction : elle ne colore que deux des quatre
  fils, le Tezcatlipoca « colorado » et le « negro » (p. 228-229). Le
  Codex Borgia lu par Seler : pl. 27 (I, p. 348), pl. 32 (II, p. 10), pl. 45 (II, p. 70), peint le Sud en rouge sur les trois planches ; le bleu du Sud
  est celui de Huitzilopochtli (III, f. 3r).

### Les affirmations

| N° | Où | Ce que dit le site | Niveau | Verdict | Source publique |
|---|---|---|---|---|---|
| S1 | `seuils.turquoise` | « Tu entres dans le midi » | documenté | colle | le midi dit le sud ; les quatre cents fuient vers le sud (III, f. 3v) |
| S2 | `sceneDescriptions.turquoise` | « Huitztlampa, terre des épines et des fleurs » | partiellement attesté | colle | *huitztli*, l'épine ; là où demeurent les guerriers morts, « there were the magueys, the *tziuactli* plants, the mesquite groves » ([III, f. 29r](https://florentinecodex.getty.edu/book/3/folio/29r)) ; les fleurs sont celles des guerriers revenus (même folio) |
| S3 | `sceneDescriptions.turquoise`, `cardinalAnnouncement.turquoise`, amatl § 9 (temps IV) | « Huitzilopochtli veille sur ce qui pousse » | moderne | à nuancer (corrigé le 12/12 : les guerriers morts, en colibris dans la description, jusqu'au midi dans l'annonce) | aucune source relue ne donne à Huitzilopochtli ce qui pousse ; ce qui touche aux fleurs, ce sont les guerriers devenus colibris (III, f. 29r ; VI, f. 141r) |
| S4 | `sceneDescriptions.turquoise` | « teintes turquoise de mosaïque Xiuhtecuhtli » | partiellement attesté | à nuancer (corrigé le 12/12 : « teintes de mosaïque de turquoise ») | le bleu du Sud est attesté (propulseur et rayures bleus, III, f. 3r) ; Xiuhtecuhtli est le feu, et le Centre du Codex du site |
| S5 | `codex.cosmos` | « Sud · Huitzilopochtli · turquoise », « le colibri guerrier » | documenté, avec variantes | à nuancer (léger), à reprendre avec la table du cosmos | l'*Historia de los mexicanos por sus pinturas*, relue le 13/12, ne donne aucune direction ; le Codex Borgia peint le Sud en rouge (Seler, I p. 348, II p. 10 et 70) ; la turquoise est la couleur de Huitzilopochtli (III, f. 3r), pas celle du Sud dans les sources relues |
| S6 | `codex.huitztlampa` | « le lieu des épines, la région du colibri » | partiellement attesté | à nuancer (léger) (corrigé le 13/12 : « la région du dieu colibri ») | *uitztli*, « espina grande, o puya », et *uitztlampa*, « sur » (Molina, II, f. 157v, i bref), ne sont pas *huitzilin*, le colibri (i long), qui est dans le nom de Huitzilopochtli : « région du colibri » était une association, pas l'étymologie |
| S7 | `codex.huitztlampa` | Coatepec, Coatlicue qui balaie, la boule de plumes, Coyolxauhqui et les quatre cents | documenté | citer mieux (corrigé le 13/12 : « livre III, f. 1r-3v ») | III, [f. 1r](https://florentinecodex.getty.edu/book/3/folio/1r) et [f. 1v](https://florentinecodex.getty.edu/book/3/folio/1v) |
| S8 | `codex.huitztlampa` | les quatre cents Huitznahua, « les étoiles du Sud » | moderne | à nuancer (corrigé le 12/12 : « ceux du Sud ») | lecture d'abord de Seler (*Codex Borgia*, II, 1906, p. 10-11, relu le 13/12), reprise par Caso (1958), cité en note f. 1r ; le texte dit « les quatre cents du sud » |
| S9 | `codex.huitztlampa` | né armé au sommet, le coup du xiuhcoatl, les quatre cents dispersés | documenté | citer mieux (corrigé le 13/12 : « les rares qui lui échappèrent s'enfuirent vers le sud, à Huitztlampa ») | III, [f. 3r](https://florentinecodex.getty.edu/book/3/folio/3r) et [f. 3v](https://florentinecodex.getty.edu/book/3/folio/3v) ; les survivants fuient vers le sud, Uitztlampa (f. 3v) : le texte nomme le Sud de la page |
| S10 | `codex.huitztlampa` | « C'est le lever du soleil : chaque aube, la lune est vaincue et les étoiles s'effacent » | moderne | à nuancer (corrigé le 12/12, puis le 13/12 : « Eduard Seler, puis Alfonso Caso, y voyaient le lever du soleil ») | lecture de Seler (1906, II, p. 10-11), puis de Caso (1958), cité en note f. 1r ; dite ici comme un fait |
| S11 | `codex.huitztlampa` | « Ce qui est attesté : […] la lune vaincue » | moderne | **ne colle pas** (corrigé le 12/12 : « Coyolxauhqui vaincue ») | Coyolxauhqui vaincue est attesté (f. 3r) ; qu'elle soit la lune ne l'est pas (note f. 1r) |
| S12 | `codex.huitztlampa` | les colibris, « dans lesquels reviennent les guerriers », chassent les étoiles une à une | partiellement attesté | à nuancer | le retour en colibris est attesté (III, f. 29r) ; l'escorte du matin est le fait des guerriers, pas des colibris (VI, f. 141r) ; la chasse aux étoiles est notre mise en scène, absente de la liste « notre lecture » |
| S13 | `codex.huitztlampa` | *xihuitl* dit la turquoise, l'herbe, la comète et l'année | documenté | citer mieux (corrigé le 13/12 : « (Molina, 1571) ») | Molina, 1571, II, f. 159v |
| S14 | `codex.huitztlampa` | le serpent qui se raidit en trait, « Seler y voyait le rayon du soleil » | moderne | **ne colle pas** (corrigé le 13/12 : « Seler y voyait le feu qui descend du ciel, Caso un rayon de lumière ») | le rayon de lumière est chez Caso (1958, p. 53), cité par Anderson et Dibble (f. 1r, note 3) ; Seler, relu le 13/12, voit dans le xiuhcouatl « das Abbild des von oben herabkommenden Feuers » (*Codex Borgia*, I, 1904, p. 26, [archive.org](https://archive.org/details/codex-borgia_202209)) et l'éclair, pas le rayon du soleil |
| S15 | `codex.huitztlampa` | la queue du xiuhcoatl porte le signe de l'année | documenté (par l'objet) | colle | [British Museum, Am1825,1210.1](https://www.britishmuseum.org/collection/object/E_Am1825-1210-1), relu le 13/12 : « The end of the figure's tail is formed by the conventional Mexican year symbol (xihuitl) » ; Smarthistory, derrière une vérification anti-robot, n'a pas été ouvert |
| S16 | `codex.huitztlampa` | des pierres écrivent l'année, autant que le chiffre, et le porteur | documenté | colle | la numération par points des monuments |
| S17 | `codex.sources` | la pierre de Coyolxauhqui, 1978, « la lune démembrée au bas de Coatepec » | partiellement attesté | à nuancer (léger) (corrigé le 12/12 : « Coyolxauhqui démembrée ») | démembrée : III, f. 3r ; « la lune » : cf. S8 |
| S18 | `cantares.ts` (turquoise) | chant LXXV, *Yaoxochicuicatl*, strophe 1320, f. 64r-64v | documenté | colle | édition León-Portilla, UNAM, 2011, [tome 2](https://historicas.unam.mx/publicaciones/publicadigital/libros/cantares/cm03.html), relue le 13/12 : strophe, folio et traduction exacts ; un chant de guerre fleurie, l'aigle et le jaguar sont les guerriers |
| S19 | `traces.lines`, `seuilsNuit.turquoise` | les étoiles jetées, le colibri qui prend une étoile, la lune qui veille | moderne (mise en scène) | colle | aucune affirmation savante ; le colibri qui prend une étoile dépend de S12 |
| S20 | `sud-sources.md` | « Lecture cosmique : le soleil qui triomphe chaque matin de la lune et des étoiles » | moderne | citer mieux (corrigé le 12/12 : Caso nommé, avec la note f. 1r) | dit « lecture », à juste titre ; nommer Caso (1958) |
| S21 | `sud-sources.md` | « Les corps précipités dans l'escalier du Templo Mayor rejouaient le mythe » | reconstruction | citer mieux (corrigé le 13/12 dans `sud-sources.md`) | les corps roulés au bas des marches sont attestés : à Panquetzaliztli, au temple de Huitzilopochtli (II, ch. 34, éd. 1829, p. 175-176) ; qu'ils rejouent Coatepec est la lecture de Matos : le corps tombait sur la sculpture de Coyolxauhqui, « lo ocurrido en el cerro de Coatépec se repetía año con año » ([Matos Moctezuma, « El decir de las piedras »](https://arqueologiamexicana.mx/mexico-antiguo/coyolxauhqui-y-la-fiesta-de-panquetzaliztli), *Arqueología Mexicana* 134, extrait en ligne, relu le 13/12) |
| S22 | `sud-sources.md`, amatl § 9 | « *xiuh* dit à la fois la turquoise, le feu et l'année » | partiellement attesté | à nuancer (corrigé le 13/12 dans les deux documents) | Molina donne l'année, la comète, la turquoise et l'herbe, pas le feu ; le feu vient des composés (Xiuhtecuhtli, xiuhcoatl) |
| S23 | amatl § 9 | « le feu, pas le serpent » | documenté | citer mieux | l'espagnol de Sahagún fait du xiuhcoatl « un serpent fait de torches » (III, f. 3r) : le choix de montrer le feu est dans le texte |
| S24 | amatl § 9 | les guerriers colibris, III, appendice, f. 29r | documenté | colle | [f. 29r](https://florentinecodex.getty.edu/book/3/folio/29r) |

## 3. L'Ouest · Cihuatlampa (page Contact)

### Ce que disent les sources primaires

- **Codex de Florence VI** : le lieu où entre le soleil s'appelle
  *ciuatlampa*, « parce que les femmes y vivaient » ; à midi, les guerriers
  remettent le soleil aux femmes mortes en couches, qui l'emportent vers le
  couchant : « They carried it with a litter of quetzal feathers », en
  espagnol « lleuauanle en vnas andas hechas de quetzales, o plumas ricas que
  se llaman quetzalapanecaiutl » ; elles vont en poussant des cris de guerre,
  en lui faisant fête
  ([f. 141r](https://florentinecodex.getty.edu/book/6/folio/141r)). Anderson
  et Dibble notent que *uica* peut se rendre par « porter » ou par
  « accompagner ». Elles le laissent là où il entre, aux mains des gens de
  Mictlan, les morts, chez qui l'aube se lève quand la nuit tombe ici ; puis
  elles se dispersent, descendent sur la terre et cherchent le fuseau, le
  bâton à tisser, le panier
  ([f. 141v](https://florentinecodex.getty.edu/book/6/folio/141v)). Même
  passage dans l'édition de 1829, t. II, p. 188 : « marchaban delante de él
  dando voces de alegría, y peleando haciéndole fiesta ».
- **Codex de Florence I, chapitre 10** : les Ciuapipiltin sont cinq, leurs
  images sont de pierre, elles vivent aux carrefours et frappent de paralysie
  ([f. 4v](https://florentinecodex.getty.edu/book/1/folio/4v)) ; les parents
  gardent les enfants à la maison les jours où elles descendent ; on leur
  offre, au temple ou au carrefour, des tortillas en forme de papillon et en
  forme d'éclair (*xonecuilli*), de petits tamales et du maïs grillé en grains
  (*izquitl*) ; leur image a le visage blanchi à la craie (l'espagnol dit
  « tízatl »), des vêtements de papier, des sandales de plumes
  ([f. 5r](https://florentinecodex.getty.edu/book/1/folio/5r)). Le folio 4v
  ne parle pas de l'escorte du soleil : il renvoie au livre VI.
- **Livre II, chapitre 19 (les fêtes mobiles), éd. 1829, t. I** : au signe 1
  Pluie, on fête les Cihuapipiltin ; dans les oratoires des carrefours
  (*cihuateocalli*, *cihuateopan*) se trouvent leurs images, qu'on pare ces
  jours-là de papiers appelés *amatetehuitl*.
- **Codex de Florence I, chapitre 5** : « Quetzalcoatl, he was the wind; he
  was the guide, the roadsweeper of the rain gods »
  ([f. 2r](https://florentinecodex.getty.edu/book/1/folio/2r)).
- **Codex de Florence III, appendice** : on fait emporter au mort un petit
  chien jaune, un cordon de coton au cou, pour lui faire passer le fleuve
  ([f. 26r](https://florentinecodex.getty.edu/book/3/folio/26r)).
- **Les cinq jours** : Ce Mazatl, Ce Quiauitl, Ce Ozomatli, Ce Calli, Ce
  Quauhtli, « calendrical names for the Ciuapipiltin or the Ciuateteo »
  (Charles E. Dibble, « Sahagún's Movable Feasts », *Indiana* 7, 1982, p. 95,
  [PDF](https://journals.iai.spk-berlin.de/index.php/indiana/article/download/1691/1329/3649)),
  d'après Caso (1959) ; Seler les rattache à l'ouest.
- **Deux lectures savantes utiles** : Patrick Johansson, « Mocihuaquetzqueh :
  ¿mujeres divinas o mujeres siniestras? », *Estudios de Cultura Náhuatl* 37,
  2006 ([PDF](https://www.revistas.unam.mx/index.php/ecn/article/download/9323/8701/9107)) ;
  Cecelia F. Klein, « The Devil and the Skirt », *Ancient Mesoamerica* 11,
  2000, qui distingue les Cihuateteo des Tzitzimimeh.

### Les affirmations

| N° | Où | Ce que dit le site | Niveau | Verdict | Source publique |
|---|---|---|---|---|---|
| O1 | `seuils.cendre` | « Tu suis le soleil qui descend. Ce que tu portes descend avec lui » | documenté | colle | VI, f. 141r : le soleil est porté vers le couchant |
| O2 | `sceneDescriptions.cendre` | « Cihuatlampa, région du crépuscule » | documenté | colle | VI, f. 141r |
| O3 | `sceneDescriptions.cendre` | « couleur de cendre » | moderne | à nuancer (laissé le 13/12 : la description dit ce qu'on voit à l'écran, comme pour la danse, O6 ; le Codex cite) | licence du site ; les sources ne s'accordent pas : le Codex Borgia peint l'Ouest en bleu (pl. 27, 32) ou en blanc (pl. 45) ; le Codex du site le dit depuis le 13/12, la description non |
| O4 | `sceneDescriptions.cendre` | elles « portent le soleil couchant dans une litière de plumes » | documenté | colle | VI, [f. 141r](https://florentinecodex.getty.edu/book/6/folio/141r) ; elles le portent dès midi |
| O5 | `sceneDescriptions.cendre` | « puis descendent au carrefour » | documenté | colle | VI, f. 141v (elles descendent sur la terre) ; I, f. 4v-5r (les carrefours) |
| O6 | `sceneDescriptions.cendre` | « et dansent dans le vent » | moderne | citer mieux (laissé le 13/12 : la description dit ce qu'on voit à l'écran ; c'est le Codex qui cite) | aucune danse dans les sources ; ce qu'elles font est attesté : cris de guerre, combat pour rire, fête au soleil (VI, f. 141r-141v ; éd. 1829, t. II, p. 188) |
| O7 | `cardinalAnnouncement.cendre` | « Les Cihuateteo raccompagnent le soleil » | documenté | colle | VI, f. 141r (*uica* : porter ou accompagner) |
| O8 | `codex.cosmos` | « Ouest · Ehecatl · cendre », « le souffle du vent » | partiellement attesté | à nuancer (laissé le 13/12 : le nom que le site donne à la direction ; le Codex de l'Ouest dit maintenant qu'Ehecatl est Quetzalcoatl en vent) | l'*Historia de los mexicanos por sus pinturas*, relue le 13/12, ne donne aucune direction ni d'Ouest blanc ; le Codex Borgia peint l'Ouest en bleu ou en blanc (Seler, I p. 348, II p. 10 et 70) ; Ehecatl est Quetzalcoatl en vent (I, f. 2r) ; chez Sahagún, les figures de l'ouest sont les Cihuateteo (VI, f. 141r) |
| O9 | `codex.cihuatlampa` | « le lieu des femmes, la région du crépuscule » | documenté | colle | VI, f. 141r ; Molina : « ciuatlampa, hazia la parte de poniente » |
| O10 | `codex.cihuatlampa` | reçu au zénith, accompagné jusqu'au couchant, pris pour la nuit par les gens de Mictlán | documenté | citer mieux (corrigé le 13/12 : « livre VI, f. 141r-141v ») | VI, [f. 141r](https://florentinecodex.getty.edu/book/6/folio/141r) et [f. 141v](https://florentinecodex.getty.edu/book/6/folio/141v) |
| O11 | `codex.cihuatlampa`, `codex.sources` | « Le livre I nomme Ehecatl, le vent, le balayeur » | documenté | à nuancer (léger) (corrigé le 13/12 : « Le livre I dit de Quetzalcoatl qu'il était le vent, Ehecatl… (f. 2r) ») | le texte nomme Quetzalcoatl : « il était le vent » (I, [f. 2r](https://florentinecodex.getty.edu/book/1/folio/2r)) |
| O12 | `codex.cihuatlampa` | à certains jours, elles descendaient aux carrefours, où l'on redoutait leur passage | documenté | colle | I, f. 4v-5r ; Dibble, 1982, p. 95 |
| O13 | `codex.cihuatlampa` | « on leur laissait des papiers et des offrandes » | partiellement attesté | à nuancer (corrigé le 12/12 : les oratoires, les images parées de papiers, la nourriture au temple ou au carrefour) | la nourriture, au temple ou au carrefour (I, f. 5r) ; les papiers paraient leurs images dans leurs oratoires, bâtis dans chaque quartier (II, ch. 19, signe *ce quiahuitl*, Bustamante 1829 : « en estos días las adornaban con papeles, que llamaban amatetehuitl ») |
| O14 | `codex.cihuatlampa` | « Leurs sculptures les montrent le visage peint à la chaux, les cheveux défaits, les mains en griffes, une jupe simple à ceinture nouée » | partiellement attesté | à nuancer (corrigé le 12/12 : « Sahagún décrit leur image le visage blanchi à la craie (livre I, f. 5r) ; leurs sculptures les montrent… ») | le visage blanchi vient des textes qui décrivent leur image (I, f. 5r : craie, « tízatl ») ; les sculptures montrent un visage décharné ; la pose, les griffes et la jupe viennent des sculptures ([Met, 00.5.30](https://www.metmuseum.org/art/collection/search/307634), relu le 13/12 : « a plain skirt and a simple knotted belt », « unkempt hair », « her fearsome talons are raised to the sides of her chest ») |
| O15 | `codex.cihuatlampa` | « quatre silhouettes noires portent sa litière » | moderne (mise en scène) | à nuancer (léger) (corrigé le 13/12 : « les silhouettes elles-mêmes, quatre là où le livre I en compte cinq (f. 4v) », dans notre lecture) | le livre I en compte cinq, « five devils, whose images were of stone » (f. 4v) ; quatre statues au Museo Nacional de Antropología et celle du Met formaient « peut-être » un ensemble de cinq (notice du Met) |
| O16 | `codex.cihuatlampa` | les papillons qui s'échappent d'elles, dits « notre lecture » | moderne | citer mieux (corrigé le 12/12 : le Codex cite les pains en papillon) | honnête tel quel ; un papillon attesté chez elles existe : les tortillas en forme de papillon qu'on leur offrait (I, f. 5r) |
| O17 | `codex.cihuatlampa` | « Ce qui est attesté : la descente aux carrefours, les papiers et les offrandes, le visage à la chaux, et les papillons pour les guerriers » | partiellement attesté | à nuancer (corrigé le 12/12 : la craie, puis « leurs images parées de papiers et les offrandes ») | cf. O13 (les papiers) et O14 (la craie, pas la chaux) |
| O18 | `codex.cihuatlampa` | « Ce qui est notre lecture : la litière de plumes, qu'aucun folio relu ne confirme encore » | **faux** | **ne colle pas** (corrigé le 12/12) | VI, [f. 141r](https://florentinecodex.getty.edu/book/6/folio/141r) : « a litter of quetzal feathers » |
| O19 | `codex.cihuatlampa` | la couleur cendre et corail, l'ouest blanc des sources ; la danse, le vent visible, les silhouettes, dits « notre lecture » | moderne | à nuancer (corrigé le 13/12 : « les sources ne s'accordent pas : le Codex Borgia peint l'Ouest tantôt en bleu, tantôt en blanc » ; la danse cite depuis le 13/12) | « l'Ouest blanc des sources » s'appuyait sur l'*Historia de los mexicanos por sus pinturas*, qui ne le dit pas (cf. O8) |
| O20 | `codex.xolotl` | « Frère jumeau de Quetzalcoatl » | reconstruction | à nuancer (léger) (corrigé le 13/12 : « Beaucoup de savants voient en Xolotl… ») | littérature savante (Milbrath, 2013), aucun texte primaire relu |
| O21 | `codex.xolotl` | « le chien qui accompagne le soleil sous la terre, et il est aussi Vénus du soir » | moderne | à nuancer (corrigé le 13/12 : « c'est une lecture, très partagée, pas un texte ») | interprétation majoritaire (Milbrath), contestée (Šprajc, Taube) ; dite ici comme un fait, alors que `ouest-sources.md` la dit lecture depuis le 07/12 |
| O22 | `codex.xolotl` | le chien qui fait traverser le fleuve, prêté à Xolotl, « notre lecture » | documenté | citer mieux (corrigé le 13/12 : « livre III, f. 26r-26v ») | III, [f. 26r](https://florentinecodex.getty.edu/book/3/folio/26r)-[26v](https://florentinecodex.getty.edu/book/3/folio/26v) : un petit chien jaune |
| O23 | `codex.sources` | « Livre VI : les Cihuateteo qui portent le soleil dans une litière de plumes de quetzal » | documenté | colle | VI, f. 141r ; contredit à tort par O18 jusqu'au 12/12 |
| O24 | `codex.sources` | la Cihuateotl du Met : agenouillée, bras levés, mains en griffes, cheveux défaits, jupe à ceinture nouée | documenté (par l'objet) | à nuancer (léger) (corrigé le 13/12 : la ligne « physique » ne dit plus les quatre statues de Mexico « trouvées ensemble » ; « agenouillée » laissé) | [Met, 00.5.30](https://www.metmuseum.org/art/collection/search/307634), relu le 13/12 : la pose, la jupe, les cheveux et les griffes sont ceux de la notice, qui dit « seated » là où la photo montre les jambes repliées ; elle ne dit pas les statues trouvées ensemble, mais qu'avec la sienne, porteuse de Ce Calli, elles « may have originally formed a set » |
| O25 | `cantares.ts` (cendre) | chant XVIII, *Ycnocuicatl*, strophe 180, f. 12v | documenté | **ne colle pas** (corrigé le 13/12 : la strophe a retrouvé son huitième vers) | édition León-Portilla, UNAM, 2011, [tome 1](https://historicas.unam.mx/publicaciones/publicadigital/libros/cantares/cm02.html), relue le 13/12 : la strophe 180 finit sur « auh yn amo niccentlamitinemiz a ycnopillotl ohuaya » / « ¿No por completo daré fin a mi orfandad? », que le site coupait ; et le lien « L'édition ouverte de l'UNAM » menait au dossier `.../cantares/`, en 404 ; un *icnocuicatl*, un chant d'orphelinage (Johansson, *ECN* 48, 2014) |
| O26 | `traces.lines`, `xolotlSeen` | Xolotl est passé | moderne (mise en scène) | colle | dépend de O21 |
| O27 | `ouest-sources.md` (complément du 06/09) | la litière barrée, « Non confirmé (07/12/2026) » | faux | **ne colle pas** (corrigé le 12/12) | VI, f. 141r |
| O28 | `ouest-sources.md` | « on leur déposait des papiers (*amatetehuitl*) et des offrandes (tamales, maïs grillé, pains en forme de papillon et d'éclair) » | partiellement attesté | à nuancer (corrigé le 12/12) | cf. O13 : les papiers sur les images (II, ch. 19), la nourriture au temple ou au carrefour (I, f. 5r) |
| O29 | `ouest-sources.md` | « Danse : aucune source ne décrit une danse » | documenté | citer mieux (corrigé le 13/12) | juste ; ajouter les cris de guerre et la fête (VI, f. 141r-141v) |
| O30 | amatl § 10 | l'escorte du zénith au couchant, « livre I, f. 4v, et livre VI » | documenté | à nuancer | le f. 4v n'en parle pas ; l'escorte est au livre VI, f. 141r |
| O31 | amatl § 10 | « Ce qu'on ne dessine pas : […] la litière de plumes (aucun folio relu ne la donne) » | faux | **ne colle pas** (corrigé le 12/12) | VI, f. 141r ; la dessiner ou non reste un choix de DA |
| O32 | amatl § 10 | les offrandes « (livre II) » ; la consigne : papiers pliés, tamales, « two roasted corn cobs », un bol | partiellement attesté | à nuancer (texte corrigé le 12/12 ; le dessin garde les épis, notés comme licence) | *izquitl* est du maïs grillé en grains, pas des épis ; les tortillas en papillon et en éclair sont attestées (I, f. 5r) et se dessinent |

## 4. L'Est · Tlahuizcalpan (page Services)

*Relu le 13/12 ; les sources de `est-sources.md` passaient surtout par
Wikipédia. Voici ce qui a été lu, puis le tableau.*

- **Molina** : « tlauizcalpan. al alua, o en amaneciendo » ; *tlahuizcalli*
  vient de *tlāhuitl* et *izcalia* (Lockhart, 2001, p. 236 ; Karttunen, 1992,
  p. 270), pas de *calli* : « la maison de l'aube » devient « là où point
  l'aube », « le seigneur de l'aube » (Velázquez : « Señor del alba »).
- **Codex de Florence VII, ch. 2** : le ciel rougit, le soleil sort « muy
  colorado » à l'est et se balance (f. 4v-5v) ; immobile, il ne bouge
  qu'après la mort des dieux, au souffle du vent (f. 6r-6v). Rien n'y
  brûle : « et brûle tout » est retiré.
- **Codex de Florence VII, ch. 6** : « Cetl, mitoa: itztlacoliuhqui » ; cent
  vingt jours de gel, puis les semailles (f. 12v) : « le gel qui tue les
  plantes » est retiré.
- **Leyenda de los Soles** (trad. Velázquez, *Códice Chimalpopoca*, UNAM,
  1992, p. 122, [accès libre](https://historicas.unam.mx/publicaciones/publicadigital/libros/000/codice_chimalpopoca.html)) :
  Tlahuizcalpanteuctli tire et manque ; le soleil lui renvoie « sus saetas de
  cañones de plumas rojas », lui couvre la face des neuf cieux, « porque
  Tlahuizcalpanteuctli es el hielo ». Ni Itztlacoliuhqui ni propulseur : la
  « métamorphose en Itztlacoliuhqui » et le propulseur sont retirés ; le Codex
  dit le gel de la Leyenda, puis le nom que lui donne Sahagún.
- **Anales de Cuauhtitlan** (même édition, p. 11, § 50-51) : l'étoile de
  l'aube et ses dards selon le signe du jour, comme le site le dit.
- **Codex Fejérváry-Mayer, p. 1** (Seler, 1901, p. 20-22,
  [archive.org](https://archive.org/details/codexfejrvrymay00englgoog)) : l'Est
  rouge, Tonatiuh au bras de l'Est ; le Borgia le peint noir ou blanc :
  « Les sources la disent rouge » devient l'aube rouge de Sahagún et le
  Fejérváry-Mayer.
- **Cantares** : la strophe 10 du chant II (Est) avait perdu ses trois
  derniers vers (cm02, f. 2r), rendus ; la strophe 1 du chant I (Centre),
  trop longue pour la courte citation, est dite « début de la strophe ».

### Les affirmations

| N° | Où | Ce que dit le site | Niveau | Verdict | Source publique |
|---|---|---|---|---|---|
| E1 | `sceneDescriptions.dore`, `codex.tlahuizcalpan` | « Tlahuizcalpan, la maison de l'aube », « le seigneur de la maison de l'aube » | partiellement attesté | à nuancer (corrigé le 13/12 : « là où point l'aube », « le seigneur de l'aube ») | Molina : « al alua, o en amaneciendo » ; *tlahuizcalli* = *tlāhuitl* + *izcalia* (Lockhart, Karttunen) ; Velázquez : « Señor del alba » |
| E2 | `codex.tlahuizcalpan` | « la région de Tonatiuh » | documenté | colle | Tonatiuh au bras de l'Est (Fejérváry-Mayer p. 1, Seler 1901, p. 22) |
| E3 | `codex.tlahuizcalpan` | « Les sources la disent rouge » | partiellement attesté | à nuancer (corrigé le 13/12) | rouge au Fejérváry-Mayer et dans l'aube de Sahagún ([VII, f. 4v](https://florentinecodex.getty.edu/book/7/folio/4v)-[5v](https://florentinecodex.getty.edu/book/7/folio/5v)) ; noir ou blanc au Borgia |
| E4 | `codex.tlahuizcalpan` | le soleil « reste immobile dans le ciel et brûle tout » | partiellement attesté | **ne colle pas** pour « brûle tout » (corrigé le 13/12) | [VII, f. 6r](https://florentinecodex.getty.edu/book/7/folio/6r)-[6v](https://florentinecodex.getty.edu/book/7/folio/6v) ; Leyenda, p. 121-122 : immobile, rien ne brûle |
| E5 | `codex.tlahuizcalpan` | Tlahuizcalpantecuhtli, « qui est Vénus étoile du matin » | documenté | colle | Anales de Cuauhtitlan, [p. 11](https://historicas.unam.mx/publicaciones/publicadigital/libros/000/codice_chimalpopoca.html), § 50 |
| E6 | `codex.tlahuizcalpan` | « lui tire des dards au propulseur » | partiellement attesté | à nuancer (corrigé le 13/12 : « lui tire des dards ») | Leyenda, p. 122 : « Le disparó y no le acertó » |
| E7 | `codex.tlahuizcalpan`, `codex.sources` | le soleil « le change en Itztlacoliuhqui » | partiellement attesté | **ne colle pas** (corrigé le 13/12) | Leyenda, p. 122 : « porque Tlahuizcalpanteuctli es el hielo » ; Sahagún, [VII, f. 12v](https://florentinecodex.getty.edu/book/7/folio/12v) : « Cetl, mitoa: itztlacoliuhqui » |
| E8 | `codex.tlahuizcalpan` | « celui par qui tout s'est courbé sous le froid » | moderne | à nuancer (retiré le 13/12) | glose d'Andrews (2003) venue par Wikipédia, non relue |
| E9 | `codex.tlahuizcalpan` | les dieux se sacrifient, Ehecatl pousse le soleil | documenté | citer mieux (corrigé le 13/12 : « (f. 6r-6v) ») | VII, f. 6r-6v |
| E10 | `codex.tlahuizcalpan` | Vénus blesse vieillards, enfants, seigneurs ou pluie selon le signe | documenté | colle | Anales, p. 11, § 51 |
| E11 | `codex.tlahuizcalpan` | « le gel qui tue les plantes » | partiellement attesté | à nuancer (corrigé le 13/12 : « cent vingt jours de froid avant qu'on puisse semer ») | VII, f. 12v |
| E12 | `codex.tlahuizcalpan` | l'attesté : « le dard en retour et la métamorphose en gel, l'Est rouge de Tonatiuh » | partiellement attesté | à nuancer (corrigé le 13/12) | cf. E3, E7 ; le dard unique passe dans notre lecture (la Leyenda dit « sus saetas ») |
| E13 | `cantares.ts` (doré) | chant II, strophe 10, f. 2r | documenté | **ne colle pas** (corrigé le 13/12 : trois vers rendus) | édition UNAM, cm02 : huit vers |
| E14 | `cantares.ts` (jade) | chant I, strophe 1, f. 1r | documenté | à nuancer (corrigé le 13/12 : « début de la strophe ») | une vingtaine de vers, cinq cités |
| E15 | `codex.sources` | la Leyenda en prêt numérique seulement | documenté | citer mieux (corrigé le 13/12) | Velázquez, [accès libre](https://historicas.unam.mx/publicaciones/publicadigital/libros/000/codice_chimalpopoca.html) |
| E16 | `seuils.dore`, `cardinalAnnouncement.dore` | « Tu vas vers le jour », « Tonatiuh, le soleil levant, éclaire la voie » | moderne (mise en scène) | colle | aucune affirmation savante |

## 5. Le Centre, le Codex général et le Nord

*Relus le 13/12.*

### Ce que disent les sources primaires

- **Anales de Cuauhtitlan** (trad. Velázquez, [UNAM](https://historicas.unam.mx/publicaciones/publicadigital/libros/000/codice_chimalpopoca.html), p. 5, § 12-16) :
  les soleils dans l'ordre eau, jaguar (où vivaient des géants), pluie de feu,
  vent ; puis le cinquième, « Olintonatiuh (sol del movimiento), porque se
  movió, caminando. Según dejaron dicho los viejos, en éste habrá terremotos
  y hambre general, con que hemos de perecer ».
- **Leyenda de los Soles** (même édition, p. 119) : jaguar, vent (des
  singes), pluie de feu (des « gallinas »), eau (des poissons), sans dieux qui
  gouvernent.
- **Historia de los mexicanos por sus pinturas** (1891, p. 230-234) :
  Tezcatlipoca soleil, ses géants qui mangent des glands dévorés par les
  jaguars ; Quetzalcoatl soleil, les hommes changés en singes ; Tlalocatecuhtli
  soleil, à qui Quetzalcoatl fait pleuvoir le feu ; Chalchiuhtlicue, et le
  déluge.
- **Codex de Florence III, appendice** : les vents d'obsidienne, Itzehecayan
  ([f. 25v](https://florentinecodex.getty.edu/book/3/folio/25v)) ; après quatre ans, les neuf lieux des morts, le
  fleuve et les petits chiens ([f. 26r](https://florentinecodex.getty.edu/book/3/folio/26r)) ; la « complete
  disappearance » ([f. 26v](https://florentinecodex.getty.edu/book/3/folio/26v)).

### Les affirmations

| N° | Où | Ce que dit le site | Niveau | Verdict | Source publique |
|---|---|---|---|---|---|
| C1 | `codex.cosmos` | « Chaque direction porte sa couleur […]. Ce site suit ce plan. » | partiellement attesté | à nuancer (corrigé le 13/12 : « avec ses propres couleurs : d'un codex à l'autre, celles des directions changent ») | Seler (Fejérváry-Mayer, 1901, p. 20) : « by no means the same » ; Borgia pl. 27, 32, 45 |
| C2 | `codex.suns` | « Chacun a laissé une leçon sur la façon de mourir » | moderne | à nuancer (corrigé le 13/12 : la leçon dite nôtre ; l'ordre et les dieux rendus à leurs sources) | Leyenda p. 119 ; Anales p. 5 ; Historia p. 230-234 |
| C3 | `codex.suns.list` | géants mangeurs de glands, singes, dindons, poissons, dieux de chaque soleil | documenté | colle | Historia (géants, glands, dieux), Leyenda (singes, « gallinas », poissons) |
| C4 | `codex.ollin` | « le soleil des quatre mouvements » ; « notre monde tient tant qu'il tremble : quand Ollin cesse, la terre s'immobilise une dernière fois, Tonatiuh meurt, les Tzitzimime descendent » | faux | **ne colle pas** (corrigé le 13/12 : « le soleil 4 Mouvement » ; les Anales : sous lui viendront les tremblements de terre et la famine) | Anales, p. 5, § 16 : la fin vient par les tremblements, pas par leur arrêt |
| C5 | `codex.ollin` | « Le glyphe historique d'Ollin est un cercle central bordé de quatre rayons cardinaux » | partiellement attesté | à nuancer (corrigé le 13/12 : « deux bandes autour d'un centre : quatre branches et un point central ») | le glyphe croise deux bandes en diagonale |
| C6 | `codex.entities` | les trois entités, « dans la pensée nahua » | reconstruction | citer mieux (corrigé le 13/12 : « telle que la reconstitue Alfredo López Austin ») | López Austin, *Cuerpo humano e ideología*, 1980 (déjà dans les sources) |
| C7 | `codex.monde.lines.venusSoir` | « Vénus est l'étoile du soir : c'est Xólotl qui accompagne le soleil sous la terre » | moderne | à nuancer (corrigé le 13/12 : « beaucoup y lisent Xólotl ») | cf. O21 ; Quetzalcoatl étoile du matin, lui, est aux Anales (p. 11) |
| C8 | `codex.tonalpohualli` | 260 jours, Mazatl septième signe, corrélation de Caso, 1 Cōātl le 13 août 1521 julien | documenté | colle | débat dit comme tel |
| C9 | `codex.totem` | « Mazātl relève de Tláloc » | documenté | colle (relu le 13/12) | Seler, [*Gesammelte Abhandlungen*, t. I](https://archive.org/details/gesammelteabhan01selegoog), p. 425-426 : « Der Patron dieses Zeichens ist Tlaloc » ; son commentaire du Codex Borgia fait de Tlaloc, dans la série des vingt signes, « die Verkörperung des Tageszeichens maçatl » |
| C10 | `sceneDescriptions.jade`, `codex.totem` | « l'essence animale que les sources anciennes appellent le tonal » ; « les sources anciennes l'appellent le tonal, et réservent nahualli à celui qui passe » | faux | **ne colle pas** (corrigé le 13/12 : « l'essence animale que bien des villages nahuas appellent aussi le tonal » ; le totem rend au XVIᵉ siècle *nahualli*, sorcier qui se transforme et forme qu'il prend, et *tonalli*, chaleur et destin du jour de naissance) | Roberto Martínez González, [*El nahualismo*](https://historicas.unam.mx/publicaciones/publicadigital/libros/el/nahualismo.html), UNAM, 2011, p. 126-131 : le partage « tonal pour l'animal, nahual pour le sorcier » vient de George Foster (1944), suivi par la plupart des ethnologues, et l'auteur le conteste ; les Nahuas de Puebla et de Veracruz disent *tonal* pour l'animal compagnon, et bien des communautés nahuas disent indifféremment *in nauale* ou *in tonale* (Soustelle) ; le même auteur, [*Dimensión Antropológica* 38](https://web.archive.org/web/20210618064601/https://www.dimensionantropologica.inah.gob.mx/wp-content/uploads/01Dimen38.pdf), 2006, p. 7-11 : dans les sources anciennes, *nahualli* est aussi le double animal ; [Florence I, f. 1r](https://florentinecodex.getty.edu/book/1/folio/1r) : Huitzilopochtli *xiuhcoanaoale*, « his disguise was the fire serpent » ; Molina : *naualli*, « bruja » (II, f. 63v), *tonalli*, « calor del sol » (II, f. 149r) ([Nahuatl Dictionary](https://nahuatl.wired-humanities.org/content/nahualli)) |
| L1 | `lab.loadingPhrases` | « In xochitl, in cuicatl » : « la seule vérité selon les tlamatinimeh » | moderne | à nuancer (corrigé le 13/12 : « la poésie, seule vérité sur terre pour les sages, selon León-Portilla ») | lecture de León-Portilla, *La filosofía náhuatl* (déjà dans les sources) |
| L2 | `lab.loadingPhrases` | « Nahui Ollin » : « Quatre mouvements » | faux | **ne colle pas** (corrigé le 13/12 : « 4 Mouvement ») | la date du soleil (Anales, p. 5, § 16), cf. C4 |
| L3 | `lab.loadingPhrases` | « In tlilli, in tlapalli » : l'encre noire, l'encre rouge, le savoir des codex | documenté | colle | le couple de mots est classique |
| L4 | `lab.loadingPhrases` | « Ipalnemohuani » : « nom du principe suprême, dualité au-delà des dieux » | partiellement attesté | à nuancer (corrigé le 13/12 : « un nom du dieu suprême ; León-Portilla y lit la dualité au-delà des dieux ») | « celui par qui l'on vit » est le sens du nom ; la dualité est la lecture de León-Portilla |
| L5 | `lab.loadingPhrases` | « Cempoalxochitl » : « Vingt fleurs », la fleur des ofrendas d'aujourd'hui | documenté | colle | *cempoalli* + *xochitl* |
| G1 | `tonalpohualli.ts`, `footer-aztec-year.ts` | les vingt signes et leurs gloses, l'année en cours (1 Tochtli pour 2026) | documenté | colle | gloses usuelles ; l'année suit la corrélation de Caso (1521 = 3 Calli) |
| N1 | `codex.mictlampa` | « la route dure quatre années (Sahagún, livre III) » | documenté | citer mieux (corrigé le 13/12 : « f. 25v-26v ») | III, f. 25v-26v |
| N2 | `codex.mictlampa`, sources | les neuf strates du Codex Vaticanus A ; « le fleuve Chiconahuapan avec l'aide d'un chien » ; « peintes folio par folio » | documenté | **à nuancer** (corrigé le 13/12 : « franchit l'eau d'Apanohuayan, où le peintre a mis une tête de chien » ; « place la traversée du fleuve Chiconahuapan à la fin de la route » ; « peintes sur une seule page (f. 2r), les seigneurs des morts au verso ») | [Vat. lat. 3738, f. 2r-2v](https://digi.vatlib.it/view/MSS_Vat.lat.3738), vu sur l'image : neuf étages de *Tlalticpac*, « la terra », à *Izmictlan Apochcalocan*, glosés « il passaggio dell'acqua » (une tête de chien sort de l'eau), « montagne che si congiungono », « montagne de' rasori », *yee hecaya*, « luogo donde si freccia » ; au verso, *Miquitlan tecotle*, « il signor dell'Inferno », et *Miquitecacigua* ; traduction anglaise des gloses dans [Kingsborough, vol. 6](https://archive.org/details/AntiquitiesMexi6King), p. 161-162 ; le fleuve *chicunaoapan* et le petit chien porteur sont chez [Sahagún, III, f. 25v-26r](https://florentinecodex.getty.edu/book/3/folio/25v) |
| N3 | `codex.mictlampa` | la traversée sur un petit chien jaune, la « disparition complète » | documenté | colle | III, f. 26r-26v |
| N4 | `sceneDescriptions.obsidienne`, `cardinalAnnouncement.obsidienne` | « Mictlantecuhtli garde ce qui a été vécu » | moderne (mise en scène) | colle | aucune affirmation savante |

## 6. Ce qui reste à relire

- la page de Smarthistory, derrière une vérification anti-robot : le site ne
  la cite pas, et le British Museum porte seul S15 ;
- fait le 13/12 : le patron de Mazatl (C9), les neuf strates du Vaticanus A
  (N2), le tonal et le nahualli (C10), le Codex général, les gloses du calendrier, les phrases du
  chargement ; `cihuateteo-entree-sortie.md` avait levé sa réserve sur la
  litière dès le 12/12 ;
- plus rien de ce qui était marqué « non relu » et pouvait s'ouvrir : Seler
  a été relu le 13/12 dans son *Codex Borgia* (S8, S10, S14) ; le même jour,
  l'*Historia de los mexicanos por sus pinturas*, la notice du Met, la fiche
  du xiuhcoatl au British Museum, les deux chants dans l'édition de l'UNAM et
  Matos Moctezuma (S5, S15, S18, S21, O3, O8, O14, O15, O19, O24, O25). Seule
  la page de Smarthistory n'a pas été ouverte (vérification anti-robot) :
  l'objet du British Museum la remplace.

## 7. Les corrections proposées

Par ordre d'importance. Chacune se tranche seule ; les textes du site ne
changent qu'à ce moment-là, dans les trois langues.

1. **La litière de plumes est attestée** (O18, O27, O31) : le Codex de
   l'Ouest la rangeait dans « notre lecture » ; le folio 141r du livre VI la
   donne. **Appliquée le 12/12** : le Codex la range dans l'attesté, avec le
   folio, dans les trois langues ; le garde-fou
   `src/lib/sources-retirees.test.ts` interdit désormais la réserve fausse
   (« qu'aucun folio relu ne confirme encore ») au lieu de la phrase vraie ;
   `ouest-sources.md`, `cihuateteo-entree-sortie.md` et le cahier de
   l'amatl suivent (la planche ne dessine toujours pas la litière, parce
   qu'elle va avec ses porteuses).
2. **La lune de Coatepec est une lecture** (S8, S10, S11, S17) : le Codex du
   Sud range « la lune vaincue » dans l'attesté et dit l'aube comme un fait ;
   c'est la lecture de Caso, que les traducteurs citent en note.
   **Appliquée le 12/12** : le Codex garde la phrase de l'aube, attribuée
   (« Alfonso Caso y voyait le lever du soleil »), range « Coyolxauhqui
   vaincue » dans l'attesté et dit les quatre cents « ceux du Sud » ; la
   pierre de 1978 montre « Coyolxauhqui démembrée » ; une entrée *El pueblo
   del Sol* (Caso, 1953) rejoint les sources, avec le prêt numérique de
   l'édition de 1958 et la note de Getty (S20 suit dans `sud-sources.md`).
   Le garde-fou interdit les quatre formules qui disaient la lecture comme
   un fait. La lune de la scène reste : c'est la mise en scène (S19). Reste
   au même paragraphe le rayon de lumière prêté à Seler (S14, correction 10).
   **Complétée le 13/12**, Seler relu : la lecture astrale est d'abord la
   sienne (*Codex Borgia*, II, 1906, p. 10-11), Caso la reprend. Le Codex dit
   « Eduard Seler, puis Alfonso Caso, y voyaient le lever du soleil » ; une
   entrée « Eduard Seler, Codex Borgia, 1904-1909 » rejoint les sources, avec
   les deux tomes en texte intégral sur archive.org ; la notice de Caso dit
   « après Eduard Seler ». Le garde-fou interdit Caso seul.
3. **« Huitzilopochtli veille sur ce qui pousse »** (S3, S4) : la phrase de la
   description, de l'annonce et du temps IV de la planche du Sud n'a pas de
   source ; les fleurs sont celles des guerriers revenus en colibris.
   **Appliquée le 12/12** : la description dit « Les guerriers morts
   reviennent sur terre en colibris, butiner les fleurs » (III,
   [f. 29r](https://florentinecodex.getty.edu/book/3/folio/29r)) ;
   l'annonce, « Les guerriers morts accompagnent le soleil jusqu'au midi »
   (VI, [f. 141r](https://florentinecodex.getty.edu/book/6/folio/141r) :
   « the men keep celebrating it until noon »), en regard de celle de
   l'Ouest, « Les Cihuateteo raccompagnent le soleil » ; la mosaïque n'est
   plus dite de Xiuhtecuhtli (S4). « Morts » plutôt que « tombés » : les
   deux folios comptent aussi les captifs sacrifiés. Le temps IV de la
   planche du Sud prend la phrase de la description ; le garde-fou interdit
   « veille sur ce qui pousse » et « mosaïque Xiuhtecuhtli ». Huitzilopochtli
   reste nommé là où son histoire est racontée (le Codex de Coatepec, la
   table du cosmos).
4. **Le visage blanchi vient des textes** (O14, O17) : pas des sculptures ; la
   craie (*tízatl*), pas la chaux.
   **Appliquée le 12/12** : le Codex dit « Sahagún décrit leur image le
   visage blanchi à la craie (livre I,
   [f. 5r](https://florentinecodex.getty.edu/book/1/folio/5r)) ; leurs
   sculptures les montrent les cheveux défaits, les mains en griffes, une
   jupe simple à ceinture nouée » ; l'attesté dit « le visage à la craie »,
   notre lecture « des taches de craie éteinte » (en espagnol, *tiza*, le mot
   venu de *tízatl*). L'anglais disait déjà *chalk* : seule sa première phrase
   change, pour rendre le visage aux textes. *Tízatl* : « cierto barniz o
   tierra blanca » (Molina, 1571, II, f. 113r) ; la chaux est *tenextli*.
   `ouest-sources.md` cite le folio au lieu des *Primeros Memoriales* non
   relus, et deux commentaires de code (`cihuateotl-material.ts`,
   `cihuateteo.tsx`) suivent. Le garde-fou interdit « peint à la chaux »,
   « visage à la chaux », « chaux éteinte » et leurs pendants. Le même folio,
   en espagnol, coiffe leur image « como las señoras, con sus cornezuelos » :
   les cheveux défaits sont bien ceux des sculptures.
5. **Les papiers parent les images** (O13, O28, O32) : dans les oratoires des
   carrefours ; la nourriture se dépose au temple ou au carrefour ; *izquitl*,
   des grains.
   **Appliquée le 12/12** : le Codex dit « Chaque quartier leur avait bâti un
   oratoire, où l'on parait leurs images de papiers ces jours-là (livre II,
   chapitre 19), et on leur offrait, au temple ou au carrefour, des pains en
   forme de papillon et d'éclair, de petits tamales et du maïs grillé (livre
   I, [f. 5r](https://florentinecodex.getty.edu/book/1/folio/5r)) ». Le
   texte de Bustamante (1829) dit « en todos los barrios donde había dos
   calles » : le site écrit « chaque quartier », sans affirmer que
   l'oratoire était au carrefour. L'attesté dit « leurs images parées de
   papiers et les offrandes » ; « les papiers laissés au sol » passent dans
   notre lecture, puisque la scène les y pose. Les pains en papillon donnent
   aux papillons de la scène le seul papillon attesté chez elles (O16).
   `ouest-sources.md` et le cahier de l'amatl (§ 10) suivent ; les deux épis
   de la planche de l'Ouest restent, notés comme licence, avec une consigne
   pour les refaire en grains et en pains. Le garde-fou interdit « où on leur
   laissait des papiers et des offrandes » et l'ancienne ligne de l'attesté.
6. **Xolotl, Vénus du soir et passeur du soleil, dits comme une lecture**
   (O20, O21), comme `ouest-sources.md` le fait déjà.
   **Appliquée le 13/12** : le Codex ouvre sur « Beaucoup de savants voient
   en Xolotl le frère jumeau de Quetzalcoatl, le chien qui accompagne le
   soleil sous la terre, et Vénus du soir : c'est une lecture, très
   partagée, pas un texte », puis donne le Xolotl du texte : à
   Teotihuacan, il refuse de mourir, pleure, fuit, se change en maïs
   double, en maguey double, puis en axolotl, et c'est dans l'eau qu'on le
   prend (livre VII, [f. 6r](https://florentinecodex.getty.edu/book/7/folio/6r)-[6v](https://florentinecodex.getty.edu/book/7/folio/6v)).
   Tout ce qu'il devient est double : le « jumeau » a une racine dans le
   texte, pas le jumeau de Quetzalcoatl. Le passage de Xolotl à l'Ouest
   quand Vénus brille reste : il repose sur une lecture désormais dite
   telle. Les crédits gardent « le chien-frère de Quetzalcoatl », une
   désignation. Le garde-fou interdit l'ancienne ouverture.
7. **La danse peut citer mieux** (O6, O19, O29) : cris de guerre et fête,
   attestés.
   **Appliquée le 13/12** : l'attesté du Codex de l'Ouest dit « la litière de
   plumes de quetzal et les cris de guerre dont elles fêtent le soleil (livre
   VI, f. 141r-141v) » ; notre lecture, « la danse, là où le texte dit des
   cris de joie et des combats de fête » (en espagnol, la citation de
   Sahagún : « dando voces de alegría y peleando, haciéndole fiesta »).
   La description de la scène (`sceneDescriptions.cendre`) garde « dansent
   dans le vent » : elle dit ce qu'on voit, et une description pour lecteur
   d'écran ne cite pas de folio. `ouest-sources.md` suit ; le garde-fou
   interdit la danse sans source dans notre lecture.
8. **Le Sud nommé par le texte** (S9) : les survivants fuient vers Uitztlampa.
   **Appliquée le 13/12** : le Codex du Sud dit « …et dispersa les quatre
   cents : les rares qui lui échappèrent s'enfuirent vers le sud, à
   Huitztlampa (livre III, f. 3r-3v) ». L'espagnol de Sahagún : « muy pocos
   escaparon y salieron huyendo de sus manos, y fueron a un lugar que se dice
   Huitztlanpa » ; le nahuatl : « Those who escaped his hands went there to
   the south », glosé par le manuscrit du Palais royal « This [place] is
   known as Uitztlampa » (note 16). Le paragraphe s'ouvre sur le nom du Sud
   et se referme sur le texte qui le donne. Le garde-fou interdit la
   dispersion qui s'arrête sans le lieu.
9. **Ehecatl et l'Ouest** (O8, O11) : le livre I nomme Quetzalcoatl ; le dieu
   de l'ouest des sources est Quetzalcoatl, en blanc.
   **Appliquée le 13/12** : le Codex de l'Ouest dit « Le livre I dit de
   Quetzalcoatl qu'il était le vent, Ehecatl, le balayeur qui ouvre la route
   aux dieux de la pluie (f. 2r) » ; la notice du Codex de Florence, « Livre I :
   Quetzalcoatl, le vent (Ehecatl)… ». Le nahuatl : « Quetzalcoatl: yn ehecatl
   ynteiacancauh yntlachpancauh in tlaloque » ([I, f. 2r](https://florentinecodex.getty.edu/book/1/folio/2r)).
   L'étiquette du cosmos « Ouest · Ehecatl · cendre » reste : c'est le nom
   que le site donne à la direction. Le garde-fou interdit « Le livre I nomme
   Ehecatl » et « Livre I : Ehecatl, ».
10. **Les folios** (S7, S13, S14, O10, O22) : remplacer « livre III » ou
    « livre VI » par le folio, et Seler par Caso pour le rayon de lumière.
    **Appliquée le 13/12, révisée après lecture de Seler** : le Codex du Sud
    dit « livre III, f. 1r-3v » et « (Molina, 1571) » ; celui de l'Ouest,
    « livre VI, f. 141r-141v » et « livre III, f. 29r » ; celui de Xolotl,
    « livre III, f. 26r-26v ». Seler n'est pas retiré : il voit dans le
    xiuhcouatl « l'image du feu qui descend d'en haut » (*Codex Borgia*, I,
    1904, p. 26), et le Codex dit désormais « Seler y voyait le feu qui
    descend du ciel, Caso un rayon de lumière ». C'est aussi ce que fait la
    planche du Sud : un trait de feu qui tombe du soleil. Le garde-fou
    interdit « Seler y voyait le rayon du soleil » et « livre III, appendice ».
11. **Ce que la relecture des sources « non relu » fait tomber** (O8, O19,
    O24, O25).
    **Appliquée le 13/12** : le Codex de l'Ouest dit « (les sources ne
    s'accordent pas : le Codex Borgia peint l'Ouest tantôt en bleu, tantôt en
    blanc) » au lieu de « (les sources donnent l'Ouest blanc, la région de
    Quetzalcoatl) » : l'*Historia de los mexicanos por sus pinturas* ne donne
    aucune direction. La strophe 180 du chant XVIII retrouve son huitième vers
    (« Ne mettrai-je pas tout à fait fin à mon orphelinage ? » dans notre
    traduction), et le lien de l'édition mène au tome qui porte le chant
    (`cm02.html`, `cm03.html`). La notice du Met, dans la page Sources, dit
    « Quatre statues presque identiques sont au Museo Nacional de
    Antropología, salle Mexica ; chacune ne se distingue que par le jour
    gravé sur sa tête. Celle du Met porte Ce Calli, 1 Maison, un des cinq
    jours où elles descendaient. Les cinq formaient peut-être un
    ensemble. » ; « agenouillée » reste, la photo montrant les jambes
    repliées. Le garde-fou interdit « les sources donnent l'Ouest blanc »
    et « Cihuateteo trouvées ensemble » ; deux tests tiennent la strophe
    entière et le lien par tome. `sud-sources.md` cite le British Museum et
    Matos ; `miroir-fumant.md` et un commentaire de `theme.ts` ne prêtent
    plus à l'*Historia* les couleurs du blanc et du bleu. L'Est, qui dit
    « Les sources la disent rouge », sera relu à son tour : le Codex Borgia
    peint l'Est en noir (pl. 27) ou en blanc (pl. 32, 45).
12. **Les nuances légères** : « couleur de cendre » dans la description (O3),
    « région du colibri » (S6), quatre porteuses pour cinq (O15), *xiuh* et le
    feu dans les documents (S22).
    **Appliquée le 13/12** : le Codex du Sud dit « le lieu des épines, la
    région du dieu colibri » : le colibri passe sur Huitzilopochtli, dont le
    nom le porte, et Huitztlampa garde l'épine. Notre lecture, à l'Ouest,
    dit « les silhouettes elles-mêmes, quatre là où le livre I en compte cinq
    (f. 4v) ». *Xihuitl* et le feu sont rendus à Molina dans `sud-sources.md`
    et le cahier de l'amatl (§ 9). « Couleur de cendre » reste dans la
    description, qui dit l'écran. Le garde-fou interdit « la région du
    colibri. » et l'ancienne lecture des silhouettes.
13. **L'Est relu** (E1, E3, E4, E6-E8, E11-E15).
    **Appliquée le 13/12** (PR #198) : « là où point l'aube », l'aube rouge de
    Sahagún et du Fejérváry-Mayer, le soleil immobile qui ne brûle plus rien,
    les dards du soleil en retour et « Tlahuizcalpantecuhtli est le gel »,
    puis le nom que Sahagún donne au gel ; strophe 10 du chant II entière,
    chant I dit « début de la strophe ».
14. **Le Centre, le Codex général et le Nord** (C1, C2, C4-C7, N1).
    **Appliquée le 13/12** : la table du cosmos dit ses propres couleurs ;
    les soleils disent leur ordre et que leur leçon est la nôtre ; Ollin
    retrouve les Anales de Cuauhtitlan (« le soleil 4 Mouvement », les
    tremblements de terre et la famine sous lui) et son glyphe croisé ; les
    trois entités sont rendues à López Austin ; Xolotl étoile du soir est dit
    comme une lecture ; le Nord cite ses folios. L'*Historia de los mexicanos
    por sus pinturas* entre dans la page Sources. Le garde-fou interdit les
    six anciennes formules.
15. **Les phrases du chargement** (L1, L2, L4).
    **Appliquée le 13/12** : elles disent « 4 Mouvement » et rendent à
    León-Portilla ses deux lectures (« fleur et chant », la dualité
    d'Ipalnemohuani). Le garde-fou interdit les trois anciennes formules. Le
    *tonal* (C10) reste en suspens : le lexique du XVIᵉ siècle et le
    garde-fou du 27/10 ne disent pas la même chose, la question est pour
    Sylvain.
16. **Le tonal et le nahualli** (C10), sur le go de Sylvain du 13/12.
    **Appliquée le 13/12** : la description du Centre dit « l'essence
    animale que bien des villages nahuas appellent aussi le tonal » ; le
    totem garde *nahual* comme le mot de la maison, dit qu'on dit aussi
    *tonal* dans bien des villages nahuas, et rend au XVIᵉ siècle
    *nahualli*, celui qui passe et la forme qu'il prend (Florence I,
    f. 1r), et *tonalli*, la chaleur et le destin du jour de naissance.
    *El nahualismo* entre dans la page Sources. Le garde-fou du 27/10
    tient toujours (les trois mots restent) ; son commentaire est corrigé.
    Le nouveau garde-fou interdit les deux anciennes formules.
17. **Le Nord et le patron du cerf** (N2, C9).
    **Appliquée le 13/12** : vu sur l'image du Vaticanus A, la description
    du Nord dit que la teyolía « franchit l'eau d'Apanohuayan, où le peintre
    a mis une tête de chien », et rend à Sahagún le nom du fleuve
    Chiconahuapan ; la fiche source dit les neuf strates « peintes sur une
    seule page (f. 2r) », les seigneurs des morts au verso. C9 colle : Seler
    fait de Tlaloc le patron du signe Mazatl. Le garde-fou interdit les
    deux anciennes formules.
