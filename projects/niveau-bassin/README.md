# Étude de faisabilité – Niveau d'eau du bassin à Alpes du Sud

Maison [lat], [lon] ; bassin [lat], [lon]. Statut : étude de faisabilité et sourcing (prix relevés le 2026-12-10).

Données : [`assets/terrain/ign.json`](assets/terrain/ign.json) (profil altimétrique IGN RGE ALTI), [`assets/terrain/open-meteo.json`](assets/terrain/open-meteo.json) (altitudes Open-Meteo), [`assets/terrain/pvgis.json`](assets/terrain/pvgis.json) (ensoleillement PVGIS), [`assets/terrain/ortho.jpg`](assets/terrain/ortho.jpg) (orthophoto IGN).

## 1. Distance et profil
209 m, cap 73° (ENE). Altitude IGN RGE ALTI : maison 709,7 m, bassin 736,5 m, soit +26,7 m (pente moyenne 7,3°). Open-meteo (maille ~90 m) : 718/738 m. Profil régulier avec un léger replat vers 126–150 m. Ligne de vue : avec des antennes à 2 m du sol, le terrain nu dépasse la droite de jusqu'à 3,7 m vers 105–190 m, donc la LOS est bloquée par le relief seul. Un mât d'environ 5–6 m à une extrémité ramènerait la droite au-dessus du terrain. La 1re zone de Fresnel à 868 MHz fait ~4,2 m de rayon au milieu, donc pas de dégagement complet ; LoRa tolère la diffraction. Occupation du sol (orthophoto IGN) : bande boisée dense ~80–100 m côté maison, puis prairie ou lande à arbres épars ; le bassin est en lisière d'un champ. Bilan de liaison (estimation) : perte en espace libre ~78 dB, forêt et diffraction +20–40 dB (hypothèse), à 14 dBm on reçoit ~−100 à −120 dBm ; sensibilité SX1262 ~−123 dBm (SF7) et −132 dBm (SF10), valeurs typiques de fiche technique. Marge correcte en SF9–10, à valider sur le terrain.

## 2. Radio
- LoRa point à point 868 MHz (SX1262) : oui en SF9–10, marge estimée 10–30 dB, très faible consommation, 2 cartes à ~27 €.
- LoRaWAN : faisable avec une passerelle perso ; couverture TTN/Helium non vérifiée.
- Meshtastic : même matériel, orienté messagerie, peu adapté au capteur vers HA, utile en secours.
- Wi-Fi directif ou ESP-NOW LR : peu probable (2,4 GHz, perte en espace libre 86 dB, feuillage, LOS nécessaire), Wi-Fi gourmand (80 mA et plus).
- Zigbee/Thread : non (10–30 m par saut en forêt, répéteurs sans électricité).
- 4G/LTE-M/NB-IoT : non vérifié au bassin. La commune a 2 antennes (Bouygues 4G, SFR 4G) selon Ariase ; 100 % des locaux couverts en 4G par au moins un opérateur selon l'Internaute.

Récepteur maison : ESPHome a un composant `sx126x` natif (on_packet). Une carte LoRa alimentée par un chargeur USB dédié relaie en Wi-Fi vers HA ; ne pas l'alimenter par le Raspberry Pi 3 (sous-tension). Duty cycle UE (ETSI, non revérifié) : 868,0–868,6 MHz 1 % et 25 mW ; 868,7–869,2 MHz 0,1 % ; 869,4–869,65 MHz 10 % et 500 mW. Un paquet de 12 octets en SF9 dure ~0,15 s, donc un envoi toutes les 5 min reste très loin de 1 %.

## 3. Capteurs
- A02YYUW DFRobot (ultrasons IP67 UART) : zone aveugle 3 cm, portée 3–450 cm, −15 à 60 °C, sans contact, 3,3–5 V, 8 mA en moyenne, 5 mA en veille donc à couper. Meilleur choix.
- JSN-SR04T/AJ-SR04M : zone aveugle ~20–25 cm (non vérifié), qualité variable, 5 V ~30 mA (non vérifié). Option la moins chère.
- Sonde de pression immergée 4-20 mA ou 0-5 V : ~±0,5 % de la pleine échelle, risque de gel de la membrane, algues et dérive ; souvent 9–24 V, sinon une variante 5 V / 0,5–4,5 V. Bonne si bassin profond hors gel.
- Radar 24/60 GHz : millimétrique, gourmand (12–24 V), surdimensionné, non sourcé.
- Flotteurs : seuils seulement, en complément.
- ToF laser : déconseillé sur l'eau.

