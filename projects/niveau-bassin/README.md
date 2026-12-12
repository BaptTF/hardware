# Niveau d'eau du bassin — Alpes du Sud

Statut : `idea` — étude de faisabilité et sourcing.

Intégration cible : Home Assistant (`homeassistant`, Raspberry Pi 4, `homeassistant.local` — fiche machine dans `BaptTF/infra-private`, `devices/homeassistant.md`).

Données terrain : [`assets/terrain/ign.json`](assets/terrain/ign.json) (profil IGN RGE ALTI), [`assets/terrain/open-meteo.json`](assets/terrain/open-meteo.json) (altitudes Open-Meteo), [`assets/terrain/pvgis.json`](assets/terrain/pvgis.json) (ensoleillement PVGIS-SARAH3), [`assets/terrain/ortho.jpg`](assets/terrain/ortho.jpg) (orthophoto IGN).

## 1. Terrain et bilan de liaison

| Paramètre | Valeur |
|---|---|
| Maison (récepteur) | `[lat], [lon]` — 709,7 m (IGN RGE ALTI) |
| Bassin (émetteur) | `[lat], [lon]` — 736,5 m (IGN RGE ALTI) |
| Distance / cap | 209 m, cap 73° (ENE), dénivelé +26,7 m (pente moyenne 7,3°) |
| Open-Meteo (~90 m) | 718 m → 738 m |
| Ligne de vue (LOS) | Bloquée par le relief seul (dépassement jusqu'à 3,7 m vers 105–190 m avec antennes à 2 m). Mât ~5–6 m à une extrémité pour dégager le relief |
| 1re zone de Fresnel (868 MHz) | Rayon ~4,2 m au milieu — pas de dégagement complet, diffraction tolérée par LoRa |
| Occupation du sol | Bande boisée dense ~80–100 m côté maison, puis prairie/lande à arbres épars ; bassin en lisière de champ |
| Bilan de liaison estimé | Perte espace libre ~78 dB + forêt/diffraction ~20–40 dB → réception ~−100 à −120 dBm à 14 dBm TX. Sensibilité SX1262 : −123 dBm (SF7), −132 dBm (SF10). Marge estimée 10–30 dB en SF9–10 (à valider sur le terrain) |

## 2. Comparatif radio

| Option | Verdict | Notes |
|---|---|---|
| **LoRa P2P 868 MHz (SX1262)** | **Recommandé** | Marge estimée 10–30 dB en SF9–10, très faible conso, ~27 €/carte. Composant ESPHome `sx126x` natif (`on_packet`) |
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

Estimations basées sur Heltec Wireless Stick Lite V3 (deep sleep 13–40 µA typique ; certains montages restent à 0,9–2 mA si un périphérique fuit ; TX LoRa ~187 mA @ 21 dBm ; ~0,033 mAh/cycle) :

| Cadence d'envoi | Conso estimée | Autonomie sur 1×18650 (3400 mAh) |
|---|---|---|
| Toutes les 15 min | ~4,4 mAh/j | ~2 ans théorique, ~1 an avec marge |
| Toutes les 5 min | ~10,7 mAh/j | 5–10 mois |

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
| **C (recommandé simple / hors gel charge)** | LoRa P2P + A02YYUW + lot 18650 sans solaire (> 1 an @ 15 min) | ~130 € |

Accessoires à ajouter hors liens ci-dessus : pack protégé 1S (1S2P pour deux cellules en parallèle, jamais 2S sur une entrée 1S), connecteur adapté à la révision reçue (vérifier pas et polarité), chargeur USB-C 5 V dédié au récepteur maison, sachet dessiccant et éventuel mât ~5 m. L'alternative Heltec IOT Store baisse chaque scénario d'environ 12–13 €.

Architecture firmware recommandée : **PlatformIO/Arduino + `RadioLib`** côté émetteur bassin (réveil < 1 s sans init Wi-Fi, coupure `Vext` + UART en `INPUT` avant deep sleep) et **ESPHome `sx126x`** côté récepteur maison (`<WIFI_SSID>` → `homeassistant`).

## 7. Recommandation et risques

- **Choix retenu** : LoRa P2P 868 MHz (SX1262) + capteur ultrasons étanche **A02YYUW**, antennes en hauteur (ou mât ~5 m). L'option **C sans solaire** (2×18650) évite le risque de charge lithium sous 0 °C tout en tenant plus d'un an à 15 min d'intervalle.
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

Le firmware et le brochage définitif ne sont pas disponibles. [Guide illustré et carnet local](https://hardware.bapttf.com/projets/niveau-bassin/).

| Étape | Contrôle |
|---|---|
| Relevé | Depuis la face du capteur, mesurer la distance au fond et au trop-plein sur la même verticale ; comparer à une règle. Hauteur en cm = distance au fond en cm − lecture en mm / 10. |
| Radio | Fixer les antennes avant alimentation. Comparer SF9 puis SF10 à paramètres identiques sur les deux cartes. Noter hauteur, messages envoyés/reçus, RSSI et SNR ; répéter après pluie. |
| Émetteur | Vérifier la sortie Vext (distincte du GPIO de commande), GND, TX capteur vers RX UART et mode du capteur sur les fiches des cartes reçues. Tester trois distances sur USB seul ; transmettre la médiane de trois lectures valides, tension, compteur et CRC8. |
| Veille | Hors tension, insérer l’ampèremètre en série sur le positif avec un calibre supportant les pointes. Observer plusieurs cycles, débrancher avant tout changement de calibre. Estimation : 24 × veille (µA) / 1000 + 0,033 × cycles/j en mAh/j ; 65 % de capacité utile. |
| Maison | Récepteur sur USB dédié, vérifier longueur, CRC8, compteur et unités avant publication ; adopter via ESPHome dans Home Assistant. Tester les seuils, interrompre l’émission et vérifier l’alerte et le retour à la normale. |
| Pose | Coffret IP65 avec dessiccant et presse-étoupes vers le bas. Recontrôler la hauteur et la réception après fixation. |
