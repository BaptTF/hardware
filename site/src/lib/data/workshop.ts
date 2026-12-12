import type { AssemblyStep } from './projects';

export const workshop: AssemblyStep[] = [
	{
		id: 'atelier-1', number: 1, phase: 'Préparation', label: 'Préparer la visite',
		title: 'Préparer ta séance au Square', duration: '10 min',
		summary: 'Commence par les outils du Fab Lab de la Grande Bibliothèque. Le poste de soudure, l’étain et le multimètre sont disponibles sur place.',
		details: [
			'Consulte les conditions d’accès du Square et réserve un créneau pour la soudure électronique. Demande une initiation si tu utilises le fer pour la première fois.',
			'Vérifie les barrettes fournies avec chaque capteur. Prends des photos nettes des inscriptions avant la soudure et conserve les petites pièces dans des sachets séparés.',
			'Apporte la plaque d’essai et les modules hors tension. Pour une impression 3D, vérifie la compatibilité du filament avec la Bambu A1 mini et réserve le poste séparément.'
		],
		check: ['Le créneau est confirmé et tu as de quoi aligner, souder et contrôler les barrettes sans acheter un kit complet.']
	},
	{
		id: 'atelier-2', number: 2, phase: 'Préparation', label: 'Installer le poste',
		title: 'Installer le poste de soudure', duration: '5 min',
		summary: 'Organise le poste avant de chauffer le fer. Garde un trajet court et dégagé entre le support et la carte.',
		needs: ['Fer et support stable, éponge adaptée ou laiton, étain et tresse à dessouder.', 'Lunettes de protection, extraction des fumées et surface résistante à la chaleur.'],
		details: [
			'Retire le câble USB et toute batterie. Mets les lunettes, attache les cheveux longs et éloigne boissons et nourriture. Place le support du côté de ta main dominante.',
			'Positionne l’extracteur près de la zone de soudure, de façon à éloigner les fumées du visage. Fais confirmer le réglage du fer selon l’alliage disponible.',
			'La panne est l’extrémité métallique du fer. Nettoie-la sur le laiton ou l’éponge prévue, puis dépose une fine couche d’étain. Replace le fer sur le support entre deux gestes.'
		],
		check: ['La pièce est immobilisée, l’extraction fonctionne et l’étain recouvre la panne sans former une grosse goutte.']
	},
	{
		id: 'atelier-3', number: 3, phase: 'Soudure', label: 'Aligner les broches',
		title: 'Utiliser la plaque comme gabarit', duration: '5 min',
		summary: 'La partie longue de chaque broche s’enfonce dans la plaque d’essai. La partie courte dépasse du circuit pour recevoir la soudure.',
		details: [
			'Compte les trous du module. Si la barrette est trop longue, sépare-la entre deux broches avec un outil adapté en retenant la chute et en portant les lunettes.',
			'Enfonce la rangée de broches longues dans la plaque, à cheval sur des groupes de contacts distincts. Le plastique noir doit reposer à plat.',
			'Pose le module sur les pointes courtes, dans le sens prévu pour le montage. Vérifie que les inscriptions restent lisibles et que les ouvertures du micro ou du capteur sont libres.'
		],
		check: ['La carte ne bascule pas et toutes les pointes courtes dépassent à la même hauteur.']
	},
	{
		id: 'atelier-4', number: 4, phase: 'Soudure', label: 'Souder les barrettes',
		title: 'Former une soudure propre', duration: '30–45 min',
		summary: 'Commence par une broche à une extrémité. Tu pourras encore rectifier l’angle avant de souder le reste.',
		details: [
			'Pose la panne sur la broche et la pastille de cuivre en même temps. Apporte le fil d’étain au point de contact, du côté opposé au fer.',
			'Dès que l’étain mouille les deux surfaces, éloigne le fil puis le fer. Ne bouge plus le module pendant le refroidissement.',
			'Contrôle l’angle, soude l’autre extrémité puis les broches intermédiaires. Fais des pauses pour ne pas chauffer la plaque en plastique.',
			'Inspecte les joints à la loupe. Si une goutte relie deux contacts, pose la tresse sur l’excès puis la panne sur la tresse. Retire-les ensemble dès que l’étain est absorbé. Ne tire pas à froid.'
		],
		warning: 'Un circuit reste chaud après le retrait du fer. Laisse refroidir avant de le manipuler. Ne touche pas la partie chauffée de la tresse.',
		check: ['Chaque pastille est couverte par un petit cône séparé de ses voisins. La barrette est droite et tient toute seule.'],
		troubleshooting: [{ problem: 'L’étain reste en boule sur la panne.', fix: 'Nettoie la panne et reprends le contact broche–pastille. Si l’étain ne s’étale pas, arrête et demande de l’aide plutôt que d’insister avec le fer.' }]
	},
	{
		id: 'atelier-5', number: 5, phase: 'Contrôle', label: 'Tester la continuité',
		title: 'Chercher un court-circuit', duration: '10 min',
		summary: 'Vérifie chaque module isolément. Le mode continuité du multimètre signale une liaison de faible résistance par un bip.',
		warning: 'Fais ce test uniquement hors tension, sans câble USB ni batterie. Retire le module de la plaque pour ne pas mesurer ses connexions internes.',
		details: [
			'Branche le cordon noir sur COM et le rouge sur V/Ω. Sélectionne la continuité et touche les pointes ensemble : tu dois entendre un bip.',
			'Pose une pointe sur la partie longue de la broche et l’autre sur sa pastille. Un bip confirme la liaison. Répète le test sur chaque broche accessible.',
			'Entre VCC, VIN ou VDD et GND, un bip bref peut venir de la charge d’un condensateur. En cas de bip continu, ne branche rien : inspecte les soudures et fais vérifier le circuit.'
		],
		check: ['Le multimètre réagit au contact des pointes et aucun court-circuit persistant n’est détecté entre alimentation et masse.']
	},
	{
		id: 'atelier-6', number: 6, phase: 'Contrôle', label: 'Ranger et poursuivre',
		title: 'Ranger le poste et passer au montage', duration: '5 min',
		summary: 'Laisse les modules débranchés. Le premier flash se fait sur l’ESP32 seul, avant de raccorder les capteurs.',
		details: [
			'Suis la consigne du poste pour nettoyer et étamer la panne. Éteins le fer et laisse-le refroidir dans son support.',
			'Ramasse les chutes de fils et d’étain dans le récipient prévu. Le 63/37 contient du plomb : lave-toi soigneusement les mains au savon après manipulation.',
			'Range chaque module avec sa référence. Prends une photo des soudures et des deux faces avant de quitter le Fab Lab.'
		],
		check: ['Le poste est rendu, les modules contrôlés sont identifiés et le câble USB de données est prêt pour le premier flash.']
	}
];

