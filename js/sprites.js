export const PALETTE = {
  C: "#c0392b", // Penacho / Capa roja
  c: "#922b21", // Sombra roja
  M: "#d0d3d4", // Acero brillante (Yelmo y coraza)
  m: "#909497", // Acero medio
  d: "#566573", // Acero oscuro (sombra)
  V: "#111116", // Visera negra del yelmo
  G: "#f1c40f", // Detalles dorados (cinturón y empuñadura)
  W: "#ffffff", // Filo de la espada
  S: "#85c1e9", // Brillo azulado en hoja de espada
};

// Sprites de Caballero Pixel Art (12x14 píxeles base -> 24x28 en pantalla)
export const SPRITES = {
  IDLE: [
    "    CCC     ",
    "   MMMMM    ",
    "  MMVVVVm   ",
    "  MMVVVVm   ",
    "   MMMMm    ",
    " cMMMMMMm W ",
    "cdMMMMMMm W ",
    "cdGGGGGGm G ",
    " cMMMMMMm   ",
    "  dMMMMd    ",
    "  mm  mm    ",
    "  dd  dd    ",
    " ddd  ddd   ",
    "            ",
  ],
  RUN1: [
    "    CCC     ",
    "   MMMMM    ",
    "  MMVVVVm   ",
    "  MMVVVVm   ",
    "   MMMMm    ",
    "c MMMMMMm   ",
    "ccMMMMMMm G ",
    "  GGGGGGm WW",
    "  dMMMMd   S",
    " mm    mm   ",
    "dd      dd  ",
    "ddd     ddd ",
    "            ",
    "            ",
  ],
  RUN2: [
    "    CCC     ",
    "   MMMMM    ",
    "  MMVVVVm   ",
    "  MMVVVVm   ",
    "   MMMMm    ",
    " cMMMMMMm   ",
    " cMMMMMMm G ",
    "  GGGGGGm WW",
    "  dMMMMd   S",
    "   mm  mm   ",
    "   dd  dd   ",
    "  ddd  ddd  ",
    "            ",
    "            ",
  ],
  JUMP: [
    "   CCCC     ",
    "   MMMMM    ",
    "  MMVVVVm   ",
    "  MMVVVVm   ",
    " W MMMMm    ",
    " WMMMMMMm   ",
    " GMMMMMMm   ",
    "  GGGGGGm   ",
    "  dMMMMd    ",
    " mm    mm   ",
    "ddd     dd  ",
    "        ddd ",
    "            ",
    "            ",
  ],
};
