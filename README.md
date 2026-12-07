# sst-hello: Hello World -rajapinta AWS:ään SST:llä

Harjoitus, jossa julkaiset [SST](https://sst.dev):llä AWS:ään pienen
serverless-rajapinnan. Se vastaa `{"message": "Hello World"}`.

**Tavoite:** saat rajapinnan itse pilveen ja osaat selittää omin sanoin,
mitä sinne syntyi ja miksi.

Ohjeet on kirjoitettu Linuxille.

| Tiedosto | Mitä |
|---|---|
| README.md (tämä) | Vaiheet asennuksesta ensimmäiseen julkaisuun |
| [docs/opiskelu.md](docs/opiskelu.md) | Käsitteet ja tiedostojen läpikäynti. Lue ennen julkaisua. |
| [docs/tehtavat.md](docs/tehtavat.md) | Tehtävät julkaisun jälkeen |

## Mitä tarvitset

- Linux-kone ja pääteikkuna
- Git, Python ja [uv](https://docs.astral.sh/uv/) asennettuna
- Tunnukset AWS-tilille (AWS access portal -kirjautuminen ja MFA) ja
  profiilin rivit tiedostoon `~/.aws/config`

## Vaihe 1: Asennukset

### Node.js

SST on Node-työkalu. Asenna Node.js:n LTS-versio nvm:llä, jolloin
asennus ei riipu Linux-jakelusta eikä tarvitse sudoa:

```sh
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
```

Sulje pääte ja avaa uusi. Sitten:

```sh
nvm install --lts
node --version
npm --version
```

Jos nvm ei toimi, katso muut tavat: https://nodejs.org/en/download

### AWS CLI v2

```sh
cd /tmp
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o awscliv2.zip
unzip awscliv2.zip
sudo ./aws/install
aws --version
```

Version pitää alkaa `aws-cli/2`. Huomioita:

- Jos `unzip` puuttuu: `sudo apt install unzip` (Debian, Ubuntu, Mint),
  `sudo dnf install unzip` (Fedora) tai `sudo pacman -S unzip` (Arch).
- Jos koneessa on ARM-suoritin (`uname -m` vastaa `aarch64`), vaihda
  osoitteeseen `x86_64`:n tilalle `aarch64`.
- Älä asenna AWS CLI:tä jakelun paketinhallinnasta tai pipillä. Niissä on
  usein vanha versio 1, joka ei osaa SSO-kirjautumista samalla tavalla.

### uv

Tarkista, että uv löytyy. SST paketoi Python-funktion sillä.

```sh
uv --version
```

Jos ei löydy: `curl -LsSf https://astral.sh/uv/install.sh | sh`

## Vaihe 2: AWS-profiili

Profiili kertoo komentoriville, mille AWS-tilille ja millä oikeuksilla
kirjaudutaan. Profiili on muutama rivi tiedostossa `~/.aws/config`.

### Lisää rivit tiedostoon

Sait profiilin rivit erikseen. Avaa tiedosto `~/.aws/config` editorissa
(luo kansio ja tiedosto, jos niitä ei ole: `mkdir -p ~/.aws`) ja lisää
rivit sinne sellaisenaan. Rivit ovat tätä muotoa:

```ini
[sso-session oma]
sso_start_url = https://d-xxxxxxxxxx.awsapps.com/start
sso_region = eu-north-1
sso_registration_scopes = sso:account:access

[profile sandbox]
sso_session = oma
sso_account_id = 123456789012
sso_role_name = AdministratorAccess
region = eu-north-1
output = json
```

Profiilin nimen pitää olla täsmälleen `sandbox`, koska `sst.config.ts`
käyttää sitä. Tiedostossa ei ole salasanaa eikä avainta.

### Mistä arvot tulevat: Access keys -näkymä

Katso kerran portaalista, mistä rivien arvot ovat peräisin. Samasta
paikasta voit tarkistaa ne, jos kirjautuminen ei onnistu.

1. Kirjaudu selaimella AWS access portaliin (sama sivu, jonka kautta
   pääset AWS-konsoliin).
2. Välilehdellä **Accounts** näkyvät tilit, joihin sinulla on pääsy.
   Tilin nimen alla on **tilin numero** (12 numeroa).
3. Avaa tili klikkaamalla sitä. Sen alla näkyy **roolin nimi**
   (esimerkiksi `AdministratorAccess`) ja roolin vieressä linkki
   **Access keys**.
4. Klikkaa **Access keys** ja valitse välilehti **macOS and Linux**.
5. Kohdassa "AWS IAM Identity Center credentials (Recommended)" ovat
   **SSO start URL** ja **SSO Region**.

| Portaalissa | Rivi tiedostossa |
|---|---|
| SSO start URL | `sso_start_url` |
| SSO Region | `sso_region` |
| Tilin numero | `sso_account_id` |
| Roolin nimi | `sso_role_name` |

Samassa näkymässä on myös väliaikaisia tunnuksia (access key, secret
access key ja session token). **Älä käytä niitä äläkä kopioi niitä
mihinkään.** Ne ovat oikeita tunnuksia tilillesi, kunnes vanhenevat.
Tässä harjoituksessa kirjaudutaan komennolla `aws sso login`, jolloin
tunnuksia ei tarvitse käsitellä itse.

### Kirjaudu

```sh
aws sso login --profile sandbox
```

Selain aukeaa, ja kirjaudut tavallisilla tunnuksillasi ja MFA:lla. Jos
selain ei aukea, komento tulostaa osoitteen ja koodin, jotka voit avata
itse.

Tarkista, että olet oikealla tilillä:

```sh
aws sts get-caller-identity --profile sandbox
```

Vastauksen `Account`-kentässä pitää olla tilisi numero. **Älä jatka,
ennen kuin tämä toimii.** Kirjautuminen vanhenee aikanaan, ja silloin
ajetaan `aws sso login` uudelleen.

## Vaihe 3: Koodi koneelle

```sh
git clone https://github.com/PoggersOy/sst-hello.git
cd sst-hello
```

## Vaihe 4: Lue ennen kuin ajat

Lue [docs/opiskelu.md](docs/opiskelu.md) ja avaa samalla tiedostot
`sst.config.ts` ja `api/src/hello/handler.py`. Niissä on yhteensä noin
50 riviä.

## Vaihe 5: Julkaisu

Valitse julkaisullesi nimi (stage), esimerkiksi oma etunimesi pienillä
kirjaimilla. Alla nimenä on `oma`.

```sh
npm install
npx sst deploy --stage oma
```

Ensimmäinen julkaisu kestää selvästi pidempään kuin seuraavat, koska
SST lataa ensin tarvitsemansa osat ja luo tilille omat apuresurssinsa.
Lopuksi tulostuu:

```
✓  Complete
   functionName: sst-hello-oma-ApiFunction-xxxxxxxx
   logGroup: /aws/lambda/sst-hello-oma-ApiFunction-yyyyyyyy
   url: https://xxxxxxxxxxxxxxxx.lambda-url.eu-north-1.on.aws/
```

## Vaihe 6: Kokeile

```sh
curl https://xxxxxxxxxxxxxxxx.lambda-url.eu-north-1.on.aws/
```

Vastaus:

```json
{"message": "Hello World"}
```

Avaa osoite myös selaimessa. Rajapintasi on nyt internetissä.

Jatka tehtäviin: [docs/tehtavat.md](docs/tehtavat.md). Viimeinen tehtävä
poistaa kaiken pilvestä. **Tee se aina, kun lopetat**, ettei julkinen
osoite jää päälle.

```sh
npx sst remove --stage oma
```

## Jos jäät jumiin

| Oire | Mitä tehdä |
|---|---|
| `Token has expired`, `Error loading SSO Token` tai `ExpiredToken` | `aws sso login --profile sandbox` |
| `The config profile (sandbox) could not be found` | Tarkista `~/.aws/config`: onko profiilin nimi `sandbox` ja tiedosto tallennettu? |
| `aws: command not found` tai `node: command not found` | Avaa uusi pääte. Jos ei auta, tee asennus uudelleen (vaihe 1). |
| `npx sst deploy` valittaa uv:stä tai Pythonista | `uv --version` ja `uv sync --all-packages`, lue virhe. |
| Julkaisu kaatuu `AccessDenied`-virheeseen | Lue, mikä oikeus puuttuu, ja tarkista `aws sts get-caller-identity --profile sandbox`: oikea tili ja rooli? |
| Julkaisu jäi kesken tai sanoo olevansa lukittu | `npx sst unlock --stage oma` ja julkaise uudelleen. |
| Osoite vastaa `Internal Server Error` | Syy on lokissa: [docs/tehtavat.md](docs/tehtavat.md), tehtävä 2. |

Lue virheilmoitus aina loppuun asti. Se kertoo yleensä tarkasti, mikä on
vialla. Jos mikään ei auta, kysy apua ja liitä mukaan komento ja
koko virheilmoitus.

## Lisää luettavaa

- SST:n dokumentaatio: https://sst.dev/docs/
- SST:n Function-komponentti: https://sst.dev/docs/component/aws/function/
- AWS Lambda ja Python: https://docs.aws.amazon.com/lambda/latest/dg/lambda-python.html
