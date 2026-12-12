# Niveau d'eau du bassin — Alpes du Sud

Statut : `design` — NB-A, scénario C. [Tutoriel](https://hardware.bapttf.com/projets/niveau-bassin/) · [Station 3D](https://hardware.bapttf.com/projets/niveau-bassin/#montage) · [Carnet](https://hardware.bapttf.com/projets/niveau-bassin/#questions). Aucun essai sur matériel ni sur site à ce stade.

Intégration cible : Home Assistant (`homeassistant`, Raspberry Pi 4, `homeassistant.local` — fiche machine dans `BaptTF/infra-private`, `devices/homeassistant.md`).

Données terrain : [`assets/terrain/ign.json`](assets/terrain/ign.json) (profil IGN RGE ALTI), [`assets/terrain/open-meteo.json`](assets/terrain/open-meteo.json) (altitudes Open-Meteo), [`assets/terrain/pvgis.json`](assets/terrain/pvgis.json) (ensoleillement PVGIS-SARAH3), [`assets/terrain/ortho.jpg`](assets/terrain/ortho.jpg) (orthophoto IGN).

## 1. Terrain et bilan de liaison

| Paramètre | Valeur |
|---|---|
| Maison (récepteur) | `[lat], [lon]` — 709,7 m (IGN RGE ALTI) |
| Bassin (émetteur) | `[lat], [lon]` — 736,5 m (IGN RGE ALTI) |
| Distance / cap | 209 m, cap 73° (ENE), dénivelé +26,7 m (pente moyenne 7,3°) |
| Open-Meteo (~90 m) | 718 m → 738 m |
| Ligne de vue (LOS) | Dépassement de 3,66 m vers 125 m avec antennes à 2 m. Pour frôler les 21 points IGN, autre côté à 2 m, il faudrait ≈ 8,1 m au bassin ou 11,2 m à la maison. Ce ne sont pas des consignes de pose. |
| 1re zone de Fresnel (868 MHz) | Rayon ~4,2 m au milieu — pas de dégagement complet, diffraction tolérée par LoRa |
| Occupation du sol | Bande boisée dense ~80–100 m côté maison, puis prairie/lande à arbres épars ; bassin en lisière de champ |
| Bilan de liaison estimé | À 10 dBm, −68 dBm après 78 dB en espace libre, avant antennes, pertes de câbles, forêt et diffraction. Pas de marge garantie. |

## 2. Comparatif radio

| Option | Verdict | Notes |
|---|---|---|
| **LoRa P2P 868 MHz (SX1262)** | **Recommandé** | Essais SF9–10, ~27 €/carte. Composant ESPHome `sx126x` natif (`on_packet`) |
| LoRaWAN | Possible | Nécessite une passerelle locale ; couverture TTN/Helium non vérifiée |
| Meshtastic | Secours | Même matériel, orienté messagerie plutôt que télémétrie HA |
| Wi-Fi directif / ESP-NOW LR | Non | 2,4 GHz, perte espace libre 86 dB + feuillage + LOS nécessaire ; Wi-Fi gourmand (≥ 80 mA) |
| Zigbee / Thread | Non | 10–30 m par saut en forêt, pas d'alimentation pour répéteurs |
| 4G / LTE-M / NB-IoT | Non vérifié | 2 antennes sur la commune (Bouygues, SFR 4G), couverture au bassin non testée, coût SIM |

Récepteur maison : carte LoRa ESPHome alimentée par un chargeur USB 5 V dédié (ne pas l'alimenter sur un port USB du Raspberry Pi 4 `homeassistant` pour éviter les chutes de tension et pouvoir placer le récepteur au meilleur endroit côté ENE, relié en Wi-Fi sur `<WIFI_SSID>`).

Duty cycle UE (ETSI, à vérifier selon sous-bande retenue) : `868,0–868,6 MHz` 1 % / 25 mW (14 dBm) ; `868,7–869,2 MHz` 0,1 % ; `869,4–869,65 MHz` 10 % / 500 mW. Un paquet de 12 octets en SF9 dure ~0,15 s : un envoi toutes les 5–15 min reste très loin de 1 %.

## 3. Comparatif capteurs

| Capteur | Portée / Zone aveugle | Alim / Conso | Verdict | Notes |
|---|---|---|---|---|
| **A02YYUW DFRobot (ultrasons IP67 UART)** | 3–450 cm / 3 cm | 3,3–5 V, 8 mA actif, 5 mA veille (commutable via `Vext` GPIO36 de la Heltec V3) | **Recommandé** | Sans contact, −15 à 60 °C, étanche IP67, zéro MOSFET/boost externe nécessaire |
| JSN-SR04T / AJ-SR04M | ~20–25 cm zone aveugle | 5 V, ~30 mA (non vérifié) | Économique | Qualité variable selon lots |
| Sonde de pression immergée (0,5–4,5 V / 4–20 mA) | 1–2 m (±0,5 % PE) | 5 V (variante) ou 9–24 V | Alternatif | Risque de gel de la membrane, algues, dérive ; utile si bassin profond hors gel |
| Radar 24/60 GHz | — | 12–24 V | Non | Gourmand, surdimensionné |
| Flotteurs | Seuils uniquement | Passif | Complément | Alarme niveau bas/haut |
| ToF laser | — | 3,3 V | Non | Déconseillé sur surface d'eau |

## 4. Autonomie et énergie

Hypothèses : 40 µA au repos et 0,033 mAh/cycle. Mesurer le montage complet : la [fiche Heltec](https://heltec.org/project/wireless-stick-lite-v2) indique jusqu’à 800 µA en veille ; à ce courant, 6 800 mAh avec 35 % de réserve à 15 min donnent ≈ 198 jours. Pour un an, viser moins de 373 µA avec les mêmes hypothèses, hors froid et vieillissement.

| Cadence d'envoi | Conso estimée | Autonomie sur 1×18650 (3400 mAh) |
|---|---|---|
| Toutes les 15 min | 4,13 mAh/j | 535 jours avec 35 % de réserve |
| Toutes les 5 min | 10,46 mAh/j | 211 jours avec 35 % de réserve |

Solaire (PVGIS-SARAH3, 60° plein sud, hors ombre des arbres) : 4,0 kWh/m²/j en décembre (minimum annuel), 5,92 kWh/m²/j en août. Un panneau ≥ 1 W (5 W retenu pour la marge) suffit hors couvert forestier.

Attention froid : ne jamais charger une cellule Li-ion sous 0 °C (probable en hiver à 736 m). Le module CN3791 n'intègre pas de coupure thermique basse température → privilégier soit l'option C sans solaire (2×18650 ou pile Li-SOCl2 / pack remplaçable), soit une sonde NTC / chargeur avec protection froid (ou LiFePO4 + coupure < 0 °C).

## 5. Sourcing (prix € TTC livrés en France)

| Pièce | Lien | Prix indicatif | Statut / Notes |
|---|---|---|---|
| Heltec Stick Lite V3 (ESP32-S3 + SX1262, 863–928 MHz, RCmall) | https://fr.aliexpress.com/item/1005007201660898.html | 26,99 € / pc (×2) | Vérifié (livraison gratuite) |
| Heltec Stick Lite V3 (Heltec IOT Store, alternative) | https://fr.aliexpress.com/item/1005005164155546.html | 18,69 € + 4,04 € port | Vérifier variante SX1262 (titre cite aussi SX1276/PICO-D4) |
| DFRobot A02YYUW (ultrasons IP67 UART) | https://fr.aliexpress.com/item/4000312560051.html | 25,99 € | Vérifié |
| JSN-SR04T (ultrasons éco) | https://fr.aliexpress.com/item/1005006320348756.html | 2,99 € | Vérifié (port gratuit dès 10 €) |
| Sonde de pression 0,5–4,5 V / 5 V (1 m) | https://fr.aliexpress.com/item/1005005928682318.html | 46,59 € | Variante à confirmer |
| Sonde de pression 0–5 V (2 m) | https://fr.aliexpress.com/item/1005005848308192.html | 39,19 € | Alternative |
| Panneau solaire 5 W 6 V | https://fr.aliexpress.com/item/1005012370859022.html | 9,99 € | Vérifié |
| Chargeur MPPT CN3791 6 V | https://fr.aliexpress.com/item/1005008744020414.html | 3,19 € | Vérifié (pas de coupure < 0 °C) |
| Accu LiitoKala 18650 3400 mAh | https://fr.aliexpress.com/item/1005010576713983.html | 13,99 € | Vérifié |
| Accu LiFePO4 32700 6000 mAh | https://fr.aliexpress.com/item/1005011856456378.html | 9,99 € | Alternative (délai plus long) |
| Coffret IP65 150×110×70 + 10 presse-étoupes | https://fr.aliexpress.com/item/1005013725390382.html | 19,96 € | Vérifié (entrepôt Pologne) |
| Antenne SMA 868 MHz 3,5 dBi | https://fr.aliexpress.com/item/1005006503951952.html | 2,99 € + 3,49 € port (×2) | Vérifié |
| Pigtail u.FL vers SMA | https://fr.aliexpress.com/item/1005009812335103.html | ~2,46 € | Non vérifié |
| ADC ADS1115 (si sonde pression) | https://fr.aliexpress.com/item/1005006861698893.html | ~2,13 € | Non vérifié |
| Boost MT3608 (si besoin 5 V) | https://fr.aliexpress.com/item/1005006361814667.html | ~1,00 € | Non vérifié |
| Petit coffret récepteur | https://fr.aliexpress.com/item/1005012340982424.html | ~1,58 € | Non vérifié |

## 6. Scénarios de budget

| Scénario | Architecture | Budget BOM (RCmall) |
|---|---|---|
| **A1** | LoRa P2P + JSN-SR04T + boost 5 V + solaire + 18650 | ~121 € |
| **A2 (recommandé solaire)** | LoRa P2P + A02YYUW + solaire + 18650 | ~143 € |
| **B** | LoRa P2P + sonde pression 5 V + ADS1115 + boost 5 V + solaire | ~167 € |
| **C (retenu)** | LoRa P2P + A02YYUW sans solaire | 115,90 € hors pack protégé, chargeurs, fixations et PCB |

Pour C, ne pas acheter le lot de cellules nues. Voir [nomenclature NB-A](hardware/NB-A.csv) pour les quantités, connecteurs et accessoires à chiffrer. Prévoir un pack 1S2P assemblé et protégé, jamais 2S, son chargeur 1S compatible, un chargeur USB 5 V dédié au récepteur et du dessiccant.

Architecture : [émetteur PlatformIO/RadioLib](firmware/src/main.cpp) sans Wi-Fi et [récepteur ESPHome](firmware/maison.yaml) via le [composant sx126x](https://esphome.io/components/sx126x/).

## 7. Recommandation et risques

- **Choix retenu** : LoRa P2P 868 MHz (SX1262) + **A02YYUW**, option **C sans solaire**. Pas de recharge au bassin. Évaluer couverture et autonomie avant installation.
- **Risques** : LOS bloquée par le relief (test radio terrain indispensable avant installation définitive), charge lithium sous 0 °C si solaire, qualité inégale des ultrasons premier prix, courant de fuite en deep sleep, variantes vendeurs Heltec, prix AliExpress variables.

## 8. Questions ouvertes avant prototypage

- Profondeur, géométrie et matériau du bassin (béton, bâche, pierre)
- Gel en surface l'hiver (épaisseur, durée)
- Support de fixation disponible au-dessus du bassin (marge de ≥ 3 cm au-dessus du niveau max pour A02YYUW)
- Ensoleillement réel au bassin (ombre des arbres en hiver)
- Fréquence de mesure souhaitée (5 min / 15 min / 30 min) et précision attendue
- Emplacement du récepteur maison (fenêtre/combles côté ENE, portée Wi-Fi `<WIFI_SSID>`, prise 5 V)
- Seuils d'alarme souhaités dans Home Assistant (niveau bas / débordement)

## 9. Protocole d’essai à valider (scénario C)

[Guide illustré et carnet local](https://hardware.bapttf.com/projets/niveau-bassin/). Vérifier la révision, en particulier les contacts et la polarité de la batterie, avant alimentation.

| Étape | Contrôle |
|---|---|
| Relevé | Depuis la face du capteur, mesurer la distance au fond et au trop-plein sur la même verticale ; comparer à une règle. Hauteur en cm = distance au fond en cm − lecture en mm / 10. |
| Radio | Fixer les antennes avant alimentation. Comparer SF9 puis SF10 à paramètres identiques sur les deux cartes. Noter hauteur, messages envoyés/reçus, RSSI et SNR ; répéter après pluie. |
| Émetteur | Vérifier la sortie Vext (distincte du GPIO de commande), GND, TX capteur vers RX UART et mode du capteur sur les fiches des cartes reçues. Tester trois distances sur USB seul ; transmettre la médiane de trois lectures valides, tension, compteur et CRC8. |
| Veille | Hors tension, insérer l’ampèremètre en série sur le positif avec un calibre supportant les pointes. Observer plusieurs cycles, débrancher avant tout changement de calibre. Estimation : 24 × veille (µA) / 1000 + 0,033 × cycles/j en mAh/j ; 65 % de capacité utile. |
| Maison | Récepteur sur USB dédié, vérifier longueur, CRC8, compteur et unités avant publication ; adopter via ESPHome dans Home Assistant. Tester les seuils, interrompre l’émission et vérifier l’alerte et le retour à la normale. |
| Pose | Coffret IP65 avec dessiccant et presse-étoupes vers le bas. Recontrôler la hauteur et la réception après fixation. |

## 10. Montage et mise en service

Référence [HTIT-WSL V3 HF, dessin p. 7 et 14](https://resource.heltec.cn/download/Wireless_Stick_Lite_V3/HTIT-WSL_V3%28Rev1.1%29.pdf) · [Schéma](https://resource.heltec.cn/download/Wireless_Stick_Lite_V3/HTIT-WSL_V3_Schematic_Diagram.pdf) · [SEN0311](https://wiki.dfrobot.com/sen0311/) · [Protocole UART](https://wiki.dfrobot.com/sen0311/docs/21651).
Heltec face blindage, USB en haut ; compter les contacts depuis le haut. La numérotation du PCB diffère de celle de la Heltec.

| Sonde | En direct, sans PCB | Sur NB-A |
|---|---|---|
| 1 VCC | Ve, J2.1 gauche, sortie 3,3 V commutée (GPIO36 bas) | J3.1 → J1.1 |
| 2 GND | J2.2 gauche | J3.2 → J1.2 |
| 3 RX | Isoler séparément, mode filtré | Laisser J3.3 vide |
| 4 TX | GPIO18, J3.9 droite, 9 600 8N1 | J3.4 → R1 1 kΩ → J2.9 |

1. Antenne 868 MHz sur **E2 LoRa** de chaque carte avant alimentation, vérifier le marquage, pas l’IPEX Wi-Fi. Câble USB-C de données, une carte à la fois, batterie débranchée. Utiliser le profil générique ESP32-S3 8 Mo avec CP2102, pas le profil de l’ancienne Stick Lite. Si nécessaire maintenir USER, appuyer puis relâcher RESET et relâcher USER au début du flash.
2. Depuis `firmware/`, avec ESPHome 2026.5.1 : copier `secrets.yaml.example` vers `secrets.yaml`, renseigner Wi-Fi, mot de passe OTA unique et clé API (`openssl rand -base64 32`), conserver `pond.h`. Lancer `esphome config maison.yaml`, puis `esphome run maison.yaml` en USB. Installer sur prise dédiée côté ENE ; `esphome logs maison.yaml` par réseau.
3. PlatformIO Core 6.1.19 : `pio run -e radio -t upload` sans sonde, `pio device monitor -b 115200`. Contrôler `tx=0` et le même compteur à la maison. Essayer 20 messages consécutifs par position à sec et après pluie. Veille 60 s entre essais, source USB sans extinction automatique. Comparer les pertes et trous consécutifs ; ne pas préparer la pose si la série n’est pas reproductible.
4. France : 868,1 MHz, 10 dBm conduits, BW 125 kHz, SF9, CR 4/5, préambule 8, CRC, sync privé 0x12 (0x14 0x24 sur SX1262), TCXO 1,8 V, DIO2 RF. GPIO 8/9/10/11/12/13/14 = NSS/SCK/MOSI/MISO/RST/BUSY/DIO1. Pour SF10 modifier `POND_SF` et `sf` sur les deux appareils. Confirmer réglementation locale, gain de l’antenne et temps d’occupation avant émission ; ne pas utiliser ce profil EU868 au Canada.
5. Hors tension, brancher la sonde avec adaptateur puis `pio run -e banc -t upload`. Cible plane à 30/60/100 cm ; contrôler 300/600/1 000 mm et le sens de variation. Délai 2,5 s pour trois mesures avec somme correcte, médiane, coupure Ve et veille de la radio. À vide, vérifier aussi la paroi la plus proche : rayon indicatif distance × tan(30°), angle nominal 60°, pas une limite nette.
6. `pio run -e bassin -t upload`, retirer l’USB, vérifier au multimètre la polarité JP1 (2 contacts 1,25 mm à confirmer) puis brancher le pack seul. Veille 900 s après émission. GPIO37 bas active le pont 390 kΩ / 100 kΩ sur GPIO1, tension estimée = mesure ADC × 4,9. Comparer au multimètre. Ne pas charger un pack froid ou humide ; suivre les limites du fabricant.
7. [Étalonnage](https://hardware.bapttf.com/projets/niveau-bassin/#firmware) : saisir `fond_mm` et `plein_mm` depuis la même face, `bas_cm` et `haut_cm` au-dessus du fond, remplacer `maison.yaml`, refaire `esphome run maison.yaml` via OTA. Garder 30 < plein < fond ≤ 4 500 mm. Hauteur désactivée avec les valeurs initiales nulles et en modes radio/banc.
8. Home Assistant → Paramètres → Appareils et services → ESPHome : ajouter `bassin-maison.local` ou son IP et la clé API. Copier `alerte.yaml` dans `config/blueprints/automation/bassin/`, recharger les automatisations, créer une instance par défaut avec actions d’alerte et de retour. Tester en retirant la sonde hors tension (profil banc), puis couper l’émetteur avec `silence: 3min` temporaire. Remettre `60min` en production. Les seuils gardent le dernier état mesuré ; vérifier aussi silence et défaut sonde. Confirmer au moins 24 h en place et après pluie.

Trame 12 octets big-endian : `NB`, version/mode 0x11–13, session 16 bits, compteur 16 bits, mm, mV, CRC8 poly 0x07 init 0. Valeur absente 0xFFFF. Les doublons et anciens compteurs d’une même session ne relancent pas le délai. LoRa sans authentification : suivi indicatif, pas d’asservissement. Test local : `g++ -std=c++17 test.cpp -o /tmp/nb-test && /tmp/nb-test`.

## 11. Fabrication optionnelle

- [Projet KiCad](hardware/NB-A.kicad_pro) et [gabarit](https://hardware.bapttf.com/bassin/gabarit.pdf) à 100 %, sans ajustement. Mesurer 70 × 64 mm, 48,26 mm entre 1 et 20, entraxe supposé 20,32 mm, dégagement de la fiche sous le module. Relire les 7 couches et 2 perçages dans GerbView. Après validation seulement, PCB nu FR-4 1,6 mm, deux couches 1 oz, sans assemblage.
- Souder R1 puis C1, aligner J1/J2 avec la Heltec non alimentée, pointer les extrémités et retirer la carte avant de finir. Souder le bornier entrées vers le bas. Vérifier continuité des rails et absence de court-circuit ; environ 1 kΩ entre J3.4 et J2.9. Monter un exemplaire et refaire les essais.
- [Platine paramétrique](enclosure/platine.scad) : comparer la place intérieure du coffret 150 × 110 × 70, les plots et le pack au modèle. PETG à plat, buse 0,4 mm, 4 périmètres, couches 0,2 mm. Tester l’avant-trou Ø 2,5 mm et les vis 3 × 6 mm. Fixer sur les plots internes avec jeu sous les sangles ; ne pas percer le fond. Pas de certification de la coque modifiée.
- Sonde verticale vers l’eau sur potence rigide, vérifier longueur de gaine et absence d’obstacle au niveau le plus bas. Presse-étoupe vers le bas sur gaine, boucle anti-goutte et traversée SMA avec joint. Tester aux projections coffret vide avec papier absorbant, sécher, installer la platine et immobiliser le pack sans écrasement. Contrôler condensation, gel et cohérence de l’écho à chaque visite.

Depuis la racine : `python projects/niveau-bassin/hardware/export.py` avec KiCad 10 et ses bibliothèques, OpenSCAD 2021.01. Vérifie ERC, DRC, parité et quatre réseaux, publie les PDF, CSV et ZIP du site. Pour les rendus Blender 5.1, depuis `projects/niveau-bassin/` avec `$work` temporaire vide et `NB_FONT` facultatif (Liberation Sans Bold) :

```bash
kicad-cli pcb export glb --no-components --include-tracks --include-pads --include-zones --include-silkscreen --include-soldermask --user-origin 125x97mm -o "$work/raw.glb" hardware/NB-A.kicad_pcb
gltfpack -i "$work/raw.glb" -o "$work/board.glb" -noq
openscad -o "$work/platine.stl" enclosure/platine.scad
for mode in glb all; do blender -b --python-exit-code 1 -P enclosure/render.py -- "$work" "$mode"; done
gltfpack -i "$work/station.glb" -o ../../site/static/bassin/station.glb -kn -cc -ce ext -vp 16
for mode in ouvert carte pcb eclate ferme pose maison; do magick "$work/$mode.png" -quality 92 "../../site/static/bassin/$mode.webp"; done
```
