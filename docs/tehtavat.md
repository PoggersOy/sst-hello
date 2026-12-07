# Tehtävät

Tee nämä, kun ensimmäinen julkaisu toimii (README, vaihe 6). Tee
järjestyksessä. Jokaisen koodimuutoksen jälkeen julkaise uudelleen ja
kokeile curlilla:

```sh
npx sst deploy --stage oma
curl <url>
```

Kirjoita koodimuutokset itse. Tekoälyltä saa kysyä selityksiä.

## 1. Muuta viestiä

Vaihda vastauksen teksti tiedostossa `api/src/hello/handler.py` ja
julkaise uudelleen. Huomaa, että toinen julkaisu on paljon nopeampi kuin
ensimmäinen. Miksi?

## 2. Lue loki

Handler tulostaa `event`-sanakirjan jokaisella kutsulla. Avaa loki
toiseen pääteikkunaan. Lokiryhmän nimi (`logGroup`) tulostui julkaisun
lopuksi:

```sh
aws logs tail <logGroup> --follow --profile sandbox
```

Huomaa, että lokiryhmän nimen loppuosa on eri kuin funktion nimen, joten
kopioi se tulosteesta.

Kutsu rajapintaa curlilla ja selaimella. Etsi lokista:

- polku ja HTTP-metodi
- oma IP-osoitteesi
- `User-Agent`: miten curl ja selain eroavat?
- rivi, joka alkaa `REPORT`: kauanko kutsu kesti ja paljonko muistia
  kului?

Lopeta lokin seuraaminen näppäimillä Ctrl+C.

## 3. Tervehdi nimellä

Tee niin, että

```sh
curl "<url>?name=Ada"
```

vastaa `{"message": "Hello Ada"}` ja ilman nimeä yhä
`{"message": "Hello World"}`.

Vihje: katso lokista, missä kohdassa `event`iä kyselyparametrit ovat.
Vertaa kutsua, jossa on parametri, kutsuun, jossa sitä ei ole.

## 4. Riko se tahallaan

Lisää handleriin rivi, joka kaatuu, esimerkiksi `1 / 0`. Julkaise ja
kutsu.

- Mitä curl näyttää? Entä `curl -i`, joka näyttää myös statuskoodin?
- Mitä lokissa lukee?
- Näkeekö rajapinnan kutsuja virheen syyn? Miksi se on hyvä asia?

Korjaa lopuksi ja julkaise.

## 5. Katso, mitä pilveen syntyi

Kirjaudu AWS-konsoliin selaimella ja valitse oikeasta yläkulmasta alue
Stockholm (`eu-north-1`). Etsi palvelu Lambda ja sieltä funktiosi.

- **Code:** näkyykö oma koodisi?
- **Configuration → Function URL:** sama osoite kuin julkaisun
  tulosteessa. Mikä on Auth type?
- **Configuration → Permissions:** mikä rooli funktiolla on, ja mitä se
  saa tehdä?
- **Monitor:** montako kutsua funktioon on tullut?

## 6. Poista kaikki

```sh
npx sst remove --stage oma
```

Tarkista, että osoite ei enää vastaa ja että funktio on poissa
konsolista.

## Osaa selittää

Vastaa lopuksi omin sanoin, mieluiten ääneen jollekulle:

1. Mitä `sst deploy` teki? Mitä AWS:ään syntyi?
2. Mitä `handler`-funktio saa parametrina ja mitä sen pitää palauttaa?
3. Mitä serverless tarkoittaa kustannusten kannalta, kun kukaan ei kutsu
   rajapintaa?
4. Mihin stagea tarvitaan?
5. Miksi infra kannattaa kirjoittaa tiedostoon eikä klikata konsolissa?
6. Rajapintasi osoite oli julkinen. Mitä pitää olla kunnossa, ennen kuin
   pilveen julkaistaan rajapinta, joka palauttaa oikeaa dataa?
