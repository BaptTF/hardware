# Multicapteur ESP32 par pièce (ESPHome + Home Assistant)

Fichiers : [`firmware/multicapteur.yaml`](firmware/multicapteur.yaml) (config ESPHome), [`firmware/secrets.yaml.example`](firmware/secrets.yaml.example) (valeurs **factices** : copier en `firmware/secrets.yaml` et remplacer), [`outils.md`](outils.md) (outillage, prix, atelier). Achats : [5. Achats](#5-achats--panier-aliexpress-du-multicapteur).
Validé avec ESPHome 2026.11.2 : `esphome config` OK (avec et sans PMS5003) ; `esphome compile` OK
(esp32dev, esp-idf, PMS5003 inclus : RAM statique 56,5 %, flash 67,8 % ; sans PMS5003 : 56,2 % / 67,7 %).
Non testé sur matériel réel : tas libre en fonctionnement (voir capteurs « Heap libre » du YAML).

## 1. Carte : ESP32-WROOM-32 DevKit V1 (38 broches)
- Compatible avec bluetooth_proxy actif + I2S (INMP441) + 2 UART + I2C + `sound_level` + `ld2410` sous **esp-idf**.
- Précision : la doc actuelle ne rend pas esp-idf *obligatoire* pour bluetooth_proxy, elle le *recommande* (moins de RAM qu'Arduino).
- Attention (doc ESPHome) : Bluetooth + composants audio « connus pour causer des problèmes / plantages » → surveiller `Heap libre` et l'uptime.
  Réduire : `connection_slots` (3 par défaut, ~1 Ko/slot), scan passif (déjà), pas de web_server.
- WROOM vs S3 : WROOM = moins cher, très testé en proxy BLE, assez de GPIO (I2C + 2 UART + I2S). S3 (N8R2/N16R8) = plus de RAM (PSRAM), mais plus cher,
  broches 35-37 réservées si PSRAM octal ; à prendre seulement si les plantages/tas bas apparaissent.
- Évite les broches de boot (0, 2, 5, 12, 15), flash (6-11) et entrées seules (34-39) pour les signaux sortants.

## 2. Capteurs : points d'attention
- **SCD41 plutôt que SCD40** : mêmes mesures, mais le SCD41 offre `low_power_periodic`/`single_shot` (moins d'auto-échauffement) et une plage CO2 plus large. Surcoût faible.
  ASC activée : suppose de l'air frais (~420 ppm) régulièrement ; sinon `automatic_self_calibration: false` + calibration forcée.
  Pression ambiante compensée depuis le BME280 (`ambient_pressure_compensation_source`).
- **Niveau sonore** : composant `sound_level` (rms/peak) → dBFS relatifs. `spl_offset: 120` (INMP441 : −26 dBFS @ 94 dB SPL) donne des dB SPL **approximatifs**,
  non pondérés A, plancher ≈ 33 dB (SNR 61 dBA). À calibrer avec un sonomètre. Lissage 30 s dans le YAML.
- **BME280** : beaucoup de modules « BME280 » bon marché sont des BMP280 (sans humidité). Vérifier l'ID de puce dans les logs (0x60 = BME280, 0x58 = BMP280).
- **PMS5003** (type ESPHome `PMSX003`) : 5 V, logique 3,3 V ; ≥ 120 s entre mesures + `tx_pin` pour couper le ventilateur (durée de vie du laser ≈ 8000 h). Connecteur 1,25 mm 8 broches : vérifier câble adaptateur inclus et repérer les broches par position (couleurs variables).
- **LD2410C** : UART 256000 bauds, 8N1, parité NONE. Bien prendre la variante **LD2410C** (pas 2,54 mm compatible Dupont, contrairement au LD2410B en 1,27 mm).
- **Découplage 3,3 V & I2C** : prévoir un condensateur 100–470 µF (≥ 6,3 V) sur 3V3/GND (pics simultanés Wi-Fi + SCD41 ~200 mA sur le régulateur AMS1117) et garder les fils I2C ≤ 15 cm (pull-up multiples en parallèle).

## 3. Câblage (DevKit V1)
| Module | Broche module | ESP32 | Tension |
|---|---|---|---|
| LD2410C | VCC | 5V (VIN) | 5 V |
| LD2410C | GND | GND | |
| LD2410C | TX → | GPIO16 (RX2) | logique 3,3 V |
| LD2410C | RX ← | GPIO17 (TX2) | logique 3,3 V |
| BME280 | VIN/GND | 3V3 / GND | 3,3 V |
| BME280 | SDA/SCL | GPIO21 / GPIO22 | I2C 0x76 (0x77 si SDO=3V3) |
| SCD41 | VIN/GND | 3V3 / GND | 3,3 V |
| SCD41 | SDA/SCL | GPIO21 / GPIO22 | I2C 0x62 |
| BH1750 (GY-302) | VCC/GND | 3V3 / GND | 3,3 V |
| BH1750 | SDA/SCL | GPIO21 / GPIO22 | I2C 0x23 (ADDR libre/GND) |
| INMP441 | VDD/GND | 3V3 / GND | 3,3 V |
| INMP441 | L/R | GND | canal gauche |
| INMP441 | WS / SCK / SD | GPIO25 / GPIO32 / GPIO33 | I2S |
| PMS5003 (option) | 1 VCC | 5V | 5 V |
| PMS5003 | 2 GND | GND | |
| PMS5003 | 4 RX ← | GPIO14 (TX) | 3,3 V |
| PMS5003 | 5 TX → | GPIO27 (RX) | 3,3 V |
| PMS5003 | 3 SET, 6 RESET | non connectés | pull-up internes |

```mermaid
flowchart LR
  USB[Chargeur USB 5V certifié] --> ESP[ESP32 DevKit V1]
  ESP -- 5V --> LD[LD2410C]
  ESP -- 5V --> PMS[PMS5003 option]
  ESP -- 3V3 --> I2C[BME280 / SCD41 / BH1750]
  ESP -- 3V3 --> MIC[INMP441]
  ESP -- GPIO21/22 I2C --> I2C
  ESP -- GPIO16/17 UART --> LD
  ESP -- GPIO27/14 UART --> PMS
  ESP -- GPIO25/32/33 I2S --> MIC
```
Placement : BME280 et SCD41 au bout de fils (≥ 5-10 cm), loin de l'ESP32, du LD2410C et du PMS5003 (chaleur) ; SCD41 et PMS5003 avec circulation d'air ;
BH1750 face à la lumière ; INMP441 trou de micro dégagé ; LD2410C face à la pièce, pas derrière du métal. I2C à 100 kHz, fils courts.

## 4. Alimentation
Chargeur USB 5 V certifié (CSA/UL) + câble. **Jamais de 120 V exposé.** Un module HLK-PM01 (3 W / 600 mA) n'est envisageable que bien encapsulé et monté par une personne compétente ; il est trop juste ici.
Estimation (valeurs de datasheet, non remesurées) : ESP32 WiFi+BLE ≈ 0,25 A (pointes plus hautes), LD2410C ≈ 0,08 A, PMS5003 ≈ 0,1 A, autres ≈ 0,02 A
→ ≈ 0,45-0,5 A à 5 V (≈ 2,5 W). Prendre un chargeur ≥ 1 A (2 A conseillé).
- Alimentation utilisée : **alimentation 5 V 2 A déjà possédée**.
- Câble : **USB-A → USB-C à acheter chez Dollarama** (câble data nécessaire pour le premier flash).

## 5. Achats : panier AliExpress du multicapteur
Prix au panier relevés le 2026-12-10, CAD, livraison Montréal, quantité 1 ligne par article, livraison gratuite.
Le prix « nouveau client » ne s'applique qu'à un article par panier, et AliExpress fait varier les prix affichés selon les rechargements.

| Article | Lien | Variante | Prix panier ($ CA) | Note |
|---|---|---|---:|---|
| ESP32-32D DevKitC | [1005007820190456](https://www.aliexpress.com/item/1005007820190456.html) | `32D Type-C` (à l'unité) | 7,05 $ | |
| BME280 3,3 V | [1005007046158154](https://www.aliexpress.com/item/1005007046158154.html) | `GY-BME280-3.3V` | 10,68 $ | la fiche mélange BME et BMP ; à réception, ID de puce 0x60 attendu (0x58 = BMP280) |
| HLK-LD2410C | [1005007198006311](https://www.aliexpress.com/item/1005007198006311.html) | `HLK-LD2410C` | 7,59 $ | boutique officielle Hi-Link |
| SCD41 module | [1005004251901089](https://www.aliexpress.com/item/1005004251901089.html) | `SCD41 module` | 27,38 $ | boutique Advanced Tech ; alternative : [1005004221881046](https://www.aliexpress.com/item/1005004221881046.html), 26,18 $, 4,9★ |
| INMP441 | [1005009706170677](https://www.aliexpress.com/item/1005009706170677.html) | à l'unité | 3,70 $ | |
| BH1750 GY-302 | [1005010446317363](https://www.aliexpress.com/item/1005010446317363.html) | à l'unité | 2,80 $ | |
| Breadboard 830 points | [1005007345339483](https://www.aliexpress.com/item/1005007345339483.html) | `1pc 830point` | 6,59 $ | |
| Kit 120 condensateurs | [32698239033](https://www.aliexpress.com/item/32698239033.html) | — | 5,79 $ | optionnel |
| Gaine thermorétractable 127 pcs | [1005008146302901](https://www.aliexpress.com/item/1005008146302901.html) | — | 4,44 $ | |
| Câbles Dupont 120 fils 20 cm | [1005011922899824](https://www.aliexpress.com/item/1005011922899824.html) | `20cm 3kinds 120pin` | 9,18 $ | |
| Pince coupante PLATO 170 | [1005004257411917](https://www.aliexpress.com/item/1005004257411917.html) | `1 PCS` | 4,99 $ | |
| Soudure 63/37 0,8 mm | [4000175878135](https://www.aliexpress.com/item/4000175878135.html) | `0.8mm` | 6,39 $ | non retenue, décochée (Fab Lab) |

Total estimé du panier : environ **66 $ CA** sans le BME280, environ **76 $ CA** avec, livraison gratuite (à confirmer au paiement).

Hors AliExpress :
- Alimentation 5 V 2 A déjà possédée ; câble USB-A → USB-C chez Dollarama (voir [4. Alimentation](#4-alimentation)).
- Soudure et outils : Fab Lab BAnQ (voir [`outils.md`](outils.md)).
- Pas d'achat d'outillage sur Amazon.ca pour l'instant : Pinecil, multimètre et chargeur non retenus.
- PMS5003 (option) : [32944660534](https://www.aliexpress.com/item/32944660534.html), ~20,58 $, **non vérifié**.
