<script lang="ts">
	import { Download, Ruler } from '@lucide/svelte';
	import { checklist } from '$lib/stores/checklist.svelte';
	import { stationImage } from '$lib/data/station';
	import PondSeal from './PondSeal.svelte';
	import bom from '../../../../projects/niveau-bassin/hardware/NB-A.csv?raw';

	const wires = [
		['1 · VCC', 'Ve · J2.1', 'J3.1', 'Alimentation commutée 3,3 V', '#e23429'],
		['2 · GND', 'GND · J2.2', 'J3.2', 'Masse commune', '#52555a'],
		['3 · RX', 'Non relié', 'Vide', 'Isoler le fil : mode filtré', '#3283da'],
		['4 · TX', 'GPIO18 · J3.9', 'J3.4', 'Vers RX de la Heltec, 9 600 bauds', '#e4a304']
	];
	const checks = [
		['radio', 'Réception sur 209 m confirmée à sec et après pluie.'],
		['echo', 'Trois distances comparées à la règle, y compris la distance au niveau bas.'],
		['fit', 'Cotes papier et broches vérifiées. Prise batterie, USB et coaxial accessibles.'],
		['pack', 'Source unique, polarité et tension vérifiées. Essais de nuit et de recharge concluants.'],
		['box', 'Platine, presse-étoupe et traversée SMA adaptés aux pièces réelles.']
	];
	const rows = bom.trim().split('\n').slice(1).map(line => line.split(';'));
	const complete = $derived(checklist.countChecked(checks.map(([id]) => `nb-build-${id}`)));
</script>

