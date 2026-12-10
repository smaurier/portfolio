# Backlog Nahual

**Le backlog unique du site, depuis le 07/12/2026.** Il remplace
`backlog-soty.md` (gardé en archive, rien n'y est effacé), les décisions en
attente de `plan-execution.md`, et les idées parquées des notes privées.

Il réunit trois sources :
- l'audit du 07/12/2026 (captures du site en ligne, lecture du dépôt, sources
  relues, panel de trois experts et d'un contradicteur) ;
- l'ancien backlog, **ré-analysé item par item** le 07/12 : chaque verdict est
  prouvé par un commit ou un `fichier:ligne`, pas par le texte qui le
  décrivait ;
- les décisions et idées laissées en attente depuis septembre.

## Comment le lire

**La prio dit quand, pas combien c'est important.**

| Prio | Sens |
|---|---|
| **P0** | Ce mois-ci : le site dit faux, ou il casse pour quelqu'un. |
| **P1** | La route jusqu'à l'amatl : lumière, VRAM, filet, accessibilité à l'oreille, barre et truelle. |
| **P2** | La candidature de novembre 2027 : l'amatl, la bascule, la cuisson, les scans, le Sud. |
| **P3** | Si le temps le permet. Un P3 a le droit de mourir. |

Statuts : **à faire**, **en cours**, **fait** (avec sa preuve), **attend une
décision** (laquelle), **à vérifier** (rien n'est affirmé avant).

Trois règles :
1. **Une session = une chose, et une capture que Sylvain regarde à la fin**
   (règle en tête du `CLAUDE.md`). Chaque P0 et P1 dit ce qu'on regarde.
2. **Rien ne se cuit avant que l'amatl ait fixé les positions** (objection du
   contradicteur du panel, retenue) : lumière et AO cuites, scans, attendent K4.
3. **Les prios sont datées du 07/12/2026.** On refait le tri à chaque
   changement de phase, au plus tard quand l'amatl existe.

---

## P0 · ce mois-ci

| id | Quoi | Statut | Ce qu'on regarde à la fin |
|---|---|---|---|
| S1 | Neuf strates : le compte vient du Codex Vaticanus A seul, plus « selon Sahagún » | fait, PR #51 fusionnée (`1fb4d49`) | les textes du Nord en anglais |
| S2 | Le cempasúchil, fleur des ofrendas d'aujourd'hui, plus « pont vers Mictlán » | fait, PR #51 fusionnée (`1fb4d49`) | le voile et le Nord |
| S3 | Mictlampa n'est plus « le lieu du repos » (Florence III f. 26v : « complete disappearance ») | fait, PR #51 fusionnée (`1fb4d49`) | la description du Nord |
| S4 | Temiminaloyan : « criblé de flèches », plus de « mains invisibles » | fait, PR #51 fusionnée (`1fb4d49`) | le Codex du Nord |
| S5 | Est : Teotihuacan à Sahagún (VII), les dards à la Leyenda de los Soles | fait, PR #51 fusionnée (`1fb4d49`) | le Codex de l'Est |
| S6 | Ouest : la litière de plumes de quetzal passe dans « notre lecture » | fait, PR #51 fusionnée (`1fb4d49`) | le Codex de l'Ouest |
| S7 | Ouest : rouge et mauve deviennent la cendre et le corail revendiqués | fait, PR #51 fusionnée (`1fb4d49`) | les descriptions du Centre et de l'Ouest |
| H1 | **Promouvoir `dev` en production** : les sources, les alertes Dependabot (`1b2ce3e`) et `cross-spawn` 7.1.2 (PR #53, trois avis Windows trouvés par `pnpm run securite` le jour même) | fait, PR #54, `main` `7cffc5c` le 07/12. Barre de perf non jouée (poste chargé, correctifs de sécurité : décision de Sylvain). Vérifié en ligne, user-agent humain : `/fr`, `/en`, `/es`, `/en/codex` en `data-foyer: done`, 3 canvas, aucune erreur | le Codex anglais : « complete disappearance » en ligne, plus de « invisible hands » |
| H2 | Sur le poste pro, le `pnpm install` du 07/12 a monté Playwright en 1.65, qui attend Chromium 1254 (non installé) : `pnpm exec playwright install chromium` avant le prochain lot e2e | fait le 08/12 : Chromium 1254 installé (accord de Sylvain), la barre `pnpm run perf` tourne de nouveau | |
| H3 | **Promouvoir `dev` en production le 08/12** (une poussée sur `main` par jour, déjà faite le 07/12) : porte F4a (la tache rouge du Centre) et les décisions du jour | fait le 08/12 à 12h50 : PR #63 fusionnée (`5f6a5b5`), 39 commits, barre `perf-bureau` verte 7/7 lancée à la main avant (une fusion GitHub ne passe pas par le crochet) | le Centre en face jour sur nahual.fr, sans tache |

## P0 · l'ergonomie mobile (ouverte le 08/12)

Le constat de Sylvain, sur son téléphone, le site en ligne (08/12) : « ce qui m'a le plus gêné c'est comment naviguer, on ne sait pas. Et même quand on sait, le scroll n'est pas intuitif. La colonne est aussi très chiante » ; « le footer ne devrait pas venir comme ça. On devrait aussi avoir une sorte de climax et pouvoir s'arrêter dessus ». La scène, elle, était fluide.

Relevé du même jour (Pixel 7, production) : 19 liens et boutons visibles en haut de l'accueil, quatre façons de naviguer qui ne se parlent pas (le menu, la boussole, la colonne, le pied de page), la colonne d'outils à 394 px sur 839 (47 % de la hauteur, dix icônes sans libellé), 3 557 px à défiler sur l'accueil, et le pied de page qui recouvre la scène juste après « IV · Les chemins ». Planche : `nav-mobile-parcours.jpg`. Chaque ticket passe au lecteur d'écran (NVDA, VoiceOver) avant d'être clos.

Mesure du 08/12 (Pixel 7, local) : le pied de page (788 px, une colonne) entre à p = 0,855, au milieu de « IV · Les chemins » (tenu de 0,82 à 0,92), et masque la clôture à 0,98 : sur téléphone, elle n'est jamais vue. Sa hauteur est comptée dans la longueur de l'arc (`arcScrollHeight`), donc la scène ne se déroule pas au même rythme sur téléphone et sur bureau. Sur téléphone, la colonne et la boussole se retirent dès qu'on descend (`data-dock-hidden`) : pendant la descente, la seule navigation visible est le menu. Planches : `Downloads/nahual-e1-e2/`.

**Le panel de visiteurs agents (08/12).** Cinq agents sans contexte, un profil chacun (Claire, recruteuse pressée ; Patrick, gérant de menuiserie ; Inès, étudiante en design ; Jean, retraité peu à l'aise avec le numérique ; Karim, aveugle, VoiceOver sur l'arbre d'accessibilité), devant les captures réelles du parcours puis la fin proposée. Un filtre, pas un verdict : pas de pouce, pas de mouvement, des copies du même modèle ; E6 reste le juge. Ce qui revient chez presque tous :
- « À toi de choisir » sans rien à choisir : les quatre voyants y décrochent. La fin proposée (la rose) est jugée meilleure par les cinq ; Jean la trouve moins sûre que la liste de liens.
- Est, Sud, Ouest, Nord : du bruit pour les cinq, une erreur pour deux (« le haut devrait être le nord »).
- Quatre sur cinq n'apprennent jamais le métier de Sylvain (« Nahual · studio de création » ne dit ni qui ni quoi) : E8.
- Rien n'indique qu'on peut défiler ni combien il reste (quatre sur quatre) ; la colonne et la boussole passaient devant le menu ouvert (quatre sur quatre, corrigé par E9) ; les trois boutons d'entrée du voile font hésiter (quatre sur quatre).

Ordre recommandé : E8 et E2 faits ; E1 (la rose, puis le dépliage de la boussole en vidéo), puis E4, puis E6 ; E3, E5, E7 et E10 à E13 ensuite.

| id | Quoi | Statut | Ce qu'on regarde à la fin |
|---|---|---|---|
| E0 | **Le logo de l'écran de présentation suit la face** : foncé sur clair, clair sur foncé. Cause trouvée : le logo du voile est un SVG blanc jamais inversé (le voile était noir ; depuis le miroir du 13/09 il est papier en face claire, la Piedra a reçu son inversion ce jour-là, pas le logo) | fait le 08/12 (#76) : inversé comme le logo du header, oracle `voile-logo.spec.ts` vu rouge | le voile, dans les deux faces |
| E1 | **Le climax comme point d'arrêt, au Centre** : la page s'arrête sur l'image finale (p = 1), et la carte IV y offre les quatre directions ; la clôture « Centre · Tlalxicco / Est · Doré » s'y fond. **Tranché le 08/12 par Sylvain : la rose**, orientée comme la planche 1 du Fejérváry-Mayer (Est · Services en haut, Sud · Projets à droite, Ouest · Contact en bas, Nord · Mémoire à gauche), le cerf au centre, sur le nombril de feu. **Noms seuls** : le mythe tient par la place et la couleur, les points cardinaux ne s'écrivent pas (panel). **Organique** : pas de pastilles d'interface, c'est la boussole qui se déplie, le geste inverse du voile (ses quatre points sortent et se posent autour du cerf, puis s'y replient) ; à juger en mouvement, sur vidéo. À régler : un signe que c'est touchable et des cibles de 44 px, « Services » hors des bois, « Contact » pas isolé en bas, l'ordre de lecture (Karim voudrait ses tâches d'abord). Tranche 2 faite le 08/12 (#85) : la rose fixe remplace la clôture de l'accueil (`lib/rose-chemins`, ordre Projets, Contact, Services, Mémoire ; en mouvement réduit elle attend le bas de la page et la pile de texte lui cède la place). Tranche 3 faite le 09/12 : le dépliage (`lib/depliage`, `use-depliage`) ; les quatre points sortent de la boussole, passent près du cerf et se posent dans la course du soleil (Est, Sud, Ouest, Nord : le tour des aiguilles d'une montre), le nom se lève une fois le point posé, la boussole s'en vide et reste à l'écran sur téléphone ; repli rembobiné quand on remonte ; jugé en vidéo par Sylvain (« très sympa »). Trouvé en tournant la vidéo et réglé : la boussole et la colonne d'outils se posaient sur la bande du bas ; la bande les pousse désormais vers le haut (`--bande-poussee`, toutes les pages). **Ouvert le 09/12 : la forme des marques.** Sylvain voit « des sortes de petits soleils animés » au lieu des points ; mon contre : au Centre, quatre soleils autour du centre se lisent comme les quatre soleils MORTS de la Pierre du Soleil (`centre-sources.md`, correction des quartiers), et le Nord est la nuit ; proposé à la place, les étincelles du foyer (« une lueur par direction, qui s'éveille avec le feu », même document), allumées en passant sur le cerf. Planche animée A soleils / B étincelles dans `Downloads/nahual-e1-e2/soleils/`. **Tranché le 09/12 par Sylvain : B, les étincelles du foyer**, faites le jour même (`lib/etincelle`, `etincelle.tsx`) : les points quittent la boussole en braises, s'allument en passant au plus près du cerf (mi-vol), se posent en étincelles à quatre grands rayons (les quatre directions) qui vacillent trois fois (4,5 s, RGAA 13.8) puis se reposent ; le survol ou le focus clavier d'un chemin ranime la sienne ; ni vacillement en mouvement réduit ni en pause ; au repli, elles s'éteignent en repassant sur le cerf. Vidéo et gros plans des deux faces dans `Downloads/nahual-e1-e2/etincelles/`. La boussole garde ses points : c'est l'instrument, le feu ne prend qu'en passant sur le cerf. À noter : en mouvement réduit l'arc n'avance pas, la rose entoure la première lueur, sans cerf | tranche 3 et étincelles faites ; à voir sur son téléphone | le Centre sur Pixel 7 et sur bureau, la fin de l'arc, en vidéo |
| E2 | **Le pied de page ne vient plus « comme ça ». Tranché le 08/12 : A, la fin sur l'image.** Le pied de page sort du flux (et de la longueur de l'arc) ; une bande fine en bas garde plan du site, accessibilité, mentions, confidentialité au même endroit sur toutes les pages (RGAA 12.1 et 12.2) et le courriel (Karim) ; Codex et Crédits passent dans le menu. Écartés : B l'aimant (se bat avec le pouce et le défilement doux), C le seuil (un bouton et un dialogue de plus). Le contre accepté : l'acte de sortie de l'accueil se réduit, `acte-de-sortie` et `arc-et-sortie` sont à réécrire en connaissance de cause ; les pages écho changent aussi, leur climax vient avec E3. Fait le 08/12 (#83) : la bande (`--bande-h` mesurée, la clôture de l'accueil posée au-dessus), l'arc jusqu'au bas de la page, l'acte de sortie retiré ; défilement de l'accueil sur Pixel 7 : 2 718 → 1 775 px. Oracle `fin-sur-l-image.spec.ts` vu rouge. Trouvé en route : le flou d'ombre du serpent compilait en plein geste, aligné à 10 | fait le 08/12 (#83) | la fin de chaque page |
| E3 | Le même climax-arrêt sur les quatre pages écho : chacune finit sur son image et propose la suite. **Tranché le 09/12 par Sylvain sur planche** (`Downloads/nahual-e1-e2/e3-fins/`) : B, la suite à nu. Depuis E2 elles finissaient déjà sur leur image ; la carte (nom de la direction et lien vers la suite) cachait le bas de l'image (jambes du cerf, Piedra, Cihuateteo). Le nom et le lien se posent sur l'image avec le halo des noms de la rose, le lien souligné. Trouvé en route : la clôture était `aria-hidden` et son lien hors tabulation depuis le 29/08, raison périmée depuis le 13/09 (elle vient après le `<main>`) ; c'est désormais une navigation nommée par sa direction. Écartée : la rose sur chaque page, qui trancherait E7 avant E6 | fait (`fin-des-pages-echo.spec`), à écouter au lecteur d'écran | les cinq directions |
| E4 | **La colonne d'outils dans un tiroir** : un seul bouton « Outils », libellé ; le son et le mode récit restent visibles ; dans le tiroir, chaque outil a son nom. **Tranché le 09/12 par Sylvain sur planche** (`Downloads/nahual-e1-e2/e4-outils/`) : A, le tiroir qui monte (liste nommée, motif disclosure, Échap referme sans ramener à l'accueil), partout ; « Figer » dehors (WCAG 2.2.2). Écart avec la planche, trouvé par `controls-overlap` : « Figer » à côté d'« Outils » recouvrait le chant de Mémoire au bureau, il est donc posé AU-DESSUS, dans le couloir de l'ancienne colonne | fait (`lib/outils`, `outils-tiroir.tsx`, `outils-tiroir.spec`) | l'accueil sur Pixel 7, la hauteur libérée |
| E5 | **Le défilement lisible** : une invitation à défiler, une jauge (où j'en suis, quand ça finit), les chapitres I à IV comme étapes. Le panel le confirme (quatre sur quatre : rien n'indique qu'on peut défiler) ; et pendant la descente sur téléphone, plus rien à toucher : la boussole et la colonne se retirent, « Découvrir mon travail » s'efface | **planche prête le 09/12** (`Downloads/nahual-e1-e2/decisions/`, trois maquettes sur les vraies captures : le fil, les quatre chiffres, le trait ; reco les quatre chiffres, liens vers chaque chapitre), attend Sylvain | le Centre, un visiteur qui n'a jamais vu le site |
| E6 | **Le test avec des gens** : un protocole (trois tâches : trouver les projets, écrire à Sylvain, aller au Nord ; trois à cinq personnes qui ne connaissent pas le site ; sur téléphone ; on observe sans aider), passé par Sylvain, avant et après | à faire | la grille remplie |
| E7 | Le modèle de navigation, choisi sur maquettes après E6 : A « le codex » (chapitres, suivant / précédent, la boussole en sommaire), B « la boussole » (barre basse des cinq directions), C « les repères » (on garde le modèle, on ajoute ce qui manque) | à décider, après E6 | les maquettes, puis le site |
| E8 | **Qui, et quoi, dès l'accueil** : quatre visiteurs sur cinq n'apprennent jamais que Sylvain est développeur front (« Nahual · studio de création » ne dit ni qui ni quoi ; Karim : « une fable qui ne dit ni qui ni quoi »). Une ligne de sens sous le titre, écrite avec Sylvain sur planche. Prioritaire (choix de Sylvain, 08/12). Choisie sur deux planches (A à D, puis trois fusions de B et C) : « Tu entres chez Sylvain Maurier. Ici, je crée des sites web pour tout le monde, et j'audite ceux des autres. » Sur l'accueil elle prend la place de la ligne de seuil (`home.heroLigne` ; `seuils.jade` sert aussi au Codex et aux pages légales), sur téléphone aussi. À surveiller : sur téléphone, la carte monte sur le corps du cerf (la tête reste dégagée), le compromis que la règle du 04/10 évitait | fait le 08/12 (#80), oracle `hero-qui-quoi.spec.ts` vu rouge | l'accueil, premier écran, deux faces |
| E9 | Le menu ouvert à l'écran pour lui seul : la colonne et la boussole (z 9200) passaient devant le dialogue (z 150) | fait le 08/12 (#77), oracle `menu-mobile.spec.ts` vu rouge | le menu ouvert sur Pixel 7 |
| E10 | Les trois boutons d'entrée du voile (« avec le son », « sans le son », « ENTRER » grisé) font hésiter les quatre voyants | **fait le 10/12** (choix A) : deux portes à la première visite, « Entrer avec le son » et « Entrer en silence », qui font entrer ; au retour, « Entrer » seul (`portes-du-voile.spec`) | le voile |
| E11 | Le mot « Menu » à côté de ☰ : Jean ne sait pas ce que veulent dire les trois barres | **fait le 10/12** (choix A) : « Menu » écrit à côté des barres sur téléphone, cible de 44 px, tient à 352 px (`menu-mot.spec`) | l'en-tête sur téléphone |
| E12 | « Découvrir mon travail » mène aux services, Claire et Patrick attendaient des réalisations : le libellé ou la cible | **fait le 10/12** (choix A) : « Voir mes réalisations », vers Projets (`appel-accueil.spec`) | l'accueil |
| E13 | Lecteur d'écran (Karim) : quatre régions de statut vides et une alerte vide ; un curseur de volume seul en fin de page (le bouton du son disparaît) ; les chapitres numérotés I, II, IV (le III, « Un silence », retiré) que Claire relève aussi à l'œil. **Fait le 09/12.** Le curseur se retire avec son bouton et le suit au clavier (#91). L'alerte vide était celle de Next.js : mesuré en ligne, le titre de page était dit TROIS fois (alerte, focus, notre région) ; il n'est plus dit que par le focus (#92). Les trois régions vides restantes (récit cardinal, ligne de seuil, clin d'œil) sont voulues : une région doit exister avant d'être remplie. **Tranché par Sylvain sur planche : nommer le silence, en titre nu** (`Downloads/nahual-e1-e2/chapitre-iii/`) : « III · Face à face » revient sans phrase ni carte, juste avant le climax ; prix assumé, le silence pur passe de 12 % à 4 % de l'arc. La liste lue dit « quatre chapitres », traduite (elle était en dur, en français, sur les trois langues) | fait, à écouter au vrai lecteur d'écran | l'arbre d'accessibilité de l'accueil, NVDA et VoiceOver |
| E14 | Trouvés en passant E8, corrigés le jour même : douze phrases (Services, Nuada, Codex, déclaration d'accessibilité, en fr/en/es) annonçaient encore l'examen du 23 octobre 2026, réécrites « en préparation » sans date (choix de Sylvain ; #79, oracle `certification-texte.test.ts`) ; les liens de langue montraient « FR » et s'annonçaient « Français » (WCAG 2.5.3), la suite axe était rouge sur les cinq pages (#81) | fait le 08/12 | Services, Codex ; axe vert |
| E15 | **Les transitions entre la face claire et la face sombre** (Sylvain, 09/12 : « je suis sûr qu'on peut faire mieux ») : relevé du basculement actuel, puis planche | **planche prête le 09/12** : relevé image par image (2,6 s ; l’interface bascule en décalé ; la fumée fait un voile violet marbré) ; trois directions sur la page de décisions (le miroir court, reco ; l’encre seule ; le cercle qui s’ouvre), attend Sylvain | le basculement filmé, téléphone et bureau |
| V1 | **Le compteur de visites mêle robots et personnes** (lecture du 09/12 : 9 930 pages vues en 36 jours, dont l'essentiel de robots ; chaque page, mentions légales comprises, à 110-190 vues, signature d'un parcours systématique ; États-Unis 4 129). Compter à part les robots qui se déclarent (user-agent), sans rien enregistrer de plus sur les personnes, et le dire dans la page confidentialité | à décider | `/referents` : une colonne « robots déclarés » |
| V2 | **Les anciennes adresses de nahual.fr** : `fr/no-flower-sessions`, `fr/decrochage-de-edouard-labrosse-dj-set-no-flower-records`, `fr/tag/association-lamartine`… arrivent encore, sans doute par de vieux liens (grrrndzero.org envoie 11 venues : hypothèse, le domaine a servi à un collectif de la scène lyonnaise avant Sylvain). Les rediriger vers l'accueil plutôt que d'offrir une impasse. **Vérifié le 09/12** : elles répondent en 404 (une redirection pure ferait une fausse page aux yeux des moteurs). **Défauts de la page introuvable corrigés le 09/12** : elle affichait les trois langues à la suite (elle lit désormais la langue dans l'adresse), des accents manquaient (« mène », « aquí »), et sur téléphone les commandes couvraient sa fin (`introuvable.spec`). Reste une phrase sur l'ancien Nahual, à choisir (`Downloads/nahual-e1-e2/decisions/`) | **fait le 10/12** (choix B2) : « Tu cherches peut-être l’ancien Nahual ? Ce nom de domaine est désormais celui de Sylvain Maurier. », trois langues (`introuvable.spec`) | une ancienne adresse ouverte en ligne |

## P1 · la route jusqu'à l'amatl

Dans l'ordre. Les décisions d'abord, parce qu'elles commandent la lumière.

### 1. Avant de toucher à la lumière

| id | Quoi | Statut | Ce qu'on regarde |
|---|---|---|---|
| F5 | **La face du silence** : Sylvain, le 07/12, « On garde la convention du web ». `light` répond aussi au visiteur qui n'a rien choisi, le site ne peut pas le distinguer de celui qui a choisi le clair : une face mythologique du silence passerait outre un choix explicite. Raison écrite dans `theme.ts`, en tête | fait, 07/12 | |
| F4 | **Porter l'amate au niveau de la nuit**, page par page : le monde a été composé la nuit, et la plupart des visiteurs (système en clair) arrivent sur l'amate. Conséquence directe de F5. Revue faite le 07/12 sur 10 captures (`Downloads/nahual-f4-face-jour`), chaque constat validé par Sylvain : il devient F4a à F4f ci-dessous. ⭐ Surprise de la revue : **de jour, le cerf se lit mieux que de nuit** (Centre, Sud, Ouest, Nord) ; la lisibilité à remonter est d'abord celle de la nuit (L5) | revue faite, items ouverts | |
| F4a | **Centre : la tache rouge saturée sous le cerf**, en face jour. Sylvain : « c'est très mauvais ». **Cause trouvée** en éteignant chaque candidat sur la scène en ligne (sonde `__THREE_DEVTOOLS__`) : le foyer, lumière ponctuelle d'intensité 40 à 0,9 du sol (`copal-braziers.tsx`), qui brûlait le sol clair (3,51 % de rouge saturé au centre, 0 % sans lui). **Corrigé** : `REFLET.hearth = 0,15` dans `lib/reflet.ts`, appliqué par `refletLight(k).hearthScale` ; seuil mesuré à 0,3, la nuit inchangée (testé). Build local : 0 % de rouge saturé de jour comme de nuit. Effets de bord visibles : les quatre plants de maïs du Centre (pris d'abord pour des cempasúchil, voir L4) perdent le jaune qu'ils tenaient de la braise, la fumée de copal se voit en gris | fait, PR #59, **validé à l'œil par Sylvain le 07/12** (« ça me paraît bien ») ; en production avec la prochaine promotion (H3) | le Centre en face jour, bureau et mobile, sans tache |
| F4b | **Est : la glace était identique dans les deux faces.** Décidé le 07/12 (même règle que L3) : la face claire montre le gel en plein jour. **Cause** : le givre se pose après l'éclairage et le brouillard (`frost-store.ts`, après `dithering_fragment`) avec un bleu de nuit écrit en dur. **Corrigé** (`lib/givre-reflet.ts`) : le cœur de la glace et sa teinte suivent la part de reflet ; la nuit inchangée (testé). Dosage choisi par Sylvain le 08/12 sur trois variantes appliquées en direct : le plus soutenu (C), le pâle était dilué | fait, dosage choisi par Sylvain (`F4b-trois-dosages.jpg`) | l'Est dans les deux faces, côte à côte |
| F4c | ~~**Sud : le soleil de midi ne se ressemble pas**~~ **Requalifié le 07/12 après sonde** : sur mobile en face jour, un **éclat passager** jaune pâle, bosselé comme un nuage, occupe le ciel du Sud pendant 1 à 2 s, et pas à chaque visite (1 passage sur 2). Rien ne prouve que ce soit le soleil : **écartés par la mesure**, le halo du soleil (`#ffd9a0`) et celui du passage du colibri (`#ff7a2a`). Le dôme du ciel reste non tranché (la fenêtre se ferme avant la mesure). Note posée au bout de 30 min (règle 3 du `CLAUDE.md`). **Pour reprendre** : figer le temps avec l'horloge de Playwright (`page.clock`), puis éteindre les objets un par un dans la même image. Le disque violet flou du bureau reste à identifier aussi (la lune ?). Croise L3 | note, à reprendre | le Sud en face jour, bureau et mobile, sans éclat brûlé |
| F4d | **Ouest : la meilleure atmosphère du site en face jour** (brume, cendre, herbe orangée), à garder comme référence ; le cactus cartoon à fleur rouge la casse (L7) | à garder, L7 à faire | |
| F4e | **Nord : les montagnes restent des aplats gris** en face jour aussi (L6) ; le cerf sombre sur sol clair avec Xolotl et les fleurs orangées est une image forte, à garder | L6 à faire | |
| F4f | **Deux captures sans interface** : l'Est sur mobile (ni en-tête, ni barre, ni texte), le Nord sur bureau (ni en-tête, ni barre, ni boussole). Instant voulu (silence au climax de la partition) ou défaut : à départager | **vérifié le 09/12, pas un défaut** : à l’arrivée directe, en-tête, texte et boussole sont là sur l’Est mobile comme sur le Nord bureau ; les commandes apparaissent en 1 à 2 s (porte du foyer) ; sur mobile la colonne se retire en descendant (X3, 13/09) ; le texte se tait en fin de défilement (partition, 11/10). Les captures sans interface étaient prises avant la porte du foyer ou au silence voulu | l'Est sur mobile et le Nord sur bureau, à l'arrivée et 5 s après |
| F4g | **Centre, mobile, face jour : un voile brun-rouge au bas de l'écran.** Identifié sur la scène : encore le foyer. À 0,15 (F4a), plus de rouge saturé au bureau, mais sur mobile la caméra voit plus de sol proche (22 % du bas de l'écran ; 8,5 % à 0,05 ; 2,8 % sans foyer). **Corrigé** : `REFLET.hearth` passe à 0,05, dosage choisi par Sylvain le 08/12 sur trois images ; test resserré, vu rouge à 0,15 | fait | le Centre sur mobile, face jour |
| F4h | ~~**Centre, mobile, face jour : la fumée de copal sombre au bas de l'écran**~~ **Ce n'était pas la fumée, mais le sol** (identifié sur la scène le 08/12 : masquer le maillage `ground` fait tomber les pixels sombres du bas de l'écran de 58 % à 0 %). Le sol était brun presque noir (`#241d14`) dans les deux faces. **Corrigé** : `REFLET_SOL` et `refletSol(k)` dans `lib/reflet.ts`, brun-noir la nuit, terre moyenne `#8b7a60` le jour ; un sol plus clair renvoyant la lumière du foyer en orange, `REFLET.hearth` passe à 0. Choix de Sylvain sur deux planches appliquées en direct | fait | le Centre sur mobile, face jour |
| F4i | ~~**Les braises des braseros brûlent sur le papier**~~ **Ce n'étaient pas les braises** : la tache ocre suit le pointeur (prouvé le 08/12 : souris en haut, 27,5 % d'ocre en haut et 0 en bas ; souris en bas, l'inverse). C'est le **pigment sous le curseur** (`cursor-reveal.ts`), mécanique voulue, qui révèle en face jour la couleur du nouveau sol (F4h). Ses bords veinés font déjà un lavis. **Gardé tel quel** par Sylvain le 08/12 | clos | |
| F2 | Références de régression visuelle des **deux** faces. Celles d'avant le 13/09 ne gardent plus rien (`regression-visuelle.spec.ts:68` n'épingle que la nuit). Absorbe RV et Q4 | **fait le 09/12** : 5 pages × 2 faces × 2 paliers, calées sur l’image fixe du mouvement réduit (AU8) au lieu d’une attente au jugé ; bruit entre deux passages mesuré à 1,6 % au pire (contre 2 à 13 % le 11/09), tolérance ramenée de 20 à 3 % ; vu rouge. Références par machine, non versionnées : `VISUEL=1 … --update-snapshots` sur un autre poste | le rapport de régression vert sur 5 pages × 2 faces |
| DA-6 | Les dosages de la partition du Centre : 11 captures jamais regardées | attend une décision | les 11 captures |
| DA-rouge | Playwright rouge depuis la PR #12 (28/10), jamais re-vérifié | à vérifier, sur la tour, 30 min au plus | `.last-run.json` |

### 2. La lumière (rien de cuit)

**Règle de Sylvain, 07/12 : « on ne doit pas avoir de lumières brûlées ».** Aucune
zone saturée ou écrêtée, dans aucune face, sur aucune page. Chaque passe de ce
bloc se mesure : rouge saturé et blanc écrêté au centre de l'image, avant et
après. Le soleil du Sud sur mobile (F4c) est le prochain cas visible.

| id | Quoi | Statut | Ce qu'on regarde |
|---|---|---|---|
| L1 | **Une seule courbe tonale, AgX**, choisie par Sylvain le 08/12 sur quatre courbes appliquées en direct. Découverte : le bureau n'avait AUCUNE courbe (la chaîne de post-traitement force `NoToneMapping`, et `post-fx` n'avait pas d'effet `ToneMapping`), le mobile avait ACES : deux rendus. **Fait** (`lib/courbe-tonale.ts`) : AgX sur le moteur (mobile, éco) et en effet sur le bureau. Sur le bureau, la courbe s'efface en face jour (opacité `1 - k`, mélange NORMAL : SRC ignore l'opacité) : three applique la courbe avant le brouillard sur le moteur, mais la courbe en post-traitement grisait le papier (couture sous l'en-tête). Mesuré : jour du bureau identique au pixel à l'avant-L1, nuits plus lisibles (Centre 11 → 20, Nord 32 → 41, Ouest 66 → 75) | fait (`L1-final-avant-apres.jpg`) | les 4 scènes, bureau et mobile |
| L2 | ~~Lumière d'environnement par direction : 5 PMREM cuits, une lumière d'hémisphère, 1 ou 2 lumières dynamiques en moins~~ **Fait le 08/12, autrement** : l'ambiante plate devient une **lumière d'hémisphère** de même énergie (`lib/hemisphere`, contraste 0,6 choisi par Sylvain sur planche) : ciel froid et terre chaude la nuit, papier le jour, sur la couleur ambiante qui porte déjà la teinte de chaque direction. Et le **cerf en pelage** (`lib/cerf-pelage`) : le modèle sortait à une métallicité de 0,4, sans carte d'environnement pour la nourrir. **Les 5 PMREM sont écartés** : à l'essai du Nord (scène entière, intensités 0,5 et 1), gain à peine visible pour une lecture de texture de plus par pixel. Les lumières dynamiques en moins restent à voir avec R1 | fait (`L2-avant-apres.jpg`) | les 4 scènes, bureau et mobile, rien d'écrêté |
| L3 | **Le miroir suit le mode de l'utilisateur, à la lettre** (Sylvain, 07/12 : « Je veux respecter absolument le dark ou light mode de l'utilisateur »). Face sombre = la nuit dans toutes les directions, face claire = le jour. Conséquence : les lignes de seuil qui nomment une heure (le Sud, « Tu entres dans le midi ») reçoivent une version nuit, à écrire avec Sylvain (sa voix). La piste « le miroir change la source, soleil ou torche » est écartée. Absorbe X11 | décidé le 07/12 ; **relevé le 09/12** : seul le Sud se contredit (une lune en face sombre, « le midi » dans la ligne) ; l’Est et l’Ouest s’accordent dans les deux faces. Trois brouillons de ligne de nuit (fr, en, es) sur la page de décisions, attend sa voix | le Sud dans les deux faces, texte et image d'accord |
| L4 | ~~**Les cempasúchil n'ont pas leur couleur**~~ **Erreur d'identification de l'audit, corrigée le 07/12** : les « fleurs » en étoile autour du cerf, au Centre, ne sont pas des cempasúchil mais **les quatre plants de maïs de la milpa** (`Corn_2` : feuilles `#4b623e`, épis `#a19155`), vus d'en haut ; les masquer sur la scène en ligne les fait disparaître. Leur vert sombre est leur vraie couleur, leur jaune ne venait que de la braise qui brûlait. Le défaut réel est de DA : **depuis la caméra d'arrivée, le maïs se lit comme des fleurs** | **décidé par Sylvain le 07/12 : du maïs lisible**. **Cause trouvée** : la pousse écrasait la hauteur seule (`scale.set(1, pousse, 1)`), donc à l'arrivée, pousse à 0, chaque plant devenait une étoile de feuilles à plat. **Corrigé** (`lib/milpa-pousse.ts`) : hors de l'Est, la pousse part d'un jeune plant debout (35 % de hauteur, 55 % de largeur) et grandit jusqu'à sa taille pleine ; l'Est garde son maïs gelé. Test vu rouge puis vert. Fait, **validé à l'œil par Sylvain le 08/12** (« je valide totalement la planche »). Épis plus visibles : non nécessaire, la planche est validée telle quelle (08/12) | le Centre, bureau et mobile |
| L5 | Le cerf illisible sur mobile en face nuit, « vert plastique » au Centre (constat validé le 07/12 ; de jour il se lit bien). Absorbe PH3. **08/12 : le vert plastique de fin d'arc est traité par L2** (cause : métallicité 0,4 du modèle, la teinte jade posée à plat sur un faux métal ; le pelage et l'hémisphère rendent le brun et le volume). Reste à rejuger par Sylvain : le cerf **en haut de page** sur mobile la nuit, petit et sombre | en partie fait | le Centre sur Pixel 7, haut de page |

### 3. La VRAM

| id | Quoi | Statut | Ce qu'on regarde |
|---|---|---|---|
| R1 | La patine maison en **une passe** (courbe, grain animé faible, halation chaude, vignette) à la place de DOF, bloom mip, aberration et HueSat. Post de 389 Mo vers ~60-100 Mo à dpr 2, ordre de grandeur à mesurer. Absorbe X10. ⭐ **Décidé le 08/12** : en face jour, la patine devient un **lavis à la manière du Codex de Florence** (trait d'encre, lavis transparents, grain du papier, léger assombrissement des contours), dans cette même passe, jamais un flou ; à vérifier : Magaloni Kerpel, *The Colors of the New World* (Getty, 2014) | **clos le 08/12** (R1a, R1b, R1c ; deux restes parqués en P3) | les 10 captures, et la VRAM relevée sur la tour |
| R1a | **Le lavis florentin de la face jour, fait le 08/12** (`lib/patine`, `patine-effect.ts`) : la passe de patine naît en fin de chaîne, dans son groupe, sans cible en plus. Trait d'encre brun (Sobel), lavis en cinq couches, pigment au bord des lavis, grain fixe du papier. Dosage **discret** choisi par Sylvain sur planche (contre marqué et fort), puis deux défauts corrigés : chaque reflet du givre de l'Est cerné d'encre (l'encre ne se pose plus que du côté sombre d'un contour, en proportion du contour) et une marche dans les dégradés (transitions des couches adoucies). Trait fin gardé par Sylvain. Rayons en proportion de la hauteur d'image : même trait à densité 1 et 2. La nuit, force 0 (vérifié sur le build) ; la passe y fait encore une copie à l'identique, à absorber avec R1b | fait (`R1a-lavis-discret-final.jpg`) | les 5 directions de jour, bureau |
| R1b | **La chaîne allégée, faite le 08/12** : le flou de profondeur et l'aberration sont **retirés**, le bloom **reste**. Jugé par Sylvain sur planche, chaque effet coupé en direct, l'horloge arrêtée : au repos, l'image sans flou ni aberration est identique (luminance et hautes lumières au centième) ; sans bloom, le climax du Centre s'éteint (le maïs perd sa lueur, 62 → 59). On perd le « focus rack » en cloche pendant un passage (le flou de filé Nepantla reste). **Mémoire graphique mesurée** (interception du contexte WebGL, bureau à densité 2) : **Projets 416 → 235 Mo, Centre 405 → 225 Mo, soit −44 %**. Restent, sans enjeu de mémoire désormais : la patine qui absorberait grain, halation et vignette (esthétique, à décider), sa copie à l'identique la nuit, et **la question ouverte du lavis sur mobile** (une passe plein écran de plus sur téléphone) | fait (`R1b-chaine-allegee.jpg`) ; le reste à décider | les 4 scènes, le climax du Centre |
| R1c | **Le lavis sur mobile, fait le 08/12** (`lavis-leger.tsx`, GLSL partagé `patine-glsl.ts`) : choisi par Sylvain sur reco. La scène se rend à l'écran comme avant (mêmes programmes, même anticrénelage), puis en face jour seulement l'image finie est **copiée** dans une texture (618 × 1258 sur Pixel 7, environ 3,4 Mo) et le lavis redessiné par-dessus ; rendre la scène dans une cible aurait recompilé tous les shaders (three compile sans courbe ni sRGB pour une cible). Nuit et éco : rendu direct, aucune copie (vérifié). Défaut trouvé au zoom et corrigé sur les deux chemins : les particules du ciel, plus grosses en pixels sur mobile, étaient cerclées d'encre ; l'encre ne cerne plus une lumière (côté clair plus clair que le ciel de jour, 0,87 mesuré). **Reste : le juger sur un vrai téléphone** (fluidité, chauffe) | fait, à juger sur téléphone (`R1c-lavis-mobile-corrige.jpg`) | les 5 directions de jour sur Pixel 7 |
| R2 | **Fait le 08/12 : SMAA sous la densité 2, rien à partir de 2** (`lib/anticrenelage`), choisi par Sylvain sur planche (le brasero cerné par le lavis, agrandi sans lissage : MSAA 4, SMAA, rien). Constat mesuré : à densité 1,5 (un portable à 150 %), le site prenait **430 Mo, plus qu'à densité 2 (235)**, dont 308 Mo de tampons multi-échantillonnés. Après, sur Projets : **densité 1, 214 → 110 Mo ; densité 1,5, 430 → 197 Mo** ; densité 2 inchangée (235). À 1,5, le SMAA se distingue à peine du MSAA ; sans rien, les contours et le trait du lavis marchent en escalier. **Le plafond de densité à 1,75 est écarté** : sous 2, l'ancienne règle rallumait le MSAA (570 Mo mesurés), et même en SMAA il coûterait plus (environ 270 Mo extrapolés) que la densité 2 sans rien. La sonde garde `?aa=msaa|smaa|aucun` (build de sonde seulement) | fait (`R2-anticrenelage-brasero.jpg`) | mémoire aux trois densités, les 4 scènes |
| FG2 | Les textures fuient encore (~3 par tour, cliquet à 10), cause jamais trouvée | **plus reproduit le 09/12** : sonde sur six tours (chaque `createTexture` noté avec sa pile, raturé au `deleteTexture`) : 59, puis 64 textures du tour 2 au tour 6, et aucune texture née aux tours 4 à 6 encore vivante. La montée d’une texture par tour (mesure du 16/09) est partie, très probablement avec la patine en une passe (R1, close le 08/12). `fuite-gpu.spec` reste le garde-fou | le compteur de textures sur dix tours |

### 4. Le filet et les paliers

| id | Quoi | Statut | Ce qu'on regarde |
|---|---|---|---|
| R4 | `webglcontextlost` et `ErrorBoundary` autour du Canvas : repli vers la parole (le mode récit) aujourd'hui, vers l'amatl demain. Le repli automatique **ne s'écrit jamais** dans le localStorage, le focus ne bouge pas, un statut bref l'annonce une fois | **fait le 09/12** (`lib/repli-scene`, `filet-de-scene.tsx`, `repli-scene.spec`) : contexte perdu ou erreur au montage, le mode récit prend le relais ; le repli ne s’écrit jamais (la visite suivante retente la scène), le focus ne bouge pas, un statut l’annonce une fois (fr, en, es) | la scène tuée à la main (`WEBGL_lose_context`) et le repli |
| R5 | Le contexte WebGL de détection (`couche.ts:95`) jamais libéré ; `data-couche` posé mais lu par personne | **fait le 09/12** : le contexte de détection est libéré aussitôt (`WEBGL_lose_context`), vérifié en exécutant le vrai script dans `couche.test` ; `data-couche` reste lu par personne jusqu’à l’amatl (K4) | |
| R3 | Paliers à hystérésis avec `PerformanceMonitor` (drei) : 3 crans (pleine, sobre, éco), descendre après 2 s au-dessus de 25 ms, remonter après 10 s sous 14 ms, un cran par 10 s au plus. Remplace le saut unique et mémorisé à vie de `detection-perf-faible.ts`. Absorbe X5, F1d, DA-B2b | à faire ; **deux trous relevés le 09/12** (page de décisions) : « sous 14 ms » est impossible à mesurer à 60 Hz (l’écart entre images ne descend pas sous 16,7 ms), et le palier sobre n’est pas défini (proposé : résolution plafonnée à 1) | la sonde qui voit la bascule, sur deux vraies machines faibles |
| P4 | Mesure réelle sur nahual.fr, après H1 | à faire | |

Budget visé par palier (avis du panel, à confirmer par la mesure) : pleine dpr
1,75, moins de 150 appels, moins de 150 k triangles, VRAM sous 250 Mo ; sobre
dpr 1,25, moins de 100 appels, sous 150 Mo ; éco dpr 1, moins de 60 appels,
sous 80 Mo ; l'amatl sous 20 Mo.

### 5. L'accessibilité, à l'oreille

Méthode : grille de scénarios, Sylvain écoute d'abord et écrit sa prédiction,
puis le banc NVDA rejoue. `manuel.ps1 -Url https://nahual.fr/fr` marche tel
quel ; `pas.ps1` attend un paramètre `-Url`.

| id | Quoi | Critère | Statut | Ce qu'on regarde |
|---|---|---|---|---|
| AU6 | La grille NVDA + Firefox (8 scénarios) et VoiceOver iOS + Safari (4), au format de 88907. Absorbe A2 et l'audit RGAA du site | #D286 | à faire | la grille remplie, avant et après |
| AU1 | Les 5 points de la boussole sont des `<button>` qui ouvrent une page : des liens (le `CardinalLink` existe). Cibles de 18 px (15 px sur Pixel 7) vers 24 px. Absorbe DA-24 | 7.1, #D267 ; WCAG 2.5.8 | à faire après écoute | N1, V2 |
| AU2 | Le miroir porte `aria-pressed` **et** un nom qui change : un seul signal | 7.1, #D272 | à faire après écoute | N2 |
| AU3 | Le bouton du menu mobile est hors du `<nav>` | 9.2, #D156 | à faire après écoute | N3, V3 |
| AU4 | La permission du gyroscope part au premier `touchend`, n'importe où (`orbit-camera.tsx:234`) : un bouton explicite | #D193 | à faire après écoute | V1 |
| AU5 | « Copier le lien » : un message de statut « Lien copié » | 7.5 | **corrigé le 09/12** (`lien-copie-annonce.spec`, vu rouge) : la région `role="status"` naissait avec son texte, donc restait le plus souvent muette ; elle est désormais toujours là, vide au repos. Reste à l’entendre (AU6) | N5 |
| AU7 | Mode récit : les cartes sous le titre sont vides au chargement (capture du 07/12, constat validé par Sylvain) | 12.x | **plus reproduit le 09/12** : en mode récit, les cartes de l'accueil, de Services et de Projets sont pleines au chargement (Pixel 7, face sombre) ; sans doute réglé par la partition et les chapitres | N6 |
| AU8 | **Mouvement réduit : la scène est vide dans les deux faces**, ni cerf ni décor (revérifié le 07/12 avec `emulateMedia` avant la navigation : `matchMedia` vrai ; constat validé par Sylvain). Contredit la ligne 5 du harnais. Décidé le 07/12 : **en attendant l'amatl**, une image fixe de la scène avec le cerf, rendue à l'arrivée et quand le défilement se pose ; **ensuite**, l'amatl en couche par défaut sous mouvement réduit (voir K4). Absorbe PE-RM | 13.8 | **image fixe faite le 09/12** (`lib/rendu-fixe`, `rendu-fixe.tsx`, `mouvement-reduit-image.spec`). Vraie cause, mesurée : `MountForDirection` cache ses enfants tant que les shaders ne sont pas chauds, et la chauffe avance au rythme des images, qu’« à la demande » il n’y a pas. Une séance de composition continue, toile masquée et temps figé (r3f ne le fige qu’en boucle `never`), pose l’image puis la montre ; rien ne s’anime. Reste l’amatl par défaut (K4) | la scène sous mouvement réduit, dans les deux faces, avec le cerf (`Downloads/nahual-e1-e2/au8-image-fixe/`) |
| S10 | Mots nahuatl affichés sans `lang="nah"` : `cempoalxochitl` (voile), bientôt `amatl` | 8.7 | **fait le 09/12** : la phrase du voile portait déjà `lang="nah"` ; relevé sur six pages, seuls manquaient les noms nahuatl des clôtures (exposées aux lecteurs d'écran par E3), balisés comme ailleurs (`fin-des-pages-echo.spec`) | |
| S11 | « Le cerf est ton nahual, l'essence animale que les sources anciennes appellent le tonal » (description du Centre, lue par les lecteurs d'écran) : *nahualli* et *tonalli* ne sont pas la même notion chez López Austin | | **sourcé en partie le 09/12** : selon des lectures de López Austin (UNAM, Dimensión Antropológica), l’animal compagnon s’appelait *tonalli* chez les Nahuas postclassiques (d’où « tonalismo »), *nahualli* désignant plutôt le spécialiste qui se transforme ; la phrase mêle l’usage moderne (nahual = double animal) et l’ancien. **la phrase tient** : elle dit que les sources anciennes l’appellent le tonal, ce que ces lectures rapportent, et la fiche du codex (`codex.totem`) le dit déjà en détail dans la voix de Sylvain (« au Mexique d’aujourd’hui, on appelle nahual… »). Rien à changer ; *Cuerpo humano e ideología* reste à lire en direct | |

### 6. La barre et la truelle

| id | Quoi | Statut | Ce qu'on regarde |
|---|---|---|---|
| K1 | La barre de gauche de 8 icônes à 4 + la truelle, décidé le 02/11 et jamais fait. Sur mobile la colonne couvre la moitié de l'écran. Absorbe PH4 | **absorbé par E4 le 09/12** (le tiroir des outils) | la barre sur mobile |
| K2 | **La truelle en `<input type="range">` natif**, décidé par Sylvain le 07/12 (#D285 : le slider sur mesure est un motif à risque ; le natif expose le rôle slider de la décision du 02/11) : `min=0 max=2 step=1`, `aria-valuetext`, horizontal, appliqué au relâchement, clic direct sur chaque cran, `touch-action: none` sur la poignée seulement. Repli si VoiceOver déçoit : un `radiogroup` | décidé ; **pas commencé** : le cran du milieu (l’amatl, K4) n’existe pas encore. Question posée le 09/12 : attendre K4 (reco) ou deux crans tout de suite | N7, V4 |
| K3 | Focus et annonce au changement de couche (tâche T3 du plan) | à faire | N7 |

## P2 · la candidature

| id | Quoi | Statut |
|---|---|---|
| K4 | **L'amatl** : densités des *sceneDescriptions* égalisées, puis la matrice, puis les 5 planches (tâche T4). ⭐ Vision de Sylvain (07/12) : **« une sorte de dessin animé avec les persos designés en style codex »**. Sous mouvement réduit, la planche s'ouvre fixe et le dessin animé ne se joue que sur demande, d'un bouton, comme la contemplation (13.8, et le réglage du visiteur). **Style décidé le 08/12 : les aplats préhispaniques** (contour noir, puis aplats opaques sans modelé, *in tlilli in tlapalli*), la face jour 3D prenant le lavis florentin : deux moments de la même tradition, un par couche. Garde-fous de DA tenus : aucun dieu à l'écran, aucune iconographie sacrée recopiée, les Cihuateteo jamais dramatisées (M3). Budget : moins de 50 Ko de SVG par planche, la fibre en une image, jamais un filtre SVG animé ; le trait par `stroke-dashoffset`, les aplats en fondu | à faire, premier du P2 |
| K5 | La bascule A→B et la libération du contexte WebGL (tâche T5) | à faire |
| K6 | La clôture des trois couches (tâche T6) ; la mue d'or (IP4) en candidate | attend une décision |
| IP4 | La mue d'or, le Feu Nouveau en 52 s, comme fin de parcours (déjà citée dans `foyer.ts` et `sound-design.tsx`). ⚠ Ne jamais écrire la date du prochain Feu Nouveau comme un fait : elle est disputée | attend une décision |
| R8 | Lumière et AO cuites sur le décor fixe (2e UV), ombre de contact cuite. Absorbe V1. **Après K4** | à faire |
| R9 | Photogrammétrie : la pierre gravée et une feuille d'amate (qui sert aussi de matière à la couche 2D). Deux pièces au plus, après la lumière | à faire |
| L6 | Nord : montagnes en aplats gris, deux plaques blanches qui se lisent comme des erreurs | **non retrouvé le 09/12** (Mémoire, bureau et téléphone, deux faces, arrivée et trois paliers de défilement) ; question posée à Sylvain : où les a-t-il vues |
| L7 | Assets cartoon (nopal, cactus Quaternius) à côté du cerf et de la pierre : sortir, ou passer sous la patine. Croise IP10 | à faire |
| R6 | Ménage : `flowers-quaternius.glb` orphelin (364 Ko), `hummingbird-poly.glb` non compressé (227 Ko), poids faux dans les commentaires (`direction-assets.ts:22-24`, `persistent-scene.tsx:277`), commentaire périmé `grain-amate.tsx:28` | **fait le 09/12** : l’orphelin supprimé (372 Ko), les poids réels remis (Xolotl 73 Ko et non 1,9 Mo, Cihuateotl 417 Ko, Xiuhcoatl 185 Ko : la compression du 10/09), le commentaire de `grain-amate` réparé. Le colibri : `pnpm models` garde l’original (13 % de gain, sous son seuil de 50 %) ; son poids est sa texture peinte, il rejoint R7 |
| R7 | KTX2 (bloqué faute de `toktx`), décodage meshopt en worker, SVG du voile de 160 Ko. Absorbe T10, X13, V2 | à faire ; **le SVG du voile mesuré le 09/12** : 164 Ko bruts mais 48,6 Ko sur le fil (brotli, Netlify), un nettoyage sans perte ne gagne que 2 % : le gain passerait par une simplification des tracés, avec perte, à juger à l’œil. Il est revalidé à chaque visite (`max-age=0`, comme toutes les images) |
| R10 | Les modèles des autres directions (816 Ko) téléchargés dès l'accueil : préchargement voulu, à confirmer qu'il se retient en connexion dégradée | **vérifié le 09/12** (`prelecture-connexion.spec`) : en connexion normale l’accueil précharge les autres directions (le test le voit) ; en économie de données comme en 2G, il n’en précharge aucun. Le test reste en garde-fou |
| R11 | 13 avertissements eslint déjà présents : 11 allocations dans `useFrame`, 2 états React pilotés par la boucle | **fait le 09/12, sauf 2** : de 13 avertissements à 2. Les 11 allocations sortent de la boucle (l’herbe allouait une couleur à chaque image sur toutes les pages, les dards de l’Est deux vecteurs par image), une directive morte retirée ; cliquets abaissés (`lint-baseline`, et `grass.tsx` repasse sous 400 lignes). Restent les 2 états de Xiuhcoatl et Xolotl : ce sont des montages et démontages rares, conformes à la loi de la frontière, que le lint ne sait pas distinguer ; les sortir de la boucle oblige à refaire le déclenchement du Sud, réparé le 09/09 pour une saccade. Laissés, gelés par le cliquet |
| DA-xol | L'apparition de Xolotl au Nord coûte 41 ms GPU (`xolotl-apparition.spec.ts:36` en `fixme`) ; cause probable : cible de rendu à la première utilisation | à faire, avec R1 |
| S8 | Nord : le livre III est relu pour la route (07/12) ; reste le détail de chaque palier. Absorbe X12 et M1 | à faire |
| S9 | Faire descendre les éléments sourcés, direction par direction : *mazatl* et les jours des Cihuateteo, le soleil rouge qui se balance (VII f. 2v), les guerriers colibris (III f. 29r), la route complète du Nord, *atezcatl*, la fête vivante. Absorbe O8 | à faire |
| S12 | Le gardien de l'Ouest : « Ouest · Ehecatl » dans la boussole (l'Ouest est la région de Quetzalcoatl dans les sources), les Cihuateteo dans la page | attend une décision |
| S13 | L'étymologie « vingt fleurs » de *cempoalxochitl* : à vérifier dans Molina ou Karttunen | **vérifié en partie le 09/12** : *cempōhualli* « vingt » + *xōchitl* « fleur » (Wiktionary ; Wired Humanities, qui renvoie à Karttunen), attesté au Codex de Florence ; « vingt fleurs » est la lecture littérale (« vingt pétales », une glose populaire). Le texte de Molina et de Karttunen reste à lire en direct |
| DA-1 | Le Sud et ses colibris : le brainstorm du 21/09 reste ouvert (le passage du colibri est livré) | à faire |
| DA-2 | La pose au repos par direction (`pose-au-repos.md`), après le Sud. Croise L3 | à faire |
| DA-4 | La partition du Centre, étape 5 (docs) : branche locale `docs/etape5-partition-centre` | à faire |
| DA-5 | La partition des pages écho (spec du 10/10) | à faire |
| O5 | Une vidéo avec le son, sur Projets ou dans le making-of : utile au dossier de candidature | à faire |
| N3 | Le README : version anglaise et relecture | à faire |
| PH2 | Nord : des cempasúchil en taches saturées (plan-execution, phase H). Fusionné à tort dans L4 le 07/12, sur une erreur d'identification : rendu à lui-même | **retrouvé le 09/12** : les fleurs du chemin (`cempasuchil-path`) se lisent en taches orange vif dans les deux faces. Options sur la page de décisions (reco : moins saturées, cœur plus sombre) |
| PE-pan | Six blocs sous 4,5:1 sur les panneaux translucides (`4a688a9` n'en couvre que trois) | à vérifier |
| PE-D3 | Le chapitrage du Nord et l'acte de sortie | attend une décision |
| PE-G1 | La relecture du contenu | attend une décision |

## P3 · si le temps le permet

| id | Quoi | Statut |
|---|---|---|
| R1d | Restes de R1, parqués le 08/12 sur reco acceptée par Sylvain : (1) la patine qui absorberait grain de nuit, halation et vignette (esthétique, plus aucun gain de mémoire depuis R1b, et toucherait la nuit validée) ; (2) la passe de patine du bureau recopie l'image la nuit sans rien faire (moins d'une milliseconde ; la couper demande de réorganiser la fin de chaîne, c'est la dernière passe, celle qui écrit à l'écran) | parqué |
| O3 | Le retour d'un visiteur connu : dire depuis quand | à faire |
| O4 | La phrase du jour | à faire |
| O6 | Le geste du don de la veille, trop discret | attend une décision |
| O7 | La contemplation, introuvable : la lier à la veille ou au Codex | à faire |
| N2 | Le rôle de Xolotl par direction (`xolotl-role.md`, absent) | **état des lieux posé le 09/12** (`docs/da/xolotl-role.md` : où il passe, son geste, ce que les sources permettent, trois questions) ; le rôle lui-même reste à écrire par Sylvain |
| M5 | Faire lire les cantares par une voix : voix et droits à trouver | attend une décision |
| I2 | Un geste caché par direction | à faire |
| IP6 | Une couche sonore préhispanique : synthèse ou enregistrement. Absorbe I1 et PE-son | attend une décision |
| P3 | WebGPU + TSL : la branche `webgpu` reste garée, à ne pas supprimer. Le panel ne la veut pas avant le reste : rien ne change à l'image | attend une décision |
| DA-3 | Xolotl payé (swap de modèle) | attend une décision |
| X8 | La descente de caméra des danseuses de l'Ouest | attend une décision |
| IP1 | Les quatre arbres cardinaux, les quatre à la fois (GLB dans `d602ad4`) | à faire |
| IP2 | Les attributs de Xiuhtecuhtli (diadème, pectoral, oiseau au front) | à faire |
| IP5 | Le recinto sagrado de Tenochtitlan, chapitre 2 : après la soumission | à faire |
| IP7 | Le letterbox au reveal du voile (risque de contredire « le sens et la forme ») | à faire |
| IP10 | Les alebrijes : artisanat moderne, pas de la mythologie ancienne, à dire comme tel. Croise L7 | à faire |
| PH1 | Est : une bande de ciel noir à l'arrivée | **retrouvé le 09/12** : en face sombre, le ciel de l’Est est un aplat noir (ni étoile ni dégradé ; le Centre a la Voie lactée, le Sud les 400 étoiles) ; la face claire est saine. Options sur la page de décisions (reco : l’étoile du matin seule, déjà calculée par `morningStarDirection`, et un liseré d’aube) |

---

## L'ancien backlog, item par item (verdicts du 07/12/2026)

Vérifiés par `git log` et `grep` sur `dev` à `691ccc1`, sans rendu. « Texte
seul » : le backlog le disait fait, aucune trace isolable dans le code.

**Fait** : T1 et T2 (`29468c3`), T3 (`transitions.spec.ts`), T4
(`direction-intent.ts`), T5 (`09dfe73`), T6 (texte seul), T7 et T8
(`1271a2d`), T9 (PMREM cuite, `1271a2d`), X1, X3 et X4 (`39833ae`), X2
(`bc16944`), X6 (`fr.json:26`), X7 (`39833ae`, écoute de Sylvain non
confirmée), X9 (`xolotl-rim.ts`), X14 (`not-found.tsx`), X15 (`39833ae`), D1
(`miroir.spec.ts`), D2 (`veille.tsx:77`, `848478d`), D3 (vérifié faux, rien à
changer), D4 (`xolotl-spawn.ts`), D5 (`heure-du-lieu.ts`, `og-partage.ts`,
rendu non vérifié), F1a (texte seul), F1b et F1c (`b322a0f`), F1e
(`157aa0b`), F1f (`ajouts-scene.ts`), MAT (`matieres.spec.ts`), FG1
(`531c81e`), ST (`fr.json:677`), O1 (`360d5d4`), O2 (`22079a9`), MF1 à MF4
(`miroir.spec.ts`, `reflet.ts`), V3, N1, N3 (`d71c0b9`, reste l'anglais en
P2), C1 (`docs/da/plans/`), C2 (`journey-cues.ts`), C3 (= T1), M2
(`fr.json:433-441`), M4 (`cantares.ts`, relecture de Sylvain non confirmée),
P1 (= T1), P2 (`6e61d58`), P2b (texte seul), Q1 à Q3, A1
(`pause-du-mouvement.spec.ts`), A3 (`clavier.spec.ts`), I3 (`fr.json:782`,
`README.md:39`), F1 (`grain-amate.tsx:158-167`), F3
(`accessibilite-axe.spec.ts:67`), lot H de plan-execution (`43d82ae`,
`b6ed417`, `29468c3`, `6e61d58`, `1b37b45`, `8394028`), échelle typo
(`globals.css:11-15`), maïs en courbe (`bb2f30e`).

**Obsolète** : M3 (une règle permanente, pas un item), mesure téléphone en USB
de plan-execution (remplacée par V3 et R3), `focalLength` du DOF (plus utilisé,
et R1 retire le DOF), l'audit SOTY global (remplacé par les audits du 13/09 et
du 07/12), les serpents du voile (voile refondu le 22/09).

**Fusionné** : T10, X13 et V2 dans R7 · X5, F1d et DA-B2b dans R3 · X10 dans
R1 · X11 dans L3 · X12 et M1 dans S8 · RV et Q4 dans F2 · O8 dans S9 · V1
dans R8 · A2 et l'audit RGAA complet dans AU6 · I1 et PE-son dans IP6 · PE-RM
dans AU8 · PH3 dans L5 · PH4 dans K1 · DA-24 dans AU1.
