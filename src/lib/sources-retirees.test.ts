import { describe, expect, it } from "vitest";
import fr from "../dictionaries/fr.json";
import en from "../dictionaries/en.json";
import es from "../dictionaries/es.json";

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
 */

const RETIREES: { raison: string; fr: string; en: string; es: string }[] = [
  {
    raison: "Le compte a neuf strates vient du Codex Vaticanus A seul ; Sahagun nomme quatre lieux (Florence III, f. 25v-26v)",
    fr: "selon Sahagún (livre III) et le Codex Vaticanus A",
    en: "according to Sahagún (book III) and the Codex Vaticanus A",
    es: "según Sahagún (libro III) y el Códice Vaticano A",
  },
  {
    raison: "Le Mictlan finit sur « complete disappearance » (Florence III, f. 26v) : le repos est de la vulgarisation",
    fr: "le lieu du repos",
    en: "the place of rest",
    es: "el lugar del reposo",
  },
  {
    raison: "Temiminaloyan : « shot with arrows » (Bierhorst) ; les mains invisibles sont de la vulgarisation",
    fr: "mains invisibles",
    en: "invisible hands",
    es: "manos invisibles",
  },
  {
    raison: "Le cempasuchil guide des morts n'est atteste que par la vulgarisation et la couche coloniale",
    fr: "pont entre les vivants et Mictlán",
    en: "bridge between the living and Mictlán",
    es: "puente entre los vivos y Mictlán",
  },
  {
    raison: "Idem : la fleur des ofrendas d'aujourd'hui, pas un rite prehispanique",
    fr: "la fleur qui guide les morts",
    en: "the flower that guides the dead",
    es: "la flor que guía a los muertos",
  },
  {
    raison: "La litiere de plumes de quetzal est attestee (Florence VI, f. 141r : « a litter of quetzal feathers », esp. « andas hechas de quetzales »), relu le 12/12 : la reserve du 07/12 etait fausse",
    fr: "qu'aucun folio relu ne confirme encore",
    en: "which no folio read so far confirms",
    es: "que ningún folio releído confirma todavía",
  },
  {
    raison: "Le soleil immobile pousse par le vent est raconte par Sahagun (livre VII) ; les dards de Tlahuizcalpantecuhtli, par la Leyenda de los Soles (est-sources.md)",
    fr: "La Leyenda de los Soles raconte qu'à Teotihuacan",
    en: "The Leyenda de los Soles tells that at Teotihuacan",
    es: "La Leyenda de los Soles cuenta que en Teotihuacan",
  },
  {
    raison: "Coyolxauhqui vaincue est attestee (Florence III, f. 3r) ; qu'elle soit la lune est la lecture de Caso (1958, p. 53), citee en note (III, f. 1r, note 3), pas le texte",
    fr: "la lune vaincue",
    en: "the defeated moon",
    es: "la luna vencida",
  },
  {
    raison: "Idem : l'aube qui defait la lune et les etoiles est la lecture de Caso, dite comme un fait jusqu'au 12/12",
    fr: "C'est le lever du soleil",
    en: "This is sunrise",
    es: "Es la salida del sol",
  },
  {
    raison: "Idem : le texte dit « les quatre cents du sud », les etoiles sont la lecture de Caso",
    fr: "les étoiles du Sud",
    en: "the stars of the South",
    es: "las estrellas del Sur",
  },
  {
    raison: "Idem : la pierre de 1978 montre Coyolxauhqui demembree (Florence III, f. 3r), pas la lune",
    fr: "la lune démembrée",
    en: "the dismembered moon",
    es: "la luna desmembrada",
  },
  {
    raison: "Aucune source relue ne donne a Huitzilopochtli ce qui pousse ; les fleurs sont celles des guerriers revenus en colibris (Florence III, f. 29r ; VI, f. 141r)",
    fr: "veille sur ce qui pousse",
    en: "watches over what grows",
    es: "vela por lo que crece",
  },
  {
    raison: "Xiuhtecuhtli est le Centre du Codex du site ; la mosaique du Sud est celle du xiuhcoatl",
    fr: "mosaïque Xiuhtecuhtli",
    en: "Xiuhtecuhtli mosaic",
    es: "mosaico Xiuhtecuhtli",
  },
  {
    raison: "Les sculptures ne montrent pas le visage blanchi : il vient des textes qui decrivent leur image (Florence I, f. 5r)",
    fr: "peint à la chaux",
    en: "faces painted in chalk",
    es: "pintado de cal",
  },
  {
    raison: "Tízatl est la craie, la terre blanche (Molina, II, f. 113r) ; la chaux est tenextli. En anglais, garde contre une retraduction depuis l'ancien francais",
    fr: "visage à la chaux",
    en: "faces painted in lime",
    es: "rostro de cal",
  },
  {
    raison: "Idem, dans notre lecture : la craie est attestee, la chaux ne l'est pas",
    fr: "chaux éteinte",
    en: "slaked lime",
    es: "cal apagada",
  },
  {
    raison: "Les papiers paraient les images dans les oratoires (livre II, ch. 19) ; aucune source relue ne les laisse au carrefour",
    fr: "où on leur laissait des papiers et des offrandes",
    en: "and left them papers and offerings",
    es: "donde se les dejaban papeles y ofrendas",
  },
  {
    raison: "Idem, dans l'atteste : ce qui est atteste, ce sont les images parees de papiers",
    fr: "les papiers et les offrandes, le visage",
    en: "the papers and offerings, the chalk",
    es: "los papeles y las ofrendas, el rostro",
  },
  {
    raison: "Jumeau de Quetzalcoatl, chien du soleil sous la terre, Venus du soir : une lecture savante, pas un texte (Florence VII, f. 6r-6v, donne un autre Xolotl)",
    fr: "Frère jumeau de Quetzalcoatl, Xolotl est",
    en: "Twin brother of Quetzalcoatl, Xolotl is",
    es: "Hermano gemelo de Quetzalcoatl, Xolotl es",
  },
  {
    raison: "La danse nue dans notre lecture : le texte dit des cris de guerre et des combats de fete (Florence VI, f. 141r-141v), a dire a cote",
    fr: "la danse, le vent visible",
    en: "the dance, the visible wind",
    es: "el baile, el viento visible",
  },
  {
    raison: "La dispersion sans le lieu : le texte dit que les survivants fuient vers le sud, a Huitztlampa (Florence III, f. 3r-3v)",
    fr: "et dispersa les quatre cents.",
    en: "and scattered the four hundred.",
    es: "y dispersó a los cuatrocientos.",
  },
  {
    raison: "Le livre I nomme Quetzalcoatl, qui « etait le vent » (Florence I, f. 2r)",
    fr: "Le livre I nomme Ehecatl",
    en: "Book I names Ehecatl",
    es: "El libro I nombra a Ehecatl",
  },
  {
    raison: "Idem, dans la notice du Codex de Florence de la page Sources",
    fr: "Livre I : Ehecatl,",
    en: "Book I: Ehecatl,",
    es: "Libro I: Ehecatl,",
  },
  {
    raison: "Seler voit dans le xiuhcouatl le feu qui descend d'en haut (Codex Borgia, I, p. 26), pas le rayon du soleil ; le rayon de lumiere est chez Caso (1958, p. 53)",
    fr: "Seler y voyait le rayon du soleil",
    en: "Seler saw in it the ray of the sun",
    es: "Seler veía en ella el rayo del sol",
  },
  {
    raison: "La lecture astrale de Coatepec est d'abord celle de Seler (Codex Borgia, II, 1906, p. 10-11), reprise par Caso : Caso seul credite le second",
    fr: "Alfonso Caso y voyait le lever du soleil",
    en: "Alfonso Caso saw in it the sunrise",
    es: "Alfonso Caso veía en ello la salida del sol",
  },
  {
    raison: "Le folio relu remplace l'appendice : III, f. 29r pour les guerriers revenus, f. 26r-26v pour le petit chien jaune",
    fr: "livre III, appendice",
    en: "book III, appendix",
    es: "libro III, apéndice",
  },
  {
    raison: "L'Historia de los mexicanos por sus pinturas ne donne aucune direction ; le Codex Borgia peint l'Ouest en bleu ou en blanc (Seler, I p. 348, II p. 10 et 70)",
    fr: "les sources donnent l'Ouest blanc",
    en: "the sources give the West as white",
    es: "las fuentes dan el Oeste blanco",
  },
  {
    raison: "La notice du Met (00.5.30) dit que les cinq statues formaient peut-etre un ensemble, pas qu'elles ont ete trouvees ensemble",
    fr: "Cihuateteo trouvées ensemble",
    en: "Cihuateteo found together",
    es: "Cihuateteo halladas juntas",
  },
  {
    raison: "Huitztlampa porte l'epine (uitztli, Molina II f. 157v), pas le colibri (huitzilin), qui est dans le nom de Huitzilopochtli",
    fr: "la région du colibri.",
    en: "the region of the hummingbird.",
    es: "la región del colibrí.",
  },
  {
    raison: "Le livre I compte cinq Cihuateteo (Florence I, f. 4v) : les quatre porteuses se disent comme notre lecture",
    fr: "silhouettes elles-mêmes : les corps",
    en: "the silhouettes themselves: the bodies",
    es: "las siluetas mismas: los cuerpos",
  },
  {
    raison: "Tlahuizcalli vient de tlahuitl et izcalia (Lockhart, Karttunen), pas de calli, la maison ; Molina : « al alua, o en amaneciendo »",
    fr: "la maison de l'aube",
    en: "the house of dawn",
    es: "la casa del alba",
  },
  {
    raison: "Le soleil immobile ne brule rien, ni chez Sahagun (VII, f. 6r-6v) ni dans la Leyenda de los Soles",
    fr: "et brûle tout",
    en: "and burned everything",
    es: "y lo quemaba todo",
  },
  {
    raison: "La Leyenda dit que Tlahuizcalpantecuhtli « es el hielo » (trad. Velazquez, p. 122) ; Sahagun nomme le gel Itztlacoliuhqui (VII, f. 12v)",
    fr: "le change en Itztlacoliuhqui",
    en: "turned him into Itztlacoliuhqui",
    es: "lo convirtió en Itztlacoliuhqui",
  },
  {
    raison: "Idem, dans la notice de la Leyenda de los Soles de la page Sources",
    fr: "métamorphose en Itztlacoliuhqui",
    en: "metamorphosis into Itztlacoliuhqui",
    es: "metamorfosis en Itztlacoliuhqui",
  },
  {
    raison: "L'Est rouge tient dans le Codex Fejervary-Mayer et l'aube de Sahagun ; le Codex Borgia le peint noir ou blanc (Seler)",
    fr: "Les sources la disent rouge",
    en: "The sources call it red",
    es: "Las fuentes la dicen roja",
  },
  {
    raison: "Sahagun dit cent vingt jours de gel avant les semailles (VII, f. 12v), pas un gel qui tue les plantes",
    fr: "le gel qui tue les plantes",
    en: "the frost that kills plants",
    es: "la helada que mata las plantas",
  },
  {
    raison: "Le propulseur n'est pas dans la Leyenda de los Soles relue (trad. Velazquez, p. 122)",
    fr: "dards au propulseur",
    en: "with his spear-thrower",
    es: "con su lanzadardos",
  },
  {
    raison: "Les Anales de Cuauhtitlan disent que le cinquieme soleil finira dans les tremblements de terre et la famine (p. 5, § 16), pas qu'il tient tant qu'il tremble",
    fr: "notre monde tient tant qu'il tremble",
    en: "our world endures only as long as it trembles",
    es: "nuestro mundo perdura mientras tiembla",
  },
  {
    raison: "Nahui Ollin est la date 4 Mouvement, pas « quatre mouvements »",
    fr: "le soleil des quatre mouvements",
    en: "the sun of the four movements",
    es: "el sol de los cuatro movimientos",
  },
  {
    raison: "Les lecons des soleils sont la lecture du site, pas celle des textes",
    fr: "Chacun a laissé une leçon sur la façon de mourir",
    en: "Each left a lesson on how to die",
    es: "Cada uno dejó una lección sobre cómo morir",
  },
  {
    raison: "Xolotl etoile du soir est une lecture savante, pas un texte (cf. O21)",
    fr: "Vénus est l'étoile du soir : c'est Xólotl",
    en: "Venus is the evening star: Xólotl is",
    es: "Venus es la estrella de la tarde: es Xólotl",
  },
  {
    raison: "Le Nord cite ses folios : Florence III, f. 25v-26v",
    fr: "quatre années (Sahagún, livre III).",
    en: "four years (Sahagún, book III).",
    es: "cuatro años (Sahagún, libro III).",
  },
  {
    raison: "Le glyphe d'Ollin croise deux bandes en diagonale autour d'un centre : ses branches ne sont pas cardinales",
    fr: "bordé de quatre rayons cardinaux",
    en: "bordered by four cardinal rays",
    es: "bordeado por cuatro rayos cardinales",
  },
];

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
