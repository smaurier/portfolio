import { describe, expect, it } from "vitest";
import fr from "../dictionaries/fr.json";
import en from "../dictionaries/en.json";
import es from "../dictionaries/es.json";
import { RETIREES } from "./sources-retirees.data";

/**
 * CE QUE LE SITE NE DIT PLUS (07/12/2026).
 *
 * Audit des sources du 07/12, pendant le mois ou Mexicolore fait du site
 * son « Link of the Month » : des enseignants le lisent, en anglais. Six
 * affirmations publiques etaient fausses ou plus fortes que les sources, et
 * elles avaient ete ecrites avec soin. C'est ce qui rend le retour probable :
 * une session future qui reprend un vieux brouillon, une traduction refaite
 * depuis une note, et la formule revient.
 *
 * Chaque formule retiree garde ici sa raison. Les sources sont dans
 * `docs/da/nord-sources.md`, `ouest-sources.md` et `est-sources.md`.
 *
 * 12/12/2026 : une des six etait juste. La litiere de plumes de quetzal,
 * retiree de l'atteste le 07/12, est au Codex de Florence VI, f. 141r,
 * relu sur le folio (`docs/da/adossement-sources.md`, O18). L'entree qui
 * l'interdisait est partie ; c'est la reserve fausse qui est gardee ici.
 *
 * 12/12/2026, meme relecture (S8, S10, S11, S17) : la lune et les etoiles
 * de Coatepec sont la lecture d'Alfonso Caso, que les traducteurs du Codex
 * de Florence citent en note. Le site la garde, attribuee a Caso.
 *
 * 12/12/2026 (S3, S4) : rien de ce qui a ete relu ne fait veiller
 * Huitzilopochtli sur ce qui pousse. Le Sud dit desormais ce que disent les
 * folios : les guerriers morts accompagnent le soleil jusqu'au midi
 * (Florence VI, f. 141r), puis reviennent sur terre en colibris butiner les
 * fleurs (III, f. 29r).
 *
 * 12/12/2026 (O14, O17) : le visage blanchi des Cihuateteo vient des textes
 * qui decrivent leur image, pas des sculptures, et c'est de la craie :
 * « tízatl » (Florence I, f. 5r), « cierto barniz o tierra blanca » (Molina,
 * 1571, II, f. 113r). La chaux est un autre mot, tenextli. L'anglais disait
 * deja « chalk » ; le francais et l'espagnol avaient glisse.
 *
 * 12/12/2026 (O13, O17) : les papiers paraient les images des Cihuateteo
 * dans leurs oratoires, « en estos dias las adornaban con papeles » (livre
 * II, chapitre 19) ; la nourriture leur etait offerte au temple ou au
 * carrefour (Florence I, f. 5r). Rien ne dit qu'on laissait des papiers au
 * carrefour : la scene les y pose, et le texte le range dans notre lecture.
 *
 * 13/12/2026 (O20, O21) : Xolotl jumeau de Quetzalcoatl, chien du soleil
 * sous la terre et Venus du soir est une lecture savante, dite comme un fait.
 * Le texte, lui, le montre refusant de mourir a Teotihuacan, change en mais
 * double, en maguey double, puis en axolotl (Florence VII, f. 6r-6v).
 *
 * 13/12/2026 (O6, O19, O29) : aucune source ne fait danser les Cihuateteo ;
 * elles escortent le soleil « dando voces de alegria y peleando, haciendole
 * fiesta » (Florence VI, f. 141r-141v). La danse reste notre lecture, mais
 * plus seule : elle dit ce que le texte dit a sa place.
 *
 * 13/12/2026 (S9) : le mythe nomme lui-meme le Sud de la page. Les rares
 * Centzonhuitznahua qui echappent a Huitzilopochtli fuient « a un lugar que
 * se dice Huitztlanpa » (Florence III, f. 3r-3v). La phrase qui s'arretait a
 * la dispersion, sans dire ou ils fuient, ne revient pas.
 *
 * 13/12/2026 (O8, O11) : le livre I nomme Quetzalcoatl, pas Ehecatl :
 * « Quetzalcoatl: yn ehecatl ynteiacancauh yntlachpancauh in tlaloque », il
 * etait le vent, le balayeur de la route des dieux de la pluie (Florence I,
 * f. 2r). Le site garde Ehecatl pour l'Ouest, et dit qui il est.
 *
 * 13/12/2026 (S7, S13, S14, O10, O22) : les folios relus remplacent « livre
 * III, appendice ». Seler, relu dans son Codex Borgia : il ne voit pas le
 * rayon du soleil dans le xiuhcouatl, mais « das Abbild des von oben
 * herabkommenden Feuers » (I, 1904, p. 26) ; le rayon de lumiere est chez
 * Caso (1958, p. 53). Et la lecture astrale de Coatepec est d'abord la
 * sienne (II, 1906, p. 10-11), avant Caso : la lui retirer, c'etait
 * crediter le second.
 *
 * 13/12/2026 (O3, O8, O24) : les sources « non relu » ouvertes. L'Historia
 * de los mexicanos por sus pinturas (ed. 1891, p. 228-229) ne donne aucune
 * direction : elle colore deux fils, le Tezcatlipoca rouge et le noir. Pas
 * d'Ouest blanc « region de Quetzalcoatl ». Le Codex Borgia, lu par Seler,
 * peint l'Ouest en bleu (pl. 27, I p. 348 ; pl. 32, II p. 10) ou en blanc
 * (pl. 45, II p. 70). Et la notice du Met (00.5.30) ne dit pas les quatre
 * statues de Mexico « trouvees ensemble » : avec la sienne, elles formaient
 * « peut-etre » un ensemble de cinq.
 *
 * 13/12/2026 (S6, O15) : Huitztlampa porte l'epine, *uitztli* (Molina, II,
 * f. 157v, i bref), pas le colibri, *huitzilin* (i long), qui est dans le
 * nom de Huitzilopochtli : « la region du dieu colibri ». Et le livre I
 * compte cinq Cihuateteo, « five devils, whose images were of stone »
 * (f. 4v) : les quatre porteuses de la scene se disent comme notre lecture.
 *
 * 13/12/2026, l'Est relu (`adossement-sources.md`, section 4) :
 * *tlahuizcalli*, l'aube, vient de *tlahuitl* et *izcalia* (Lockhart,
 * Karttunen), pas de *calli*, la maison ; Molina : « al alua, o en
 * amaneciendo ». Le soleil immobile ne « brule » rien, ni chez Sahagun
 * (VII, f. 6r-6v) ni dans la Leyenda de los Soles. La Leyenda (trad.
 * Velazquez, UNAM, p. 122) ne change pas Tlahuizcalpantecuhtli en
 * Itztlacoliuhqui : le soleil lui renvoie ses dards, « porque
 * Tlahuizcalpanteuctli es el hielo » ; c'est Sahagun qui nomme le gel
 * Itztlacoliuhqui (VII, f. 12v), et il ne dit pas qu'il tue les plantes :
 * cent vingt jours de froid, puis les semailles. L'Est rouge tient dans un
 * codex sur trois relus (Fejervary-Mayer ; le Borgia le peint noir ou blanc)
 * et dans l'aube rouge de Sahagun (VII, f. 4v-5v), pas dans « les sources ».
 *
 * 13/12/2026, le Centre, le Codex general et le Nord : les Anales de
 * Cuauhtitlan (trad. Velazquez, p. 5, § 16) disent que le cinquieme soleil
 * s'appelle Ollin « porque se movio, caminando » et qu'il finira dans les
 * tremblements de terre et la famine : le monde ne « tient » pas « tant qu'il
 * tremble ». Nahui Ollin est la date 4 Mouvement, pas « quatre mouvements ».
 * Les soleils n'ont pas le meme ordre d'une source a l'autre et leurs
 * « lecons » sont celles du site. Xolotl etoile du soir est une lecture
 * (cf. O21). Le Nord cite ses folios (Florence III, f. 25v-26v).
 *
 * 13/12/2026, derniers points : les phrases du chargement disent
 * 4 Mouvement, et rendent a Leon-Portilla
 * ses deux lectures (fleur et chant, la dualite d'Ipalnemohuani).
 *
 * 13/12/2026, le tonal (C10) : l'animal compagnon s'appelle tonal
 * dans bien des villages nahuas d'aujourd'hui et chez les ethnologues
 * depuis Foster (1944), pas dans les sources anciennes, ou nahualli
 * est le sorcier qui se transforme et la forme qu'il prend
 * (Florence I, f. 1r ; Martinez Gonzalez, El nahualismo, 2011).
 *
 * 13/12/2026, le Nord (N2) : vu sur l'image du Vaticanus A, les neuf
 * strates tiennent sur une page (f. 2r), le couple des morts au verso ;
 * l'eau s'y nomme Apanohuayan, avec une tete de chien. Le fleuve
 * Chiconahuapan et le chien porteur sont chez Sahagun (III, f. 25v-26r).
 */

const DICOS = { fr, en, es } as const;

describe("les formulations retirees le 07/12 ne reviennent pas", () => {
  for (const langue of ["fr", "en", "es"] as const) {
    const texte = JSON.stringify(DICOS[langue]);
    for (const r of RETIREES) {
      it(`${langue} : « ${r[langue]} » (${r.raison})`, () => {
        expect(texte.includes(r[langue])).toBe(false);
      });
    }
  }
});
