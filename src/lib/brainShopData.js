// Shared data for the Brain economy — used by Boutique, BrainAvatar, MonCerveauRoom.
// Items use imageUrl (Canva assets) when available; emoji is a temporary fallback.
// IMPORTANT: Replace emoji fallbacks with real Canva asset URLs as they become available.
// Color variants use the same base imageUrl with a `hue` value (CSS hue-rotate filter).

import { Brain, Crown, Glasses, PawPrint, Sprout, Shirt, Palette, Headphones } from "lucide-react";

const BASE = "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a";

// ── Mapping direct : chaque URL = l'image Canva exacte uploadée par l'utilisateur ──
// Ordre des fichiers uploadés : _46 à _62 = tableaux/compagnons/sablier/mugs/casques/couronnes/casquette/bonnets
//                               _1 à _45  = pyjamas/blouse/cape/déco/meubles/plantes/fenêtres

export const SHOP_ITEMS = [
  // ── Skins du cerveau (emoji fallback — pas d'image Canva fournie pour les skins couleur) ──
  { id: "skin_blue",  cat: "skin", name: "Cerveau Bleu",  price: 50,  hue: 200, emoji: "🧠" },
  { id: "skin_green", cat: "skin", name: "Cerveau Vert",  price: 50,  hue: 120, emoji: "🧠" },
  { id: "skin_pink",  cat: "skin", name: "Cerveau Rose",  price: 50,  emoji: "🧠" },
  { id: "skin_gold",  cat: "skin", name: "Cerveau Doré",  price: 120, hue: 45,  emoji: "🧠" },

  // ── Vêtements & Skins ─────────────────────────────────────────────────────
  // _20=pyjama rose, _21=pyjama bleu, _22=pyjama vert, _23=pyjama beige, _24=blouse labo, _25=cape
  { id: "skin_pyjama_pink",  cat: "skin", name: "Pyjama Rose",     price: 60,  imageUrl: `${BASE}/ab340a372_21.png` },
  { id: "skin_pyjama_blue",  cat: "skin", name: "Pyjama Bleu",     price: 60,  imageUrl: `${BASE}/4e68eafb5_22.png` },
  { id: "skin_pyjama_green", cat: "skin", name: "Pyjama Vert",     price: 60,  imageUrl: `${BASE}/9c7b7fc0a_23.png` },
  { id: "skin_pyjama_beige", cat: "skin", name: "Pyjama Beige",    price: 60,  imageUrl: `${BASE}/759b138bc_24.png` },
  { id: "skin_lab_coat",     cat: "skin", name: "Blouse Labo",     price: 90,  imageUrl: `${BASE}/a55aa3176_25.png` },
  { id: "skin_cape",         cat: "skin", name: "Cape Superhéros", price: 120, imageUrl: `${BASE}/e18a35868_26.png` },

  // ── Chapeaux ──────────────────────────────────────────────────────────────
  // _1=couronne rose, _2=couronne bleue, _3=couronne beige, _4=couronne verte
  // _5=casquette hélice, _6=bonnet rose, _7=bonnet bleu, _8=bonnet vert, _9=bonnet marron
  { id: "hat_crown_pink",  cat: "hat", name: "Couronne Rose",    price: 80, imageUrl: `${BASE}/91ca4dafb_1.png` },
  { id: "hat_crown_blue",  cat: "hat", name: "Couronne Bleue",   price: 80, imageUrl: `${BASE}/a6a6365cc_2.png` },
  { id: "hat_crown_beige", cat: "hat", name: "Couronne Beige",   price: 80, imageUrl: `${BASE}/16655be2f_3.png` },
  { id: "hat_crown_green", cat: "hat", name: "Couronne Verte",   price: 80, imageUrl: `${BASE}/2457fd819_4.png` },
  { id: "hat_cap",         cat: "hat", name: "Casquette Hélice", price: 35, imageUrl: `${BASE}/873e89aac_5.png` },
  { id: "hat_beanie_pink", cat: "hat", name: "Bonnet Rose",      price: 25, imageUrl: `${BASE}/4b25b872f_6.png` },
  { id: "hat_beanie_blue", cat: "hat", name: "Bonnet Bleu",      price: 25, imageUrl: `${BASE}/eb997d13f_7.png` },
  { id: "hat_beanie_green",cat: "hat", name: "Bonnet Vert",      price: 25, imageUrl: `${BASE}/8dbc43da5_8.png` },
  { id: "hat_beanie_brown",cat: "hat", name: "Bonnet Marron",    price: 25, imageUrl: `${BASE}/2a230926f_9.png` },

  // ── Lunettes ──────────────────────────────────────────────────────────────
  // _10=lunettes roses, _11=lunettes bleues, _12=lunettes vertes, _13=lunettes beige
  { id: "glasses_pink",  cat: "glasses", name: "Lunettes Roses",  price: 30, imageUrl: `${BASE}/f2285925c_10.png` },
  { id: "glasses_blue",  cat: "glasses", name: "Lunettes Bleues", price: 30, imageUrl: `${BASE}/f7a02f063_11.png` },
  { id: "glasses_green", cat: "glasses", name: "Lunettes Vertes", price: 30, imageUrl: `${BASE}/aa5e4d491_12.png` },
  { id: "glasses_beige", cat: "glasses", name: "Lunettes Beige",  price: 30, imageUrl: `${BASE}/484310c76_13.png` },

  // ── Compagnons & Animaux ──────────────────────────────────────────────────
  // _51=lapin, _52=vache, _53=chien, _54=éléphant, _55=panda, _56=poussin, _57=dino, _58=koala
  { id: "pet_bunny",    cat: "pet", name: "Lapin Lecteur",      price: 80,  imageUrl: `${BASE}/43832a9df_51.png` },
  { id: "pet_cow",      cat: "pet", name: "Vache Artiste",      price: 90,  imageUrl: `${BASE}/da6353bfd_52.png` },
  { id: "pet_dog",      cat: "pet", name: "Chien Lecteur",      price: 80,  imageUrl: `${BASE}/402115cff_53.png` },
  { id: "pet_elephant", cat: "pet", name: "Éléphant Malin",     price: 100, imageUrl: `${BASE}/71590fe13_54.png` },
  { id: "pet_panda",    cat: "pet", name: "Panda Scientifique", price: 110, imageUrl: `${BASE}/5f5cbcf2a_55.png` },
  { id: "pet_chick",    cat: "pet", name: "Poussin Trousse",    price: 70,  imageUrl: `${BASE}/0afbea106_56.png` },
  { id: "pet_dino",     cat: "pet", name: "Dino Kawaii",        price: 75,  imageUrl: `${BASE}/bd1ef6017_57.png` },
  { id: "pet_koala",    cat: "pet", name: "Koala Laptop",       price: 95,  imageUrl: `${BASE}/a46901ce4_58.png` },

  // ── Mobilier ──────────────────────────────────────────────────────────────
  // _27=bureau nordic, _28=bureau classique, _29=bureau bleu
  // _30=pilea, _31=vase fleurs, _32=tulipes, _33=hortensia, _34=lavande
  // _35=grande plante, _36=sansevière, _37=petite pousse, _38=cactus
  // _39=fenêtre pluie, _40=fenêtre printanière, _41=fenêtre rideaux, _42=fenêtre arrondie
  { id: "furniture_desk_classic", cat: "furniture", name: "Bureau Classique",     price: 55, imageUrl: `${BASE}/ad2c325db_28.png` },
  { id: "furniture_desk_blue",    cat: "furniture", name: "Bureau Bleu",          price: 55, imageUrl: `${BASE}/280e91f17_29.png` },
  { id: "furniture_plant_pilea",  cat: "furniture", name: "Pilea",                price: 20, imageUrl: `${BASE}/eabd228dc_30.png` },
  { id: "furniture_vase_teal",    cat: "furniture", name: "Vase Fleurs",          price: 25, imageUrl: `${BASE}/ff9f03b09_31.png` },
  { id: "furniture_tulips",       cat: "furniture", name: "Tulipes",              price: 25, imageUrl: `${BASE}/630c406ee_32.png` },
  { id: "furniture_hydrangea",    cat: "furniture", name: "Hortensia",            price: 30, imageUrl: `${BASE}/5bdadcd45_33.png` },
  { id: "furniture_lavender",     cat: "furniture", name: "Lavande",              price: 30, imageUrl: `${BASE}/61b79ee6d_34.png` },
  { id: "furniture_plant_tall",   cat: "furniture", name: "Grande Plante",        price: 35, imageUrl: `${BASE}/6f6d17668_35.png` },
  { id: "furniture_sansevieria",  cat: "furniture", name: "Sansevière",           price: 35, imageUrl: `${BASE}/c94f7549f_36.png` },
  { id: "furniture_seedling",     cat: "furniture", name: "Petite Pousse",        price: 15, imageUrl: `${BASE}/207d62d12_37.png` },
  { id: "furniture_cactus",       cat: "furniture", name: "Cactus",               price: 20, imageUrl: `${BASE}/d370e6c49_38.png` },
  { id: "furniture_window_rain",  cat: "furniture", name: "Fenêtre Pluie",        price: 40, imageUrl: `${BASE}/b331a811d_39.png` },
  { id: "furniture_window_arch",  cat: "furniture", name: "Fenêtre Printanière",  price: 40, imageUrl: `${BASE}/84efb469a_40.png` },
  { id: "furniture_window_pink",  cat: "furniture", name: "Fenêtre Rideaux",      price: 40, imageUrl: `${BASE}/22c78207e_41.png` },
  { id: "furniture_window_arch2", cat: "furniture", name: "Fenêtre Arrondie",     price: 40, imageUrl: `${BASE}/b3bae061e_42.png` },

  // ── Tableaux muraux ────────────────────────────────────────────────────────
  // _46=tableau village, _47=joconde, _48=montagne, _49=perle, _43=campagne, _44=nuit étoilée
  // _45=diplôme, _59=sablier
  { id: "deco_painting_village",  cat: "deco", name: "Tableau Village",  price: 60,  imageUrl: `${BASE}/9d786d1ab_46.png` },
  { id: "deco_painting_mona",     cat: "deco", name: "La Joconde",       price: 90,  imageUrl: `${BASE}/f13ebc607_47.png` },
  { id: "deco_painting_mountain", cat: "deco", name: "Tableau Montagne", price: 70,  imageUrl: `${BASE}/c1aa1c543_48.png` },
  { id: "deco_painting_pearl",    cat: "deco", name: "La Perle",         price: 85,  imageUrl: `${BASE}/bb481036a_49.png` },
  { id: "deco_painting_country",  cat: "deco", name: "Tableau Campagne", price: 65,  imageUrl: `${BASE}/16f9735af_43.png` },
  { id: "deco_painting_starry",   cat: "deco", name: "La Nuit Étoilée",  price: 100, imageUrl: `${BASE}/8ea1258e6_44.png` },
  { id: "deco_diploma",           cat: "deco", name: "Diplôme",          price: 50,  imageUrl: `${BASE}/ee20c396a_45.png` },
  { id: "deco_hourglass",         cat: "deco", name: "Sablier",          price: 35,  imageUrl: `${BASE}/06deda088_59.png` },

  // ── Accessoires de bureau ─────────────────────────────────────────────────
  // _60=mug chocolat, _61=mug thé, _62=coco tropical
  // _14=casque rose, _15=casque bleu, _16=casque vert, _17=casque marron
  { id: "acc_mug_hot",  cat: "acc", name: "Mug Chocolat", price: 20, imageUrl: `${BASE}/68ce67534_60.png` },
  { id: "acc_mug_tea",  cat: "acc", name: "Mug Thé Vert", price: 20, imageUrl: `${BASE}/c91265fb9_61.png` },
  { id: "acc_coconut",  cat: "acc", name: "Coco Tropical", price: 25, imageUrl: `${BASE}/7703db03c_62.png` },
  { id: "acc_hp_pink",  cat: "casque", name: "Casque Audio Rose",   price: 45, imageUrl: `${BASE}/bb9b8d935_14.png` },
  { id: "acc_hp_blue",  cat: "casque", name: "Casque Audio Bleu",   price: 45, imageUrl: `${BASE}/eb583102f_15.png` },
  { id: "acc_hp_green", cat: "casque", name: "Casque Audio Vert",   price: 45, imageUrl: `${BASE}/db2bf25f6_16.png` },
  { id: "acc_hp_brown", cat: "casque", name: "Casque Audio Marron", price: 45, imageUrl: `${BASE}/ada84a47f_17.png` },
];

