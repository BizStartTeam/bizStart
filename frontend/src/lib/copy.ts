import type {
  BusinessTypeId,
  CategoryId,
} from "./catalog";

export type Language = "en" | "sw" | "fr";

type Copy = {
  language: string;
  skip: string;
  listen: string;
  home: string;
  business: string;
  idea: string;
  guide: string;
  welcome: string;
  haveBusiness: string;
  haveBusinessHint: string;
  haveIdea: string;
  haveIdeaHint: string;
  moneyIn: string;
  moneyOut: string;
  leftOver: string;
  loss: string;
  today: string;
  week: string;
  month: string;
  addSale: string;
  addCost: string;
  addStock: string;
  date: string;
  yesterday: string;
  whereMoneyGoes: string;
  latest: string;
  noEntries: string;
  whatFor: string;
  howMuch: string;
  note: string;
  clear: string;
  save: string;
  saving: string;
  cancel: string;
  back: string;
  remove: string;
  deleteEntryConfirm: string;
  categories: Record<CategoryId, string>;
  types: Record<BusinessTypeId, string>;
  pickType: string;
  myPlans: string;
  noPlans: string;
  newPlan: string;
  planName: string;
  moneyIHave: string;
  whatINeed: string;
  thing: string;
  price: string;
  howMany: string;
  addThing: string;
  total: string;
  stillNeed: string;
  enough: string;
  deletePlan: string;
  deletePlanConfirm: string;
  discard: string;
  loading: string;
  storageError: string;
  saveError: string;
  savedHere: string;
  savedOnline: string;
  signIn: string;
  signOut: string;
  username: string;
  password: string;
  signInError: string;
  account: string;
  createAccount: string;
  passwordAgain: string;
  passwordMismatch: string;
  usernameTaken: string;
  registerError: string;
  accountWhy: string;
  noAccount: string;
  saved: string;
  close: string;
  guideBusiness: string[];
  guideIdea: string[];
  tip: string;
};

const en: Copy = {
  language: "Language",
  skip: "Skip to content",
  listen: "Listen",
  home: "Start",
  business: "My business",
  idea: "My idea",
  guide: "Help",
  welcome: "Hello! What do you have?",
  haveBusiness: "I have a business",
  haveBusinessHint: "Count money in and money out",
  haveIdea: "I have an idea",
  haveIdeaHint: "Plan what you need to start",
  moneyIn: "Money in",
  moneyOut: "Money out",
  leftOver: "Left for you",
  loss: "You lost",
  today: "Today",
  week: "7 days",
  month: "30 days",
  addSale: "I sold",
  addCost: "I paid",
  addStock: "I bought stock",
  date: "Date",
  yesterday: "Yesterday",
  whereMoneyGoes: "Where money goes",
  latest: "Latest",
  noEntries: "Nothing yet. Tap plus or minus.",
  whatFor: "What for?",
  howMuch: "How much?",
  note: "Note",
  clear: "Clear",
  save: "Save",
  saving: "Saving…",
  cancel: "Cancel",
  back: "Back",
  remove: "Delete",
  deleteEntryConfirm: "Delete this?",
  categories: {
    stock: "Goods",
    transport: "Transport",
    rent: "Rent",
    water: "Water",
    energy: "Power",
    phone: "Phone",
    food: "Food",
    workers: "Helpers",
    tools: "Tools",
    other: "Other",
    sale: "Sale",
    otherIn: "Other income source",
  },
  types: {
    fish: "Fish",
    vegetables: "Vegetables",
    food: "Cooking",
    shop: "Small shop",
    cleaning: "Cleaning",
    tailoring: "Tailoring",
    charging: "Phone charging",
    other: "Other idea",
  },
  pickType: "Choose your business",
  myPlans: "My plans",
  noPlans: "No plans yet. Choose a picture above.",
  newPlan: "New plan",
  planName: "Name",
  moneyIHave: "Money I have",
  whatINeed: "What I need",
  thing: "Thing",
  price: "Price",
  howMany: "How many",
  addThing: "Add",
  total: "Total",
  stillNeed: "Still need",
  enough: "Enough!",
  deletePlan: "Delete plan",
  deletePlanConfirm: "Delete this plan? It cannot come back.",
  discard: "Leave without saving?",
  loading: "Loading…",
  storageError: "Cannot save on this phone. Check browser settings.",
  saveError: "Not saved. Try again.",
  savedHere: "Saved on this phone only",
  savedOnline: "Saved in your account",
  signIn: "Log in",
  signOut: "Sign out",
  username: "User name",
  password: "Password",
  signInError: "Wrong name or password.",
  account: "Account",
  createAccount: "Create account",
  passwordAgain: "Repeat password",
  passwordMismatch: "The two passwords are not the same.",
  usernameTaken: "This user name is taken. Choose another one.",
  registerError: "Could not create the account. Try again.",
  accountWhy: "An account is optional. It keeps your plans safe and lets you open them on another phone.",
  noAccount: "Use without account",
  saved: "Saved!",
  close: "Close",
  guideBusiness: [
    "You sold something? Tap the green plus.",
    "You paid for something? Tap the orange minus and choose a picture.",
    "Look at the face: happy means money is left for you.",
  ],
  guideIdea: [
    "Choose the picture of your business.",
    "Add the things you need and their price.",
    "See how much money you still need.",
  ],
  tip: "Ask a seller for real prices.",
};

