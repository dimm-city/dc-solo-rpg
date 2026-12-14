<script>
	/**
	 * HelpModal - the Game Guide in the library's Dialog, plus the rule tips the player has met.
	 * The rules themselves live in GameGuide.svelte (also the body of /how-to).
	 */
	import { Dialog } from '@dimm-city/ui/game';
	import GameGuide from './GameGuide.svelte';
	import { getSeenRuleTips } from '../utils/instructionsStorage.js';

	let { isOpen = false, onclose } = $props();

	/** One line per rule tip id (see createRuleCaptions in useRuleCaptions.svelte.js) */
	const RULE_TIP_SUMMARIES = {
		odd: 'Odd cards call for a Stability check. Low rolls cost Stability.',
		king: 'Kings are the threat. The fourth one ends the game.',
		salvation:
			'The Ace of Hearts unlocks Salvation: at the end of each round, roll to remove a Token.',
		ace: 'Every Ace you reveal makes Salvation easier. On Normal and Hard, with all four there is no target: each Salvation is a Stability check, and the Token comes off if you hold on.',
		'fourth-ace':
			'On Easy, the fourth Ace ends the game: survive its Stability check and you escape.',
		lucid: 'Lucid: your next roll uses two dice and keeps the higher.',
		surreal: 'Surreal: your next roll uses two dice and keeps the lower.',
		token: 'On Hard, a missed Salvation roll adds a Token (two on a natural 1).'
	};

	const MET_ID = 'help-rules-met';

	// Re-read each time the guide opens, so tips met since the last look are listed
	let metRules = $derived(isOpen ? getSeenRuleTips().filter((id) => id in RULE_TIP_SUMMARIES) : []);
</script>

<Dialog open={isOpen} title="Game Guide" {onclose}>
	<GameGuide extraContents={metRules.length ? [{ id: MET_ID, label: "Rules you've met" }] : []}>
		{#if metRules.length}
			<section class="guide-section" aria-labelledby={MET_ID}>
				<h3 id={MET_ID} class="guide-title" tabindex="-1">Rules you've met</h3>
				<ul class="met-list">
					{#each metRules as id (id)}
						<li>{RULE_TIP_SUMMARIES[id]}</li>
					{/each}
				</ul>
			</section>
		{/if}
	</GameGuide>
</Dialog>

<style>
	.met-list {
		margin: 0;
		padding-left: var(--dc-space-lg);
		color: var(--dc-text-body);
	}

	.met-list li {
		margin-bottom: var(--dc-space-sm);
	}
</style>
