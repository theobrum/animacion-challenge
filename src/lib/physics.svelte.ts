import Matter from 'matter-js';
import type {
	PhysicsConfig,
	RenderConfig,
	MatterWorld,
	Vector2D,
	Dimensions
} from '$lib/types/physics';
import {
	DEFAULT_PHYSICS_CONFIG,
	DEFAULT_RENDER_CONFIG,
	INITIAL_CIRCLE_POSITION,
	VELOCITY_CONFIG,
	BOUNDS_CONFIG
} from '$lib/constants/physics';
import { getElementDimensions } from '$lib/utils/physics-helpers';

/**
 * Motor de físicas con Matter.js para Svelte 5
 * Usa runes para reactividad automática
 */
export function createPhysicsEngine() {
	// Estado reactivo con $state (Svelte 5)
	let world = $state<MatterWorld | null>(null);
	let mouseConstraint = $state<Matter.MouseConstraint | null>(null);
	let circlePosition = $state<Vector2D>({ x: 0, y: 0 });
	let isInitialized = $state(false);
	let dimensions = $state<Dimensions>({ width: 0, height: 0 });

	/**
	 * Inicializa el mundo de Matter.js con drag & drop incorporado
	 * @param container - Elemento HTML donde se renderizará el canvas
	 * @param physicsConfig - Configuración de físicas (opcional)
	 * @param renderConfig - Configuración visual (opcional)
	 */

	/**
	 * Limits the velocity of a body to prevent tunneling through walls
	 * This is called every frame to ensure objects don't move too fast
	 */
	function limitVelocity(body: Matter.Body, maxVelocity: number): void {
		const velocity = body.velocity;
		const speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y);

		if (speed > maxVelocity) {
			// Gradual damping instead of hard limit (more natural)
			const dampingFactor = 0.98; // Reduces velocity by 2% per frame
			Matter.Body.setVelocity(body, {
				x: velocity.x * dampingFactor,
				y: velocity.y * dampingFactor
			});
		}
	}

	/**
	 * Checks if a body is outside world bounds and teleports it back
	 * This is a safety net in case velocity limiting fails
	 */
	function checkAndTeleportIfOutOfBounds(
		body: Matter.Body,
		dimensions: Dimensions,
		padding: number
	): void {
		const pos = body.position;

		// Check if body is outside bounds (with padding)
		const isOutOfBounds =
			pos.x < -padding ||
			pos.x > dimensions.width + padding ||
			pos.y < -padding ||
			pos.y > dimensions.height + padding;

		if (isOutOfBounds) {
			// Teleport back to safe position
			const newX = dimensions.width * BOUNDS_CONFIG.teleportPosition.x;
			const newY = dimensions.height * BOUNDS_CONFIG.teleportPosition.y;

			Matter.Body.setPosition(body, { x: newX, y: newY });

			// Reset velocity to prevent immediate escape
			Matter.Body.setVelocity(body, { x: 0, y: 0 });

			console.warn('⚠️ Circle escaped bounds and was teleported back');
		}
	}
	function initialize(
		container: HTMLElement,
		physicsConfig: Partial<PhysicsConfig> = {},
		renderConfig: Partial<RenderConfig> = {}
	): void {
		// Combinar configuración por defecto con la proporcionada
		const physics = { ...DEFAULT_PHYSICS_CONFIG, ...physicsConfig };
		const visual = { ...DEFAULT_RENDER_CONFIG, ...renderConfig };

		// Obtener dimensiones del contenedor
		dimensions = getElementDimensions(container);

		// 1. Crear el motor de físicas
		const engine = Matter.Engine.create();

		// Configurar gravedad
		engine.gravity.y = physics.gravity;

		// 2. Crear el renderer (canvas visual)
		const render = Matter.Render.create({
			element: container,
			engine: engine,
			options: {
				width: dimensions.width,
				height: dimensions.height,
				wireframes: false,
				background: visual.backgroundColor
			}
		});

		// 3. Crear mouse control para drag & drop (Matter.js built-in)
		const mouse = Matter.Mouse.create(render.canvas);
		const mouseConstraintInstance = Matter.MouseConstraint.create(engine, {
			mouse: mouse,
			constraint: {
				stiffness: 0.2,
				render: {
					visible: false
				}
			}
		});

		// Save reference for later checks
		mouseConstraint = mouseConstraintInstance;

		// Keep mouse in sync with rendering
		render.mouse = mouse;

		// 4. Crear el círculo
		const circle = createCircle(dimensions, physics, visual);

		// Inicializar posición reactiva inmediatamente
		circlePosition.x = circle.position.x;
		circlePosition.y = circle.position.y;

		// 5. Crear paredes del contenedor
		const walls = createWalls(dimensions, visual);

		// 6. Agregar círculo, paredes y mouse constraint al mundo
		Matter.Composite.add(engine.world, [circle, ...walls, mouseConstraintInstance]);
		// 7. Crear el runner (loop de actualización)
		const runner = Matter.Runner.create();
		Matter.Runner.run(runner, engine);

		// 8. Iniciar el render
		Matter.Render.run(render);

		// 9. Actualizar posición reactiva del círculo en cada frame
		Matter.Events.on(engine, 'afterUpdate', () => {
			// Check if circle is currently being dragged
			const isDragging = mouseConstraintInstance.body === circle;

			// Only apply velocity limiting when NOT being dragged
			if (VELOCITY_CONFIG.enabled && !isDragging) {
				limitVelocity(circle, VELOCITY_CONFIG.maxVelocity);
			}

			// Safety check: teleport back if escaped bounds (also not during drag)
			if (BOUNDS_CONFIG.enableTeleport && !isDragging) {
				checkAndTeleportIfOutOfBounds(circle, dimensions, BOUNDS_CONFIG.padding);
			}

			// Update reactive position for Svelte
			circlePosition.x = circle.position.x;
			circlePosition.y = circle.position.y;
		});

		// Guardar todo en el estado
		world = { engine, render, runner, circle, walls };
		isInitialized = true;
	}

	/**
	 * Crea el círculo con la configuración dada
	 */
	function createCircle(
		dims: Dimensions,
		physics: PhysicsConfig,
		visual: RenderConfig
	): Matter.Body {
		return Matter.Bodies.circle(
			dims.width * INITIAL_CIRCLE_POSITION.x, // Posición X (centro)
			dims.height * INITIAL_CIRCLE_POSITION.y, // Posición Y (arriba)
			physics.radius,
			{
				restitution: physics.restitution,
				friction: physics.friction,
				frictionAir: physics.frictionAir,
				density: physics.density,
				render: {
					fillStyle: visual.circleFillColor,
					strokeStyle: visual.circleStrokeColor,
					lineWidth: visual.circleStrokeWidth
				}
			}
		);
	}

	/**
	 * Crea las paredes del contenedor
	 */
	function createWalls(dims: Dimensions, visual: RenderConfig): Matter.Body[] {
		const { width, height } = dims;
		const thickness = visual.wallThickness;
		const wallOptions = {
			isStatic: true,
			render: { fillStyle: visual.wallColor }
		};

		return [
			// Suelo
			Matter.Bodies.rectangle(width / 2, height + thickness / 2, width, thickness, wallOptions),
			// Techo
			Matter.Bodies.rectangle(width / 2, -thickness / 2, width, thickness, wallOptions),
			// Pared izquierda
			Matter.Bodies.rectangle(-thickness / 2, height / 2, thickness, height, wallOptions),
			// Pared derecha
			Matter.Bodies.rectangle(width + thickness / 2, height / 2, thickness, height, wallOptions)
		];
	}

	/**
	 * Actualiza la configuración de físicas en tiempo real
	 */
	function updatePhysics(config: Partial<PhysicsConfig>): void {
		if (!world) return;

		const { circle, engine } = world;

		// Actualizar gravedad
		if (config.gravity !== undefined) {
			engine.gravity.y = config.gravity;
		}

		// Actualizar propiedades del círculo
		if (config.restitution !== undefined) {
			circle.restitution = config.restitution;
		}
		if (config.friction !== undefined) {
			circle.friction = config.friction;
		}
		if (config.frictionAir !== undefined) {
			circle.frictionAir = config.frictionAir;
		}
		if (config.density !== undefined) {
			Matter.Body.setDensity(circle, config.density);
		}
	}

	/**
	 * Limpia y destruye el mundo de Matter.js
	 * IMPORTANTE: Llamar esto al destruir el componente para prevenir memory leaks
	 */
	function cleanup(): void {
		if (!world) return;

		// Detener el runner y render
		Matter.Runner.stop(world.runner);
		Matter.Render.stop(world.render);

		// Limpiar el mundo
		Matter.World.clear(world.engine.world, false);
		Matter.Engine.clear(world.engine);

		// Remover canvas del DOM
		if (world.render.canvas) {
			world.render.canvas.remove();
		}

		world = null;
		isInitialized = false;
	}

	// Retornar API pública del composable
	return {
		// Estado reactivo
		world,
		circlePosition,
		isInitialized,
		dimensions,

		// Métodos
		initialize,
		updatePhysics,
		cleanup
	};
}
