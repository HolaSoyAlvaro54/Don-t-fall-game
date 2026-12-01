# DON'T FALL

Escalador vertical arcade de estilo pixel art desarrollado en JavaScript puro (ES6 Modules) y HTML5 Canvas, sin motores ni librerías externas.

**Autor:** Álvaro González

---

## Características principales

- **Físicas precisas y Game Feel:** Doble salto, _coyote time_, _jump buffering_, corte variable de altura de salto, _squash & stretch_ en el sprite del caballero y sacudida de cámara (_screen shake_).
- **6 Biomas progresivos:** La torre cambia de ambientación, físicas y peligros cada 200 metros:
  - `0m` — **Mazmorra:** Piedra clásica y murciélagos patrullando.
  - `200m` — **Fundición:** Géiseres de fuego intermitentes y brasas ascendentes.
  - `400m` — **Tormenta:** Ráfagas de viento lateral dinámico y rayos verticales con aviso previo.
  - `600m` — **Cripta Helada:** Plataformas resbaladizas con baja fricción y espectros flotantes.
  - `800m` — **Abismo Corrupto:** Ojos del vacío que rastrean la posición horizontal del jugador.
  - `1000m+` — **Cima Celestial:** Orbes solares rápidos de trayectoria sinusoidal.
- **Sistema de Combos (Flow):** Encadenar aterrizajes en plataformas superiores en menos de 1.5 segundos incrementa un multiplicador (`x2`, `x3`, `x4`...) que otorga metros extra por velocidad y escala visual y sonoramente hasta entrar en estado de **Fiebre (`x10+`)**.
- **Supervivencia y Riesgo:** 2 vidas con invulnerabilidad temporal tras recibir daño, rescate de emergencia al caer en la lava y aparición rara de corazones curativos (o bonificación de `+25m` si tienes la salud al máximo).
- **Audio Chiptune Procedural (Web Audio API):** Efectos de sonido sintetizados en tiempo real y música de fondo en 8-bits cuyo tempo (BPM) acelera dinámicamente cuando la lava se acerca a los pies del jugador.
- **Soporte Multiplataforma:** Jugable con teclado en escritorio y con controles multitáctiles adaptativos en dispositivos móviles.

---

## Controles

### Escritorio (Teclado)

| Acción                   | Teclas                                            |
| :----------------------- | :------------------------------------------------ |
| **Moverse**              | `A` / `D` o `Flecha Izquierda` / `Flecha Derecha` |
| **Saltar / Doble Salto** | `Espacio`, `W` o `Flecha Arriba`                  |
| **Pausar / Reanudar**    | `P` o `Escape`                                    |
| **Silenciar Audio**      | `M`                                               |
| **Iniciar / Reiniciar**  | `Espacio`, `Enter` o `R`                          |

### Móvil (Táctil)

- Botonera en pantalla con soporte multitáctil (`◀`, `▶`, `▲`) y botón superior de pausa (`II`).
- Tocar la pantalla inicia o reinicia la partida desde los menús.

---

## Estructura del proyecto

```text
dont-fall/
├── index.html          # Estructura principal, canvas y botonera táctil
├── style.css           # Estilos responsivos, renderizado pixelado y media queries móviles
├── README.md           # Documentación del proyecto
└── js/
    ├── config.js       # Constantes globales, dimensiones, gravedad y colisiones AABB
    ├── sprites.js      # Paleta de colores y matrices pixel art del caballero
    ├── audio.js        # Sintetizador Web Audio API y secuenciador musical dinámico
    ├── player.js       # Físicas, estados de animación, vidas e invulnerabilidad del jugador
    ├── level.js        # Generación procedural de plataformas, biomas, enemigos, lava y partículas
    └── main.js         # Bucle principal (60 FPS), máquina de estados, HUD, combos y controles
```
