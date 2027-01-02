# Le sens des scènes, le jour et la nuit

*02/01/2027. Demande de Sylvain : « On doit être raccord avec la cosmologie
mais pour autant, avoir des scènes qui s'adaptent au jour et à la nuit. Pas
normal d'avoir des colibris de nuit, pas normal d'avoir les [Cihuateteo] ».
Quatre recherches le même jour : l'inventaire du code (ce que chaque scène
montre, face claire et face sombre) ; la cosmologie du matin et du midi (Est,
Sud), lue dans le Codex de Florence numérique du Getty ; celle du soir et de
la nuit (Ouest, Nord, Centre), lue dans les éditions et articles ouverts ;
l'état de l'art (jeux, films, sites, consultation culturelle).*

*Étiquettes : **[A]** attesté, texte lu ; **[L]** lecture savante, auteur
nommé ; **[N]** notre invention, dite comme telle.*

---

## 0. En une phrase

La présence d'un être dépend de **l'heure du soleil**, pas de la page ni du
thème. Aujourd'hui, la face du site (claire ou sombre) ne change que la
**matière** (le papier à la place de la nuit) ; elle doit changer aussi **qui
est là**.

---

## 1. D'où vient le défaut : une règle écrite sans toi

- **Le miroir fumant (13/09, ta demande)** : « fais-moi un bouton pour
  switcher au light theme [...] fidèle au thème mythologique [...] de grosses
  allusions au miroir fumant ». La face claire est devenue « l'autre face, le
  monde vu dans le tezcatl », et **pas un mode jour** (`miroir-fumant.md`).
- **Le lot 3, le même jour, « choix faits sans Sylvain, à vérifier avec son
  œil »** (`src/lib/reflet.ts`) : « **le reflet inverse la lumière, pas le
  récit**. Chaque monde garde son arc et son heure ; ce qui change, c'est la
  matière ».

Le récit vit donc dans le **défilement** : sur chaque page, l'arc fait lever
ou coucher le soleil (`lib/arc-day.ts`), quelle que soit la face. La face
claire est la même heure, dessinée sur papier. D'où ce que l'inventaire a
trouvé, mesuré dans le code :

**Dans la scène 3D**
- Les colibris du Sud volent la nuit (rendus lumineux le 30/12, #354). Le
  jour, ils « chassent » des étoiles invisibles (la chasse ne regarde pas la
  face ; `huitzilin-birds.tsx`).
- La lune du Sud se montre dans la face claire ; le soleil et le ciel de
  jour montent dans la face sombre (Sud, Est, Ouest ; `sud-sky-bodies.tsx`,
  `sud-sky.tsx`). Le rayon de soleil de l'Est éclaire la nuit
  (`sun-beam.tsx`).
- Les Cihuateteo sont **identiques dans les deux faces**, litière, braises
  et papillons compris (`cihuateteo.tsx` ne lit jamais la face).
- Xolotl garde sa lumière de braise et ses halos dans la face claire, quand
  le foyer du Centre s'y éteint (`xolotl-companion.tsx`).

**Dans la planche**
- Le soleil reste dans les planches de nuit de l'Est, du Sud et de l'Ouest :
  la planche du Sud finit la nuit sur un soleil au zénith.
- Les colibris du Sud sont identiques dans les deux faces ; les quatre cents
  étoiles sont dessinées dans la face claire, quand les constellations du
  Centre n'existent que la nuit.
- Les étoiles du Nord, Citlalpol et l'étoile du soir sont à l'encre le jour.

**Ce qui est déjà juste** : le Centre presque tout entier (la Voie lactée
cachée le jour, le ciel de la planche et ses chemins d'étoiles la nuit
seulement) ; Vénus du matin à l'Est, qui n'existe que dans la face sombre.

---

## 2. Le cadre des sources : la course du soleil

- **De l'aube au zénith** : les guerriers morts accompagnent le soleil, à
  l'Est, avec des cris et des boucliers entrechoqués [A] (Florentin VI
  f.140v ; III f.28v).
- **Au zénith**, ils le remettent aux femmes et se dispersent en butinant :
  « And then they scattered out everywhere, sipping, sucking the different
  flowers » [A] (VI f.141r).
