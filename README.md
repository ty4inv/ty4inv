# ty4inv

Dette er gjengens felles nettside. Alt som ligger her, havner automatisk på **https://ty4inv.no**.

Det er ingen regler for hva som skal ligge her. Lag et spill, et verktøy, en meme-side eller hva som helst.

## Hvordan det funker

1. Du legger filer i repoet (HTML, CSS, JS, bilder …).
2. Du pusher til `main`.
3. Etter ca. ett minutt ligger det ute på ty4inv.no.

Du kan følge med på publiseringen under fanen **Actions**. Grønn hake betyr at det ligger ute, rødt kryss betyr at noe feilet.

## Kom i gang

**Enklest, rett i nettleseren:** Trykk `.` på tastaturet når du står i repoet på GitHub. Da åpnes en editor i nettleseren. Lag filene, og commit.

**Med Claude Code eller lokalt:**

```bash
git clone https://github.com/ty4inv/ty4inv.git
```

Lag tingene dine, og så:

```bash
git add .
git commit -m "Hva du gjorde"
git push
```

> Repoet bruker Gits nye SHA-256-format. Bruk en oppdatert versjon av Git. Det er ikke sikkert GitHub Desktop takler det.

## Lag ditt eget prosjekt

Hvert prosjekt har sin egen mappe, så vi ikke tråkker på hverandre.

1. Kopier mappa `mal` og gi kopien et nytt navn, for eksempel `quiz`. Siden havner da på https://ty4inv.no/quiz/.
2. Bytt ut innholdet i `index.html` med ditt eget.
3. Legg til en blokk i `prosjekter.js`, så får prosjektet et kort på forsiden.
4. Push til `main`.

Malen bruker den felles stilen og toppmenyen i `felles/`. Vil du heller lage alt selv, fjerner du de to linjene i `<head>` og gjør som du vil.

Har du bare en idé, kan du legge den i `prosjekter.js` uten `lenke` og med `status: "ide"`. Da vises den på forsiden uten å lenke noe sted.

Har du en egen nettside et annet sted, kan den også få et kort. Skriv hele adressen i `lenke`, for eksempel `https://eksempel.no/`. Kortet får da en pil som viser at det går ut av ty4inv.no.

## Slik er repoet bygd opp

| Fil eller mappe | Hva det er |
|---|---|
| `index.html` | Forsiden. Kortene lages fra `prosjekter.js`. |
| `prosjekter.js` | Lista over prosjekter på forsiden. |
| `felles/` | Felles stil (`stil.css`) og toppmeny (`topp.js`) som alle kan bruke. |
| `mal/` | Tom side du kopierer når du skal lage noe nytt. |
| `felles/gjengen.js` | Alle i gjengen med fornavn og fødselsdato. Brukes av historiesiden. |
| `fly/` | Flystatus for pilotene. Animasjonen er på plass, men flydata mangler. |
| `drone/` | Dronestatus med K/D-tavle for LK. Tallene ligger i `kd.js`. |
| `bursdag/` | Den gamle bursdagssiden, ferdig bygget. Se [Bursdagssiden](#bursdagssiden). |
| `historie/` | Tidsløypa til gjengen. Hendelsene ligger i `hendelser.js`. |
| `memes/` | Meme-galleri. Bilder i `bilder/`, og lista i `memes.js`. |
| `404.html` | Siden som vises når en adresse ikke finnes. |

Vil du se siden lokalt før du pusher, kan du åpne `index.html` rett i nettleseren.

### Bursdagssiden

`bursdag/` er den gamle bursdagssiden, ferdig bygget. Kildekoden (Next.js) ligger i repoet `ty4bursdag`, så ikke rediger filene i `bursdag/` for hånd. Siden virker bare på selve nettsiden, ikke når du åpner fila rett i nettleseren.

Skal noe endres, gjør du det i `ty4bursdag` og bygger på nytt:

1. Bytt innholdet i `next.config.mjs` med dette:

   ```js
   const nextConfig = {
     output: "export",
     basePath: "/bursdag",
     trailingSlash: true,
     images: { loader: "custom", loaderFile: "./bildelaster.js" },
   };

   export default nextConfig;
   ```

2. Lag fila `bildelaster.js` ved siden av:

   ```js
   "use client";

   export default function bildelaster({ src }) {
     return "/bursdag" + src;
   }
   ```

3. Legg tilbakelenka inn i `app/page.tsx`. Først denne linja sammen med de andre `import`-linjene øverst:

   ```tsx
   import { ArrowLeft } from "lucide-react";
   ```

   Og så selve lenka øverst i `<main>`:

   ```tsx
   <a
     href="/"
     className="absolute top-0 left-2 p-2 flex items-center gap-1 md:text-base text-sm font-extralight hover:underline"
   >
     <ArrowLeft className="md:h-6 md:w-6 h-5 w-5" aria-hidden="true" />
     Tilbake
   </a>
   ```

4. Kjør `npx pnpm@8 install --frozen-lockfile` og så `npx pnpm@8 build`.
5. Bytt ut alt i `bursdag/` her med innholdet i mappa `out/`.

## Greit å vite

- **Bare statiske filer.** Alt som kjører i nettleseren (HTML, CSS, JavaScript, bilder, lyd, spill) funker. PHP og Python-server funker ikke her. Trenger du database, se under.
- **Alt er offentlig.** Repoet og nettsiden er åpne for alle, så ikke legg inn passord, API-nøkler eller personlige ting.
- **Det du pusher til `main`, går rett ut.** Vil du teste noe først, lag en egen branch.

## Database

Vi har ikke valgt felles database ennå. En hostet database som snakker direkte med nettleseren funker fint, for eksempel [Supabase](https://supabase.com) eller Firebase.

Hvis du bruker en, gjelder dette:

- **Bare den offentlige nøkkelen i koden.** I Supabase heter den `anon`/`publishable`. Den er laget for å ligge i nettleseren.
- **`service_role`/secret-nøkler skal ALDRI inn i repoet.** Repoet er offentlig, og de gir full tilgang til databasen.
- **Skru på Row Level Security (RLS) på alle tabeller.** Uten RLS kan hvem som helst lese, endre og slette alt.

## Fellesmail

Vi har en felles e-postadresse som alle kan bruke:

- **E-post:** `post@ty4inv.no`
- **Passord:** Lasse sitt kallenavn med 3 klassiske sifre etter seg.

Logg på i den mailappen du liker (Outlook, Gmail osv.). Det holder som regel å skrive inn adressen og passordet, så finner appen serverinnstillingene selv.

## Ikke slett disse

| Fil | Hva den gjør |
|---|---|
| `CNAME` | Kobler siden til domenet ty4inv.no |
| `.nojekyll` | Gjør at GitHub serverer filene som de er |
| `.github/workflows/pages.yml` | Publiserer siden automatisk |

Slettes noen av disse, forsvinner siden fra domenet.

## Domene og DNS

Domenet ty4inv.no er registrert hos Webhuset. DNS-en peker til GitHub Pages, og e-posten på domenet går fortsatt via Webhuset. Ikke rør DNS-recordene uten at du vet hva du gjør.
