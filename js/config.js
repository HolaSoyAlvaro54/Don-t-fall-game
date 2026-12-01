export const CONFIG = {
  WIDTH: 480,
  HEIGHT: 640,
  TILE: 2,
  GRAVITY: 0.55,
  FRICTION: 0.82,
  WALL_WIDTH: 32,
};

export function checkCollision(rect1, rect2) {
  return (
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y
  );
}
