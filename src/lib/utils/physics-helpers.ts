import type { Vector2D, Dimensions } from '$lib/types/physics';
import type { Body } from 'matter-js';

/**
 * Verifica si un punto está dentro de un círculo
 * Útil para detección de click/hover
 */
export function isPointInCircle(
  point: Vector2D,
  circleCenter: Vector2D,
  radius: number
): boolean {
  const dx = point.x - circleCenter.x;
  const dy = point.y - circleCenter.y;
  const distanceSquared = dx * dx + dy * dy;
  return distanceSquared <= radius * radius;
}

/**
 * Calcula la distancia entre dos puntos
 */
export function distance(p1: Vector2D, p2: Vector2D): number {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Calcula la velocidad entre dos posiciones y un intervalo de tiempo
 * Útil para calcular velocidad de "lanzamiento" al soltar el drag
 */
export function calculateVelocity(
  startPos: Vector2D,
  endPos: Vector2D,
  deltaTime: number
): Vector2D {
  if (deltaTime === 0) return { x: 0, y: 0 };
  
  return {
    x: (endPos.x - startPos.x) / deltaTime,
    y: (endPos.y - startPos.y) / deltaTime
  };
}

/**
 * Obtiene las dimensiones de un elemento HTML
 */
export function getElementDimensions(element: HTMLElement): Dimensions {
  return {
    width: element.clientWidth,
    height: element.clientHeight
  };
}

/**
 * Limita un valor entre un mínimo y máximo (clamp)
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Obtiene la posición del círculo desde un Body de Matter.js
 */
export function getCirclePosition(circle: Body): Vector2D {
  return {
    x: circle.position.x,
    y: circle.position.y
  };
}