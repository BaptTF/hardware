import { bilingual } from '../i18n';
import type { AssemblyStep } from './projects';

export const workshop = bilingual<AssemblyStep[]>(t => [
	{
		id: 'atelier-1', number: 1, phase: t('Préparation', 'Preparation'), label: t('Préparer la visite', 'Plan your visit'),
		title: t('Préparer ta séance au Square', 'Plan your session at Le Square'), duration: '10 min',
		summary: t(
			'Commence par les outils du Fab Lab de la Grande Bibliothèque. Le poste de soudure, l’étain et le multimètre sont disponibles sur place.',
			'Start with the tools at the Grande Bibliothèque Fab Lab. A soldering station, solder and a multimeter are available on site.'
		),
		details: [
			t(
				'Consulte les conditions d’accès du Square et réserve un créneau pour la soudure électronique. Demande une initiation si tu utilises le fer pour la première fois.',
				'Check the admission requirements for Le Square and book an electronics soldering slot. If you have never used a soldering iron, ask for an introduction.'
			),
			t(
				'Vérifie les barrettes fournies avec chaque capteur. Prends des photos nettes des inscriptions avant la soudure et conserve les petites pièces dans des sachets séparés.',
				'Check the headers supplied with each sensor. Take clear photos of the markings before soldering, and keep small parts in separate bags.'
			),
			t(
				'Apporte la plaque d’essai et les modules hors tension. Pour une impression 3D, vérifie la compatibilité du filament avec la Bambu A1 mini et réserve le poste séparément.',
				'Bring the breadboard and unpowered modules. For 3D printing, check that your filament is compatible with the Bambu A1 mini and book the printer separately.'
			)
		],
		check: [t(
			'Le créneau est confirmé et tu as de quoi aligner, souder et contrôler les barrettes sans acheter un kit complet.',
			'Your booking is confirmed and you have what you need to align, solder and test the headers without buying a full kit.'
		)]
	},
	{
		id: 'atelier-2', number: 2, phase: t('Préparation', 'Preparation'), label: t('Installer le poste', 'Set up the bench'),
		title: t('Installer le poste de soudure', 'Set up the soldering station'), duration: '5 min',
		summary: t(
			'Organise le poste avant de chauffer le fer. Garde un trajet court et dégagé entre le support et la carte.',
			'Organise your bench before heating the iron. Keep the path between the stand and the board short and clear.'
		),
		needs: [t(
			'Fer et support stable, éponge adaptée ou laiton, étain et tresse à dessouder.',
			'Iron with a stable stand, suitable sponge or brass wool, solder and desoldering braid.'
		), t(
			'Lunettes de protection, extraction des fumées et surface résistante à la chaleur.',
			'Safety glasses, fume extraction and a heat-resistant surface.'
		)],
		details: [
			t(
				'Retire le câble USB et toute batterie. Mets les lunettes, attache les cheveux longs et éloigne boissons et nourriture. Place le support du côté de ta main dominante.',
				'Remove the USB cable and any batteries. Put on safety glasses, tie back long hair and keep food and drinks away. Place the stand on your dominant side.'
			),
			t(
				'Positionne l’extracteur près de la zone de soudure, de façon à éloigner les fumées du visage. Fais confirmer le réglage du fer selon l’alliage disponible.',
				'Position the extractor near the joint so it draws fumes away from your face. Ask the staff to confirm the iron setting for the solder alloy available.'
			),
			t(
				'La panne est l’extrémité métallique du fer. Nettoie-la sur le laiton ou l’éponge prévue, puis dépose une fine couche d’étain. Replace le fer sur le support entre deux gestes.',
				'The tip is the metal end of the iron. Clean it with brass wool or the supplied sponge, then coat it with a thin layer of solder. Return the iron to its stand between operations.'
			)
		],
		check: [t(
			'La pièce est immobilisée, l’extraction fonctionne et l’étain recouvre la panne sans former une grosse goutte.',
			'The workpiece is secure, the extractor is running and solder coats the tip without forming a large drop.'
		)]
	},
	{
		id: 'atelier-3', number: 3, phase: t('Soudure', 'Soldering'), label: t('Aligner les broches', 'Align the pins'),
		title: t('Utiliser la plaque comme gabarit', 'Use the breadboard as a jig'), duration: '5 min',
		summary: t(
			'La partie longue de chaque broche s’enfonce dans la plaque d’essai. La partie courte dépasse du circuit pour recevoir la soudure.',
			'The long end of each pin goes into the breadboard. The short end projects through the PCB for soldering.'
		),
		details: [
			t(
				'Compte les trous du module. Si la barrette est trop longue, sépare-la entre deux broches avec un outil adapté en retenant la chute et en portant les lunettes.',
				'Count the holes in the module. If the header is too long, wear safety glasses, hold the offcut and separate the strip between two pins with a suitable tool.'
			),
			t(
				'Enfonce la rangée de broches longues dans la plaque, à cheval sur des groupes de contacts distincts. Le plastique noir doit reposer à plat.',
				'Insert the long pins into the breadboard, one pin per contact group. The black plastic strip should lie flat.'
			),
			t(
				'Pose le module sur les pointes courtes, dans le sens prévu pour le montage. Vérifie que les inscriptions restent lisibles et que les ouvertures du micro ou du capteur sont libres.',
				'Place the module on the short ends in its intended orientation. Make sure the markings remain readable and that the microphone or sensor openings are clear.'
			)
		],
		check: [t(
			'La carte ne bascule pas et toutes les pointes courtes dépassent à la même hauteur.',
			'The board sits flat and the short pins all project by the same amount.'
		)]
	},
	{
		id: 'atelier-4', number: 4, phase: t('Soudure', 'Soldering'), label: t('Souder les barrettes', 'Solder the headers'),
		title: t('Former une soudure propre', 'Make a clean solder joint'), duration: '30–45 min',
		summary: t(
			'Commence par une broche à une extrémité. Tu pourras encore rectifier l’angle avant de souder le reste.',
			'Start with a pin at one end. You can still correct the angle before soldering the rest.'
		),
		details: [
			t(
				'Pose la panne sur la broche et la pastille de cuivre en même temps. Apporte le fil d’étain au point de contact, du côté opposé au fer.',
				'Touch the tip to the pin and copper pad at the same time. Feed solder into the joint from the side opposite the iron.'
			),
			t(
				'Dès que l’étain mouille les deux surfaces, éloigne le fil puis le fer. Ne bouge plus le module pendant le refroidissement.',
				'As soon as the solder wets both surfaces, remove the solder wire, then the iron. Hold the module still while the joint cools.'
			),
			t(
				'Contrôle l’angle, soude l’autre extrémité puis les broches intermédiaires. Fais des pauses pour ne pas chauffer la plaque en plastique.',
				'Check the angle, solder the other end and then the remaining pins. Pause between joints to avoid overheating the plastic breadboard.'
			),
			t(
				'Inspecte les joints à la loupe. Si une goutte relie deux contacts, pose la tresse sur l’excès puis la panne sur la tresse. Retire-les ensemble dès que l’étain est absorbé. Ne tire pas à froid.',
				'Inspect the joints with a magnifier. If solder bridges two contacts, place the braid over the excess and the iron on the braid. Lift both together as soon as the solder is absorbed. Never pull on cold braid.'
			)
		],
		warning: t(
			'Un circuit reste chaud après le retrait du fer. Laisse refroidir avant de le manipuler. Ne touche pas la partie chauffée de la tresse.',
			'A board stays hot after you remove the iron. Let it cool before handling it. Do not touch the heated part of the braid.'
		),
		check: [t(
			'Chaque pastille est couverte par un petit cône séparé de ses voisins. La barrette est droite et tient toute seule.',
			'Each pad has a small cone of solder, separate from its neighbours. The header is straight and stays in place on its own.'
		)],
		troubleshooting: [{ problem: t('L’étain reste en boule sur la panne.', 'Solder forms a ball on the tip.'), fix: t(
			'Nettoie la panne et reprends le contact broche–pastille. Si l’étain ne s’étale pas, arrête et demande de l’aide plutôt que d’insister avec le fer.',
			'Clean the tip and make contact with both the pin and pad again. If the solder still does not flow, stop and ask for help rather than applying more heat.'
		) }]
	},
	{
		id: 'atelier-5', number: 5, phase: t('Contrôle', 'Inspection'), label: t('Tester la continuité', 'Test continuity'),
		title: t('Chercher un court-circuit', 'Check for a short circuit'), duration: '10 min',
		summary: t(
			'Vérifie chaque module isolément. Le mode continuité du multimètre signale une liaison de faible résistance par un bip.',
			'Test each module separately. In continuity mode the multimeter beeps when it detects a low-resistance connection.'
		),
		warning: t(
			'Fais ce test uniquement hors tension, sans câble USB ni batterie. Retire le module de la plaque pour ne pas mesurer ses connexions internes.',
			'Only test with power off, USB unplugged and batteries removed. Take the module off the breadboard so its internal links do not affect the test.'
		),
		details: [
			t(
				'Branche le cordon noir sur COM et le rouge sur V/Ω. Sélectionne la continuité et touche les pointes ensemble : tu dois entendre un bip.',
				'Plug the black lead into COM and the red lead into V/Ω. Select continuity and touch the probes together. You should hear a beep.'
			),
			t(
				'Pose une pointe sur la partie longue de la broche et l’autre sur sa pastille. Un bip confirme la liaison. Répète le test sur chaque broche accessible.',
				'Touch one probe to the long end of a pin and the other to its pad. A beep confirms continuity. Repeat for every accessible pin.'
			),
			t(
				'Entre VCC, VIN ou VDD et GND, un bip bref peut venir de la charge d’un condensateur. En cas de bip continu, ne branche rien : inspecte les soudures et fais vérifier le circuit.',
				'A brief beep between VCC, VIN or VDD and GND can come from a capacitor charging. If the beep continues, do not apply power. Inspect the solder joints and have the circuit checked.'
			)
		],
		check: [t(
			'Le multimètre réagit au contact des pointes et aucun court-circuit persistant n’est détecté entre alimentation et masse.',
			'The meter responds when the probes touch, and there is no persistent short between power and ground.'
		)]
	},
	{
		id: 'atelier-6', number: 6, phase: t('Contrôle', 'Inspection'), label: t('Ranger et poursuivre', 'Pack up and continue'),
		title: t('Ranger le poste et passer au montage', 'Clear the bench and move on to assembly'), duration: '5 min',
		summary: t(
			'Laisse les modules débranchés. Le premier flash se fait sur l’ESP32 seul, avant de raccorder les capteurs.',
			'Leave the modules disconnected. Flash the ESP32 on its own before connecting the sensors.'
		),
		details: [
			t(
				'Suis la consigne du poste pour nettoyer et étamer la panne. Éteins le fer et laisse-le refroidir dans son support.',
				'Follow the workstation instructions to clean and tin the tip. Switch off the iron and let it cool in its stand.'
			),
			t(
				'Ramasse les chutes de fils et d’étain dans le récipient prévu. Le 63/37 contient du plomb : lave-toi soigneusement les mains au savon après manipulation.',
				'Put wire and solder scraps in the designated container. 63/37 solder contains lead. Wash your hands thoroughly with soap after handling it.'
			),
			t(
				'Range chaque module avec sa référence. Prends une photo des soudures et des deux faces avant de quitter le Fab Lab.',
				'Label and pack each module. Photograph the joints and both sides of each board before leaving the Fab Lab.'
			)
		],
		check: [t(
			'Le poste est rendu, les modules contrôlés sont identifiés et le câble USB de données est prêt pour le premier flash.',
			'You have left the bench tidy, labelled the tested modules and set aside a USB data cable for the first flash.'
		)]
	}
]);