export const CATS = [
  { id: "skin",      label: "Skins & Tenues", icon: Brain },
  { id: "hat",       label: "Chapeaux",        icon: Crown },
  { id: "glasses",   label: "Lunettes",        icon: Glasses },
  { id: "pet",       label: "Compagnons",      icon: PawPrint },
  { id: "furniture", label: "Mobilier",        icon: Sprout },
  { id: "deco",      label: "Tableaux & Déco", icon: Palette },
  { id: "acc",       label: "Accessoires",     icon: Shirt },
  { id: "casque",    label: "Casques Audio",   icon: Headphones },
];

export const MOOD_CONFIG = {
  energized: { emoji: "🤩", label: "Énergisé",  color: "#22C55E", msg: "Wow, tu es en feu ! Je suis super énergisé grâce à ton travail régulier ! ⚡" },
  happy:     { emoji: "😊", label: "Heureux",   color: "#22C55E", msg: "Je suis en pleine forme ! Merci de revenir étudier ! 💪" },
  neutral:   { emoji: "😐", label: "Neutre",    color: "#F59E0B", msg: "Prêt à bosser ensemble ? Lance une session Focus pour m'énergiser ! 🧠" },
  sluggish:  { emoji: "😴", label: "Épuisé",    color: "#94A3B8", msg: "Je me sens endormi... Reviens étudier pour me réveiller ! ☕" },
  sad:       { emoji: "😢", label: "Triste",    color: "#EF4444", msg: "Je me sens un peu seul... Reviens étudier avec moi plus souvent ! 🥺" },
  zen:       { emoji: "🧘", label: "Zen",       color: "#8B5CF6", msg: "Tu as beaucoup travaillé... Prenons une pause détente, c'est important ! 🌸" },
};