- **Du zénith au couchant** : les Cihuateteo le portent « dans une litière de
  plumes de quetzal », en poussant des cris de guerre, et « le laissent là
  où il se couche ; de là, ceux du Mictlan venaient le recevoir » [A] (VI
  f.141r-141v, cité par Johansson 2006, p. 199).
- **La nuit**, le soleil est chez les morts : « when it grew dark here it
  already grew light in Mictlan. The dead awakened; they arose » [A] (VI
  f.141v).
- Graulich fait des trois séjours des morts trois moments du jour : la
  Maison du Soleil le matin, le Tlalocan l'après-midi, le Mictlan la nuit
  [L] (rapporté par « Beyond Mictlan », *Ancient Mesoamerica*).

**Seuls l'Est et l'Ouest sont attachés à une heure dans les textes.** Le
Nord, le Sud et le Centre sont des directions. Le lien Nord-nuit est attesté
par le soleil au Mictlan [A] et lu par Graulich et Mikulska [L]. Tout autre
horaire est **[N]**.

---

## 3. Direction par direction

Pour chaque scène : ce qui est là le jour, la nuit, ce qui n'y est **jamais**
la nuit ou le jour, ce qui est faux aujourd'hui, et ma reco (avec son
contre).

### Est (Tlapcopa, l'aube)

- **Le jour** [A]
  - Le soleil naît rouge et vacille : « It was impossible to look into his
    face » (VII f.5v). Avant lui, l'aube s'étend partout (VII f.5r).
  - Les guerriers le reçoivent avec des cris (VI f.140v).
  - Le vent d'Est, doux : « Little did it frighten men » (VII f.9r).
  - Les oiseaux de l'aube, hirondelles et spatules (VI f.142r-v).
- **La nuit, avant l'aube** [A]
  - Les guerriers s'arment dans le noir : « when it was still dark, they
    arrayed themselves » (VI f.140v).
  - L'étoile du matin, **blanche** et redoutée : on ferme les ouvertures des
    maisons (VII f.8r).
  - La lune se lève à l'Est (VII f.5v). Le foret de feu (Mamalhuaztli)
    reçoit l'encens à la tombée de la nuit, au coucher et à l'aube : « What
    will the night bring? How will the day break? » (VII f.7v).
- **Jamais la nuit** : le soleil levé, la fête de l'escorte, le chant de
  l'aube. **Jamais le jour** : l'étoile du matin, qui s'efface avec le soleil.
- **Faux aujourd'hui** : le dégel et le soleil montent la nuit ; le rayon de
  soleil éclaire la face sombre ; le soleil est dans la planche de nuit.
- **Reco** : la nuit, l'Est est **l'avant-aube**. La glace tient sous
  l'étoile du matin blanche et la lune qui se lève ; au bout de la page, le
  ciel rougit à peine, et le soleil ne se lève pas. Le jour garde son arc
  (le dégel, le soleil qui naît). *Contre* : la face sombre perd le climax du
  dégel ; elle finit sur une promesse, pas sur un événement.

### Sud (Huitztlampa, le zénith)

- **Le jour** [A]
  - Au zénith, les guerriers remettent le soleil et se dispersent en
    butinant (VI f.141r).
  - Colibris, loriots et papillons : les guerriers revenus après quatre ans,
    qui butinent (III f.29r).
  - Le vent du Sud n'est pas doux : « much feared and held in dread... it
    uprooteth and breaketh trees » (VII f.10r).
