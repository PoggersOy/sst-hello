"""Lambdan sisääntulo. AWS kutsuu handler-funktiota jokaisella
HTTP-pyynnöllä."""

import json


def handler(event, context):
    # event on sanakirja, jossa on koko HTTP-pyyntö: polku, metodi,
    # otsakkeet ja kyselyparametrit. print-tulosteet menevät lokiin.
    print(json.dumps(event))

    return {
        "statusCode": 200,
        "headers": {"content-type": "application/json"},
        "body": json.dumps({"message": "Hello World"}),
    }
