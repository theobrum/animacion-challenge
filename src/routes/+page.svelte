<script lang="ts">
	import { createPhysicsEngine } from '$lib/physics.svelte';

	const physics = createPhysicsEngine();

	let container: HTMLDivElement;

	function initializePhysics(node: HTMLDivElement) {
		physics.initialize(node);

		return {
			destroy() {
				physics.cleanup();
			}
		};
	}
</script>

<main class="relative w-screen h-screen overflow-hidden">
	<div
		bind:this={container}
		use:initializePhysics
		class="w-full h-full"
		role="application"
		aria-label="Physics simulation canvas"
		tabindex="0"
	></div>
	s

	{#if physics.isInitialized}
		<div
			class="absolute top-4 left-4 bg-black/70 text-white p-4 rounded-lg font-mono text-sm backdrop-blur-sm"
		>
			<h3 class="font-bold mb-2 text-green-400">⚡ Physics Engine</h3>
			<div class="space-y-1">
				<p>
					Position: ({Math.round(physics.circlePosition.x)}, {Math.round(physics.circlePosition.y)})
				</p>
				<p>Canvas: {physics.dimensions.width}×{physics.dimensions.height}</p>
				<p class="text-green-400 mt-2">✓ Running</p>
			</div>
		</div>
	{/if}
</main>