- **La nuit** : **aucun texte** sur un Sud nocturne.
  - Les quatre cents qui ont survécu à Coatepec « went there to the south »
    [A] (III f.3v). Le texte ne dit ni étoiles ni lune ; leur lecture en
    étoiles du Sud est de Seler, Matos Moctezuma (*ECN* 21, 1991, p. 22) et
    Milbrath (1997) [L].
  - Coyolxauhqui en lune : lecture majoritaire et ancienne (Seler 1906,
    Caso 1958, Milbrath 1997), jamais dans le texte ; d'autres y voient une
    lutte pour le pouvoir (Matos les cite), ou la conquête de Tlatelolco
    (Umberger, Graulich) [L].
  - Les étoiles Scorpion (Citlalcolotl) : « with upcurved tail » [A] (VII
    f.9r) ; le Scorpion, lecture d'astronome (Aveni) [L].
  - **Le colibri qui dort** : « In the winter, it hibernates. It inserts its
    bill in a tree; [hanging] there it shrinks, shrivels, molts [...] And
    when it thunders for rain, at that time it awakens, moves, comes to
    life » [A] (XI f.24r). Chez Sahagún, ce sommeil est **saisonnier** (la
    saison sèche) ; en biologie, le colibri entre en torpeur **chaque nuit**
    (*Journal of Experimental Biology*, 2022).
- **Jamais la nuit** : les colibris en vol, le butinage, les papillons, le
  soleil au zénith. **Jamais le jour** : les étoiles, la pleine lune haute.
- **Faux aujourd'hui** : les colibris volent la nuit ; ils chassent les
  étoiles (une invention, déjà notée S12 dans `adossement-sources.md`) ; le
  soleil au zénith dans la planche de nuit ; les étoiles dans la planche de
  jour ; la lune dans la face claire. Et **les colibris à l'aube** : l'arc du
  Sud part de la nuit étoilée, alors que l'escorte du matin est faite de
  guerriers armés, sans oiseaux ; le butinage ne commence qu'au zénith.
- **Reco** : voir section 4, le premier tiret.

### Ouest (Cihuatlampa, le couchant)

- **Le jour, l'après-midi** [A] : les Cihuateteo portent le soleil dans la
  litière de plumes, en cris de guerre, et le remettent au couchant (VI
  f.141r-141v). Avant midi, ce sont les guerriers, pas elles.
- **Après le couchant**
  - Elles descendent sur terre, cherchent fuseaux et navettes, apparaissent à
    leurs maris [A] (Johansson 2006, p. 200, citant Sahagún).
  - Johansson y lit une descente **chaque soir au crépuscule**, le moment
    critique, aux carrefours [L].
  - Les **cinq jours** (1 Cerf, 1 Pluie, 1 Singe, 1 Maison, 1 Aigle) sont
    redoutés : « No salgas, van a encontrarse con ellas. Ya bajan » ; on ne
    baigne pas les bébés [A] (Florentin I et IV, cités par Johansson,
    p. 210-212). Aucun texte lu ne dit que ces jours sont de nuit.
  - L'étoile du soir est un fait astronomique ; Xolotl en étoile du soir est
    une lecture contestée [L] (`xolotl-role.md`).
- **Jamais la nuit** : les Cihuateteo qui portent ou escortent le soleil ;
  une litière lumineuse après le couchant.
- **Faux aujourd'hui** : elles sont identiques dans les deux faces, donc
  elles portent le soleil la nuit.
- **Reco** : le jour, l'escorte du soleil couchant, qui le laisse à
  l'horizon. La nuit, pas d'escorte : le soleil est déjà chez les morts.
  Elles descendent au crépuscule, silhouettes qui passent aux carrefours,
  et ne se font redoutables que les cinq jours du calendrier. Le site peut
  les calculer, comme il calcule déjà l'étoile du soir vraie (`xolotl-spawn`).
  *Contre* : la corrélation du calendrier (Caso) est elle-même discutée ;
  et la face sombre perd la litière, l'image la plus forte de l'Ouest.

### Nord (Mictlampa, les morts)

- **La nuit** [A/L]
  - Le Mictlan : le soleil y passe la nuit, et c'est alors le jour des morts
    (VI f.141v).
  - Le vent : « mictlampa ehecatl, que quiere decir el viento de hacia el
    infierno » [A] (Sahagún, cité par Torres López, *ECN* 59, p. 235).
  - Aux fêtes des morts, on montait la nuit sur les toits et on criait vers
    le Nord [A, par résumé] (Vaticanus A, Telleriano).
  - Le ciel de nuit : Mamalhuaztli, Citlalxonecuilli (VII ch. 3-4) ; les
    présages de la chouette (livre V, titres des chapitres seulement) [A].
