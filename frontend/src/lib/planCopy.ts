/**
 * Texts for the "Plan for the future" page and its what-if dialog.
 * Kept apart from `copy.ts` so the existing translations are untouched; move
 * them there whenever you like.
 */
import type { Language } from "./copy";

export type PlanText = {
  nav: string;
  title: string;
  intro: string;
  nowTitle: string;
  basis: (days: number, month: number) => string;
  sales: string;
  costs: string;
  profit: string;
  savings: string;
  noData: string;
  goBusiness: string;
  newScenario: string;
  empty: string;
  createTitle: string;
  editTitle: string;
  namePlaceholder: string;
  defaultName: string;
  salesChange: string;
  costChange: string;
  saveRate: string;
  less: string;
  more: string;
  result: string;
  perMonth: string;
  better: string;
  worse: string;
  loss: string;
  same: string;
  save: string;
  cancel: string;
  remove: string;
  removeAgain: string;
};

export const planCopy: Record<Language, PlanText> = {
  en: {
    nav: "Plan",
    title: "Plan for the future",
    intro: "See what could happen to your profit before it happens.",
    nowTitle: "Your month now",
    basis: (days, month) =>
      `From ${days} ${days === 1 ? "day" : "days"} you wrote down, with ${month} trading days a month`,
    sales: "Sales",
    costs: "Costs",
    profit: "Profit",
    savings: "Savings",
    noData: "Write down your sales and costs in My Business first. Then you can plan ahead.",
    goBusiness: "Go to My Business",
    newScenario: "New what-if",
    empty: "Try a what-if: what happens if sales drop?",
    createTitle: "New what-if",
    editTitle: "Edit what-if",
    namePlaceholder: "Name (for example: slow month)",
    defaultName: "What-if",
    salesChange: "Sales change",
    costChange: "Costs change",
    saveRate: "Put aside from profit",
    less: "less",
    more: "more",
    result: "Profit in a month",
    perMonth: "a month",
    better: "More profit than now",
    worse: "Less profit than now",
    loss: "You would lose money",
    same: "Same as now",
    save: "Save",
    cancel: "Cancel",
    remove: "Delete",
    removeAgain: "Tap again to delete",
  },
  sw: {
    nav: "Mpango",
    title: "Mpango wa siku zijazo",
    intro: "Ona faida yako inaweza kuwaje kabla haijatokea.",
    nowTitle: "Mwezi wako sasa",
    basis: (days, month) =>
      `Kutokana na siku ${days} ulizoandika, siku ${month} za kazi kwa mwezi`,
    sales: "Mauzo",
    costs: "Gharama",
    profit: "Faida",
    savings: "Akiba",
    noData: "Andika kwanza mauzo na gharama zako kwenye Biashara Yangu. Kisha unaweza kupanga mbele.",
    goBusiness: "Nenda kwenye Biashara Yangu",
    newScenario: "Vipi kama mpya",
    empty: "Jaribu \"vipi kama\": itakuwaje mauzo yakipungua?",
    createTitle: "Vipi kama mpya",
    editTitle: "Hariri \"vipi kama\"",
    namePlaceholder: "Jina (mfano: mwezi mgumu)",
    defaultName: "Vipi kama",
    salesChange: "Mabadiliko ya mauzo",
    costChange: "Mabadiliko ya gharama",
    saveRate: "Weka akiba kutoka kwenye faida",
    less: "punguza",
    more: "ongeza",
    result: "Faida kwa mwezi",
    perMonth: "kwa mwezi",
    better: "Faida zaidi ya sasa",
    worse: "Faida pungufu kuliko sasa",
    loss: "Ungepata hasara",
    same: "Sawa na sasa",
    save: "Hifadhi",
    cancel: "Ghairi",
    remove: "Futa",
    removeAgain: "Bonyeza tena kufuta",
  },
  fr: {
    nav: "Plan",
    title: "Préparer l’avenir",
    intro: "Voyez ce qui pourrait arriver à votre bénéfice avant que cela n’arrive.",
    nowTitle: "Votre mois actuel",
    basis: (days, month) =>
      `D’après ${days} ${days === 1 ? "jour noté" : "jours notés"}, avec ${month} jours de travail par mois`,
    sales: "Ventes",
    costs: "Dépenses",
    profit: "Bénéfice",
    savings: "Épargne",
    noData: "Notez d’abord vos ventes et vos dépenses dans Mon commerce. Ensuite, vous pourrez planifier.",
    goBusiness: "Aller à Mon commerce",
    newScenario: "Nouvelle simulation",
    empty: "Essayez une simulation : et si les ventes baissaient ?",
    createTitle: "Nouvelle simulation",
    editTitle: "Modifier la simulation",
    namePlaceholder: "Nom (par exemple : mois calme)",
    defaultName: "Simulation",
    salesChange: "Évolution des ventes",
    costChange: "Évolution des dépenses",
    saveRate: "Part du bénéfice mise de côté",
    less: "moins",
    more: "plus",
    result: "Bénéfice par mois",
    perMonth: "par mois",
    better: "Plus de bénéfice qu’aujourd’hui",
    worse: "Moins de bénéfice qu’aujourd’hui",
    loss: "Vous perdriez de l’argent",
    same: "Comme aujourd’hui",
    save: "Enregistrer",
    cancel: "Annuler",
    remove: "Supprimer",
    removeAgain: "Touchez encore pour supprimer",
  },
};

/** "37,500 KES" in the user's language. */
export function kes(language: Language, value: number): string {
  return `${new Intl.NumberFormat(language).format(value)} KES`;
}