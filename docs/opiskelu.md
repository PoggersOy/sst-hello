# Opiskelumateriaali: mitä tässä tapahtuu

Lue tämä ennen ensimmäistä julkaisua. Tavoite ei ole muistaa kaikkea
vaan tietää, mitä kukin osa tekee.

## Käsitteet

**Serverless.** Palvelimia on yhä, mutta et vuokraa etkä ylläpidä niitä.
Annat AWS:lle koodin, ja AWS ajaa sen silloin, kun sitä tarvitaan. Maksat
käytöstä: kun kukaan ei kutsu rajapintaa, mikään ei ole käynnissä eikä
mitään laskuteta. Vertaa palvelimeen, joka on päällä ja maksaa ympäri
vuorokauden.

**AWS Lambda.** AWS:n serverless-palvelu. Lambda-funktio on yksi funktio
koodia. Kun pyyntö tulee, AWS käynnistää ympäristön, kutsuu funktiotasi
ja palauttaa sen vastauksen. Ensimmäinen kutsu tauon jälkeen on hitaampi
(kylmäkäynnistys), koska ympäristö pitää ensin käynnistää.

**Function URL.** Lambda-funktion oma HTTPS-osoite. Se on helpoin tapa
saada funktio kutsuttavaksi verkosta. Tässä harjoituksessa osoite on
julkinen: kuka tahansa osoitteen tietävä voi kutsua sitä.

**Infra koodina (Infrastructure as Code).** Pilven resursseja ei luoda
klikkailemalla AWS-konsolissa, vaan ne kuvataan tiedostossa. Tiedosto on
versionhallinnassa, joten näet, mitä on muutettu, ja saman ympäristön voi
luoda uudelleen yhdellä komennolla.

**SST.** Työkalu, joka lukee `sst.config.ts`:n ja luo AWS:ään siinä
kuvatut resurssit. Se myös paketoi Python-koodisi Lambdalle sopivaan
muotoon. Infra kirjoitetaan TypeScriptillä, vaikka sovellus on Pythonia.

**Stage.** Julkaisun nimi. Samasta koodista voi olla pilvessä monta
erillistä kopiota, esimerkiksi oma kehitysversiosi ja `production`.
Jokaisella stagella on omat resurssinsa ja oma osoitteensa.

**AWS-tili, alue ja profiili.** Resurssit luodaan aina jollekin tilille
ja jollekin alueelle (tässä `eu-north-1`, Tukholma). Profiili on
koneellasi oleva asetus, joka kertoo, mille tilille ja millä roolilla
komentorivi kirjautuu.

**IAM-rooli.** AWS:ssä kaikella on oikeudet. Sinä kirjaudut roolilla,
jolla saat luoda resursseja. Myös Lambda-funktio saa oman roolinsa, joka
määrää, mitä funktio saa AWS:ssä tehdä. Tässä harjoituksessa se saa vain
kirjoittaa lokia.

**CloudWatch Logs.** AWS:n lokipalvelu. Kaikki, minkä funktiosi tulostaa
(`print`), ja kaikki virheet päätyvät sinne. Funktion lokit ovat omassa
lokiryhmässään, jonka nimi tulostuu julkaisun lopuksi (`logGroup`).

## Mitä tapahtuu, kun joku kutsuu rajapintaa

```
selain tai curl
      │  HTTPS-pyyntö
      ▼
Function URL          (julkinen osoite)
      │
      ▼
Lambda                (käynnistää Pythonin ja kutsuu handler-funktiota)
      │
      ▼
handler(event, context)   →   palauttaa statusCode, headers ja body
      │
      ▼
vastaus takaisin kutsujalle, tulosteet CloudWatch Logsiin
```

## Tiedostot

### `sst.config.ts`: infra

Tiedostossa on kaksi osaa:

- **`app`**: sovelluksen asetukset.
  - `name`: sovelluksen nimi. Näkyy resurssien nimissä AWS:ssä.
  - `home: "aws"`: SST tallentaa tilansa (mitä on luotu) AWS:ään.
  - `removal: "remove"`: `sst remove` poistaa kaiken.
  - `providers.aws`: alue ja profiili, joilla julkaistaan.