- **Le jour** : **aucune source**. Mais le texte donne l'inversion : quand il
  fait jour ici, il fait nuit au Mictlan.
- **Jamais le jour** : les présages de nuit, Mamalhuaztli visible, le vent de
  nuit. **Jamais la nuit** : le soleil visible, l'escorte de l'Ouest, les
  colibris des guerriers (ils ne sont pas du Mictlan).
- **Faux aujourd'hui** : Xolotl garde ses braises et ses halos le jour ; les
  étoiles sont à l'encre dans la planche de jour.
- **Reco** : **l'inversion, attestée**. La nuit du site est le jour des morts :
  le Mictlan éclairé par le soleil qui le traverse, les morts éveillés,
  Xolotl au travail. Le jour du site est la nuit des morts : le Nord
  retiré, la brume, l'obsidienne froide, Xolotl couché, pas d'étoiles.
  *Contre* : un Nord de jour muet peut sembler vide ; c'est voulu, et c'est
  ce que le texte permet sans invention.

### Centre (Tlalxicco, le nombril)

- **[A]** Xiuhtecuhtli, le feu, « la mère des dieux, le père des dieux, couché
  au lieu du nombril de la terre » (Florentin I ch. 13, García Quintana,
  *ECN* 47, p. 344).
  - À Izcalli, les anciens chantent le jour ; la nuit, ils versent le pulque
    dans le feu « pour le rafraîchir ».
  - Sous Mamalhuaztli, trois offrandes au feu la nuit et trois à l'aube (VII
    ch. 3).
  - Le Feu Nouveau à minuit, tous les cinquante-deux ans.
- **Non attesté** : le feu du foyer qui ne s'éteint jamais (notre choix,
  `foyer.ts`) [N] ; le Centre comme lieu où le jour et la nuit se rencontrent
  [N].
- **Faux aujourd'hui** : presque rien. Le feu est de jour comme de nuit, et le
  ciel n'existe que la nuit.
- **Reco** : garder. Le foret de feu (Mamalhuaztli) est déjà dans le ciel de
  nuit de la planche ; il pourrait l'être dans la 3D.

---

## 4. Le premier tiret : le Sud de nuit

**L'idée : le Sud, la nuit, c'est le ciel des quatre cents, et le colibri qui
dort.** C'est l'envers exact du jour : le jour, les guerriers revenus en
colibris butinent au soleil du zénith ; la nuit, le soleil est chez les
morts, les quatre cents sont dispersés dans le ciel du Sud, et le colibri dort,
pendu à sa branche.

- **Le ciel.** Pas de soleil, pas de zénith. Un champ d'étoiles bas sur le
  Sud, les quatre cents (leur lecture en étoiles, dite comme lecture) ;
  le Scorpion qui se lève, avec sa queue relevée (Citlalcolotl). La lune, si
  on la garde, est Coyolxauhqui **dite comme une lecture disputée**.
- **Le colibri qui dort.** Un seul, immobile, la tête en bas, le bec planté
  dans la branche, comme Sahagún le décrit. Chez Sahagún c'est l'hiver ; nous
  le transposons à la nuit, et nous le disons [N], appuyé sur la biologie
  (la torpeur de chaque nuit).
- **Le vent du Sud, redouté** : l'agave et le nopal bougent, la scène n'est
  pas tendre.
- **L'arc.** Des étoiles dispersées au calme ; le Scorpion monte. À la fin,
  un tonnerre lointain, et le colibri frémit : « when it thunders for rain,
  at that time it awakens ». La nuit du Sud finit sur la promesse de la pluie
  et du jour, pas sur le soleil.
- **La planche de nuit** : ni soleil ni colibris en vol ; les étoiles, le
  colibri pendu. La planche de jour perd ses étoiles.
- **La face claire** garde le jour, mais corrigé : pas de colibris à l'aube ;
  ils viennent au zénith, quand les guerriers remettent le soleil.
