# Niveau d'eau du bassin — Liaison LoRa solaire

Statut : `design` — NB-B, sonde immergée sur 4 AA, jetables (B, conseillé) ou rechargeables (R). NB-A à ultrasons en variante, solaire (A2) ou sur pack (C). [Tutoriel](https://hardware.bapttf.com/projets/niveau-bassin/) · [Station 3D](https://hardware.bapttf.com/projets/niveau-bassin/#montage) · [Carnet](https://hardware.bapttf.com/projets/niveau-bassin/#questions). Bassin relevé sur photos. Aucun essai de matériel à ce stade.

Intégration cible : Home Assistant local (Raspberry Pi 4 — coordonnées exactes, orthophoto, SSID Wi-Fi et fiche machine privée dans `BaptTF/infra-private`, `devices/niveau-bassin.md`).

Données terrain anonymisées : [`assets/bassin.json`](assets/bassin.json) (cotes du bassin et sol alentour, source du modèle 3D), [`assets/terrain/lidar.json`](assets/terrain/lidar.json) (sol et végétation entre maison et bassin, IGN LiDAR HD, hauteurs relatives), [`assets/terrain/ign.json`](assets/terrain/ign.json) (profil d’altitude IGN RGE ALTI sans coordonnées GPS), [`assets/terrain/open-meteo.json`](assets/terrain/open-meteo.json) (altitudes Open-Meteo), [`assets/terrain/pvgis.json`](assets/terrain/pvgis.json) et [`assets/terrain/pvgis-40.json`](assets/terrain/pvgis-40.json) (ensoleillement PVGIS-SARAH3, Alpes du Sud).

## 1. Terrain et bilan de liaison

| Paramètre | Valeur |
|---|---|
| Maison (récepteur) | 709,7 m (IGN RGE ALTI — coordonnées exactes dans `infra-private`) |
| Bassin (émetteur) | 736,5 m (IGN RGE ALTI — coordonnées exactes dans `infra-private`) |
| Distance / cap | 209 m, cap 73° (ENE), dénivelé +26,7 m (pente moyenne 7,3°) |
| Open-Meteo (~90 m) | 718 m → 738 m |
| Ligne de vue (LOS) | Butte à 110 m de la maison, 7,9 m au-dessus de la ligne avec antennes à 2 m (LiDAR HD ; RGE ALTI lisse cette butte). Pour la frôler, autre côté à 2 m : 15 m au bassin ou 18,5 m à la maison. Ce ne sont pas des consignes de pose. |
| 1re zone de Fresnel (868 MHz) | Rayon ~4,2 m au milieu — pas de dégagement complet, diffraction tolérée par LoRa |
| Occupation du sol | Depuis la maison : pré et quelques arbres, bois de chênes de 52 à 93 m (7 à 14 m de haut), talus raide, butte à 110 m, puis lande à genêts jusqu’au bassin |
| Bilan de liaison estimé | À 10 dBm : −68 dBm après 78 dB en espace libre, −89 dBm après 21 dB de diffraction sur la butte, avant antennes, câbles et feuillage. Une SX1262 en SF9 / 125 kHz décode jusque vers −129 dBm. Lien plausible, à confirmer sur place. |
| Relais de secours | Butte à 110 m, en vue des deux côtés hors végétation (coordonnées dans `infra-private`) |

### Bassin

Cotes tirées des photos par photogrammétrie, échelle calée sur le LiDAR HD, précision ≈ 2 %. Un scan 3D du site donne 5,97 × 3,76 m et un fond à 1,47 m sous l’arase : écart de 3 cm au plus en plan. Le scan a pu s’arrêter à la surface de l’eau : mesurer au mètre la profondeur du béton et le trop-plein avant étalonnage. [Vue 3D](https://hardware.bapttf.com/projets/niveau-bassin/#bassin).

| Élément | Relevé |
|---|---|
| Intérieur | 5,94 × 3,75 m, parois droites en béton de 25 cm, grand axe NE–SO |
| Profondeur | ≈ 1,50 m sous l’arase, fond en pente de 10 cm vers la chambre de vannes au SO |
| Trop-plein | Ø ≈ 7 cm, mur SO, bas du tube ≈ 61 cm sous l’arase |
| Eau utile | ≈ 90 cm sous le trop-plein, 20 m³. 1 cm ≈ 220 L |
| Arrivée | Ø ≈ 6,5 cm, mur NO contre l’angle ouest, axe à 57 cm sous l’arase, filet permanent |
| Prise d’eau | Ø ≈ 7 cm, mur SO à 63 cm de l’angle ouest, sort à 99 cm sous l’arase et plonge jusqu’au fond |
| Clôture | Grillage de 1,20 m à maille de 55 mm, poteaux cornières de 40 mm hauts de 1,41 m scellés dans l’arase |
| Soleil | ≈ 94 % du direct de décembre au poteau NO du milieu, 2 m au-dessus de l’arase, ombre avant 10 h. 60 % côté SE à 1,5 m (LiDAR de juillet 2021, végétation supposée opaque) |
| Hiver | Bassin vidangé, vanne ouverte, pour que la glace n’abîme pas le béton. Il reste ≈ 11 cm d’eau, encore liquide fin décembre alors que le sentier gelait à l’ombre |

### Pose · sonde immergée (NB-B)

| Élément | Choix |
|---|---|
| Support | Poteau du mur SO, côté chambre de vannes, entre la prise d’eau et le trop-plein. Vérifier qu’il ne bouge pas |
| Sonde | Ø 28 × 105 mm, passe dans une maille. Suspendue contre le mur, membrane à 26 cm du fond, soit 15 cm au-dessus de l’eau qui reste l’hiver |
| Niveau mesuré | De 26 à 95 cm au-dessus du fond. Plus bas, Home Assistant affiche « Eau sous la sonde » |
| Câble | Gaine Ø 7 mm avec tube d’air : serre-câble inox sans écraser, gaine fendue sur l’arête du mur, boucle anti-goutte, surplus lové sous le coffret |
| Coffret | En haut du même poteau, entrées en bas, pare-soleil, antenne au-dessus du grillage. Tube d’air arrêté dans le coffret près du dessiccant, bouchon respirant M12 |
| Énergie | 4 piles AA dans le coffret, changées au printemps et à l’automne. Ni panneau ni mât |

### Pose · ultrasons (NB-A)

| Élément | Choix |
|---|---|
| Support | Poteau de clôture du milieu, mur NO, côté talus. Vérifier qu’il ne bouge pas |
| Potence | Tube carré de 20 mm × 1,20 m, à travers une maille, 13 cm au-dessus de l’arase, hauban vers le poteau |
| Sonde | Vissée sous le tube et dans son axe (84,6 × 29,6 × 18,5 mm, vis à 72,6 mm d’entraxe), face à 10 cm au-dessus de l’arase et 95 cm de la paroi |
| Cotes attendues | Fond ≈ 1 610 mm, trop-plein ≈ 710 mm depuis la face. À mesurer, ne pas saisir telles quelles |
| Faisceau | 60° nominaux, soit 93 cm de rayon à vide : frôle la paroi, loin des tuyaux |
| Câble de sonde | 30 cm d’origine, rallonge 4 conducteurs ≈ 2 m avec raccord étanche |
| Panneau | Tube Ø 42 mm × 1,85 m contre le même poteau, BK102 plein sud au-dessus du grillage |
| À prévoir | Tailler le jeune chêne contre le poteau, pare-soleil sur le coffret |

## 2. Comparatif radio

| Option | Verdict | Notes |
|---|---|---|
| **LoRa P2P 868 MHz (SX1262)** | **Recommandé** | Essais SF9–10, ~27 €/carte. Composant ESPHome `sx126x` natif (`on_packet`) |
| LoRaWAN | Possible | Nécessite une passerelle locale ; couverture TTN/Helium non vérifiée |
| Meshtastic | Secours | Même matériel, orienté messagerie plutôt que télémétrie HA |
| Wi-Fi directif / ESP-NOW LR | Non | 2,4 GHz, perte espace libre 86 dB + feuillage + LOS nécessaire ; Wi-Fi gourmand (≥ 80 mA) |
| Zigbee / Thread | Non | 10–30 m par saut en forêt, pas d'alimentation pour répéteurs |
| 4G / LTE-M / NB-IoT | Non vérifié | 2 antennes sur la commune (Bouygues, SFR 4G), couverture au bassin non testée, coût SIM |

Récepteur maison : carte LoRa ESPHome alimentée par un chargeur USB 5 V dédié (ne pas l'alimenter sur un port USB du Raspberry Pi 4 Home Assistant pour éviter les chutes de tension et pouvoir placer le récepteur au meilleur endroit côté ENE, relié au Wi-Fi local).

Duty cycle UE (ETSI, à vérifier selon sous-bande retenue) : `868,0–868,6 MHz` 1 % / 25 mW (14 dBm) ; `868,7–869,2 MHz` 0,1 % ; `869,4–869,65 MHz` 10 % / 500 mW. Un paquet de 12 octets en SF9 dure ~0,15 s : un envoi toutes les 5–15 min reste très loin de 1 %.

## 3. Comparatif capteurs

| Capteur | Portée / Zone aveugle | Alim / Conso | Verdict | Notes |
|---|---|---|---|---|
| **Sonde immergée 4–20 mA, plage 0–2 m ([QDY30A](https://fr.aliexpress.com/item/1005005848308192.html))** | 0–2 m d’eau au-dessus de la membrane | 12–36 V, alimentée 2 s par mesure | **Recommandé** | Ni potence, ni écho. 0,2 ou 0,5 % PE ; le vendeur annonce une dérive jusqu’à ±2 % PE, soit 4 cm : régler le zéro chaque hiver. Détruite si elle est prise dans la glace |
| A02YYUW DFRobot (ultrasons IP67 UART) | 3–450 cm / 3 cm | 3,3–5 V, 8 mA actif, 5 mA veille (commutable via `Vext` GPIO36 de la Heltec V3) | Variante | Sans contact avec l’eau, −15 à 60 °C, IP67. Demande une potence et un faisceau dégagé |
| JSN-SR04T / AJ-SR04M | ~20–25 cm zone aveugle | 5 V, ~30 mA (non vérifié) | Économique | Qualité variable selon lots |
| Radar 24/60 GHz | — | 12–24 V | Non | Gourmand, surdimensionné |
| Flotteurs | Seuils uniquement | Passif | Complément | Alarme niveau bas/haut |
| ToF laser | — | 3,3 V | Non | Déconseillé sur surface d'eau |

## 4. Autonomie et énergie

**A2, solaire** : [PVGIS-SARAH3 à 40° sud](assets/terrain/pvgis-40.json), inclinaison du [BK102](https://voltaicsystems.com/BK102/) : 3,55 kWh/m²/j en décembre hors ombre locale. L’étude initiale à 60° donne 4,0 ; ne pas confondre.

- [Simulation d’hiver](https://hardware.bapttf.com/projets/niveau-bassin/#comparatifs) : besoin en Wh/j = Wh mesurés sur 24 h au 5 V / 0,85 + 24 × 0,026 ([veille V50](https://docs.voltaicsystems.com/usb-battery-packs/), à confirmer sur le kit). Réserve = 48 Wh × 65 %. Apport quotidien théorique = 5 W × 3,55 h × fraction reçue après ombrage × 50 % de rendement supposé, nul en cas de blocage.
- Exemple non mesuré : 0,30 Wh/j au 5 V → 0,98 Wh/j sur batterie, 31 jours entiers sans recharge à partir du plein. À 25 % d’ensoleillement résiduel et 14 jours bloqués, bilan théorique de décembre +7,43 Wh avant écrêtage. Ni garantie annuelle ni simulation de la météo réelle.

**B, sur 4 AA** : 0,105 mAh par mesure (estimé), une toutes les 30 min, plus 24 × veille. À 40 µA de veille : ≈ 6 mAh/j, soit ≈ 270 jours avec 2 500 mAh et 35 % de réserve. Pour six mois, viser moins de 160 µA. La fiche Heltec annonce < 10 µA, des utilisateurs ont mesuré de 38 à 870 µA : mesurer avant tout autre achat. AA lithium 1,5 V possibles si le coffret gèle souvent, à changer à date fixe car leur tension chute d’un coup

**R, sur 4 AA NiMH** : même carte et même coupleur, deux jeux en rotation rechargés à la maison. Avec 2 000 mAh restants après six mois et 35 % de réserve : ≈ 216 jours à 40 µA, veille à garder sous 86 µA. Mettre `piles_mv` à 4200

**C uniquement, sur JP1** : 40 µA au repos et 0,033 mAh/cycle. Mesurer le montage complet : la [fiche Heltec](https://heltec.org/project/wireless-stick-lite-v2) indique jusqu’à 800 µA en veille ; à ce courant, 6 800 mAh avec 35 % de réserve à 15 min donnent ≈ 198 jours. Pour un an, viser moins de 373 µA avec les mêmes hypothèses, hors froid et vieillissement.

| Cadence d'envoi | Conso estimée | Autonomie sur 1×18650 (3400 mAh) |
|---|---|---|
| Toutes les 15 min | 4,13 mAh/j | 535 jours avec 35 % de réserve |
| Toutes les 5 min | 10,46 mAh/j | 211 jours avec 35 % de réserve |

La variante A1 avec CN3791 seul est une comparaison, pas un plan de pose : aucune coupure de charge à froid garantie.

## 5. Approvisionnement

### Montréal · A2, prix indicatifs avant taxes

| Pièce | Prix | Vérification |
|---|---|---|
| [2 Heltec IOT Store](https://www.aliexpress.com/item/1005005164155546.html) et [sonde DFRobot](https://www.aliexpress.com/item/4000312560051.html) | 49,16 + 10,47 de port et 30,70 $ CA | `863-928 V3`, A02YYUW. Antenne et adaptateur illustrés, étanchéité non établie. |
| [Coffret noir 150 × 110 × 70](https://www.aliexpress.com/item/1005013520647831.html) | 5,19 + 17,45 de port = 22,64 $ CA | Fond utile et plage des presse-étoupes à mesurer. |
| Alternative : [Addison PUREVOLT 11-34, 091028](https://addison-electronique.com/fr/boitier-en-plastique-abs-etanche-180-x-125-x-66-mm-ivoire.html) et [REDLINK 929323](https://addison-electronique.com/fr/presse-etoupe-en-nylon-pour-cables-de-3-a-6-5-mm-ip68-paquet-de-4-1.html) | 10,99 + 5,99 = 16,98 $ CA en retrait | Ivoire 180 × 125 × 66, intérieur annoncé 170 × 114 × 57 mm. Lot de 4 pour gaines de 3 à 6,5 mm, trop petits pour la sonde immergée (7 mm, PG9). |
| [ABRA Montréal](https://abra-electronics.com/montreal-store.html) : [PG7 à l’unité](https://abra-electronics.com/wire-cable-accessories/power-cords-plugs/cg-pg7-b-pg7-ip68-waterproof-nylon-plastic-cable-gland-connector.html) et [1 kΩ ¼ W](https://abra-electronics.com/passive-components/resistors/1-4-watt-carbon-film-5/r1-4-1k-1-4-watt-1k-ohm-resistor-r1-4-1k.html) | 1,09 $ US/pièce et 0,07 $ US/pièce (min. 10 résistances) | Gaines de 3,5 à 6 mm. Prix locaux en CAD à confirmer. |
| [J3 Phoenix 1715747](https://www.digikey.ca/en/products/detail/phoenix-contact/1715747/260633), [C1 SR215C104KAR](https://www.digikey.ca/en/products/detail/kyocera-avx/SR215C104KAR/936830) | 3,43 et 1,11 $ CA hors port | Grouper la commande. Pas de remplacement sans confirmer empreinte, hauteur et diélectrique. |

### France · Comparatif en euros TTC et kit AxON en dollars US

| Pièce | Lien | Prix indicatif | Statut / Notes |
|---|---|---|---|
| Heltec Stick Lite V3 (ESP32-S3 + SX1262, 863–928 MHz, RCmall) | https://fr.aliexpress.com/item/1005007201660898.html | 26,99 € / pc (×2) | Vérifié (livraison gratuite) |
| Heltec Stick Lite V3 (Heltec IOT Store, alternative) | https://fr.aliexpress.com/item/1005005164155546.html | 18,69 € + 4,04 € port | Vérifier variante SX1262 (titre cite aussi SX1276/PICO-D4) |
| DFRobot A02YYUW (ultrasons IP67 UART) | https://fr.aliexpress.com/item/4000312560051.html | 25,99 € | Vérifié |
| JSN-SR04T (ultrasons éco) | https://fr.aliexpress.com/item/1005006320348756.html | 2,99 € | Vérifié (port gratuit dès 10 €) |
| Sonde immergée QDY30A, `4-20mA output`, `2m range 5m cable` | https://fr.aliexpress.com/item/1005005848308192.html | 39,19 € | B. Prix d’une autre variante de l’annonce, à confirmer |
| AxON K-P105-V50, câble W265 | https://voltaicsystems.com/5-watt-axon/ | 147 $ US | A2, vérifier [livraison en France](https://voltaicsystems.com/shipping/), TVA et stock |
| Panneau solaire 5 W 6 V | https://fr.aliexpress.com/item/1005012370859022.html | 9,99 € | A1 uniquement |
| Chargeur MPPT CN3791 6 V | https://fr.aliexpress.com/item/1005008744020414.html | 3,19 € | Vérifié (pas de coupure < 0 °C) |
| Accu LiitoKala 18650 3400 mAh | https://fr.aliexpress.com/item/1005010576713983.html | 13,99 € | Vérifié |
| Accu LiFePO4 32700 6000 mAh | https://fr.aliexpress.com/item/1005011856456378.html | 9,99 € | Alternative (délai plus long) |
| Coffret IP65 150×110×70 + 10 presse-étoupes | https://fr.aliexpress.com/item/1005013725390382.html | 19,96 € | Vérifié (entrepôt Pologne) |
| Antenne SMA 868 MHz 3,5 dBi | https://fr.aliexpress.com/item/1005006503951952.html | 2,99 € + 3,49 € port (×2) | Vérifié |
| Pigtail u.FL vers SMA | https://fr.aliexpress.com/item/1005009812335103.html | ~2,46 € | Non vérifié |
| Module ADS1115 (carte NB-B) | https://fr.aliexpress.com/item/1005006861698893.html | ~2,13 € | Non vérifié |
| Boost MT3608 (si besoin 5 V) | https://fr.aliexpress.com/item/1005006361814667.html | ~1,00 € | Non vérifié |
| Petit coffret récepteur | https://fr.aliexpress.com/item/1005012340982424.html | ~1,58 € | Non vérifié |

## 6. Scénarios de budget

| Scénario | Architecture | Budget BOM (RCmall) |
|---|---|---|
| **B (conseillé)** | LoRa P2P + sonde immergée 4–20 mA + NB-B + 4 piles AA | 131,23 € hors piles, composants NB-B, accessoires, frais et PCB |
| **R (variante)** | Comme B, avec 8 AA NiMH 2 450 mAh et leur chargeur | 150,20 € hors composants NB-B, accessoires, frais et PCB |
| **A2 (variante)** | LoRa P2P + A02YYUW + AxON 5 W / 48 Wh | 115,90 € + 147 $ US hors accessoires, frais et PCB |
| **A1** | LoRa P2P + JSN-SR04T + boost 5 V + solaire + 18650 | ~121 € |
| **C (alternative)** | LoRa P2P + A02YYUW sans solaire | 115,90 € hors pack protégé, chargeurs, fixations et PCB |

Quantités, connecteurs et accessoires à chiffrer : [nomenclature NB-B](hardware/NB-B.csv) et [nomenclature NB-A](hardware/NB-A.csv). Pour C, ne pas acheter le lot de cellules nues. Prévoir un pack 1S2P assemblé et protégé, jamais 2S, son chargeur 1S compatible, un chargeur USB 5 V dédié au récepteur et du dessiccant.

Architecture : [émetteur PlatformIO/RadioLib](firmware/src/main.cpp) sans Wi-Fi et [récepteur ESPHome](firmware/maison.yaml) via le [composant sx126x](https://esphome.io/components/sx126x/).

## 7. Recommandation et risques

- **Choix retenu** : LoRa P2P 868 MHz (SX1262), **sonde immergée 4–20 mA** sur piles AA (B). Peu d’entretien, pannes identifiables à distance. A02YYUW en variante. Essai radio avant tout autre achat.
- **Risques** : LOS bloquée par le relief (test radio terrain indispensable avant installation définitive), sonde immergée détruite par la glace si le bassin reste plein par grand froid, humidité dans son tube d’air, charge lithium sous 0 °C si solaire, qualité inégale des ultrasons premier prix, courant de fuite en deep sleep, variantes vendeurs Heltec, prix AliExpress variables.

## 8. Questions ouvertes avant prototypage

- Profondeur exacte sous la sonde et hauteur du trop-plein, au mètre
- Eau restante vanne ouverte, tout l’hiver (≈ 11 cm sur les photos de décembre)
- Tenue du poteau choisi : SO pour la sonde immergée, NO du milieu pour les ultrasons
- Ensoleillement réel au-dessus de ce poteau en décembre
- Fréquence de mesure souhaitée (5 min / 15 min / 30 min) et précision attendue
- Emplacement du récepteur maison (fenêtre/combles côté ENE, portée Wi-Fi locale, prise 5 V)
- Seuils d'alarme souhaités dans Home Assistant (niveau bas / débordement)

## 9. Protocole d’essai à valider

[Guide illustré et carnet local](https://hardware.bapttf.com/projets/niveau-bassin/). Vérifier la révision, en particulier les contacts et la polarité de la batterie, avant alimentation.

| Étape | Contrôle |
|---|---|
| Relevé | Sonde immergée : hauteurs de la membrane et du trop-plein depuis le fond. Ultrasons : depuis la face du capteur, mesurer la distance au fond et au trop-plein sur la même verticale ; comparer à une règle. Hauteur en cm = distance au fond en cm − lecture en mm / 10. |
| Radio | Fixer les antennes avant alimentation. Comparer SF9 puis SF10 à paramètres identiques sur les deux cartes. Noter hauteur, messages envoyés/reçus, RSSI et SNR ; répéter après pluie. |
| Boucle 4–20 mA | Sur USB, piles retirées : ≈ 4 mA dans l’air, 6,4 mA sous 30 cm d’eau, 8,8 mA sous 60 cm. Fil débranché : « Câble coupé ». |
| Émetteur à ultrasons | Vérifier la sortie Vext (distincte du GPIO de commande), GND, TX capteur vers RX UART et mode du capteur sur les fiches des cartes reçues. Tester trois distances sur USB seul ; transmettre la médiane de trois lectures valides, tension, compteur et CRC8. |
| Veille | B : multimètre en µA en série sur un fil des piles, ponté pendant le réveil. A2 : compteur USB sur 24 h puis mesure sur le 5 V du kit. C : ampèremètre en série sur le positif, calibre supportant les pointes. Toujours débrancher avant changement de calibre. |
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
6. A2 : voir §12, `pio run -e solaire -t upload`. C uniquement : `pio run -e bassin -t upload`, retirer l’USB, vérifier au multimètre la polarité JP1 (2 contacts 1,25 mm à confirmer) puis brancher le pack seul. Veille 900 s après émission. En C, GPIO37 bas active le pont 390 kΩ / 100 kΩ sur GPIO1, tension estimée = mesure ADC × 4,9. Comparer au multimètre.
7. [Étalonnage](https://hardware.bapttf.com/projets/niveau-bassin/#firmware) : saisir `fond_mm` et `plein_mm` depuis la même face, `bas_cm` et `haut_cm` au-dessus du fond, remplacer `maison.yaml`, refaire `esphome run maison.yaml` via OTA. Garder 30 < plein < fond ≤ 4 500 mm. Hauteur désactivée avec les valeurs initiales nulles et en modes radio/banc.
8. Home Assistant → Paramètres → Appareils et services → ESPHome : ajouter `bassin-maison.local` ou son IP et la clé API. Copier `alerte.yaml` dans `config/blueprints/automation/bassin/`, recharger les automatisations, créer une instance par défaut avec actions d’alerte et de retour. Tester en retirant la sonde hors tension (profil banc), puis couper l’émetteur avec `silence: 3min` temporaire. Remettre `3h` en production. Les seuils gardent le dernier état mesuré ; vérifier aussi silence et défaut sonde. Confirmer au moins 24 h en place et après pluie.

Trame 12 octets big-endian : `NB`, version/mode 0x11–15 (radio, banc, bassin, solaire, pression), session 16 bits, compteur 16 bits, mesure (mm, ou µA en mode pression), mV, CRC8 poly 0x07 init 0. Valeur absente 0xFFFF. Les doublons et anciens compteurs d’une même session ne relancent pas le délai. LoRa sans authentification : suivi indicatif, pas d’asservissement. Test local : `g++ -std=c++17 test.cpp -o /tmp/nb-test && /tmp/nb-test`.

### NB-B · Sonde immergée

| Borne | Fil | Rôle |
|---|---|---|
| J3 +24V | Sonde, positif | 24 V pendant la mesure, coupé le reste du temps |
| J3 RET | Sonde, négatif | Retour 4–20 mA, lu sur R1 (100 Ω) |
| J3 BLD | Blindage | Masse, côté coffret seulement |
| J4 A+ / A− | Coupleur de 4 AA, rouge / noir | Environ 6 V, jamais plus de 4 piles en série (U3 : 8 V max) |
| J4 B+ / B− | Second coupleur | Facultatif, double la durée |

GPIO33 = SCL, GPIO34 = SDA, GPIO2 = tension des piles (pont 1 MΩ / 470 kΩ, après D3). U3 fournit 3,3 V à la broche 3V3 de la Heltec. Ve commande K1, qui coupe le convertisseur U1 entre deux mesures. R6 limite un court-circuit du câble à ≈ 36 mA. **Une seule source à la fois : retirer les piles avant l’USB, laisser JP1 vide.**

1. Étapes 1 à 4 ci-dessus inchangées : récepteur d’abord, puis essai radio.
2. USB seul, piles retirées et JP1 vide : `pio run -e pression-banc -t upload`. ≈ 4 000 µA dans l’air, `uA=0` si le câble est coupé, `uA=65535` si l’ADS1115 ne répond pas.
3. Deux points dans l’eau : 30 cm → 6,4 mA, 60 cm → 8,8 mA. Écart constant : régler le zéro. Écart qui grandit : mauvaise plage.
4. Sur site : `pio run -e pression -t upload`, retirer l’USB, puis mettre les piles. Une mesure toutes les 30 min.
5. Dans `maison.yaml` : `sonde_cm` et `trop_plein_cm` depuis le fond, `bas_cm` au-dessus de la membrane, `haut_cm` sous le trop-plein, `hiver_cm` pour l’alerte de remplissage. Niveau désactivé tant que `sonde_cm` vaut 0.

| Quand | À faire |
|---|---|
| Automne : vanne ouverte | Piles neuves. Activer **Hivernage** : l’alerte de niveau bas se tait, « Se remplit en hivernage » s’arme à `hiver_cm` |
| Sonde au sec depuis quelques heures | **Régler le zéro de la sonde**, une fois par hiver. Refusé hors hivernage ou hors de 3,7 à 4,3 mA |
| Printemps : remise en eau | Désactiver **Hivernage**, changer les piles et le dessiccant, rincer la membrane sans la toucher, comparer au mètre |

| Diagnostic sonde | Sens |
|---|---|
| Convertisseur muet | ADS1115 sans réponse |
| Câble coupé / Court-circuit | Moins de 3,6 mA / plus de 21 mA |
| Zéro décalé | Plus de 0,1 mA sous le zéro réglé |
| Eau sous la sonde | Moins de 1,5 cm d’eau au-dessus de la membrane |

Après un plantage, un blocage de 30 s ou une chute de tension, la carte dort une période avant de réessayer. « Piles à changer » s’active sous `piles_mv` (4500 pour des alcalines, 4200 pour des AA NiMH) et se coupe 0,2 V plus haut.

## 11. Fabrication optionnelle

- NB-B : [projet KiCad](hardware/NB-B.kicad_pro), [gabarit et schéma](https://hardware.bapttf.com/projets/niveau-bassin/#fabrication). Même contour, mêmes trous et même platine que NB-A. Vérifier l’ordre des broches du module ADS1115 : V, G, SCL, SDA, ADDR, ALRT, A0 à A3. Souder les résistances, D1 (P4KE33A) et D2 (P4KE6.8A), K1, U3, D3 et D4, les condensateurs, les supports et borniers, puis U1 et U2. Avant d’insérer la Heltec, vérifier 3,3 V entre J2.2 et J2.3 piles en place.
- [Projet KiCad](hardware/NB-A.kicad_pro) et [gabarit](https://hardware.bapttf.com/projets/niveau-bassin/#fabrication) à 100 %, sans ajustement. Mesurer 70 × 64 mm, 48,26 mm entre 1 et 20, entraxe supposé 20,32 mm, dégagement de la fiche sous le module. Relire les 7 couches et 2 perçages dans GerbView. Après validation seulement, PCB nu FR-4 1,6 mm, deux couches 1 oz, sans assemblage.
- Souder R1 puis C1, aligner J1/J2 avec la Heltec non alimentée, pointer les extrémités et retirer la carte avant de finir. Souder le bornier entrées vers le bas. Vérifier continuité des rails et absence de court-circuit ; environ 1 kΩ entre J3.4 et J2.9. Monter un exemplaire et refaire les essais.

### Coffret à préparer à Montréal

1. [Vue éclatée](https://hardware.bapttf.com/projets/niveau-bassin/#eclate-ivoire) · Présenter un gabarit de 128 × 90 mm dans le coffret reçu. Relever les plots, nervures et dégagements avant d’adapter la [platine](enclosure/platine.scad). PETG à plat, buse 0,4 mm, 4 périmètres, couches 0,2 mm. Essayer l’avant-trou Ø 2,5 mm et les vis 3 × 6 mm sur chute. Ne pas traverser le fond. Les rendus ne sont pas des plans de perçage.
2. Coffret vide, couvercle face à soi : réserver deux entrées en bas (W265 à gauche, sonde à droite). Mesurer chaque gaine et le passage des fiches ; si nécessaire utiliser un presse-étoupe divisible. Percer selon les fiches des raccords reçus, ébavurer, serrer sur la gaine.
3. [Coupe de la traversée](https://hardware.bapttf.com/projets/niveau-bassin/#antenne) · Sur une surface plane en partie haute, hors du joint de couvercle, monter le coaxial 50 Ω U.FL vers SMA femelle étanche. Vérifier épaisseur admissible, diamètre, côté du joint, rondelle et couple sur le plan fabricant. Empêcher la rotation du coaxial. Visser une antenne extérieure 868 MHz SMA mâle compatible, pas RP-SMA.
4. Avant l’électronique, fermer avec gaines et antenne montées, papier absorbant à l’intérieur. Tester aux projections, inspecter le couvercle et les trois passages, corriger puis sécher. L’indice IP65 d’origine n’est pas garanti après modification.
5. Fixer la platine sur les plots internes, NB-A à droite, jonctions du W265 à gauche (voir §12). Hors tension, raccorder J3, clipser sur E2 LoRa en vérifiant le marquage et retenir le coaxial sans pli ni traction. Ajouter le dessiccant et fermer sans pincer de fils. C uniquement : un seul presse-étoupe, immobiliser le pack sans écrasement avec jeu sous les sangles.
6. NB-B : presse-étoupe PG9 pour la gaine de 7 mm de la sonde, bouchon respirant M12 à droite. Coupleur de 4 AA sanglé à gauche, dessiccant en bas. Pas d’entrée W265.

### Régénération des fichiers

Le bassin, la clôture et le sol du modèle 3D viennent de `assets/bassin.json` (mètres, z = 0 sur l’arase). La scène du bassin est au 1:20, coffret et kit solaire compris.

Depuis la racine : `python projects/niveau-bassin/hardware/export.py` avec KiCad 10 et ses bibliothèques, OpenSCAD 2021.01. Vérifie ERC, DRC, parité et réseaux des deux cartes, publie les PDF, CSV et ZIP du site. Pour les rendus Blender 5.1, depuis `projects/niveau-bassin/` avec `$work` temporaire vide et `NB_FONT` facultatif (Liberation Sans Bold) :

```bash
for board in NB-A:board NB-B:boardB; do
  kicad-cli pcb export glb --no-components --include-tracks --include-pads --include-zones --include-silkscreen --include-soldermask --user-origin 125x97mm -f -o "$work/raw.glb" "hardware/${board%%:*}.kicad_pcb"
  gltfpack -i "$work/raw.glb" -o "$work/${board##*:}.glb" -noq
done
openscad -o "$work/platine.stl" enclosure/platine.scad
for mode in glb all; do blender -b --python-exit-code 1 -P enclosure/render.py -- "$work" "$mode"; done
gltfpack -i "$work/station.glb" -o ../../site/static/bassin/station.glb -kn -cc -ce ext -vp 16
# Bassin réel : scan et photos dans infra-private (photos : release niveau-bassin-raw), Python avec numpy, scipy, pillow et opencv
python enclosure/scan.py "$infra_private/devices/assets/niveau-bassin-scan-obj.zip" "$photos/niveau-bassin-photos.zip" ../../site/static/bassin
for mode in ouvert carte pcb eclate ferme bassin pose maison solaire alimentation platine antenne sonde eclate-ivoire ferme-ivoire alimentation-ivoire platine-ivoire coffret-b carte-b immergee hivernage station-b; do magick "$work/$mode.png" -strip -quality 92 "../../site/static/bassin/$mode.webp"; done
```

## 12. A2 · Recharge solaire au bassin

[Spécifications AxON](https://docs.voltaicsystems.com/axon/) · [Installation](https://docs.voltaicsystems.com/axon/installation/) · [W265](https://voltaicsystems.com/w265). P105 + batterie extérieure V50 sous panneau, sortie régulée M8 5 V / 2 A. Charge limitée à 0–45 °C, sortie −15–60 °C. Jamais de panneau nu sur la carte, de kit CORE 12 V, de deuxième pack ou d’USB simultané.

1. Reflasher d’abord le récepteur avec `maison.yaml` et `pond.h` compatibles 0x14. Débrancher **tout** le faisceau solaire (signal compris) avant chaque flash USB. Profil `solaire` : hauteur active une fois étalonnée, tension inconnue, pas d’alerte batterie. Mesurer sur USB avec compteur Wh sensible pendant 24 h.
2. À Montréal, câble W265 débranché, JP1 vide. Retirer la Heltec. Souder le raccord débrochable sous les pastilles libres NB-A J2.1 (5 V) et J2.3 (GND), soit **Heltec J3.1 et J3.3**, jamais J2.2 du PCB (3,3 V). Vérifier continuité, isolation et absence de pont ; ces fils ne figurent pas dans le schéma du PCB nu.
3. Isoler blanc et jaune séparément. Vérifier au multimètre le câblage jusqu’au M8 et la polarité : rouge vers 5 V, noir vers GND. Pour tester sans l’AxON, utiliser une source régulée 5 V compatible avec le brochage M8 vérifié, sans USB, antenne en place. Vérifier la tension à l’entrée de la carte (4,7–6 V) avant fermeture. Ne pas émettre en EU868 à Montréal.
4. Option `pio run -e solaire-mesure -t upload` : vérifier [la sortie analogique](https://docs.voltaicsystems.com/axon/monitoring/) et le [rapport ½](https://blog.voltaicsystems.com/updated-usb-c-pd-and-always-on-for-v25-v50-v75-batteries/) de la révision reçue. Seulement si confirmé au multimètre (jaune/noir ≈ 1,6–2,1 V), hors tension : jaune via 10 kΩ vers GPIO4 (Heltec J3.20 / NB-A J2.20), 100 nF entre GPIO4 et GND près de la carte, blanc isolé. Comparer la télémétrie au double de la mesure avant alerte. Ne pas déduire le pourcentage en charge.
5. En France, sans rouvrir le coffret : suivre la [pose immergée](#pose--sonde-immergée-nb-b) ou la [pose ultrasons](#pose--ultrasons-nb-a). Coffret au poteau, entrées en bas, sous pare-soleil. A02YYUW sur ses oreilles, face horizontale vers l’eau, dégagement à vérifier au niveau bas. Kit AxON préassemblé sur le tube, BK102 à 40° de l’horizontale, deux colliers ou étriers adaptés. Câble 1,5 m sans traction, boucle anti-goutte et attaches UV. Vérifier la référence de sortie 5 V, brancher le M8 puis allumer la V50.
6. Vérifier niveau à la règle, réception, nuit complète et reprise après coupure. Surveiller 7 jours puis en hiver. Contrôler neige, ombres, condensation, gel et cohérence de l’écho. En secours C, débrancher intégralement l’AxON et reprendre le profil `bassin`.
