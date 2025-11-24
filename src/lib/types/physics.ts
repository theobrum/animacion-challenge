import type { Body, Engine, Render, Runner, IEventCollision } from 'matter-js';

/**
 * Configuración de físicas del círculo
 */
export interface PhysicsConfig {
  /** Coeficiente de rebote (0-1). 1 = rebote perfecto, 0 = sin rebote */
  restitution: number;
  
  /** Fricción con superficies (0-1). 0 = sin fricción */
  friction: number;
  
  /** Resistencia del aire (0-1). Más alto = más resistencia */
  frictionAir: number;
  
  /** Densidad del círculo. Afecta la masa */
  density: number;
  
  /** Gravedad en el eje Y. 1 = gravedad terrestre normal */
  gravity: number;
  
  /** Radio del círculo en píxeles */
  radius: number;
}

/**
 * Configuración visual del canvas
 */
export interface RenderConfig {
  /** Color de fondo del canvas */
  backgroundColor: string;
  
  /** Color de relleno del círculo */
  circleFillColor: string;
  
  /** Color del borde del círculo */
  circleStrokeColor: string;
  
  /** Grosor del borde del círculo */
  circleStrokeWidth: number;
  
  /** Color de las paredes */
  wallColor: string;
  
  /** Grosor de las paredes */
  wallThickness: number;
}

/**
 * Estado del mundo de Matter.js
 */
export interface MatterWorld {
  /** Motor de físicas */
  engine: Engine;
  
  /** Renderer visual */
  render: Render;
  
  /** Loop de actualización */
  runner: Runner;
  
  /** El círculo físico */
  circle: Body;
  
  /** Paredes del contenedor */
  walls: Body[];
}

/**
 * Posición 2D
 */
export interface Vector2D {
  x: number;
  y: number;
}

/**
 * Dimensiones del contenedor
 */
export interface Dimensions {
  width: number;
  height: number;
}