export const MOOD_IMAGES = {
  energized: [`${BASE}/f979678a5_3.png`, `${BASE}/9fe678cf7_1.png`, `${BASE}/a16918942_14.png`],
  happy:     [`${BASE}/76e11246b_4.png`, `${BASE}/151ea097b_8.png`],
  neutral:   [`${BASE}/d53e5794f_9.png`, `${BASE}/f82594869_12.png`, `${BASE}/2eae425c6_7.png`, `${BASE}/06d0e8c5a_10.png`, `${BASE}/8baa07f9c_11.png`, `${BASE}/48b673df5_19.png`],
  zen:       [`${BASE}/e7f2d3787_5.png`, `${BASE}/4bc7ae36b_2.png`],
  sluggish:  [`${BASE}/98805c4a4_6.png`, `${BASE}/d3193daae_18.png`],
  sad:       [`${BASE}/d2ad20364_13.png`, `${BASE}/c4ed01597_16.png`, `${BASE}/1ca37b5e9_17.png`, `${BASE}/cd138aaf6_15.png`],
};

export const SITTING_POSE = `${BASE}/e7f2d3787_5.png`;

export function getMoodImage(mood) {
  const arr = MOOD_IMAGES[mood] || MOOD_IMAGES.neutral;
  const day = new Date().getDate();
  return arr[day % arr.length];
}

