# Le son et l'haptique : état des lieux (13/12/2026, SON-0)

Point de départ du chantier SON du backlog. Sylvain, 13/12, après le
bourdon du colibri (#187) : « il faut tout retravailler sur le site,
réellement il faut tout refaire ! Avec une vraie bande son travaillée,
autant dans la musique de fond que pour l'haptique. »

## Ce qui existe

**Tout est synthétisé** dans le navigateur (WebAudio), dans un seul
composant, `src/app/components/sound-design.tsx` (1 145 lignes, gelé par le
cliquet des tailles), plus le bourdon du colibri dans son propre module.
**Aucun fichier audio** dans le dépôt (`public/` n'en contient aucun).
**Aucune haptique** (aucun appel à `navigator.vibrate`).

Le son est **coupé par défaut** : le voile propose « Entrer avec le son » ou
« Entrer sans le son » (le geste crée le contexte audio, comme l'exigent les
navigateurs), puis un bouton et un curseur de volume dans les outils.

| Couche | Où (`sound-design.tsx`) | Comment c'est fait | Quand |
| --- | --- | --- | --- |
| La nappe de fond | l. 249 | trois sinus graves (fa, la, do : un accord mineur), légèrement désaccordés, qui respirent sur 40 s | partout, dès que le son est allumé |
| Le pont entre deux directions | l. 96 | les couches suivent la direction visée dès le clic, le temps du passage | à chaque passage |
| L'espace | l. 200 | une réverbération générée par direction, en fondu croisé | partout |
| Le motif d'arrivée | l. 502 | un motif de l'élément de la direction | à l'arrivée sur une page |
| La cloche du climax | l. 1048 | l'accord de la direction (Centre : cloche 432/648 Hz ; Est : ocarina en triade ; Sud : flûte en quinte ; Ouest : tambour grave ; Nord : gong) | au climax de l'arc |
| Le souffle du passage | l. 33 | sur l'événement `nahual:whoosh` | au passage cardinal |
| La musique de la veille | l. 625 | une contemplation | en veille |
| Le souffle du miroir | l. 743 | quand le disque d'obsidienne bascule la face | au changement de face |
| Le Centre, le feu | l. 970 | un lit chaud et des crépitements dont la cadence suit l'offrande | au Centre |
| L'Est, le gel | l. 369 | la glace qui craque par intervalles | à l'Est, monde gelé |
| L'Est, le gel qui casse | l. 415 | bruit filtré et sinus grave qui descend | à l'éclatement |
| Le Sud, la chaleur | l. 791 | deux sinus graves sous un passe-bas, qui montent avec le jour de l'arc | au Sud |
| Le Sud, la frappe | l. 841 | un coup court, bruit et sinus qui tombe | quand le serpent frappe l'anneau |
| Le Sud, le colibri | `bourdon-colibri.ts` | une dent de scie à 62 Hz filtrée, qui suit l'oiseau le plus proche (#187, 13/12) | au passage du colibri |
| L'Ouest, le vent | l. 309 | une nappe de bruit filtré en passe-bande, en rafales | à l'Ouest |
| Le Nord, l'eau | l. 885 | une nappe très basse au bassin, un « plip » à chaque pas de Xolotl | au Nord |
| Le choix du voile | l. 1080 | les deux boutons d'entrée | au voile |

Le tout passe par un volume général, un limiteur et un analyseur (le niveau
fait pulser le bloom).

## Ce que ça dit du chantier

- Ce sont des **oscillateurs nus** : des sinus, des dents de scie et du
  bruit filtré. C'est léger (zéro octet téléchargé) mais ça s'entend comme
  de la synthèse, pas comme une bande son.
- Il n'y a **pas de musique** au sens propre : une nappe et des accords. Le
  site raconte cinq heures du monde, et le son n'en porte pas l'arc.
- Les couches se sont **ajoutées une à une** (06/09 à 13/12), sans
  mixage d'ensemble : chacune a son niveau en dur.
- La couche sonore préhispanique (IP6), la voix des cantares (M5) et la
  vidéo avec le son (O5) attendaient déjà dans le backlog : elles entrent
  dans ce chantier.
- L'haptique n'existe pas.

Ce qui se garde quoi qu'on refasse : le son coupé par défaut et le choix au
voile (RGAA, et respect du visiteur), le geste qui crée le contexte audio,
le limiteur, le gel du son avec la scène sous mouvement réduit, les
déclencheurs déjà branchés sur la scène (passage, frappe, gel, pas de
Xolotl, colibri, miroir, climax).
