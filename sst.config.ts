/// <reference path="./.sst/platform/config.d.ts" />

// Koko pilvi-infra on tässä tiedostossa. Infra kirjoitetaan TypeScriptillä,
// vaikka itse sovellus on Pythonia.
export default $config({
  app(input) {
    return {
      name: "sst-hello",
      home: "aws",
      // `sst remove` poistaa kaiken, mitä tämä sovellus loi AWS:ään.
      removal: "remove",
      providers: {
        aws: {
          region: "eu-north-1",
          // AWS-profiili, jolla julkaistaan (README, vaihe 2). Näin julkaisu
          // ei voi mennä vahingossa väärälle tilille.
          profile: "sandbox",
        },
      },
    };
  },
  async run() {
    // Yksi Lambda-funktio. `url: true` antaa sille oman julkisen
    // HTTPS-osoitteen (Function URL).
    const api = new sst.aws.Function("Api", {
      runtime: "python3.13",
      // Muoto: tiedoston polku ilman .py-päätettä + funktion nimi.
      handler: "api/src/hello/handler.handler",
      url: true,
    });

    // Nämä tulostuvat julkaisun lopuksi.
    return {
      url: api.url,
      functionName: api.name,
      // Lokiryhmä, johon funktion tulosteet ja virheet menevät.
      logGroup: api.nodes.logGroup.apply((group) => group?.name),
    };
  },
});
