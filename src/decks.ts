// Balíčky karet jsou napevno v kódu.

export interface Card {
  id: string;
  emoji: string;
  title: string;
  text: string;
}

export interface Deck {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  cards: Card[];
}

export const DECKS: Deck[] = [
  {
    id: "vylet",
    emoji: "🚌",
    title: "Třídní výlet",
    subtitle: "Kam vyrazíme spolu?",
    cards: [
      { id: "vylet-hory", emoji: "🏔️", title: "Hory", text: "Celý den túra a výhled z vrcholu." },
      { id: "vylet-aquapark", emoji: "🏊", title: "Aquapark", text: "Tobogány, vlny a vířivka." },
      { id: "vylet-lezeni", emoji: "🧗", title: "Lezecká stěna", text: "Jištění, adrenalin a týmová práce." },
      { id: "vylet-hrad", emoji: "🏰", title: "Prohlídka hradu", text: "Rytíři, věže a strašidelné sklepení." },
      { id: "vylet-reka", emoji: "🚣", title: "Sjíždění řeky", text: "Kánoe, pádla a trocha mokra." },
      { id: "vylet-zoo", emoji: "🦁", title: "Zoo", text: "Lvi, žirafy a krmení zvířat." },
      { id: "vylet-park", emoji: "🎢", title: "Zábavní park", text: "Horské dráhy až do večera." },
      { id: "vylet-praha", emoji: "🏙️", title: "Výlet do Prahy", text: "Památky, muzeum a procházka městem." },
      { id: "vylet-kola", emoji: "🚴", title: "Cyklovýlet", text: "Na kolech po stezkách kolem řeky." },
      { id: "vylet-stany", emoji: "⛺", title: "Stanování", text: "Noc pod hvězdami a táborák." },
    ],
  },
  {
    id: "jidlo",
    emoji: "🍽️",
    title: "Jídlo",
    subtitle: "Na co máš chuť?",
    cards: [
      { id: "jidlo-pizza", emoji: "🍕", title: "Pizza den", text: "Každý si vybere svoji oblíbenou." },
      { id: "jidlo-burger", emoji: "🍔", title: "Burgery", text: "Šťavnaté maso nebo veggie verze." },
      { id: "jidlo-sushi", emoji: "🍣", title: "Sushi", text: "Rolky, hůlky a sójová omáčka." },
      { id: "jidlo-tacos", emoji: "🌮", title: "Tacos", text: "Mexická klasika s guacamole." },
      { id: "jidlo-palacinky", emoji: "🥞", title: "Palačinky", text: "Se džemem, nutellou nebo ovocem." },
      { id: "jidlo-ramen", emoji: "🍜", title: "Ramen", text: "Horká polévka s nudlemi a vajíčkem." },
      { id: "jidlo-salat", emoji: "🥗", title: "Salátový bar", text: "Lehké, čerstvé a barevné." },
      { id: "jidlo-spagety", emoji: "🍝", title: "Špagety", text: "Boloňské, carbonara nebo s pestem." },
      { id: "jidlo-vafle", emoji: "🧇", title: "Vafle", text: "Křupavé vafle se šlehačkou." },
      { id: "jidlo-zmrzlina", emoji: "🍦", title: "Zmrzlina", text: "Tři kopečky, ať je léto." },
    ],
  },
  {
    id: "akce",
    emoji: "🏫",
    title: "Akce ve škole",
    subtitle: "Co by se mělo konat?",
    cards: [
      { id: "akce-bowling", emoji: "🎳", title: "Bowling", text: "Třída proti třídě, kdo shodí víc." },
      { id: "akce-karaoke", emoji: "🎤", title: "Karaoke", text: "Mikrofon, hity a hodně smíchu." },
      { id: "akce-film", emoji: "🎬", title: "Filmový večer", text: "Velké plátno a popcorn v aule." },
      { id: "akce-fotbal", emoji: "⚽", title: "Fotbalový turnaj", text: "Turnaj tříd o pohár školy." },
      { id: "akce-deskovky", emoji: "🎲", title: "Den deskovek", text: "Hry, strategie a trocha soutěžení." },
      { id: "akce-pekarna", emoji: "🧁", title: "Dobročinná pekárna", text: "Upečeme a prodáme pro dobrou věc." },
      { id: "akce-divadlo", emoji: "🎭", title: "Školní divadlo", text: "Nacvičíme a zahrajeme představení." },
      { id: "akce-ples", emoji: "💃", title: "Školní ples", text: "Hudba, tanec a společenské oblečení." },
      { id: "akce-kviz", emoji: "🧠", title: "Kvíz mezi třídami", text: "Otázky ze všeho, vyhraje nejchytřejší." },
      { id: "akce-zed", emoji: "🎨", title: "Malování chodby", text: "Vyzdobíme školu vlastní malbou." },
    ],
  },
];

/** Najde balíček podle ID. */
export function findDeck(deckId: string, decks: Deck[] = DECKS): Deck | undefined {
  return decks.find((d) => d.id === deckId);
}

/** Vrátí karty balíčku podle seznamu ID ve stejném pořadí jako v balíčku. */
export function cardsByIds(deck: Deck, ids: string[]): Card[] {
  const wanted = new Set(ids);
  return deck.cards.filter((c) => wanted.has(c.id));
}