// Default spawn positions — ALL in the upper area (y < 32) so items never
// appear under the brain character or speech bubble (bottom-center/right).
export const FURNITURE_POSITIONS = {
  furniture_window_rain:  { x: 60, y: 6,  size: 60 },
  furniture_window_arch:  { x: 60, y: 6,  size: 60 },
  furniture_window_pink:  { x: 60, y: 6,  size: 60 },
  furniture_window_arch2: { x: 60, y: 6,  size: 60 },
  deco_painting_village:  { x: 12, y: 5,  size: 55 },
  deco_painting_mona:     { x: 12, y: 5,  size: 55 },
  deco_painting_mountain: { x: 12, y: 5,  size: 55 },
  deco_painting_pearl:    { x: 12, y: 5,  size: 55 },
  deco_painting_country:  { x: 12, y: 5,  size: 55 },
  deco_painting_starry:   { x: 12, y: 5,  size: 55 },
  deco_diploma:           { x: 28, y: 8,  size: 50 },
  furniture_desk_classic: { x: 18, y: 24, size: 65 },
  furniture_desk_blue:    { x: 18, y: 24, size: 65 },
  furniture_plant_pilea:  { x: 6,  y: 28, size: 44 },
  furniture_vase_teal:    { x: 6,  y: 28, size: 42 },
  furniture_tulips:       { x: 6,  y: 28, size: 42 },
  furniture_hydrangea:    { x: 6,  y: 28, size: 42 },
  furniture_lavender:     { x: 6,  y: 28, size: 40 },
  furniture_plant_tall:   { x: 5,  y: 22, size: 52 },
  furniture_sansevieria:  { x: 5,  y: 22, size: 52 },
  furniture_seedling:     { x: 8,  y: 30, size: 36 },
  furniture_cactus:       { x: 6,  y: 28, size: 42 },
  deco_hourglass:         { x: 38, y: 24, size: 38 },
  acc_mug_hot:            { x: 34, y: 28, size: 32 },
  acc_mug_tea:            { x: 34, y: 28, size: 32 },
  acc_coconut:            { x: 34, y: 28, size: 32 },
  acc_hp_pink:            { x: 36, y: 26, size: 36 },
  acc_hp_blue:            { x: 36, y: 26, size: 36 },
  acc_hp_green:           { x: 36, y: 26, size: 36 },
  acc_hp_brown:           { x: 36, y: 26, size: 36 },
  pet_bunny:              { x: 14, y: 30, size: 42 },
  pet_cow:                { x: 14, y: 30, size: 44 },
  pet_dog:                { x: 14, y: 30, size: 42 },
  pet_elephant:           { x: 14, y: 30, size: 46 },
  pet_panda:              { x: 14, y: 30, size: 44 },
  pet_chick:              { x: 34, y: 30, size: 38 },
  pet_dino:               { x: 14, y: 30, size: 44 },
  pet_koala:              { x: 34, y: 30, size: 38 },
};

export const ROOM_MODELS = [
  { id: "style1", name: "Cocon Pastel", emoji: "🏡", wallColor: "#FBFCFE", trimColor: "#2D4A85", floorColor: "#E6B8A2", floorLine: "#D4A88A", accentColor: "#85C7C3", furnitureColor: "#66A3E5", isDark: false },
  { id: "style2", name: "Brise d'Été",  emoji: "🌴", wallColor: "#A8DADC", trimColor: "#264653", floorColor: "#F2D06B", floorLine: "#E6B8A2", accentColor: "#F4ACB7", furnitureColor: "#457B9D", isDark: false },
  { id: "style3", name: "Chambre Pop",  emoji: "🛏️", wallColor: "#DCE9F4", trimColor: "#2F56A6", floorColor: "#E6B8A2", floorLine: "#D4A88A", accentColor: "#ED1C24", furnitureColor: "#8BC53F", isDark: false },
  { id: "style4", name: "Refuge Terre", emoji: "🛋️", wallColor: "#F5EFE6", trimColor: "#70797F", floorColor: "#D9B38C", floorLine: "#C49A6C", accentColor: "#C2604B", furnitureColor: "#8FA68B", isDark: false },
];