export const copy: Record<Language, Copy> = {
  en,
  sw: {
    language: "Lugha",
    skip: "Nenda kwenye maudhui",
    listen: "Sikiliza",
    home: "Mwanzo",
    business: "Biashara yangu",
    idea: "Wazo langu",
    guide: "Msaada",
    welcome: "Habari! Una nini?",
    haveBusiness: "Nina biashara",
    haveBusinessHint: "Hesabu pesa inayoingia na kutoka",
    haveIdea: "Nina wazo",
    haveIdeaHint: "Panga unachohitaji kuanza",
    moneyIn: "Pesa iliyoingia",
    moneyOut: "Pesa iliyotoka",
    leftOver: "Faida yako",
    loss: "Hasara",
    today: "Leo",
    week: "Siku 7",
    month: "Siku 30",
    addSale: "Nimeuza",
    addCost: "Nimelipa",
    addStock: "Nimenunua bidhaa",
    date: "Tarehe",
    yesterday: "Jana",
    whereMoneyGoes: "Pesa inakwenda wapi",
    latest: "Za karibuni",
    noEntries: "Bado hakuna. Bonyeza jumlisha au toa.",
    whatFor: "Kwa nini?",
    howMuch: "Kiasi gani?",
    note: "Maelezo",
    clear: "Futa",
    save: "Hifadhi",
    saving: "Inahifadhi…",
    cancel: "Ghairi",
    back: "Rudi",
    remove: "Futa",
    deleteEntryConfirm: "Ufute hii?",
    categories: {
      stock: "Bidhaa",
      transport: "Usafiri",
      rent: "Kodi",
      water: "Maji",
      energy: "Umeme",
      phone: "Simu",
      food: "Chakula",
      workers: "Wasaidizi",
      tools: "Vifaa",
      other: "Nyingine",
      sale: "Mauzo",
      otherIn: "Chanzo kingine cha mapato",
    },
    types: {
      fish: "Samaki",
      vegetables: "Mboga",
      food: "Kupika",
      shop: "Duka dogo",
      cleaning: "Usafi",
      tailoring: "Ushonaji",
      charging: "Kuchaji simu",
      other: "Wazo jingine",
    },
    pickType: "Chagua biashara yako",
    myPlans: "Mipango yangu",
    noPlans: "Bado hakuna mpango. Chagua picha juu.",
    newPlan: "Mpango mpya",
    planName: "Jina",
    moneyIHave: "Pesa nilizo nazo",
    whatINeed: "Ninachohitaji",
    thing: "Kitu",
    price: "Bei",
    howMany: "Ngapi",
    addThing: "Ongeza",
    total: "Jumla",
    stillNeed: "Bado nahitaji",
    enough: "Inatosha!",
    deletePlan: "Futa mpango",
    deletePlanConfirm: "Ufute mpango huu? Hauwezi kurudi.",
    discard: "Uondoke bila kuhifadhi?",
    loading: "Inapakia…",
    storageError: "Haiwezi kuhifadhi kwenye simu hii. Angalia kivinjari.",
    saveError: "Haijahifadhiwa. Jaribu tena.",
    savedHere: "Imehifadhiwa kwenye simu hii tu",
    savedOnline: "Imehifadhiwa kwenye akaunti yako",
    signIn: "Ingia",
    signOut: "Toka",
    username: "Jina la mtumiaji",
    password: "Nenosiri",
    signInError: "Jina au nenosiri si sahihi.",
    account: "Akaunti",
    createAccount: "Fungua akaunti",
    passwordAgain: "Rudia nenosiri",
    passwordMismatch: "Manenosiri mawili hayafanani.",
    usernameTaken: "Jina hili limeshachukuliwa. Chagua jingine.",
    registerError: "Imeshindikana kufungua akaunti. Jaribu tena.",
    accountWhy: "Akaunti si lazima. Inahifadhi mipango yako salama na unaweza kuifungua kwenye simu nyingine.",
    noAccount: "Tumia bila akaunti",
    saved: "Imehifadhiwa!",
    close: "Funga",
    guideBusiness: [
      "Umeuza kitu? Bonyeza jumlisha ya kijani.",
      "Umelipa kitu? Bonyeza toa ya machungwa na uchague picha.",
      "Angalia uso: ukitabasamu, una faida.",
    ],
    guideIdea: [
      "Chagua picha ya biashara yako.",
      "Ongeza vitu unavyohitaji na bei zake.",
      "Ona pesa unazohitaji bado.",
    ],
    tip: "Uliza muuzaji bei halisi.",
  },
  fr: {
    language: "Langue",
    skip: "Aller au contenu",
    listen: "Écouter",
    home: "Accueil",
    business: "Mon commerce",
    idea: "Mon idée",
    guide: "Aide",
    welcome: "Bonjour ! Qu’avez-vous ?",
    haveBusiness: "J’ai un commerce",
    haveBusinessHint: "Compter l’argent qui entre et qui sort",
    haveIdea: "J’ai une idée",
    haveIdeaHint: "Préparer ce qu’il faut pour démarrer",
    moneyIn: "Entrées",
    moneyOut: "Sorties",
    leftOver: "Il vous reste",
    loss: "Perte",
    today: "Aujourd’hui",
    week: "7 jours",
    month: "30 jours",
    addSale: "J’ai vendu",
    addCost: "J’ai payé",
    addStock: "J’ai acheté du stock",
    date: "Date",
    yesterday: "Hier",
    whereMoneyGoes: "Où va l’argent",
    latest: "Récents",
    noEntries: "Rien pour l’instant. Touchez plus ou moins.",
    whatFor: "Pour quoi ?",
    howMuch: "Combien ?",
    note: "Note",
    clear: "Effacer",
    save: "Enregistrer",
    saving: "Enregistrement…",
    cancel: "Annuler",
    back: "Retour",
    remove: "Supprimer",
    deleteEntryConfirm: "Supprimer ceci ?",
    categories: {
      stock: "Marchandise",
      transport: "Transport",
      rent: "Loyer",
      water: "Eau",
      energy: "Électricité",
      phone: "Téléphone",
      food: "Nourriture",
      workers: "Aides",
      tools: "Outils",
      other: "Autre",
      sale: "Vente",
      otherIn: "Autre source de revenu",
    },
    types: {
      fish: "Poisson",
      vegetables: "Légumes",
      food: "Cuisine",
      shop: "Petite boutique",
      cleaning: "Nettoyage",
      tailoring: "Couture",
      charging: "Recharge de téléphones",
      other: "Autre idée",
    },
    pickType: "Choisissez votre activité",
    myPlans: "Mes projets",
    noPlans: "Pas encore de projet. Choisissez une image.",
    newPlan: "Nouveau projet",
    planName: "Nom",
    moneyIHave: "Mon argent",
    whatINeed: "Ce qu’il me faut",
    thing: "Article",
    price: "Prix",
    howMany: "Combien",
    addThing: "Ajouter",
    total: "Total",
    stillNeed: "Il manque",
    enough: "C’est assez !",
    deletePlan: "Supprimer le projet",
    deletePlanConfirm: "Supprimer ce projet ? C’est définitif.",
    discard: "Quitter sans enregistrer ?",
    loading: "Chargement…",
    storageError: "Impossible d’enregistrer sur ce téléphone. Vérifiez le navigateur.",
    saveError: "Non enregistré. Réessayez.",
    savedHere: "Enregistré sur ce téléphone seulement",
    savedOnline: "Enregistré dans votre compte",
    signIn: "Se connecter",
    signOut: "Se déconnecter",
    username: "Nom d’utilisateur",
    password: "Mot de passe",
    signInError: "Nom ou mot de passe incorrect.",
    account: "Compte",
    createAccount: "Créer un compte",
    passwordAgain: "Répétez le mot de passe",
    passwordMismatch: "Les deux mots de passe ne sont pas identiques.",
    usernameTaken: "Ce nom est déjà pris. Choisissez-en un autre.",
    registerError: "Impossible de créer le compte. Réessayez.",
    accountWhy: "Le compte est facultatif. Il garde vos plans en sécurité et vous permet de les ouvrir sur un autre téléphone.",
    noAccount: "Utiliser sans compte",
    saved: "Enregistré !",
    close: "Fermer",
    guideBusiness: [
      "Vous avez vendu ? Touchez le plus vert.",
      "Vous avez payé ? Touchez le moins orange et choisissez une image.",
      "Regardez le visage : s’il sourit, il vous reste de l’argent.",
    ],
    guideIdea: [
      "Choisissez l’image de votre activité.",
      "Ajoutez ce qu’il vous faut et les prix.",
      "Voyez combien d’argent il manque.",
    ],
    tip: "Demandez les vrais prix à un vendeur.",
  },
};

export type Text = Copy;
