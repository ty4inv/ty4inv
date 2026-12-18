// Alt som har skjedd i gjengen, vist på ty4inv.no/historie/.
// Fødslene kommer av seg selv fra felles/gjengen.js, så dem trenger du ikke føre opp her.
//
//   dato    "DD.MM.ÅÅÅÅ". Husker du ikke dagen, skriv "MM.ÅÅÅÅ" eller bare "ÅÅÅÅ".
//   til     Siste dag hvis det varte flere dager, som "DD.MM.ÅÅÅÅ". Valgfritt.
//   type    En av typene i TY4INV_TYPER under.
//   tittel  Hva som skjedde.
//   tekst   Litt mer om det. Valgfritt.

window.TY4INV_HENDELSER = [
  // Disse to mangler dato. Fyll inn og fjern skråstrekene foran.
  // { dato: "ÅÅÅÅ", type: "milepel", tittel: "Kjernen i ty4inv blir stiftet" },
  // { dato: "ÅÅÅÅ", type: "milepel", tittel: "Navnet ty4inv blir nevnt for første gang" },

  // Eksempel på en tur over flere dager:
  // { dato: "12.07.2019", til: "14.07.2019", type: "hyttetur", tittel: "Hyttetur", tekst: "Hvem var med, og hva skjedde?" },

  {
    dato: "15.12.2026",
    type: "milepel",
    tittel: "ty4inv.no flytter inn i felles repo",
    tekst: "Nå kan hele gjengen bygge på samme nettside.",
  },
];

// Typene en hendelse kan ha. Legg gjerne til flere.
//
//   navn    Det som står på knappen over tidsløypa.
//   ikon    En emoji.
//   farge   Fargen på prikken.

window.TY4INV_TYPER = {
  fodt: { navn: "Født", ikon: "👶", farge: "#6cb8ff" },
  milepel: { navn: "Milepæl", ikon: "🚩", farge: "#7dfb6b" },
  hyttetur: { navn: "Hyttetur", ikon: "🛖", farge: "#ffc44d" },
  festival: { navn: "Festival", ikon: "🎪", farge: "#ff7ac6" },
  lok: { navn: "Lok", ikon: "🎉", farge: "#b99bff" },
  annet: { navn: "Annet", ikon: "📌", farge: "#8791a0" },
};