export const labs = [
	['Le Square · BAnQ', 'Grande Bibliothèque, Montréal', 'Réserve un créneau. Poste de soudure, étain, multimètre, microsoudure et Bambu A1 mini. Apporte ton filament.', 'https://square.banq.qc.ca/faq'],
	['InterFAB', '6767 chemin de la Côte-des-Neiges', 'Soudure, électronique et impression 3D. Samedi et dimanche : 10 h à 16 h 30. Confirme les coûts et le filament.', 'https://montreal.ca/lieux/bibliotheque-interculturelle'],
	['Benny Fab', '6400 avenue de Monkland', 'Arduino, composants et Ultimaker 3. Fermé le vendredi. Appelle le 514 872-3500 pour vérifier les postes disponibles.', 'https://montreal.ca/lieux/benny-fab']
];

const addison = 'https://addison-electronique.com/fr/stores/';
export const shops = [
	['Addison · Saint-Michel', '8018 20e Avenue, Montréal', 'Sam. 9 h–17 h · Dim. 10 h–17 h', 'https://addison-electronique.com/en/stores/mtl-montreal/'],
	['Addison · Décarie', '5455 rue des Jockeys, Montréal', 'Sam. et dim. 9 h–17 h', addison],
	['Addison · Pointe-Claire', '187-A boulevard Hymus, Pointe-Claire', 'Sam. et dim. 9 h–17 h', addison],
	['Addison · Laval', '1635 boulevard Le Corbusier, Laval', 'Sam. 9 h–17 h · Dim. 10 h–17 h', addison],
	['Maddison Électronique', '382 boulevard des Laurentides, Laval', 'Sam. 9 h–17 h · Dim. 12 h–17 h', 'https://maddison.ca/']
];
