<script lang="ts">
	import { createPhysicsEngine } from '$lib/physics.svelte';

	// Crear instancia del motor de físicas
	const physics = createPhysicsEngine();

	// Referencia al contenedor
	let container: HTMLDivElement;

	// Inicializar con $effect (Svelte 5)
	$effect(() => {
		if (container) {
			physics.initialize(container);
		}

		// Cleanup automático
		return () => {
			physics.cleanup();
		};
	});
</script>

<main class="relative w-screen h-screen overflow-hidden">
	<!-- Contenedor del canvas -->
	<div bind:this={container} class="w-full h-full"></div>

	<!-- Panel de debug -->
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
