# Volets Somfy RTS

**Déployé** · Appartement · [Guide illustré](https://hardware.bapttf.com/projets/volets-somfy/)

La passerelle Wi-Fi ESPSomfy-RTS agit comme une télécommande supplémentaire pour trois moteurs **RTS**, pas io-homecontrol. Les télécommandes physiques restent utilisables. Les trois volets sont appairés et intégrés à Home Assistant. Alexa passe par Matter Hub.

[Câblage interactif](https://hardware.bapttf.com/projets/volets-somfy/#cablage) : choisir Flash USB, Radio ou En service, puis sélectionner un fil pour isoler ses deux extrémités. La vue 3D et le schéma 2D utilisent le même brochage. Dimensions et courbures indicatives ; vérifier les inscriptions sur les cartes.

## Matériel

Références de la commande de l’appartement, prix TTC relevés le 26 novembre 2026 sur Amazon.fr. **36,31 €** pour les quatre lots chiffrés, hors port. Les variantes peuvent changer : contrôler les sérigraphies avant de brancher.

| Qté | Référence | Rôle | Prix |
|---|---|---|---:|
| 1 | [DollaTek WT32-ETH01](https://www.amazon.fr/dp/B0BVQLYVTM) | ESP32, sans prise USB | 12,99 € |
| 1 | [CC1101 433 MHz avec antenne SMA](https://www.amazon.fr/dp/B0FPQ7PCGT) | Binghe, brochage E07-M1101D | 8,99 € |
| 1 | [CH340G avec câbles](https://www.amazon.fr/dp/B0B7RHPMT7) | USB-série, cavalier S1, alimentation | 5,79 € |
| 1 lot | [Dupont ELEGOO, 120 fils](https://www.amazon.fr/dp/B01JD5WCG2) | 8 femelle-femelle pour la radio + 2 pour l’alimentation | 8,54 € |
| 1 | Chargeur USB 5 V, 1 A minimum | Alimentation permanente | — |
| 1 | Boîte plastique, supports isolants | Montage final, antenne dégagée | — |
| — | PC, multimètre et télécommandes existantes | Flash, contrôle des tensions, appairage | — |

## 1. Préparer le CH340G

Débrancher l’USB avant toute modification. Sur l’adaptateur utilisé, mettre S1 (près de la puce) sur **3V3** pour les signaux série. Enlever le cavalier éventuel sur le connecteur cinq broches. Adaptateur seul sous tension, vérifier au multimètre 5 V sur `5V` et environ 3,3 V sur `TXD` au repos par rapport à `GND`. Débrancher. Si les tensions diffèrent, arrêter et vérifier la variante. Ne jamais alimenter la WT32 simultanément par `5V` et `3V3`.

## 2. Premier flash

[Schéma flash](https://hardware.bapttf.com/projets/volets-somfy/#flash) · WT32 vue de dessous, inscriptions visibles, RJ45 à droite. Compter dès 1 à gauche, rangée haute EN → LINK et basse TX0 → GND. Laisser le CC1101 débranché et IO2 libre.
CH340G côté composants, USB en haut : GND, RXD, TXD, 3V3, 5V de gauche à droite. Dans le schéma, blanc = 5V, noir = GND, vert = TXD, bleu = RXD, marron = pont IO0–GND. Contrôler les marquages de la variante reçue.

| CH340G | WT32 | Après le flash |
|---|---|---|
| 5V | 5V (haut 12) | garder |
| GND | GND (haut 11) | garder |
| TXD | RX0 (bas 2) | retirer |
| RXD | TX0 (bas 1) | retirer |
| 3V3 | non raccordé | non raccordé |
| Pont sur la WT32 | IO0 (bas 3) → GND (bas 4) | retirer |

Poser le pont IO0–GND **avant** de brancher l’adaptateur au PC. Décompresser `SomfyController.onboard.esp32.bin.zip` depuis les [publications ESPSomfy-RTS](https://github.com/rstrouse/ESPSomfy-RTS/releases), version installée **v2.4.6**.

Sur carte neuve uniquement (effacement complet), choisir une méthode :

- Chrome ou Edge : [flasheur web ESPHome](https://web.esphome.io) → Connect → port du CH340 → Install → binaire extrait → Install. Ne pas choisir « Prepare for first use ».
- Terminal : `nix shell nixpkgs#esptool` sur NixOS. Adapter le port, vérifier les droits d’accès et lancer `esptool --port /dev/ttyUSB0 flash-id`. Carte utilisée : ESP32-D0WD-V3, 4 Mo. Une fois la cible confirmée, dans le répertoire du binaire :

```sh
esptool --port /dev/ttyUSB0 --baud 460800 write-flash --erase-all 0x0 SomfyController.onboard.esp32.bin
```

Attendre la confirmation (« Hash of data verified »). Si la connexion échoue, contrôler le pont au démarrage et le croisement RX0/TX0. Débrancher l’USB, retirer le pont et les deux fils série. Pour le boîtier déjà installé : sauvegarder sa configuration hors dépôt et mettre à jour par le réseau, **sans effacement**.

## 3. Câbler le CC1101

[Schéma radio](https://hardware.bapttf.com/projets/volets-somfy/#radio) · Hors tension, visser l’antenne. Module côté composants, antenne à gauche : broche 1 carrée en bas à droite, impairs côté bord, pairs vers l’intérieur. Se fier aux numéros et au [brochage du wiki](https://github.com/rstrouse/ESPSomfy-RTS/wiki) pour la variante reçue.

| CC1101 | WT32 | Fil du schéma | Champ Radio |
|---|---|---|---|
| 1 GND | GND, bas 13 | noir | — |
| 2 VCC | **3V3**, haut 10, entre deux GND | rouge | jamais 5 V |
| 3 GDO0 | IO2, bas 12 | jaune | TX |
| 4 CSN | IO12, bas 9 | orange | CSN |
| 5 SCK | IO14, bas 8 | violet | SCLK |
| 6 MOSI | IO15, bas 7 | bleu | MOSI |
| 7 MISO | IO4, bas 11 | vert | MISO |
| 8 GDO2 | IO35, bas 10 | gris | RX |

[En service](https://hardware.bapttf.com/projets/volets-somfy/#service) : huit fils radio courts et uniquement 5V/GND depuis le CH340G. IO0, RX0 et TX0 libres. Vérifier les deux alimentations et l’absence de court-circuit avant de brancher le chargeur.

## 4. Régler le réseau

1. Rejoindre le point d’accès de première configuration `ESPSomfyRTS`, ouvrir `http://192.168.4.1`.
2. System → Host Name `volets`, Time Zone `Europe/Paris` → Save. Relire le fuseau.
3. Network → Use Ethernet décoché → Scan → réseau du logement → Save Adapter. Revenir sur le Wi-Fi habituel.
4. Repérer et réserver le bail DHCP dans la box. Utiliser cette adresse si `volets.local` ne répond pas. Activer la protection dans Security, reporter les identifiants dans l’intégration et garder l’interface locale.

**Option Ethernet non utilisée** : configurer d’abord le Wi-Fi, brancher le câble RJ45, sélectionner Use Ethernet et Fallback to Wireless. Vérifier avant enregistrement : WT32-ETH01 - Wireless Tag, LAN8720, adresse PHY 1, horloge GPIO0 IN, Power 16, MDC 23, MDIO 18. Ces valeurs ne sont pas génériques.

## 5. Régler la radio

Radio → GPIO du tableau, RTS 56-BIT, 433,42 MHz, puissance 10 dBm. Les cibles de bande passante RX 96,96 kHz et de déviation 11,43 kHz donnent **96,25 et 10,77 kHz** sur les curseurs du boîtier. Enable Radio → Save Radio. Vérifier les règles locales avant émission.

« Radio not Initialized » : débrancher, contrôler 3V3, masse, SPI et sens du connecteur puis refaire Save Radio. Dans Logs, actionner une télécommande à 1 m. Vérifier la réception et le format : `56-S` sur l’installation ; pour `80-S`, sélectionner 80-BIT.

## 6. Appairer et calibrer

Un moteur à la fois, trajet dégagé et en vue. Ne pas recommencer sur un moteur déjà associé.

1. Somfy → Shades → Add Shade : Shutter, RTS, longueur validée, nom de 20 caractères maximum. Conserver l’adresse proposée pour la nouvelle télécommande virtuelle.
2. Chronométrer les courses complètes et saisir Up Time et Down Time en ms (12 s = 12 000 ms). Mettre Repeats à 2, puis Add Shade.
3. Pair Shade : maintenir PROG au dos de la télécommande associée environ 2 à 3 s, relâcher au **premier** va-et-vient. Cliquer une fois sur Prog dans ESPSomfy-RTS. Attendre le mouvement de confirmation. Deux va-et-vient à la confirmation peuvent signaler une dissociation : tester avant de recommencer.
4. Link Remote → Monter sur la télécommande physique, à 1 m si nécessaire. Lier un canal commun aux deux volets concernés. Tester montée, arrêt et descente depuis chaque commande. La position est estimée, pas mesurée.

| Volet | Entité Home Assistant | Montée configurée | Descente configurée |
|---|---|---:|---:|
| Volet salon 1 | `cover.volet_salon_1` | 24 070 ms | 25 470 ms |
| Volet salon 2 | `cover.volet_salon_2` | 24 070 ms | 25 470 ms |
| Volet de la chambre | `cover.volet_chambre` | 18 130 ms | 16 200 ms |

## 7. Poser et tester

Emplacement prévu : salon, entre les deux rubans LED. Isoler les cartes dans la boîte plastique, retenir le câble USB, placer l’antenne verticale loin du métal. Tester l’envoi et la réception depuis la chambre (trajet le plus long) puis depuis le salon. Vérifier le retour du Wi-Fi après coupure.

## 8. Intégrer Home Assistant et Alexa

Copier `espsomfy_rts` de [ESPSomfy-RTS-HA v2.4.7](https://github.com/rstrouse/ESPSomfy-RTS-HA) dans `/config/custom_components/` sans HACS. Vérifier `espsomfy_rts/manifest.json`, redémarrer Home Assistant, puis Paramètres → Appareils et services → configurer l’entrée détectée `volets`. Recharger cette entrée après l’ajout d’un volet.

Affecter les zones Salon et Chambre, créer le groupe `cover.volets` et appliquer l’étiquette Alexa utilisée par Matter Hub. Tester chaque volet puis le groupe et la voix (« Alexa, ferme le volet salon 1 »). Garder la sauvegarde et les identifiants hors dépôt.

**À confirmer sur place** : chronométrage des courses configurées, réservation DHCP, protection de l’interface, pose définitive et portée depuis cet emplacement.

Source du montage : guide et fiche de l’installation de `BaptTF/alex-site` (`src/lib/volets/`, `AGENTS.md`). Vérification du brochage et des données depuis `site/` : `bun test somfy.test.ts`.