- **`run`**: mitä pilveen luodaan.
  - `new sst.aws.Function("Api", {...})`: yksi Lambda-funktio.
  - `runtime: "python3.13"`: Python-versio, jolla AWS ajaa koodin.
  - `handler: "api/src/hello/handler.handler"`: mistä funktio löytyy.
    Alkuosa on tiedoston polku ilman `.py`-päätettä ja viimeinen osa
    funktion nimi.
  - `url: true`: funktio saa Function URL -osoitteen.
  - `return {...}`: arvot, jotka tulostetaan julkaisun lopuksi.

### `api/src/hello/handler.py`: sovellus

Yksi funktio, `handler(event, context)`:

- **`event`** on sanakirja, jossa on koko HTTP-pyyntö: polku
  (`rawPath`), kyselyparametrit (`queryStringParameters`), otsakkeet
  (`headers`) ja tietoa kutsujasta (`requestContext`).
- **`context`** sisältää tietoa itse funktiosta, esimerkiksi jäljellä
  olevan ajan. Tässä sitä ei käytetä.
- **Paluuarvo** on sanakirja: `statusCode` (HTTP-statuskoodi), `headers`
  ja `body`. `body` on aina merkkijono, joten JSON tehdään
  `json.dumps`-funktiolla.

Jos olet käyttänyt FastAPI:a, huomaa ero: tässä ei ole reittejä eikä
automaattista JSON-muunnosta. Näet sen, mitä sovelluskehys tavallisesti
tekee puolestasi.

### `pyproject.toml` ja `api/pyproject.toml`: Python-paketti

SST paketoi Python-funktion uv:llä ja vaatii, että funktio on
uv-työtilassa (workspace). Juuren `pyproject.toml` kertoo, että työtilaan
kuuluu kansio `api`. `api/pyproject.toml` kuvaa itse paketin:
Python-versio (`requires-python`, sama kuin Lambdan runtime) ja
riippuvuudet (tässä ei yhtään).

### `package.json`: SST:n versio

SST asennetaan npm:llä projektin sisään (`npm install`), ja sitä ajetaan
komennolla `npx sst`. Versio on lukittu, jotta kaikilla on sama.

### Tiedostot, jotka syntyvät itsestään

- `node_modules/` ja `package-lock.json`: `npm install` luo nämä.
- `.sst/`: SST:n työkansio.
- `sst-env.d.ts` ja `api/sst.pyi`: SST luo nämä julkaisun yhteydessä.
- `.venv/` ja `uv.lock`: uv luo nämä.

`.gitignore` pitää huolen, että kansiot eivät päädy versionhallintaan.

## SST:n komennot

| Komento | Mitä tekee |
|---|---|
| `npx sst deploy --stage oma` | Luo tai päivittää resurssit AWS:ään |
| `npx sst diff --stage oma` | Näyttää, mitä julkaisu muuttaisi, tekemättä mitään |
| `npx sst remove --stage oma` | Poistaa stagen resurssit |
| `npx sst unlock --stage oma` | Vapauttaa lukon, jos julkaisu jäi kesken |

## Mitä `sst deploy` tekee

1. Lukee `sst.config.ts`:n.
2. Paketoi Python-koodin ja sen riippuvuudet zip-tiedostoksi.
3. Vertaa haluttua tilaa siihen, mitä AWS:ssä jo on.
4. Luo, muuttaa tai poistaa resursseja, kunnes ne vastaavat tiedostoa.
5. Tulostaa `return`-arvot.

AWS:ään syntyy tässä harjoituksessa Lambda-funktio, sen Function URL,
IAM-rooli ja lokiryhmä. Ensimmäisellä kerralla SST luo lisäksi tilille
omat apuresurssinsa (muun muassa S3-ämpärin koodipaketeille ja tilalle).
Ne jäävät tilille ja ovat yhteisiä kaikille SST-sovelluksille.

## Tietoturvasta

- **Osoite on julkinen.** Hello Worldissa siitä ei ole haittaa, mutta
  oikeaa dataa palauttava rajapinta tarvitsee tunnistautumisen ennen
  julkaisua. Poista harjoitus lopuksi.
- **Profiilissa ei ole salasanaa eikä avainta.** SSO-kirjautuminen antaa
  lyhytikäiset tunnukset, jotka vanhenevat itsestään. Siksi
  `~/.aws/config` ei ole salaisuus, toisin kuin pitkäikäiset access
  keyt.
- **`event` sisältää kutsujan tietoja**, kuten IP-osoitteen ja
  otsakkeet. Mieti, mitä oikeassa sovelluksessa saa kirjoittaa lokiin.
