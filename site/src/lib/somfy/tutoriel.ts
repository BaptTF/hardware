import { bilingual } from '../i18n';
import type { AssemblyStep } from '../data/projects';
import { FIRMWARE } from './installation';

export const FLASH = `esptool --port /dev/ttyUSB0 flash-id
esptool --port /dev/ttyUSB0 --baud 460800 write-flash --erase-all 0x0 ${FIRMWARE.fichier}`;

export const ETAPES = bilingual<AssemblyStep[]>(t => [
	{
		id: 'somfy-adaptateur', number: 1, phase: t('Sur l’établi', 'On the bench'), label: t('Adaptateur USB', 'USB adapter'), duration: '≈ 5 min',
		title: t('Préparer l’adaptateur USB-série', 'Prepare the USB-to-serial adapter'),
		summary: t(
			'La WT32-ETH01 n’a pas de prise USB. Le CH340G sert d’abord à écrire le firmware, puis à alimenter la carte.',
			'The WT32-ETH01 has no USB port. Use the CH340G to flash the firmware first, then to power the board.'
		),
		needs: [t('CH340G à cavalier S1', 'CH340G with S1 jumper'), t('WT32-ETH01 et fils Dupont', 'WT32-ETH01 and Dupont jumpers'), t('Multimètre réglé sur tension continue', 'Multimeter set to DC voltage')],
		details: [
			t(
				'Vérifie que tes volets sont **Somfy RTS**, pas io-homecontrol. Teste chaque télécommande avant de commencer.',
				'Confirm that your shutters use **Somfy RTS**, not io-homecontrol. Test each remote before you start.'
			),
			t(
				'USB débranché, repère le cavalier **S1** près de la puce du CH340G. Place-le sur `3V3` pour les signaux série de l’ESP32.',
				'With USB disconnected, find jumper **S1** near the CH340G chip. Set it to `3V3` for the ESP32 serial signals.'
			),
			t(
				'Retire tout cavalier sur les cinq broches de sortie. Côté composants, USB à gauche, vérifie les inscriptions de haut en bas : `5V`, `3V3`, `TXD`, `RXD`, `GND`. USB en haut, lis-les de droite à gauche.',
				'Remove any jumper from the five output pins. With the components facing you and USB on the left, check the markings from top to bottom: `5V`, `3V3`, `TXD`, `RXD`, `GND`. With USB at the top, read them from right to left.'
			),
			t(
				'Branche uniquement l’adaptateur. Pointe noire sur GND, vérifie le 5 V puis le niveau de TXD au repos (environ 3,3 V). Débranche l’USB avant de poser les fils.',
				'Plug in just the adapter. With the black probe on GND, check the 5 V output and the idle TXD level (about 3.3 V). Unplug USB before fitting the wires.'
			)
		],
		check: [t(
			'Sur le modèle utilisé, le 5 V USB reste disponible avec S1 sur 3V3. Si TXD est à 5 V, ne le relie pas à l’ESP32.',
			'On this adapter, USB 5 V remains available with S1 set to 3V3. If TXD is at 5 V, do not connect it to the ESP32.'
		)],
		warning: t(
			'La WT32 reçoit le 5 V sur `5V`. Ne l’alimente jamais en même temps par `3V3`.',
			'Supply the WT32 with 5 V on `5V`. Never power it through `3V3` at the same time.'
		)
	},
	{
		id: 'somfy-flash', number: 2, phase: t('Sur l’établi', 'On the bench'), label: t('Premier flash', 'First flash'), duration: '≈ 10 min',
		title: t('Flasher ESPSomfy-RTS sans la radio', 'Flash ESPSomfy-RTS without the radio'),
		summary: t(
			`Installe la version ${FIRMWARE.version} sur une carte neuve. Choisis le navigateur ou le terminal, pas les deux.`,
			`Install ${FIRMWARE.version} on a new board. Choose either the browser or the terminal, not both.`
		),
		warning: t(
			'Le premier flash efface la mémoire de la carte. Ne le refais pas sur le boîtier en service : sauvegarde sa configuration et utilise la mise à jour réseau.',
			'The first flash erases the board’s memory. Do not repeat it on a working gateway. Back up its settings and use a network update instead.'
		),
		details: [
			t(
				'Débranche l’USB et laisse le CC1101 de côté : `IO2` doit rester libre. Carte vue de dessous, prise RJ45 à droite, suis les cinq fils du schéma.',
				'Unplug USB and leave the CC1101 disconnected. Keep `IO2` free. With the underside facing you and RJ45 on the right, follow the five wires in the diagram.'
			),
			t(
				'Croise les données : TXD vers RX0 et RXD vers TX0. Pose le pont **IO0–GND avant** de brancher l’ordinateur. Le pont sélectionne le mode téléchargement au démarrage.',
				'Cross the data lines: TXD to RX0 and RXD to TX0. Fit the **IO0–GND jumper before** connecting the computer. The jumper selects download mode at startup.'
			),
			t(
				`Dans la publication ${FIRMWARE.version}, décompresse \`${FIRMWARE.fichier}.zip\`. Branche le CH340G au PC.`,
				`Extract \`${FIRMWARE.fichier}.zip\` from release ${FIRMWARE.version}. Plug the CH340G into your computer.`
			),
			t(
				'**Dans Chrome ou Edge** : ouvre le flasheur ESPHome → Connect → port du CH340 → Install. Choisis le fichier `.bin` extrait, puis Install. N’utilise pas « Prepare for first use ».',
				'**In Chrome or Edge**: open the ESPHome web flasher → Connect → CH340 port → Install. Choose the extracted `.bin` file, then Install. Do not select “Prepare for first use”.'
			),
			t(
				'**Alternative en terminal** : depuis le dossier du fichier, remplace `/dev/ttyUSB0` par le port apparu au branchement. Sur NixOS, ouvre `nix shell nixpkgs#esptool`. Lance la première ligne seule, puis la seconde après identification de la carte et vérification de la sauvegarde.',
				'**Terminal alternative**: from the binary’s directory, replace `/dev/ttyUSB0` with the port that appeared when you plugged in the adapter. On NixOS, use `nix shell nixpkgs#esptool`. Run the first line on its own. Only run the second after identifying the board and checking your backup.'
			),
			t(
				'Une fois l’écriture vérifiée, débranche l’USB. **Enlève le pont IO0–GND et les fils TXD et RXD.** Garde les deux fils d’alimentation.',
				'Once the write is verified, unplug USB. **Remove the IO0–GND jumper and the TXD and RXD leads.** Keep both power leads.'
			)
		],
		command: FLASH, commandAfter: 5, filename: t('Terminal · premier flash uniquement', 'Terminal · first flash only'),
		check: [t(
			'Carte utilisée : ESP32-D0WD-V3, 4 Mo. Le terminal affiche `Hash of data verified` ou le flasheur confirme la fin de l’installation.',
			'Board used here: ESP32-D0WD-V3, 4 MB. The terminal prints `Hash of data verified` or the flasher confirms that installation is complete.'
		)],
		troubleshooting: [
			{ problem: t('Aucune connexion au port série', 'Cannot connect to the serial port'), fix: t(
				'Vérifie les droits sur le port, ferme les autres moniteurs série et rebranche avec le pont en place. Vérifie RX0/TX0, pas RXD/TXD de la rangée du haut.',
				'Check port permissions, close other serial monitors and reconnect with the jumper fitted. Use RX0/TX0, not RXD/TXD on the top row.'
			) }
		]
	},
	{
		id: 'somfy-radio', number: 3, phase: t('Sur l’établi', 'On the bench'), label: t('Les huit fils', 'Eight radio wires'), duration: '≈ 10 min',
		title: t('Câbler la radio CC1101', 'Wire the CC1101 radio'),
		summary: t(
			'Ce schéma correspond au module Binghe, brochage E07-M1101D. Identifie la broche 1 avant de compter les autres.',
			'This diagram shows the Binghe module with the E07-M1101D pinout. Identify pin 1 before counting the others.'
		),
		warning: t(
			'Débranche l’USB. VCC du CC1101 va sur **3V3 uniquement**. Le 5 V peut détruire la radio.',
			'Unplug USB. Connect CC1101 VCC to **3V3 only**. A 5 V supply can destroy the radio.'
		),
		details: [
			t(
				'Visse l’antenne sur la prise SMA avant la mise sous tension. Place le CC1101 côté composants, antenne à gauche. La pastille carrée marque la broche 1. Les numéros impairs sont côté bord.',
				'Screw the antenna onto the SMA connector before applying power. Hold the CC1101 component side up with the antenna on the left. The square pad marks pin 1. Odd numbers are along the edge.'
			),
			t(
				'Retourne la WT32 côté inscriptions avec la prise Ethernet à droite. Raccorde GND puis VCC. Le `3V3` utilisé se trouve **entre deux GND**, près de la prise RJ45.',
				'Turn the WT32 over so you can see the labels, with Ethernet on the right. Connect GND, then VCC. The `3V3` pin used here is **between two GND pins**, near RJ45.'
			),
			t(
				'Ajoute les six signaux un par un. Sélectionne chaque liaison pour vérifier ses deux extrémités. Oriente-toi avec les noms des broches plutôt qu’avec la couleur des câbles.',
				'Add the six signal wires one at a time. Select each connection to check both ends. Go by pin names rather than wire colours.'
			),
			t(
				'Contrôle que IO0, TX0 et RX0 sont libres. Maintiens les fils courts, sans traction sur les connecteurs, puis compare au schéma en service.',
				'Check that IO0, TX0 and RX0 are free. Keep wires short without straining the connectors, then compare with the in-service diagram.'
			)
		],
		check: [t(
			'Huit broches câblées sur le CC1101. L’adaptateur n’est relié à la WT32 que par 5V et GND.',
			'All eight CC1101 pins are wired. Only 5V and GND connect the adapter to the WT32.'
		)]
	},
	{
		id: 'somfy-reseau', number: 4, phase: 'Configuration', label: t('Réseau Wi-Fi', 'Wi-Fi network'), duration: '≈ 10 min',
		title: t('Démarrer le boîtier en Wi-Fi', 'Start the gateway on Wi-Fi'),
		summary: t(
			'C’est la configuration utilisée dans l’appartement. Le port Ethernet peut rester vide.',
			'This is the setup used in the apartment. You can leave Ethernet unplugged.'
		),
		details: [
			t(
				'Branche l’adaptateur sur un chargeur USB 5 V. Au premier démarrage, rejoins le réseau temporaire `ESPSomfyRTS` avec ton téléphone et ouvre `http://192.168.4.1`.',
				'Plug the adapter into a 5 V USB charger. On first boot, join the temporary `ESPSomfyRTS` setup network on your phone and open the gateway’s default setup page.'
			),
			t(
				'Engrenage → System : Host Name `volets`, Time Zone `Europe/Paris`, puis Save. Relis le fuseau après enregistrement.',
				'Gear icon → System: set Host Name to `volets` and Time Zone to `Europe/Paris`, then Save. Double-check the time zone after saving.'
			),
			t(
				'Network : laisse **Use Ethernet décoché**. Choisis Scan, sélectionne ton Wi-Fi, saisis le mot de passe sur le boîtier et valide avec Save Adapter.',
				'Network: leave **Use Ethernet unchecked**. Choose Scan, select your Wi-Fi network, enter the password on the gateway and click Save Adapter.'
			),
			t(
				'Reviens sur ton Wi-Fi habituel. Repère l’adresse attribuée à `volets` dans la box, ouvre-la dans le navigateur puis réserve cette adresse dans la box.',
				'Reconnect to your usual Wi-Fi. Find the address assigned to `volets` in your router, open it in a browser and reserve it on the router.'
			),
			t(
				'Active la protection dans Security. Conserve les identifiants hors du projet et renseigne-les également dans Home Assistant. Ne publie pas cette interface sur Internet.',
				'Enable protection under Security. Store the credentials outside the project and enter them in Home Assistant as well. Do not expose this interface to the Internet.'
			)
		],
		check: [t(
			'L’interface s’ouvre sur le réseau habituel après une coupure et le fuseau est correct.',
			'After a power cycle the interface opens on your usual network and the time zone is correct.'
		)],
		troubleshooting: [
			{ problem: t('volets.local ne répond pas', 'The local gateway name does not resolve'), fix: t(
				'Utilise l’adresse indiquée dans les baux DHCP de la box. Le nom local n’était pas résolu sur le portable de l’installation.',
				'Use the address in the router’s DHCP leases. The laptop used for this installation could not resolve the local name.'
			) }
		]
	},
	{
		id: 'somfy-reglage', number: 5, phase: 'Configuration', label: t('Réglages RTS', 'RTS settings'), duration: '≈ 5 min',
		title: t('Activer et tester la radio', 'Enable and test the radio'),
		summary: t(
			'Les valeurs ci-dessous sont celles du boîtier installé. Les numéros GPIO doivent correspondre aux six fils de signal.',
			'These are the values saved on the installed gateway. The GPIO numbers must match the six signal wires.'
		),
		details: [
			t(
				'Engrenage → Radio : reporte les valeurs. Pour les cibles 96,96 et 11,43 kHz, les curseurs de cette version ont donné 96,25 et 10,77 kHz.',
				'Gear icon → Radio: enter the values shown. For target values of 96.96 and 11.43 kHz, the sliders in this release settled at 96.25 and 10.77 kHz.'
			),
			t(
				'Coche **Enable Radio**, puis Save Radio. Vérifie que le bandeau « Radio not Initialized » disparaît.',
				'Check **Enable Radio**, then select Save Radio. Make sure the “Radio not Initialized” banner disappears.'
			),
			t(
				'Dans Logs, actionne ta télécommande à environ un mètre du boîtier. Vérifie les bits et le RSSI. Pour une trame `56-S`, conserve 56-BIT ; pour `80-S`, adapte à 80-BIT.',
				'In Logs, press the remote about a metre from the gateway. Check the bit count and RSSI. Keep 56-BIT for a `56-S` frame or switch to 80-BIT for `80-S`.'
			)
		],
		check: [t(
			'La radio est initialisée. Chaque appui sur ta télécommande produit une ligne dans le journal.',
			'The radio is initialised. Every button press on the remote produces a log entry.'
		)],
		troubleshooting: [
			{ problem: 'Radio not Initialized', fix: t(
				'Hors tension, vérifie 3V3 entre les deux GND, les broches paires et impaires et les quatre fils SPI. Après correction, remets sous tension et refais Save Radio.',
				'With power off, check the 3V3 pin between the two GND pins, odd and even pin positions and the four SPI wires. After correcting the wiring, power up and click Save Radio again.'
			) }
		]
	},
	{
		id: 'somfy-volets', number: 6, phase: 'Configuration', label: t('Appairage', 'Pairing'), duration: t('≈ 10 min / volet', '≈ 10 min per shutter'),
		title: t('Appairer chaque volet et sa télécommande', 'Pair each shutter and link its remote'),
		summary: t(
			'Le boîtier devient une télécommande supplémentaire. La liaison de la télécommande d’origine permet de suivre ses commandes.',
			'The gateway acts as an extra remote. Linking the original remote allows the gateway to track its commands.'
		),
		warning: t(
			'Travaille sur un seul volet à la fois, trajet dégagé et en vue. Arrête l’appui sur PROG dès le premier va-et-vient. Ne répète pas la procédure sur un volet déjà lié.',
			'Work on one shutter at a time, in sight and with its path clear. Release PROG as soon as the motor jogs once. Do not repeat the procedure on an already paired shutter.'
		),
		details: [
			t(
				'Somfy → Shades → Add Shade. Choisis RTS, la longueur de trame validée et le type Shutter. Donne un nom de 20 caractères maximum. Garde la nouvelle adresse proposée pour la télécommande virtuelle.',
				'Somfy → Shades → Add Shade. Select RTS, the verified frame length and the Shutter type. Use a name of no more than 20 characters. Keep the suggested new address for the virtual remote.'
			),
			t(
				'Chronomètre une montée et une descente complètes. Saisis **Up Time** et **Down Time** en millisecondes (12 s = 12 000 ms). Règle Repeats sur `2`, puis Add Shade.',
				'Time a full opening and a full closing. Enter **Up Time** and **Down Time** in milliseconds (12 s = 12,000 ms). Set Repeats to `2`, then click Add Shade.'
			),
			t(
				'Dans Pair Shade, maintiens PROG au dos de la télécommande déjà associée au moteur pendant environ 2 à 3 secondes. Au premier va-et-vient, relâche puis clique une fois sur Prog dans ESPSomfy-RTS. Le volet confirme par un nouveau mouvement bref.',
				'In Pair Shade, hold PROG on the back of the remote already paired to the motor for about 2–3 seconds. Release it at the first jog, then click Prog once in ESPSomfy-RTS. The shutter confirms with another brief jog.'
			),
			t(
				'Choisis Link Remote et appuie sur Monter avec la télécommande physique. Si un canal commande les deux volets du salon, lie-le aux deux entrées.',
				'Choose Link Remote and press Up on the physical remote. If one channel controls both living room shutters, link it to both entries.'
			),
			t(
				'Teste montée, arrêt et descente avec chaque commande, puis passe au volet suivant. Vérifie les positions intermédiaires après une course complète.',
				'Test up, stop and down with each control before moving to the next shutter. Check intermediate positions after a full travel cycle.'
			)
		],
		check: [t(
			'Le bon volet réagit depuis le boîtier et depuis sa télécommande d’origine. La position reste une estimation basée sur le temps de course.',
			'Both the gateway and original remote operate the correct shutter. Position is still an estimate based on travel time.'
		)],
		troubleshooting: [
			{ problem: t('Link Remote ne reconnaît pas la télécommande', 'Link Remote does not recognise the remote'), fix: t(
				'Rapproche-la à un mètre du boîtier et vérifie d’abord la réception dans Logs.',
				'Bring it within a metre of the gateway and check reception in Logs first.'
			) },
			{ problem: t('Deux va-et-vient lors de la confirmation', 'Two jogs during confirmation'), fix: t(
				'La commande peut avoir été dissociée. Vérifie le fonctionnement du volet avant toute nouvelle tentative.',
				'The remote may have been unpaired. Check that the shutter still works before trying again.'
			) }
		]
	},
	{
		id: 'somfy-pose', number: 7, phase: t('Dans l’appartement', 'In the apartment'), label: t('Pose et portée', 'Placement and range'), duration: '≈ 10 min',
		title: t('Choisir la place du boîtier', 'Choose a spot for the gateway'),
		summary: t(
			'La place prévue est au salon, entre les deux rubans LED. Le volet de la chambre est le plus éloigné.',
			'The planned location is in the living room between the two LED strips. The bedroom shutter is farthest away.'
		),
		details: [
			t(
				'Fais un essai avant fixation. Place les cartes sur des supports isolants dans une boîte plastique. Garde l’antenne verticale, dégagée du métal.',
				'Test before mounting. Fit the boards on insulating supports in a plastic case. Keep the antenna vertical and away from metal.'
			),
			t(
				'Maintiens le câble USB sans pincer les fils Dupont. Branche le chargeur. Vérifie la connexion au Wi-Fi et teste le volet de la chambre depuis cet emplacement.',
				'Secure the USB cable without pinching the Dupont wires. Plug in the charger. Check Wi-Fi and test the bedroom shutter from this location.'
			),
			t(
				'Teste les deux volets du salon puis les télécommandes depuis leurs pièces. Si seule la connexion Wi-Fi est instable, envisage un câble Ethernet. Il ne changera pas la portée RTS.',
				'Test both living room shutters and then the remotes from their respective rooms. If only Wi-Fi is unreliable, consider Ethernet. It will not change the RTS range.'
			)
		],
		check: [t(
			'Les trois volets répondent depuis la position finale, y compris à l’arrêt. Le boîtier revient sur le réseau après remise sous tension.',
			'All three shutters respond from the final location, including to stop commands. The gateway rejoins the network after a power cycle.'
		)]
	},
	{
		id: 'somfy-ha', number: 8, phase: t('Dans l’appartement', 'In the apartment'), label: 'Home Assistant', duration: '≈ 15 min',
		title: t('Relier Home Assistant et Alexa', 'Connect Home Assistant and Alexa'),
		summary: t(
			'L’installation utilise ESPSomfy-RTS-HA sans HACS. Le pont Matter Hub expose les volets à Alexa.',
			'This setup uses ESPSomfy-RTS-HA without HACS. Matter Hub exposes the shutters to Alexa.'
		),
		details: [
			t(
				`Récupère l’intégration ${FIRMWARE.integration.version}. Copie le dossier \`espsomfy_rts\` dans \`/config/custom_components/\`. Le fichier manifest.json doit se trouver directement dans \`${FIRMWARE.integration.dossier}\`.`,
				`Download integration ${FIRMWARE.integration.version}. Copy the \`espsomfy_rts\` folder into \`/config/custom_components/\`. The manifest.json file must sit directly inside \`${FIRMWARE.integration.dossier}\`.`
			),
			t(
				'Redémarre Home Assistant. Dans Paramètres → Appareils et services, configure l’entrée ESPSomfy RTS détectée sous le nom `volets`. Renseigne les identifiants si la protection est activée.',
				'Restart Home Assistant. Under Settings → Devices & services, configure the ESPSomfy RTS entry discovered as `volets`. Enter the credentials if protection is enabled.'
			),
			t(
				'Attribue les noms, les zones Salon et Chambre et les identifiants des entités. Crée un groupe de volets `cover.volets` avec les trois membres.',
				'Assign names, living room and bedroom areas, and entity IDs. Create a cover group named `cover.volets` with all three shutters.'
			),
			t(
				'Teste chaque entité séparément avant de tester le groupe. Ajoute l’étiquette **Alexa** utilisée par le filtre de Matter Hub. Vérifie ensuite les noms dans Alexa.',
				'Test each entity on its own before testing the group. Add the **Alexa** label used by the Matter Hub filter, then check the names in Alexa.'
			),
			t(
				'Essaie « Alexa, ferme le volet salon 1 », puis « Alexa, ouvre le volet salon 2 ». Exporte une sauvegarde de la configuration du boîtier et garde-la hors du dépôt.',
				'Try “Alexa, close living room shutter 1”, then “Alexa, open living room shutter 2”. Export a backup of the gateway configuration and keep it outside the repository.'
			)
		],
		check: [t(
			'Les trois entités répondent indépendamment, le groupe les commande ensemble et les télécommandes restent utilisables.',
			'All three entities respond individually, the group controls them together and the original remotes still work.'
		)],
		troubleshooting: [
			{ problem: t('Un volet ajouté après coup est absent', 'A shutter added later is missing'), fix: t(
				'Recharge l’entrée ESPSomfy RTS dans Appareils et services. Ne relance pas l’appairage moteur.',
				'Reload the ESPSomfy RTS entry under Devices & services. Do not pair the motor again.'
			) }
		]
	}
]);