<section class="sheet panel">
	<span class="label-mono">NB-A · Révision de prototype</span>
	<h2 class="title mt-1">D’abord trois fils, ensuite la carte</h2>
	<p class="lead">La Heltec contient déjà le microcontrôleur, la radio, la prise batterie et la commande d’alimentation. Teste-la sans carte supplémentaire. Le PCB sert à fixer le câble de la sonde et à rendre l’émetteur démontable.</p>
	<div class="summary"><strong>Ne commande pas la série.</strong> Commence avec deux Heltec Wireless Stick Lite V3 HF, leurs antennes et deux câbles USB. <a class="text-link" href="#firmware">Teste la radio sans sonde</a> avant d’acheter le coffret ou de faire fabriquer le circuit.</div>
	<div class="grid gap-5 items-center md:grid-cols-2">
		<figure class="dotted">
			<svg viewBox="0 0 440 310" role="img" aria-label="Heltec vue de face, USB en haut : Ve et GND sur les deux premiers trous de gauche, TX de la sonde sur le neuvième trou à droite">
				<rect x="245" y="28" width="100" height="253" rx="9" fill="#232930"/>
				<rect x="275" y="21" width="40" height="31" rx="5" fill="#afb5bf"/>
				<text x="295" y="41" text-anchor="middle" fill="#24262a">USB</text>
				<rect x="263" y="83" width="64" height="156" rx="3" fill="#e7e5db"/>
				<text transform="translate(290 161) rotate(-90)" text-anchor="middle" fill="#232930">HELTEC · V3</text>
				<text transform="translate(310 161) rotate(-90)" text-anchor="middle" fill="#232930">WSL · HF</text>
				{#each Array(20) as _, i}
					{#each [251,339] as x}
						<circle cx={x} cy={59 + 11*i} r="3.7" fill="#eac074"/>
						<circle cx={x} cy={59 + 11*i} r="2.1" fill="#141416"/>
					{/each}
				{/each}
				<rect x="17" y="85" width="108" height="57" rx="10" fill="#232930"/>
				{#each [46,96] as x}
					<circle cx={x} cy="113" r="18" stroke="#090a0c" stroke-width="2" fill="#35393f"/>
					<circle cx={x} cy="113" r="12" fill="#24262a"/>
				{/each}
				<path d="M71 142V165" stroke="#35393f" stroke-width="10"/>
				<rect x="16" y="163" width="110" height="111" rx="8" fill="#35393f"/>
				<text x="70" y="66" text-anchor="middle">A02YYUW</text>
				<text x="228" y="46" text-anchor="end">J2</text><text x="359" y="46">J3</text>
				{#each wires as wire, i}
					<text x="27" y={187+i*25} fill="white">{wire[0]}</text>
					<path d={['M125 182H145V59H251','M125 207H158V70H251','M125 232H203','M125 257H178V295H365V147H339'][i]} stroke={wire[4]} fill="none" stroke-width="3.8" stroke-linejoin="round"/>
				{/each}
				<rect x="196" y="228" width="15" height="8" rx="2" fill="#636974"/>
				<text x="178" y="49">Ve</text><text x="177" y="91">GND</text>
				<text x="192" y="217" text-anchor="middle">Isolé</text><text x="351" y="136">GPIO18</text>
			</svg>
			<figcaption>Essai sur table · Antenne et USB non dessinés</figcaption>
		</figure>
		<div class="space-y-3">
			<h3>01 · Câbler la sonde sur table</h3>
			<p>Débranche USB et batterie. Blindage visible, USB en haut, compte les trous depuis le haut. Sur le <a class="text-link" href="https://resource.heltec.cn/download/Wireless_Stick_Lite_V3/HTIT-WSL_V3.png">dessin Heltec</a>, J2 est à gauche et J3 à droite. La carte NB-A a sa propre numérotation.</p>
			<p>Identifie la <a class="text-link" href="https://wiki.dfrobot.com/sen0311/">prise DFRobot</a> avant de brancher. Utilise un adaptateur pour conserver la fiche d’origine. Les couleurs du dessin sont des repères, pas une garantie.</p>
			<p><strong>Ve n’est pas GPIO36.</strong> Le programme met GPIO36 à zéro pour activer Ve. GPIO12, bien que visible, réinitialise la radio. N’utilise ni ce contact, ni le RX de programmation.</p>
		</div>
	</div>
	<div class="wires">
		<div class="line head"><span>Sonde</span><span>Heltec seule</span><span>Sur NB-A</span><span>Fonction</span></div>
		{#each wires as [pin, direct, screw, info, color]}
			<div class="line"><strong style:border-color={color}>{pin}</strong><span>{direct}</span><span>{screw}</span><small>{info}</small></div>
		{/each}
	</div>
	<p>Branche l’antenne sur la prise <strong>LoRa E2</strong>, pas sur celle du Wi-Fi. Confirme le marquage sur ta révision. Branche ensuite l’USB seul et utilise le profil <a class="text-link" href="#firmware">banc</a>. Vérifie Ve pendant la courte phase de lecture. Le fil RX du capteur reste isolé, pas à la masse.</p>
</section>

<section class="panel sheet space-y-4">
	<h3>A2 · Raccorder le kit solaire</h3>
	<p>Le <a class="text-link" href="https://voltaicsystems.com/5-watt-axon/">Voltaic AxON 5 W</a> porte sa propre batterie V50 au dos du panneau. Utilise sa sortie M8 régulée, avec le câble W265 à fils libres. Ni panneau nu, ni kit CORE 12 V. <strong>JP1 reste vide et l’USB débranché.</strong></p>
	<div class="grid items-center gap-5 md:grid-cols-2">
		<a href="#alimentation" class="dotted"><img src={stationImage('alimentation')} width="1950" height="1300" alt="Deuxième entrée de câble à gauche. Explorer l’alimentation en 3D." /></a>
		<ol>
			<li>Kit déconnecté, prépare un raccord débrochable isolé. Isole séparément les fils blanc et jaune. Introduis la gaine dans un presse-étoupe dédié par le bas.</li>
			<li>Sur la Heltec seule, USB en haut, repère à droite J3.1 (5V) et J3.3 (GND). Sur NB-A, ce sont les soudures <strong>J2.1 et J2.3</strong> sous le support droit. J2.2 est le 3,3 V : ne pas l’utiliser.</li>
			<li>Avec la carte retirée, soude les deux fils du raccord sous ces pastilles libres, sans pont, puis isole et immobilise le faisceau. Vérifie au multimètre le repérage par continuité depuis le dessus.</li>
			<li>À Montréal, vérifie la continuité jusqu’au M8 : rouge → 5 V, noir → GND. Pour un essai sans l’AxON, utilise une source 5 V régulée au brochage M8 vérifié. Monte l’antenne avant d’alimenter. N’émets pas en EU868 au Canada.</li>
		</ol>
	</div>
	<p>Avant fermeture, vérifie la tension à l’entrée de la Heltec (4,7 à 6 V). Avant tout flash USB, déconnecte le faisceau complet. Le PCB NB-A n’intègre ni chargeur ni entrée solaire : ces fils sont ajoutés sur les contacts du support, pas au bornier J3 de la sonde.</p>
	<details>
		<summary>Option · remonter la tension de la V50 dans Home Assistant</summary>
		<p>Vérifie la <a class="text-link" href="https://docs.voltaicsystems.com/axon/monitoring/">sortie analogique</a> du W265. Au multimètre, jaune par rapport à noir : attends environ 1,6 à 2,1 V et confirme le rapport ½ pour la version reçue. En cas de doute, garde les deux fils isolés et le profil solaire simple.</p>
		<p class="mt-3">Hors tension, blanc isolé, jaune → résistance 10 kΩ → GPIO4 (Heltec J3.20, NB-A J2.20). Place 100 nF entre GPIO4 et GND près de la carte. Raccorde ce signal sur le même connecteur débrochable. Compare la tension publiée par le profil solaire-mesure au double de la lecture du multimètre. Ne déduis pas un pourcentage de la tension en charge.</p>
	</details>
	<div class="actions"><a class="button" href="#etape-7">Poser le panneau</a><a href="#comparatifs" class="text-link">Vérifier la réserve d’hiver</a></div>
</section>

<section class="panel sheet">
	<div class="grid gap-6 items-center md:grid-cols-2">
		<div>
			<h3>02 · Vérifier l’empreinte avant le devis</h3>
			<p class="mt-3">Imprime le PDF à 100 % sans ajustement. Contrôle les 70 × 64 mm, puis les 48,26 mm entre les contacts 1 et 20. L’écartement de 20,32 mm entre rangées est une hypothèse à vérifier. Présente la Heltec, son connecteur batterie et les fils sans forcer.</p>
			<div class="actions">
				<a href="/bassin/gabarit.pdf" class="button primary"><Ruler size={16}/>Gabarit 1:1</a>
				<a href="/bassin/schema.pdf" class="button">Schéma PDF</a>
			</div>
		</div>
		<a href="#pcb" class="dotted"><img src="/bassin/pcb.webp" width="1950" height="1300" alt="NB-A nue, bornier en bas à gauche. Ouvrir la vue 3D." /></a>
	</div>
	<details>
		<summary>Pièces à prévoir · station et récepteur</summary>
		{#each rows as [ref, count, item, note]}
			<div class="row grid gap-2 md:grid-cols-[165px_1fr]"><strong>{ref} · × {count}</strong><div>{item}<p class="meta">{note}</p></div></div>
		{/each}
	</details>
	<div class="actions">
		<a href="/bassin/NB-A.csv" class="button" download><Download size={16}/>Nomenclature CSV</a>
		<a href="#achats" class="text-link">Voir les prix et les fournisseurs</a>
	</div>
	<div class="summary">
		<strong>{complete}/{checks.length} · Contrôles avant fabrication</strong>
		{#each checks as [id, text]}
			<label class="mt-3"><input type="checkbox" checked={checklist.isChecked(`nb-build-${id}`)} onchange={() => checklist.toggle(`nb-build-${id}`)} />{text}</label>
		{/each}
	</div>
	<p>KiCad 10 : schéma, routage et correspondance des quatre réseaux contrôlés. Aucune carte physique testée. Ouvre l’archive Gerber dans GerbView : vérifie les deux encoches, les 4 trous de fixation et les pastilles. Si tout concorde, envoie uniquement ce ZIP à un fabricant de PCB nus comme JLCPCB. Choisis FR-4, 2 couches, 1,6 mm, cuivre 1 oz, vernis vert, finition sans plomb, sans assemblage. Vérifie l’aperçu et les frais livrés avant de payer.</p>
	<div class="actions">
		<a href="/bassin/NB-A-fabrication.zip" class="button" download><Download size={16}/>KiCad + OpenSCAD + STL</a>
		<a href="/bassin/NB-A-gerbers.zip" class="button" download><Download size={16}/>Gerber + perçages</a>
	</div>
	<h3>03 · Souder et tester un exemplaire</h3>
	<div class="grid items-center gap-5 md:grid-cols-2 mt-3">
		<a href="#carte" class="dotted"><img src="/bassin/carte.webp" alt="NB-A équipée avec la sonde débranchée. Voir les deux faces." width="1950" height="1300" /></a>
		<ol>
			<li>Carte nue, vérifie au bip J1.1 → J3.1, J1.2 → J3.2 et l’absence de court-circuit entre les deux.</li>
			<li>Soude R1 (1 kΩ), C1 (100 nF, non polarisé), puis les deux supports femelles. Pointe les extrémités avec la Heltec hors tension en gabarit. Retire-la avant de terminer.</li>
			<li>Oriente les entrées du bornier J3 vers le bord inférieur. Soude par-dessous. Contrôle à l’ohmmètre J3.4 → J2.9 : environ 1 kΩ. J3.3 reste isolé.</li>
			<li>Insère la Heltec USB en haut. Antenne raccordée, refais l’essai USB sans pack puis débranche. Ne branche pas la batterie au bornier de la sonde.</li>
		</ol>
	</div>
	<h3 class="mt-6">04 · Préparer le coffret à Montréal</h3>
	<div class="grid gap-3 mt-4 sm:grid-cols-2">
		{#each [['platine', '01 · Essai à blanc'], ['eclate', '02 · Ordre des pièces'], ['alimentation', '03 · Câbles et jonctions'], ['ferme', '04 · Prêt pour la pose']] as [id, title]}
			<a class="dotted" href="#{id}">
				<img src={stationImage(id)} width="1950" height="1300" loading="lazy" alt="" />
				<strong class="block p-3 text-center">{title} · 3D</strong>
			</a>
		{/each}
	</div>
	<p class="mt-2">Imprime seulement la platine intérieure, à plat, en PETG. Point de départ : buse 0,4 mm, couches 0,2 mm, quatre périmètres. Compare le modèle de 128 × 90 mm au fond utilisable et aux plots du coffret. Essaie les vis sur une chute. Ne perce pas le fond pour fixer la platine.</p>
	<p class="mt-3">À vide, marque deux entrées en bas : W265 à gauche, A02YYUW à droite. Mesure chaque gaine et vérifie le passage des fiches avant de percer. Si une fiche ne passe pas, prends un presse-étoupe divisible adapté. Serre sur la gaine et forme une boucle vers le bas. L’indice IP65 d’origine n’est pas garanti après perçage.</p>
	<PondSeal />
	<p class="mt-3">Après le test, fixe les jonctions à gauche et la NB-A à droite. Hors tension, branche la sonde et le coaxial sur E2 LoRa. Vérifie les faisceaux, ajoute le dessiccant et ferme sans pincer les câbles. Laisse le M8 accessible.</p>
	<h3 class="mt-6">05 · En France, sans rouvrir le coffret</h3>
	<p class="mt-3">Fixe la sonde sur ses deux oreilles, face horizontale vers l’eau. Contrôle sa distance au trop-plein et à la paroi depuis la berge. Compare au relevé manuel après pluie et à niveau bas. En période de gel, l’écho peut indiquer la glace plutôt que l’eau.</p>
	<div class="actions">
		<a class="button" href="#antenne">Traversée SMA</a>
		<a class="button" href="#alimentation">Arrivée solaire</a>
		<a class="button" href="#solaire">Position de la sonde</a>
		<a class="text-link" href="#questions">Consigner les essais</a>
	</div>
</section>

<style>
	.label-mono { color: var(--accent-text); }
	.dotted { display: block; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; }
	svg { fill: var(--ink); width: 100%; font: 650 14px var(--font-mono); }
	figcaption { text-align: center; padding: 10px; font-size: 13px; }
	.line { display: grid; grid-template-columns: 1fr 1.4fr 1fr 2.2fr; gap: 10px; padding-block: 12px; border-bottom: 1px solid var(--line); font: 580 14px/1.6 var(--font-mono); }
	.head, small { font: 650 14px/1.6 var(--font-sans); }
	.line strong { padding-left: 10px; border-left: 5px solid; }
	.wires, details, .actions { margin-block: 18px; }
	.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
	summary { cursor: pointer; font-weight: 800; }
	ol { list-style: decimal; padding-left: 24px; }
	li { padding-left: 4px; margin-bottom: 10px; }
	li::marker { color: var(--accent-text); font-weight: 800; }
	@media (width < 690px) {
		.line { grid-template-columns: 1fr 1.25fr .78fr; gap: 6px; font-size: 12px; }
		.line strong { padding-left: 5px; }
		.head span:last-child { display: none; }
		small { grid-column: 1/-1; font-size: 13px; }
		.actions .button { font-size: 13px; }
	}
</style>
