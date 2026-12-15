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

## Lag din egen mappe

For at vi ikke skal tråkke på hverandre, gir du prosjektet ditt en egen mappe med en `index.html` i:

| Mappe i repoet | Blir til |
|---|---|
| `index.html` | https://ty4inv.no (felles forside) |
| `lasse/index.html` | https://ty4inv.no/lasse/ |
| `spill/snake/index.html` | https://ty4inv.no/spill/snake/ |

Legg gjerne en lenke til prosjektet ditt på forsiden, så de andre finner det.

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

> ⚠️ **OBS!** Denne README-en er offentlig, så hvem som helst kan lese passordhintet.
> - Ikke bruk fellesmailen til å registrere viktige kontoer (bank, Vipps, Apple-ID o.l.). Den som kommer inn i mailen, kan nullstille passordet på dem.
> - Ikke send noe sensitivt fra den.
> - Begynner mailen å sende spam, eller dere blir låst ute: bytt passord hos Webhuset med en gang, si fra i gruppechatten og oppdater hintet her.

## Ikke slett disse

| Fil | Hva den gjør |
|---|---|
| `CNAME` | Kobler siden til domenet ty4inv.no |
| `.nojekyll` | Gjør at GitHub serverer filene som de er |
| `.github/workflows/pages.yml` | Publiserer siden automatisk |

Slettes noen av disse, forsvinner siden fra domenet.

## Domene og DNS

Domenet ty4inv.no er registrert hos Webhuset. DNS-en peker til GitHub Pages, og e-posten på domenet går fortsatt via Webhuset. Ikke rør DNS-recordene uten at du vet hva du gjør.
