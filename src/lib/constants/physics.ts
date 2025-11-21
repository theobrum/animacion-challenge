import type { PhysicsConfig, RenderConfig } from '$lib/types/physics';

/**
 * Configuración por defecto de físicas
 * Ajusta estos valores para cambiar el comportamiento global
 */
export const DEFAULT_PHYSICS_CONFIG: PhysicsConfig = {
  restitution: 0.8,     // 80% de rebote
  friction: 0.01,       // Muy poca fricción
  frictionAir: 0.001,   // Muy poca resistencia del aire
  density: 0.001,       // Densidad baja (ligero)
  gravity: 1,           // Gravedad terrestre
  radius: 40            // Radio de 40px
} as const;

/**
 * Configuración visual por defecto
 */
export const DEFAULT_RENDER_CONFIG: RenderConfig = {
  backgroundColor: '#93C5FD',   // Tailwind blue-300
  circleFillColor: '#FFFFFF',   // Blanco
  circleStrokeColor: '#000000', // Negro
  circleStrokeWidth: 3,         // 3px de borde
  wallColor: '#1E293B',         // Tailwind slate-800
  wallThickness: 50             // 50px de grosor
} as const;

/**
 * Posición inicial del círculo (relativa al contenedor)
 */
export const INITIAL_CIRCLE_POSITION = {
  x: 0.5,  // 50% del ancho (centro)
  y: 0.25  // 25% de la altura (arriba)
} as const;