## 4. Autonomie
(estimations, Heltec Stick Lite V3) : veille profonde 13–40 µA (certains montages restent à 0,9–2 mA) ; émission LoRa 187 mA à 21 dBm ; ~0,033 mAh par cycle. Toutes les 15 min : ~4,4 mAh/jour, soit une 18650 de 3400 mAh pendant ~2 ans en théorie, ~1 an avec marge. Toutes les 5 min : ~10,7 mAh/jour, soit 5–10 mois. PVGIS : 4,0 kWh/m²/jour en décembre à 60° plein sud, sans l'ombre des arbres ; un panneau de 1 W suffit s'il n'est pas sous couvert. Ne pas charger une cellule lithium sous 0 °C (probable en hiver à 736 m, hypothèse). Le CN3791 n'a peut-être pas de coupure thermique.

## 5. Produits (€ TTC livrés en France, relevés le 10 déc. 2026)
- Heltec Stick Lite V3 ESP32-S3+SX1262 863–928 MHz (RCmall), livraison gratuite du 18 au 24 déc. : 26,99 € pièce, https://fr.aliexpress.com/item/1005007201660898.html
- Même modèle (Heltec IOT Store) : 18,69 € + 4,04 € de port ; le titre cite aussi SX1276/PICO-D4, à vérifier. https://fr.aliexpress.com/item/1005005164155546.html
- A02YYUW, livraison gratuite du 15 au 19 déc. : 25,99 €, https://fr.aliexpress.com/item/4000312560051.html
- JSN-SR04T : 2,99 € (2,72 € dès 5 pièces), livraison gratuite dès 10 €. https://fr.aliexpress.com/item/1005006320348756.html
- Sonde de pression variante 0.5-4.5V/5V, 1 m : 46,59 € (prix par variante non confirmés), https://fr.aliexpress.com/item/1005005928682318.html
- Sonde 0-5 V 2 m : 39,19 €, https://fr.aliexpress.com/item/1005005848308192.html
- Panneau solaire 5 W 6 V : 9,99 €, https://fr.aliexpress.com/item/1005012370859022.html
- CN3791 MPPT 6 V : 3,19 €, https://fr.aliexpress.com/item/1005008744020414.html
- LiitoKala 18650 3400 mAh : 13,99 €, https://fr.aliexpress.com/item/1005010576713983.html
- LiFePO4 32700 6000 mAh : 9,99 €, livraison le 9 février, https://fr.aliexpress.com/item/1005011856456378.html
- Coffret IP65 150×110×70 avec 10 presse-étoupes (Pologne) : 19,96 €, https://fr.aliexpress.com/item/1005013725390382.html
- Antenne SMA 868 MHz 3,5 dBi : 2,99 € + 3,49 € de port, https://fr.aliexpress.com/item/1005006503951952.html
- Non vérifiés : pigtail u.FL vers SMA ~2,46 € (1005009812335103), ADS1115 2,13 € (1005006861698893), MT3608 1,00 € (1005006361814667), petit coffret ~1,58 € (1005012340982424).
- Amazon.fr bloqué, pas de comparaison.

## 6. Budget
A1 LoRa + JSN + solaire + 18650 ~115 € ; A2 avec A02YYUW ~138 € ; B sonde de pression 5 V ~162 € ; C sans solaire avec 2×18650 ~106 €.

## 7. Recommandation
LoRa P2P 868 MHz + A02YYUW (A2), antennes en hauteur ou mât ~5 m ; l'option C (sans solaire) suffit probablement plus d'un an à 15 min. Risques : LOS bloquée par le relief (essai terrain), charge lithium sous 0 °C, qualité des ultrasons bon marché, veille mal réglée, vendeurs Heltec, 4G/LoRaWAN non vérifiés, prix AliExpress variables.

## 8. Questions ouvertes
Profondeur, forme et matériau du bassin ; gel ; support de fixation ; ombre ; fréquence ; emplacement du récepteur et Wi-Fi ; précision ; alarmes à seuil.
