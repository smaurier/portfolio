# La bible du son : brouillon (13/12/2026, SON-1)

Brouillon pour l'oreille de Sylvain, à trancher avant qu'une seule note ne
soit produite (SON-2 : qui fait la musique). Point de départ :
`son-etat-des-lieux.md`. Tout ce qui touche aux instruments et aux sources
est **à vérifier** avant d'être écrit dans le site.

## Ce que le son raconte

Le site est un voyage par les cinq heures du monde (le Codex, section 04).
Le son doit porter cette route, pas l'illustrer : chaque direction a son
heure, sa matière et son arc, et le passage de l'une à l'autre s'entend comme
un passage (la rampe des fondus, #180, en donne déjà le geste).

Trois couches, qui ne font pas le même travail :

1. **La musique de fond** porte l'heure et l'arc de la page. Elle peut se
   taire : la partition du texte du Centre garde déjà un silence au climax
   (11/10), le son doit savoir en faire autant.
2. **Les ambiances** portent le lieu : le feu du Centre, la glace de l'Est,
   la chaleur du Sud, le vent de l'Ouest, l'eau du Nord.
3. **Les gestes** portent les événements de la scène : le passage, la
   frappe du serpent, le gel qui casse, les pas de Xolotl, le colibri, le
   miroir, la bascule de couche, la truelle.

## Direction par direction

| Direction | Heure, matière | La musique | Les ambiances | Le geste du climax |
| --- | --- | --- | --- | --- |
| Centre, jade | la maison, le feu qui ne s'éteint pas | un battement lent de tambour vertical (*huehuetl*), comme un cœur ; une flûte douce, rare | les braises, le crépitement qui suit l'offrande | la cloche du climax, ou le silence |
| Est, doré | l'aube, Tonatiuh qui se lève, le monde gelé | une montée : flûtes et ocarinas aiguës qui s'ouvrent avec la lumière | la glace qui craque, le verre | le gel qui casse |
| Sud, turquoise | midi, Huitzilopochtli, la bataille de Coatepec | le tambour à fente (*teponaztli*) et le *huehuetl* de guerre, la conque (*atecocolli*) qui appelle | la chaleur, les colibris qui bourdonnent | la frappe du serpent de feu sur l'anneau |
| Ouest, cendre | le crépuscule, Ehecatl le vent, les Cihuateteo | une descente ; des voix de femmes (la place des Cihuateteo), des sonnailles (*ayoyotl*) | le vent en rafales, les feuilles | le soleil qui entre dans la terre |
| Nord, obsidienne | minuit, Mictlantecuhtli, Xolotl, l'eau du bassin | très bas, peu de notes, beaucoup de silence ; le raclement d'os (*omichicahuaztli*) | l'eau, la brume, les pas de Xolotl | l'arrivée au Chicunamictlan |

## La palette d'instruments, et ses sources (à vérifier)

- *Huehuetl* (tambour vertical à membrane), *teponaztli* (tambour à fente
  en bois, deux languettes, deux hauteurs), *atecocolli* (conque marine),
  *tlapitzalli* (flûte), ocarinas et sifflets, *ayoyotl* (sonnailles de
  coques ou de graines portées aux chevilles), *chicahuaztli* (bâton à
  sonnailles), *omichicahuaztli* (os rainuré qu'on racle).
- Sources à lire avant d'écrire : Sahagún, le Codex de Florence (les livres
  sur les fêtes et sur les artisans) ; Samuel Martí, *Instrumentos musicales
  precortesianos* (1955) ; les travaux d'archéomusicologie d'Arnd Adje Both
  sur la musique aztèque.
- **À éviter**, parce que ça raconte autre chose : la flûte de Pan andine
  (andine, pas mexica), la musique « aztèque » new age, le didgeridoo, et le
  « sifflet de la mort », dont l'usage ancien est débattu.

## Pistes d'écoute (à écouter, pas à copier)

- Des reconstructions sur instruments préhispaniques : Antonio Zepeda,
  Jorge Reyes, le groupe Tribu.
- Des bandes son de jeux qui portent un voyage sans paroles : *Journey*
  (Austin Wintory), *Ori and the Blind Forest* (Gareth Coker), *GRIS*
  (Berlinist).
- Trois sites primés pour leur bande son, à relever (pas encore cherchés).

## Le retour sonore de l'interface (SON-8)

Sylvain, 13/12 : « je ne pensais pas à haptique en fait, mais juste un
feedback sonore sur les boutons ». Chaque bouton répond à l'oreille : les
outils, le miroir, le son, le menu, la boussole et la rose, la truelle et ses
crans, les liens de clôture. Le survol et le focus au clavier aussi, plus bas
qu'un clic. Des sons courts, de la même famille que la bande son (une matière
par direction, ou une seule pour toute l'interface : à trancher), jamais sur
le seul défilement, coupés avec le reste du son.

La vibration est écartée (vérifiée le 13/12 au cas où on y revienne : l'API
Vibration fonctionne sur Chrome Android, pas sur Safari iOS ; sur iPhone,
seul un vrai interrupteur de formulaire vibre au toucher ; sources en bas).

## Les questions pour Sylvain (à trancher quand on y arrivera)

1. La musique de fond joue-t-elle **tout le temps**, ou par moments (à
   l'arrivée, aux climax), le reste étant fait d'ambiances et de silence ?
2. Des **instruments préhispaniques reconstitués**, ou une écriture moderne
   qui s'en inspire (cordes, synthés, voix) ?
3. Des **voix** (les cantares lus ou chantés, M5) ?
4. Qui la fait (SON-2) : toi, un compositeur, une banque sous licence ?
5. Le retour des boutons : une matière par direction, ou une seule pour toute l'interface ?

## Sources sur la vibration (écartée)

- Can I use, Vibration API : https://caniuse.com/vibration
- MDN, Vibration API : https://developer.mozilla.org/en-US/docs/Web/API/Vibration_API
- Rapport d'implémentation du W3C : https://w3c.github.io/vibration/reports/implementation.html
- Position des éditeurs (web-features) : https://web-platform-dx.github.io/web-features-explorer/features/vibration
- Notes de version de Safari 18 : https://developer.apple.com/documentation/safari-release-notes/safari-18-release-notes
- WebKit, le contrôle interrupteur : https://webkit.org/blog/15054/an-html-switch-control/
- La bibliothèque ios-haptics (la mention d'iOS 26.5) : https://unpkg.com/ios-haptics@3.1.1/README.md