export const labs = bilingual(t => [
	['Le Square · BAnQ', 'Grande Bibliothèque, Montréal', t(
		'Réserve un créneau. Poste de soudure, étain, multimètre, microsoudure et Bambu A1 mini. Apporte ton filament.',
		'Book a time slot. Soldering station, solder, multimeter, microsoldering and Bambu A1 mini available. Bring your own filament.'
	), 'https://square.banq.qc.ca/faq'],
	['InterFAB', '6767 chemin de la Côte-des-Neiges', t(
		'Soudure, électronique et impression 3D. Samedi et dimanche : 10 h à 16 h 30. Confirme les coûts et le filament.',
		'Soldering, electronics and 3D printing. Saturday and Sunday, 10 am–4:30 pm. Check fees and filament requirements.'
	), 'https://montreal.ca/lieux/bibliotheque-interculturelle'],
	['Benny Fab', '6400 avenue de Monkland', t(
		'Arduino, composants et Ultimaker 3. Fermé le vendredi. Appelle le 514 872-3500 pour vérifier les postes disponibles.',
		'Arduino, components and Ultimaker 3. Closed Friday. Call 514 872-3500 to check workstation availability.'
	), 'https://montreal.ca/lieux/benny-fab']
]);

const addison = 'https://addison-electronique.com/fr/stores/';
export const shops = bilingual(t => [
	['Addison · Saint-Michel', '8018 20e Avenue, Montréal', t('Sam. 9 h–17 h · Dim. 10 h–17 h', 'Sat 9 am–5 pm · Sun 10 am–5 pm'), 'https://addison-electronique.com/en/stores/mtl-montreal/'],
	['Addison · Décarie', '5455 rue des Jockeys, Montréal', t('Sam. et dim. 9 h–17 h', 'Sat and Sun 9 am–5 pm'), addison],
	['Addison · Pointe-Claire', '187-A boulevard Hymus, Pointe-Claire', t('Sam. et dim. 9 h–17 h', 'Sat and Sun 9 am–5 pm'), addison],
	['Addison · Laval', '1635 boulevard Le Corbusier, Laval', t('Sam. 9 h–17 h · Dim. 10 h–17 h', 'Sat 9 am–5 pm · Sun 10 am–5 pm'), addison],
	['Maddison Électronique', '382 boulevard des Laurentides, Laval', t('Sam. 9 h–17 h · Dim. 12 h–17 h', 'Sat 9 am–5 pm · Sun noon–5 pm'), 'https://maddison.ca/']
]);