- **Ce qui part** : les colibris lumineux de nuit (#354) ; la chasse aux
  étoiles (S12) ; la frappe du xiuhcoatl dans la face sombre (l'arme du
  soleil appartient au jour).

*Contre* : le Sud de nuit perd les colibris en vol, sa signature. Il faut une
pose nouvelle (le colibri pendu, en 3D et en dessin), un ciel nouveau, et un
son (le tonnerre). C'est une scène à dessiner, sur planche d'abord.

---

## 5. La règle proposée

**La face dit l'heure.** Face claire, le jour ; face sombre, la nuit. Chaque
direction a son jour et sa nuit, avec les êtres de chacun. Le miroir fumant
reste le passage entre les deux faces (ta demande du 13/09) : il fait passer
du jour à la nuit, et non plus d'une matière à l'autre. L'arc, dans chaque
page, garde la course de cette heure : l'aube à l'Est, le zénith au Sud, le
couchant à l'Ouest le jour ; l'avant-aube, le ciel du Sud, le crépuscule des
carrefours, le jour des morts la nuit.

**Ce que ça renverse, nommé** :
- « Le reflet inverse la lumière, pas le récit » (`reflet.ts`, lot 3,
  13/09, écrit sans toi) : le reflet inverse **aussi** le récit ;
- l'arc du Sud « de la nuit au zénith » dans les deux faces ;
- la chasse aux étoiles des colibris (S12).

**Comment, techniquement** (état de l'art, section 7) :
- **Une table des présences, en données, sourcée** (`lib/presences`, née
  pure) : chaque être porte sa source, son niveau de certitude ([A], [L],
  [N]) et sa fenêtre dans l'arc, par face. Le code la lit, et ne contient plus
  aucune règle de sens. Un contresens devient une erreur de donnée, et un
  oracle peut le refuser (« aucun être du jour dans la face nuit »).
- **Un seul nombre pour la face** (il existe : `refletStore.k`), et la
  présence de chaque être est une fonction douce de la face et de l'arc.
- **L'aube et le crépuscule comme des moments** : une courte coexistence des
  deux peuples, pas un fondu global.
- **Un être absent n'est pas rendu** (`visible = false`), pour le téléphone.

---

## 6. À corriger dans nos propres notes

- `arbres-cardinaux.md` : les espèces des arbres du Fejérváry-Mayer (dont le
  quetzal de l'Est) ne figurent pas à l'URL de la Library of Congress citée.
  Cette page dit seulement « T-shaped trees delineate compass points ». À
  re-sourcer (Seler 1901, Boone 2007) ou à retirer.
- La ligne DA-nuit du backlog : « le jour, les colibris seraient les guerriers
  morts qui accompagnent le soleil ». Non : l'escorte est faite de guerriers
  armés, sans oiseaux ; les oiseaux butinent après le zénith, ou après quatre
  ans (III f.29r).
- `cihuateteo-entree-sortie.md` : « elles ne descendent que cinq jours ». À
  concilier avec VI f.141v : une descente ordinaire le soir, et la descente
  redoutée des cinq jours.
- Non vérifiés, à ne pas écrire comme faits : Tezcatlipoca = Yohualli Ehecatl ;
  Xolotl psychopompe du soleil ; Tamoanchan à l'Ouest ; le feu qui ne
  s'éteint jamais.

---

## 7. État de l'art : ce qu'on emprunte

1. **La table d'horaires d'Animal Crossing** : chaque insecte et chaque
   poisson a sa plage horaire, en données, avec des plages qui traversent
   minuit (Nookipedia). La motivation y est écologique ; la nôtre sera
   citée.
2. **Un seul paramètre, et chaque système déclare sa nuit** : Emotion Agency
   (Codrops, 18/12/2026), un tween de 0 à 1, chaque sous-système expose sa
   part de nuit. Bon schéma d'architecture ; les êtres présents, eux, n'y
   changent pas.
3. **La nuit comme un autre monde, pas un filtre** : Aonuma sur *Breath of the
   Wild* (EDGE, 2016) voulait une nuit « comme un ciel de montagne étoilé »,
   lisible par ses sources de lumière, où les règles et les présences
   changent.
4. **L'aube et le crépuscule comme des gestes** : *Ōkami*, où le jour et la
   nuit sont un verbe lié au mythe (le pinceau qui dessine le soleil).
5. **L'honnêteté des sources** : *Never Alone* tient sa légitimité d'un mandat
   (le Cook Inlet Tribal Council, la permission de l'aînée Minnie Gray). Un
   créateur seul n'a pas ce mandat ; il le remplace par la transparence : une
   page des sources et des incertitudes, sans « validé par ». Le mexica
   historique est un monde de sources coloniales (Sahagún, Durán), donc
   médiatisées : le dire. *Coco* est une vision du Jour des morts, syncrétique
   et postérieure à la conquête : ne pas lui emprunter ses images.

---

## 8. Ordre proposé

1. **La table des présences** et son oracle, vu rouge sur l'état actuel.
2. **Le Sud de nuit**, sur planche d'abord (le dessin du colibri pendu, le
   ciel du Sud), puis la 3D.
3. **L'Ouest** : l'escorte le jour seulement ; la descente du crépuscule la
   nuit.
4. **Le Nord** : l'inversion.
5. **L'Est** : l'avant-aube.
6. **Les planches** : le soleil hors des planches de nuit, les étoiles hors
   des planches de jour.

Chaque étape avec sa planche, regardée.

---

## 9. Sources

Lues le 02/01/2027 :
- Codex de Florence numérique (Getty), trad. Anderson et Dibble : livre III
  f.1r-3v, 28v-29r ; VI f.140r-142v ; VII f.5r-14v ; XI f.24r.
  https://florentinecodex.getty.edu/
- Johansson, « Mocihuaquetzqueh », *Estudios de Cultura Náhuatl* 37 (2006).
  https://www.revistas.unam.mx/index.php/ecn/article/download/9323/8701/9107
- Torres López, paléographie du livre VII, ch. 3-6, *ECN* 59 (2020).
  https://nahuatl.historicas.unam.mx/index.php/ecn/article/download/77903/68956/228837
- García Quintana, livre I ch. 13, *ECN* 47 (2014).
  https://nahuatl.historicas.unam.mx/index.php/ecn/article/download/77745/68792/228677
- Klein, « The Devil and the Skirt », *ECN* 31.
  https://nahuatl.historicas.unam.mx/index.php/ecn/article/download/9222/8600
- Matos Moctezuma, « Las seis Coyolxauhqui », *ECN* 21 (1991).
  https://nahuatl.historicas.unam.mx/index.php/ecn/article/download/78267/69221/230939
- Chinchilla Mazariegos, « La muerte de Moquíhuix », *ECN* 42 (2011).
  https://www.scielo.org.mx/pdf/ecn/v42/v42a5.pdf
- López Hernández, « El colibrí como símbolo de la sexualidad masculina entre
  los mexicas », *Itinerarios* 21 (2015).
  https://dialnet.unirioja.es/descarga/articulo/6128095.pdf
- « Beyond Mictlan: The Otherworlds of the Precontact Nahua », *Ancient
  Mesoamerica* (Cambridge).
  https://www.cambridge.org/core/journals/ancient-mesoamerica/article/beyond-mictlan-the-otherworlds-of-the-precontact-nahua/D876B805B25DC6FE52F6B550DC1CE056
- Torpeur des colibris : https://pubmed.ncbi.nlm.nih.gov/36921271/
- Emotion Agency, Codrops (18/12/2026) :
  https://tympanus.net/codrops/2026/12/18/emotion-agency/
- Aonuma sur le cycle jour et nuit de *Breath of the Wild* :
  https://zeldauniverse.net/2016/08/15/aonuma-remarks-on-the-challenge-of-striking-a-balance-with-breath-of-the-wilds-daynight-cycle/
- *Never Alone* : https://gamedeveloper.com/design/alaska-natives-share-their-stories-culture-through-commercial-games

**Non obtenus, à ne pas citer comme lus** : Milbrath 1997 (texte intégral),
Graulich 2000, Aveni *Skywatchers*, Primeros Memoriales, Motolinía,
Torquemada, les planches du Borgia et du Fejérváry-Mayer, Seler 1901.
