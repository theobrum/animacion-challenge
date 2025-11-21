import Matter from 'matter-js';
import type { PhysicsConfig, RenderConfig, MatterWorld, Vector2D, Dimensions } from '$lib/types/physics';
import { DEFAULT_PHYSICS_CONFIG, DEFAULT_RENDER_CONFIG, INITIAL_CIRCLE_POSITION } from '$lib/constants/physics';
import { getElementDimensions, getCirclePosition } from '$lib/utils/physics-helpers';

/**
 * Motor de físicas con Matter.js para Svelte 5
 * Usa runes para reactividad automática
 */
export function createPhysicsEngine() {
  // Estado reactivo con $state
  let world = $state<MatterWorld | null>(null);
  let circlePosition = $state<Vector2D>({ x: 0, y: 0 });
  let isInitialized = $state(false);
  let dimensions = $state<Dimensions>({ width: 0, height: 0 });

  /**
   * Inicializa el mundo de Matter.js
   */
  function initialize(
    container: HTMLElement,
    physicsConfig: Partial<PhysicsConfig> = {},
    renderConfig: Partial<RenderConfig> = {}
  ): void {
    // Combinar configuraciones
    const physics = { ...DEFAULT_PHYSICS_CONFIG, ...physicsConfig };
    const visual = { ...DEFAULT_RENDER_CONFIG, ...renderConfig };

    // Obtener dimensiones
    dimensions = getElementDimensions(container);

    // Crear motor de físicas
    const engine = Matter.Engine.create();
    engine.gravity.y = physics.gravity;

    // Crear renderer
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

    // Crear círculo
    const circle = createCircle(dimensions, physics, visual);

    // Crear paredes
    const walls = createWalls(dimensions, visual);

    // Agregar al mundo
    Matter.Composite.add(engine.world, [circle, ...walls]);

    // Crear y ejecutar runner
    const runner = Matter.Runner.create();
    Matter.Runner.run(runner, engine);

    // Iniciar render
    Matter.Render.run(render);

    // Sincronizar posición del círculo (reactivo)
    Matter.Events.on(engine, 'afterUpdate', () => {
      circlePosition = getCirclePosition(circle);
    });

    // Guardar estado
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
      dims.width * INITIAL_CIRCLE_POSITION.x,
      dims.height * INITIAL_CIRCLE_POSITION.y,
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
      Matter.Bodies.rectangle(
        width / 2,
        height + thickness / 2,
        width,
        thickness,
        wallOptions
      ),
      // Techo
      Matter.Bodies.rectangle(
        width / 2,
        -thickness / 2,
        width,
        thickness,
        wallOptions
      ),
      // Pared izquierda
      Matter.Bodies.rectangle(
        -thickness / 2,
        height / 2,
        thickness,
        height,
        wallOptions
      ),
      // Pared derecha
      Matter.Bodies.rectangle(
        width + thickness / 2,
        height / 2,
        thickness,
        height,
        wallOptions
      )
    ];
  }

  /**
   * Actualiza configuración de físicas en tiempo real
   */
  function updatePhysics(config: Partial<PhysicsConfig>): void {
    if (!world) return;

    const { circle, engine } = world;

    if (config.gravity !== undefined) {
      engine.gravity.y = config.gravity;
    }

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
   */
  function cleanup(): void {
    if (!world) return;

    Matter.Runner.stop(world.runner);
    Matter.Render.stop(world.render);
    Matter.World.clear(world.engine.world, false);
    Matter.Engine.clear(world.engine);

    if (world.render.canvas) {
      world.render.canvas.remove();
    }

    world = null;
    isInitialized = false;
  }

  // API pública (sin getters, directamente reactivo)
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