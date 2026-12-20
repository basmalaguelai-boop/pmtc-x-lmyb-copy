// Map: "subject|level|chapter" → file URL
// Une valeur peut être une URL ou une liste d'URLs (plusieurs documents pour un même chapitre).
export const CHAPTER_FILES = {
  "SVT|3ème|La Terre dans le système solaire":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/1d800c9c2fa3d564c63ec11fa4427696_55891af59384332d6b6549ee7d50f938_LaTdansleSS.pdf",
  "SVT|3ème|Volcanisme et risques associés":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/8602b1f5febbf49497853e0a8a715ef9_Volcanisme_et_risques_associes.pdf",
  "SVT|3ème|Fonctionnement du système nerveux":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/05f78a562f4a3c29aded9568b3bfc9e6_3ead6df73beb2cbc39d51d4b99ed4c0b_Fonctionnementdusystmenerveux.pdf",
  "SVT|3ème|L'alimentation chez l'homme en rapport avec la santé":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/6e3dd889beee7339ed759455d16c9005_2156026ffa46c834952088c2daa8c2ba_FicheSVT_Lalimentationchezlhommeenrapportaveclasant.pdf",
  "SVT|3ème|Lutter contre les micro-organismes": [
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/05a5f246ce428c253611f419ded976d0_03daab24b9e1746e820178f704ef999d_lrganismeetsonvivant.jpg",
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/0cc3388d4151f7dc209e2d05fefe521c_b61b9416c72c638ce556fb522fc160e1_lorganismeetsonvivantsuite.jpg",
  ],
  "SVT|3ème|Reproduction et comportements sexuels responsables": [
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/6dd474c219c7206dded828776e905ddb_e8239384e8dc13f408a3d71689add168_FichedervisionSVT_mitosemeoise.pdf",
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/ca06c57bfeea7061633170f7efcf8114_dd2a6ba4d1713c91a6ba4e6d34b747c5_sexualiteetreproduction.jpg",
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/83255f83f7985857ee1fa70c2f418681_ceb506c545299dd2173605fa0c545535_sexualiteetreproductionsuite.jpg",
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/1f47627d2cee5706926f6970b8f6a6c0_955a2015e988b0cc55af13d18a3379c6_reproduction.jpg",
  ],
  "SVT|3ème|La tectonique des plaques":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/2713faa7daaf0f8d8c4a47a52a9eea54_a365fa9974c41c9ea677b1b5f14c5653_FicheSVT_Latectoniquedesplaques.pdf",
  "SVT|3ème|Les séismes : causes et risques associés":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/d43681be232e93f2687df712b9393f26_9c8c004ee98e7913cc113d189deb83ed_FicheSVT_Lessismescausesetrisquesassocis.pdf",
  "SVT|3ème|Les phénomènes météorologiques et climatiques":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/2564dabcd2096c02e2f23fb3b05691c6_c4b75cf7056a22eae191371af469851c_Lesphnomnesmtorologiquesetclimatiques.pdf",
  "SVT|3ème|Les besoins essentiels des cellules et le fonctionnement des organes des êtres vivants":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/56fc7bf58e86d7b6ab219e9bd6b1a4d8_b0bb848961cc45767e2a6dcc41b44df8_Fichedervisionsvt_Lesmicrobioteshumains.pdf",
  "SVT|3ème|Reproduction chez les êtres vivants, son impact sur l'environnement":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/d30a1ed4baab29c44b7af7abd20ddec0_a5c622488c759fff29f981e04cdfb512_FichedervisionSVT_Levivantsetsonvolution_.pdf",
  "SVT|3ème|L'évolution des êtres vivants et diversité des individus (hérédité, patrimoine génétique)": [
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/5b7a7f2546de8f61c772a0a5fd0ec3b7_027336d7ad8caa154066859ffe228037_FichederevisionSVT_Lephenotypesadiversiteetsonorigine.pdf",
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/abdebc07b88befcbfcccc89a73a4e788_edc5db48c4af63a4f81b7d898df45da9_FichederevisionSVT_Lesgenesetlesalleles.pdf",
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/306bc9ecabdeca5c31e405349f52f8cb_c0977dd9a0773d49b1df40ae6cfeef8a_phenotype.jpg",
  ],
  "Physique-Chimie|3ème|Les dangers des signaux lumineux et sonores":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/82f776e02d3deed16e9bbe7fe49c608a_2427f0f16e20386142421fef9606418a_FicheSPC_Lesdangersdessignauxlumineuxetsonores.pdf",
  "Physique-Chimie|3ème|Puissance et énergie électrique":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/570e90915b0fcaaf9563c667b451054b_b9d8bc33456d91ad9a6fb476fbe702b9_FicheSPC_Puissanceetnergielectrique.pdf",
  "Physique-Chimie|3ème|Le mouvement":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/7b7b605dc2d4943d77b9e85c9b770880_97761808eb58c692c6781f07e58832f1_mvmnt.jpg",
  "Physique-Chimie|3ème|De l'Univers aux atomes, des molécules":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/a6e2dd3d1e86acf939940b066440d357_0828569b69e5434bad7b5503c4b1b36e_Chap1-Deluniversauxatomesdesmolecules1.pdf",
  "Physique-Chimie|3ème|Les atomes":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/79444bf9d54f0d1a2636639e1a2cf627_6d505431614098085310fb4f5f5368b7_atomes.jpg",
  "Physique-Chimie|3ème|Atomes et ions":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/bdb55602d7e22b7f4f038d0ff29dd142_9400ebea8809546d0d73c157b9b2e2a3_FicheSPC_atomeions1.pdf",
  "Physique-Chimie|3ème|Le pH":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/33ef604b9e10257f94728981fe7713f4_ca4853a455d90b1c89801eb9fad5befe_pH.jpg",
  "Physique-Chimie|3ème|Identification d'une espèce chimique":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/3b523f5e14cc87a260c672a36ca8480d_109c1955ca5bc2d7a77d1431f5d16036_FicheSPC_identificationduneespecechimique.pdf",
  "Physique-Chimie|3ème|Les réactions chimiques":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/4f5fff0a8c1d36d58e5bfd87e18452a7_312485d52e27da8d4d985c5e8afe4bc8_FicheSPC_Lesractionschimiques_.pdf",
  "Physique-Chimie|3ème|Les métaux":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/f45c3cdf97f79b81decb57a42bb016ac_2376587b4065ea274feed5ffba9cb487_FicheSPC_Lesmetaux1.pdf",
  "Mathématiques|3ème|Homothétie":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/a7f9d1022620ecde93005b715f0bd925_841367c1412519bc2fc3d46d1777326f_Homothetie.pdf",
  "Mathématiques|3ème|Rotations":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/a9adc8fedf0f111402462de99a55c2b9_4f3ff7345a5d01872dcef4f0502c7168_Rotations.pdf",
  "Mathématiques|3ème|Symétrie":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/a5331f6d2637f7c1f870361d08c75f5c_164b970b858b60d3f1f6d7590e5dce9b_Symetrie.pdf",
  "Mathématiques|3ème|Théorème de Pythagore":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/6fcc0b89724652d7c094718eda56c56e_ac9eb5be5e2dd163fd2e34d1396f392a_TheoremedePythagore.pdf",
  "Mathématiques|3ème|Théorème de Thalès":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/3ac48cff2336b6287fab525c6f5fcfd7_62bd40328772593411e022e0e1e0a07d_TheoremedeThales1.pdf",
  "Mathématiques|3ème|Triangles semblables":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/e8d5487cbf318d5f179551c039dde85c_008f5d2696af08eb295e8072c29634f7_Trianglessemblables.pdf",
  "Mathématiques|3ème|Trigonométrie":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/fc25eb10954a558d5347e8acefa78567_912f3658ced9fefb7706026c9bfe631d_Trigonometrie.pdf",
  "Mathématiques|3ème|Probabilités":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/1c5217ac99d86eff5687be5cf4851c11_739edee7c5f4564d54ab65869c541566_FicheMATHS_Probabilites.pdf",
  "Mathématiques|3ème|Proportionnalité":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/9bb58c22fa345e7cf507a4cad863765c_88f5d477b61fe818299f03354ac50399_FicheMATHS_Proportionnalit.pdf",
  "Mathématiques|3ème|Fonction affines":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/f13ff94830d8ed56fc62a3a374a2ff48_dd75912c0e7fe599caba4f97e4a2a43b_Fonctionaffines.pdf",
  "Mathématiques|3ème|Notion de fonction":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/518046bd5056010a535ba173879cef60_2bb447b7bcc5b3cf6c12c3eccaea88ea_Notiondefonction.pdf",
  "Mathématiques|3ème|Statistiques":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/3dc58bc36bda31460edf7436cc722d95_d762170603405df3b4872a469585c374_Statistiques.pdf",
  "Mathématiques|3ème|Développement":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/c0f1f01936423ec6058f1b7862e93b8c_528f45d5568d34801433d68b80069ebb_Devloppemnt.pdf",
  "Mathématiques|3ème|Équation":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/0bfb5ff5f45226b86f2d0d8bffc64d7f_2ad7247844f0b34e1fcd2c84ed01f3bf_Equation.pdf",
  "Mathématiques|3ème|Factorisation":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/596eab465c76cb8a076cb371c3ff28d2_b92a1ea31df3c617195860708de42956_FicheMATH_Factorisation1.pdf",
  "Mathématiques|3ème|L'Arithmétique":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/262b061a53b51d32d34ae4f7ca7dd440_3bd7fe15d22f7f2d4aea022ee7e2ea0b_FicheMATH_LArithmetique.pdf",
  "Mathématiques|3ème|Calcul numérique":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/307333397f253e970af11ad7938ee333_20673f4b63b1dcf756dba540654df1f2_FicheMATHS_Calculnumerique.pdf",
  "Français|3ème|AP : Écrire un brouillon":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/637c39f93cc289970438e8e80abadfe5_APEcrireunbrouillon.pdf",
  "Français|3ème|AP : Écrire une introduction d'une rédaction argumentative":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/b1285c86ace81ac7f0f0b7d38a12b133_APEcrireuneintroduction.pdf",
  "Français|3ème|AP : Écrire une rédaction de réflexion":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/2a3210441bc8c48b85615f11c9975bad_APEcrireuneredactiondereflexion.pdf",
  "Français|3ème|Fiche de révision: devoir commun":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/a5fe414948c8e9c64f34c2c43a3fa153_Fichedervisiondevoirencommunfr_.pdf",
  "Français|3ème|Fiche de révision français : Brevet blanc":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/1548e3787126b0b56e68aff228677a05_Fichedervisionfranais_Brevet-blanc.pdf",
  "Français|3ème|La littérature comme témoin de l'histoire":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/d55f119bcdb5d615f4f84acc0bf5e7ed_FicheFR_Lalittraturecommetmoindelhistoire.pdf",
  "Français|3ème|Les principales figures de styles":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/8f7bd1a7030302d6707120995857d04d_FicheFR_Lesprincipalesfigresdestyles.pdf",
  "Français|3ème|Les valeurs du présent, du passé simple, de l'imparfait et du futur":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/ce5a5c4f2c954b0e481a01ff411a2f8f_FicheFR_Lesvaleursdupresentdupassesimpledelimparfaitetdufuture.pdf",
  "Français|3ème|La science source d'excitation et d'optimisme":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/9a5dfa8778270df83d505a68ac5485ac__Lasciencesourcedexcitationetdoptimisme.pdf",
  "Français|3ème|Les formes de satire":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/7ef0cb23c8775cdd53e6830e59eb8ba2_FicheFR_Lesformesdesatire.pdf",
  "Français|3ème|Regard du poète sur le monde":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/66c37e991cb9e2ffe58e34d72020cff8_FicheFR_Regarddupoetesurlemonde.pdf",
  "Français|3ème|Vocabulaire de poésie":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/4ef1c45133b871680ba2a708247383a2_FicheFR_Vocabulairedepoesie1.pdf",
  "Français|3ème|L'art pour dénoncer":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/45ebbcce79bfb558e0d1948205471409_Lartpourdnoncer.pdf",
  "Français|3ème|L'autobiographie pour raconter le monde":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/95caca89ae4c2c56c68186c5a0b32bab_Lautobiographiepourraconterlemonde.pdf",
  "Français|3ème|La formation des mots":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/78a289988c3408ad7285ca66496cec15_Laformationdesmots.pdf",
  "Français|3ème|La métamorphose et la poétisation du monde par le poète":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/fca8556cc2db5397203173bc581b1283_Lamtamorphoseetlapotisationdumondeparlepote.pdf",
  "Français|3ème|La satire comme une arme":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/10ca4a8bb3a69b9429d46ed44c38dc16_Lasatirecommeunearme.pdf",
  "Français|3ème|La science source de peur et d'angoisse":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/21f6e242808a4bb7880dfcd3fbbe273e_Lasciencesourcedepeuretdangoisse.pdf",
  "Français|3ème|La valeur des temps":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/63bcff6e333cf510bbe90ebc063da482_Lavaleurdestemps.pdf",
  "Français|3ème|L'autobiographie":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/b5076c6dd6a5d5524110f8eb517fb3ec_Lautobiographie.pdf",
  "Français|3ème|L'autoportrait":
    "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/60d293279afaba5c170ccb1caff29bce_Lautoportrait.pdf",
  "Histoire-Géographie|3ème|La 1ere guerre mondiale : vers une guerre totale/civil et militaires": [
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/7de0f322c895ced959fd4738f3d75ccb_civiletmilitairedansla1ereguerremondiale.pdf",
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/f4181967bed12b8c1886b864ff5e88c8_la1ereguerremondiale1.pdf",
  ],
  "Histoire-Géographie|3ème|Les regimes totalitaires dns les années 1930":
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/0e2b7955b7b297b8b0562dcb55a6907f_leuropependantlentre2guerre.pdf",
  "Histoire-Géographie|3ème|La 2nde Guerre Mondiale, une guerre d'anéantissement (1939-1945)": [
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/2b798106de6eda51eb3e73c368d94984_Fichederevisionhistoire_uneguerredanantissement_.pdf",
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/e16d2c18723500e61131a124b3cebea2_2ndeguerremondiale.jpg",
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/b5a522a5ae2b5494b1db501405a2c67b_2ndeguerremondialesuite.jpg",
  ],
  "Histoire-Géographie|3ème|La France fragmentée et occupée. Régime de Vichy, collaboration, Résistance":
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/d68857e7b74c5bac52ec4d1997c349b0_LergimedeVichy.pdf",
  "Histoire-Géographie|3ème|Un monde bipolaire au temps de la guerre froide": [
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/806eac5c6d8614c17e4211483f366b6e_Unmondebipolaireautempsdelaguerrefroide.pdf",
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/4286c2a7f23094b09b8e22355e1452ee_3eme_Fichederevisionhistoire_unmondebipolaire.pdf",
  ],
  "Histoire-Géographie|3ème|Décolonisation et nouveaux États (Fin des empires coloniaux en Asie et en Afrique)":
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/7db80af93276f2a5d3bde3829e01548c_FicheHIST_Dcolonisationetnouveauxtats.pdf",
  "Histoire-Géographie|3ème|Geopolitique du monde actuel (Inégalités de développement entre pays riches et pauvres, ONU, UE et grands défis (environnement, migrations))":
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/7825e2606c82e4f2282d3cda737cbf9e_FicheHIST_Geopolitiquedumondeactueletenjeuxetconflitsdanslemondeaprs1989.pdf",
  "Histoire-Géographie|3ème|Enjeux et conflits mondiaux après 1989":
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/7825e2606c82e4f2282d3cda737cbf9e_FicheHIST_Geopolitiquedumondeactueletenjeuxetconflitsdanslemondeaprs1989.pdf",
  "Histoire-Géographie|3ème|Effondrement et refondation républicaine 1940-46":
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/7eaa4216e53b8b8c66bf2a2d8520077b_RnovationdelaRpubliqueetredfinitiondutermedmocratie1944-1947.pdf",
  "Histoire-Géographie|3ème|La Ve République":
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/530f80c8b8fe5a2840db42ce5d5f1a21_FicheHIST_LaVeRepublique1.pdf",
  "Histoire-Géographie|3ème|Les nouveaux enjeux politiques, culturels, et sociaux des Français et Françaises":
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/91d319c097aa175329441fd0786d7a89_LesnouveauxenjeuxpolitiquesculturelsetsociauxdesFranaisesetdesFranais.pdf",
  "Histoire-Géographie|3ème|Les aires urbaines, naissance d'une nouvelle France mondialisée": [
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/0bfe6d1bd8c82ddbf20260faa7869c20_lesairesurbaines1.jpg",
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/1510f41d71d127e37ad97c06103e7bb2_lesairesurbaines.jpg",
  ],
  "Histoire-Géographie|3ème|Les espaces de production et leurs évolutions":
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/c4a6200848bb0b36a8bf60daabf70f3b_Lesespacesdeproductionetleursvolutions.pdf",
  "Histoire-Géographie|3ème|L'aménagement pour lutter contre les inégalités sur le territoire français":
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/fc2eb3808ce968c9ffb270b70f3cee19__histoire-go-Amnagementsdesterritoires.pdf",
  "Histoire-Géographie|3ème|L'Union européenne, un secteur de référence et d'adhésion":
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/93ddda951478b029039212146fd6f992_FicheGEO_LUnioneuropenneunsecteurderfrenceetdadhsion.pdf",
  "Histoire-Géographie|3ème|La France et l'Europe au niveau mondial":
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/30577fd2d21187a953352fe62f375e21_LaFranceetlEuropeauniveaumondial.pdf",
  "Histoire-Géographie|3ème|Définition, valeurs et symboles de la République, citoyenneté française et européenne, le vote un droit fondamental en démocratie":
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/9086845896fc59a619c74b87226fd3d2_FicheEMC_DfinitionvaleursetsymbolesdelaRpubliquecitoyennetfranaiseeteuropennelevoteundroitfondamentalendmocratie.pdf",
  "Histoire-Géographie|3ème|Vie politique et interaction sociale, rôle de l'opinion publique et des médias":
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/b8646a175506e043a8262c6008d87f80_FicheEMC_Viepolitiqueetinteractionsocialerledelopinionpubliqueetdesmdias.pdf",
  "Histoire-Géographie|3ème|La défense et l'intervention à l'internationale de la France":
    "https://base44.app/api/apps/6b27608d053c907db7dd3964/files/mp/public/6b27608d053c907db7dd3964/bd3e0d3506894602afa11c75eaf66ca2_LadfenseetlinterventionlinternationaledelaFrance.pdf",
  "Physique-Chimie|3ème|L'énergie":
    "https://base44.app/api/apps/6a379ec1a411bff27f067f2a/files/mp/public/6a379ec1a411bff27f067f2a/1417794e8_energie_mecanique_trimmed.pdf",
};

export function getChapterFiles(subject, level, chapter) {
  const v = CHAPTER_FILES[`${subject}|${level}|${chapter}`];
  if (!v) return [];
  return Array.isArray(v) ? v : [v];
}

export function getChapterFile(subject, level, chapter) {
  return getChapterFiles(subject, level, chapter)[0] || null;
}