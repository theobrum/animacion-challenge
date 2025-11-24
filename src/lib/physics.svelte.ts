import Matter from 'matter-js';
import type { PhysicsConfig, RenderConfig, MatterWorld, Vector2D, Dimensions } from '$lib/types/physics';
import { DEFAULT_PHYSICS_CONFIG, DEFAULT_RENDER_CONFIG, INITIAL_CIRCLE_POSITION } from '$lib/constants/physics';
import { getElementDimensions } from '$lib/utils/physics-helpers';

/**
 * Motor de físicas con Matter.js para Svelte 5
 * Usa runes para reactividad automática
 */
export function createPhysicsEngine() {
  // Estado reactivo con $state (Svelte 5)
  let world = $state<MatterWorld | null>(null);
  let circlePosition = $state<Vector2D>({ x: 0, y: 0 });
  let isInitialized = $state(false);
  let dimensions = $state<Dimensions>({ width: 0, height: 0 });

  /**
   * Inicializa el mundo de Matter.js con drag & drop incorporado
   * @param container - Elemento HTML donde se renderizará el canvas
   * @param physicsConfig - Configuración de físicas (opcional)
   * @param renderConfig - Configuración visual (opcional)
   */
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
    const mouseConstraint = Matter.MouseConstraint.create(engine, {
      mouse: mouse,
      constraint: {
        // Stiffness: how rigidly the object follows the mouse (0-1)
        stiffness: 0.2,
        render: {
          visible: false  // Hide the constraint line
        }
      }
    });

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
    Matter.Composite.add(engine.world, [circle, ...walls, mouseConstraint]);

    // 7. Crear el runner (loop de actualización)
    const runner = Matter.Runner.create();
    Matter.Runner.run(runner, engine);

    // 8. Iniciar el render
    Matter.Render.run(render);

    // 9. Actualizar posición reactiva del círculo en cada frame
    Matter.Events.on(engine, 'afterUpdate', () => {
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
      dims.width * INITIAL_CIRCLE_POSITION.x,    // Posición X (centro)
      dims.height * INITIAL_CIRCLE_POSITION.y,   // Posición Y (arriba)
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