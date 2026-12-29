// Prosjektene som vises på forsiden av ty4inv.no.
// Vil du ha med ditt eget? Kopier en blokk, lim den inn nederst og endre feltene.
//
//   navn    Tittelen på kortet.
//   ikon    En emoji.
//   lenke   Mappa prosjektet ligger i. Husk skråstrek til slutt.
//           Ligger siden et annet sted, skriver du hele adressen (https://...).
//           Dropp feltet hvis det bare er en idé uten side ennå.
//   tekst   Én setning om hva det er.
//   av      Hvem som har laget det. Valgfritt.
//   status  "live", "bygges" eller "ide".

window.TY4INV_PROSJEKTER = [
  {
    navn: "Flystatus",
    ikon: "✈️",
    lenke: "fly/",
    tekst: "Hvor er pilotene våre akkurat nå?",
    av: "",
    status: "bygges",
  },
  {
    navn: "Bursdager",
    ikon: "🎂",
    lenke: "bursdag/",
    tekst: "Nedtelling til neste bursdag i gjengen.",
    av: "",
    status: "live",
  },
  {
    navn: "Historie",
    ikon: "📜",
    lenke: "historie/",
    tekst: "Tidsløypa til gjengen, fra 2000 til i dag.",
    av: "",
    status: "bygges",
  },
  {
    navn: "Memes",
    ikon: "😂",
    lenke: "memes/",
    tekst: "Gjengens samling av interne memes.",
    av: "",
    status: "bygges",
  },
  {
    navn: "ØT THE GAME",
    ikon: "🎮",
    bilde: "ot/oyvind.png",
    lenke: "ot/",
    tekst: "Ta småjobber i Knarvik og hjelp Øyvind å pusse opp huset.",
    status: "live",
  },
  {
    navn: "tobiasjondahl.no",
    ikon: "🌐",
    lenke: "https://tobiasjondahl.no/",
    tekst: "Tobias sin egen nettside: slektstreet, huset og det som kommer.",
    status: "live",
  },
];
