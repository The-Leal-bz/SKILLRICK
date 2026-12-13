export const TOTAL_DURATION = 67.631;

// Measured from assets/voiceover.mp3 RMS energy
export const VOICE_INTERVALS = [
  [0.1, 0.9], [1.1, 5.4], [5.7, 7.4], [8.0, 9.0], [9.7, 11.5],
  [11.7, 13.1], [13.4, 17.2], [17.8, 19.0], [19.2, 20.2], [20.5, 21.9],
  [22.5, 24.5], [24.7, 29.2], [29.8, 30.4], [30.7, 32.3], [32.8, 33.4],
  [33.6, 36.1], [36.5, 38.3], [38.9, 40.0], [40.2, 41.8], [42.0, 44.6],
  [45.1, 46.8], [47.4, 49.0], [49.3, 51.9], [52.4, 55.7], [56.0, 57.8],
  [58.2, 59.6], [59.9, 62.3], [63.0, 65.0], [65.2, 67.4],
];

export function isVoiceActive(t) {
  for (let i = 0; i < VOICE_INTERVALS.length; i++) {
    if (t >= VOICE_INTERVALS[i][0] && t <= VOICE_INTERVALS[i][1]) return true;
  }
  return false;
}

export const CHARACTER_SPECS = {
  lucas: {
    id: 'lucas',
    heightM: 1.70,
    shirtColor: '#2E9E8B',
    shirtPattern: 'stripes',
    stripeColor: 'rgba(14,55,48,0.28)',
    hairColor: '#4A3222',
    hatColor: '#D94336',
    beltColor: '#6B4423',
  },
  ana: {
    id: 'ana',
    heightM: 1.66,
    shirtColor: '#E5A93C',
    shirtPattern: 'overalls',
    overallsColor: '#3F689C',
    hairColor: '#6B3F26',
  },
  carlos: {
    id: 'carlos',
    heightM: 1.74,
    shirtColor: '#A8384B',
    hairColor: '#6E655F',
    beltColor: '#3B281E',
  },
};

/**
 * 32 dynamic shots (1.5s - 2.6s each) covering exact 67.631s narration.
 * Each shot references one of the 4 dedicated 3D sets.
 */
export const SHOTS = [
  // 0.00 - 2.10: "Nessa cidade, todas as noites," -> Aerial establishing shot of town at night
  {
    id: 's01_town_aerial',
    start: 0.00,
    end: 2.10,
    setId: 'set_01_town_night',
    camStart: [0.0, 11.5, 16.5],
    camEnd: [1.6, 9.2, 11.5],
    lookStart: [0, 3.0, -7.0],
    lookEnd: [0, 3.8, -11.0],
    chars: [
      { id: 'lucas', x0: -3.9, z0: 4.5, x1: -3.9, z1: 3.1, action: 'walk', facing: 'threeQuarter', expr: 'neutral' },
      { id: 'ana', x0: 3.9, z0: 1.0, x1: 3.9, z1: -0.2, action: 'walk', facing: 'threeQuarter', expr: 'neutral' },
    ],
  },
  // 2.10 - 3.65: "exatamente às 23:47," -> Low-angle push-in on Clock Tower face
  {
    id: 's02_clock_tower_2347',
    start: 2.10,
    end: 3.65,
    setId: 'set_01_town_night',
    camStart: [-2.4, 3.2, -7.5],
    camEnd: [-0.8, 5.4, -10.2],
    lookStart: [0, 6.2, -14.2],
    lookEnd: [0, 6.45, -14.2],
    chars: [],
  },
  // 3.65 - 5.16: "exatamente às 23:47," -> Street-level wall clock frozen at 23:47
  {
    id: 's03_wall_clock_close',
    start: 3.65,
    end: 5.16,
    setId: 'set_01_town_night',
    camStart: [-1.4, 2.35, 3.1],
    camEnd: [-2.2, 2.55, 2.2],
    lookStart: [-4.26, 2.55, 1.5],
    lookEnd: [-4.26, 2.55, 1.5],
    chars: [],
  },
  // 5.16 - 7.54: "os relógios paravam por 1 minuto." -> Lucas looking up at frozen clock in confusion
  {
    id: 's04_lucas_clock_stop',
    start: 5.16,
    end: 7.54,
    setId: 'set_01_town_night',
    camStart: [-0.8, 1.65, 5.4],
    camEnd: [-1.4, 1.75, 4.6],
    lookStart: [-3.8, 1.25, 2.5],
    lookEnd: [-3.9, 1.45, 2.2],
    chars: [
      { id: 'lucas', x0: -3.8, z0: 2.5, x1: -3.8, z1: 2.5, action: 'gesture', facing: 'threeQuarter', expr: 'worried', dir: -1 },
    ],
  },
  // 7.54 - 9.38: "Ninguém sabia o motivo." -> Lucas & Ana shrugging under street lamp
  {
    id: 's05_nobody_knew',
    start: 7.54,
    end: 9.38,
    setId: 'set_01_town_night',
    camStart: [-0.4, 1.45, 7.8],
    camEnd: [0.3, 1.48, 7.2],
    lookStart: [-3.7, 1.05, 4.5],
    lookEnd: [-3.7, 1.05, 4.5],
    chars: [
      { id: 'lucas', x0: -3.65, z0: 4.8, x1: -3.65, z1: 4.8, action: 'akimbo', facing: 'front', expr: 'worried' },
      { id: 'ana', x0: -3.45, z0: 3.9, x1: -3.45, z1: 3.9, action: 'gesture', facing: 'threeQuarter', expr: 'worried', dir: -1, talk: true },
    ],
  },
  // 9.38 - 11.90: "Os moradores já haviam se acostumado," -> Residents walking calmly along sidewalk
  {
    id: 's06_residents_used_to_it',
    start: 9.38,
    end: 11.90,
    setId: 'set_01_town_night',
    camStart: [0.6, 1.75, 5.2],
    camEnd: [0.2, 1.75, 1.2],
    lookStart: [3.8, 1.05, 2.2],
    lookEnd: [3.8, 1.05, -0.8],
    chars: [
      { id: 'ana', x0: 3.9, z0: 2.8, x1: 3.9, z1: -0.4, action: 'walk', facing: 'threeQuarter', expr: 'neutral' },
      { id: 'carlos', x0: 4.5, z0: 1.8, x1: 4.5, z1: -1.4, action: 'walk', facing: 'threeQuarter', expr: 'neutral' },
    ],
  },
  // 11.90 - 14.20: "até que, numa manhã," -> High-angle morning establishing shot of the dead-end street
  {
    id: 's07_morning_aerial',
    start: 11.90,
    end: 14.20,
    setId: 'set_02_dead_end_house',
    camStart: [0.0, 9.5, 15.0],
    camEnd: [0.0, 6.2, 9.5],
    lookStart: [0, 1.8, -5.0],
    lookEnd: [0, 2.0, -7.5],
    chars: [],
  },
  // 14.20 - 17.20: "uma casa apareceu no fim de uma rua onde antes não existia nada." -> Dramatic wide reveal of the house
  {
    id: 's08_house_appears',
    start: 14.20,
    end: 17.20,
    setId: 'set_02_dead_end_house',
    camStart: [-2.8, 2.0, 4.5],
    camEnd: [0.6, 2.2, 0.2],
    lookStart: [0, 2.2, -8.5],
    lookEnd: [0, 2.4, -8.8],
    chars: [
      { id: 'carlos', x0: -2.0, z0: -2.0, x1: -2.0, z1: -2.0, action: 'idle', facing: 'back', expr: 'shock' },
    ],
  },
  // 17.20 - 19.60: "As janelas estavam abertas, a luz acesa" -> Medium shot on open glowing windows & porch
  {
    id: 's09_windows_open_lit',
    start: 17.20,
    end: 19.60,
    setId: 'set_02_dead_end_house',
    camStart: [-2.8, 1.9, -2.5],
    camEnd: [-1.4, 2.05, -3.5],
    lookStart: [-1.6, 2.05, -6.3],
    lookEnd: [-0.8, 2.05, -6.3],
    chars: [],
  },
  // 19.60 - 22.38: "e havia uma televisão ligada." -> Medium-close on right window showing glowing TV inside
  {
    id: 's10_tv_through_window',
    start: 19.60,
    end: 22.38,
    setId: 'set_02_dead_end_house',
    camStart: [2.6, 2.05, -2.8],
    camEnd: [2.15, 2.05, -4.6],
    lookStart: [2.05, 1.95, -6.65],
    lookEnd: [2.05, 1.95, -6.65],
    chars: [],
  },
  // 22.38 - 24.80: "O mais estranho era que, na tela," -> Push-in inside living room toward vintage CRT TV
  {
    id: 's11_living_room_tv_push',
    start: 22.38,
    end: 24.80,
    setId: 'set_03_tv_living_room',
    camStart: [-1.2, 1.55, 0.8],
    camEnd: [0.0, 1.28, -0.4],
    lookStart: [0, 1.15, -2.5],
    lookEnd: [0, 1.15, -2.5],
    tvMode: 'cctv_sleep',
    chars: [],
  },
  // 24.80 - 27.10: "apareciam imagens de câmeras de segurança" -> Tight shot of CCTV 4-cam grid on CRT screen
  {
    id: 's12_cctv_screen_close',
    start: 24.80,
    end: 27.10,
    setId: 'set_03_tv_living_room',
    camStart: [0.15, 1.18, -1.15],
    camEnd: [-0.08, 1.17, -1.42],
    lookStart: [-0.04, 1.17, -2.14],
    lookEnd: [-0.04, 1.17, -2.14],
    tvMode: 'cctv_sleep',
    chars: [],
  },
  // 27.10 - 29.80: "mostrando os próprios moradores dormindo." -> Lucas & Ana reacting in shock inside living room
  {
    id: 's13_residents_sleeping_reaction',
    start: 27.10,
    end: 29.80,
    setId: 'set_03_tv_living_room',
    camStart: [1.3, 1.45, 1.2],
    camEnd: [0.9, 1.4, 0.6],
    lookStart: [-0.4, 1.05, -0.8],
    lookEnd: [-0.2, 1.05, -1.1],
    tvMode: 'cctv_sleep',
    chars: [
      { id: 'lucas', x0: -0.95, z0: -0.6, x1: -0.95, z1: -0.6, action: 'gesture', facing: 'threeQuarter', expr: 'shock', dir: 1 },
      { id: 'ana', x0: 0.55, z0: -0.4, x1: 0.55, z1: -0.4, action: 'idle', facing: 'threeQuarter', expr: 'shock', dir: -1, talk: true },
    ],
  },
  // 29.80 - 32.70: "Curiosos, alguns decidiram entrar na casa." -> Tracking Lucas, Ana & Carlos walking up porch path
  {
    id: 's14_entering_house',
    start: 29.80,
    end: 32.70,
    setId: 'set_02_dead_end_house',
    camStart: [2.6, 1.65, -0.5],
    camEnd: [1.8, 1.65, -2.8],
    lookStart: [0.0, 1.05, -2.5],
    lookEnd: [0.0, 1.15, -4.8],
    chars: [
      { id: 'lucas', x0: -0.45, z0: -1.5, x1: -0.3, z1: -4.2, action: 'walk', facing: 'threeQuarter', expr: 'worried' },
      { id: 'ana', x0: 0.55, z0: -1.8, x1: 0.4, z1: -4.5, action: 'walk', facing: 'threeQuarter', expr: 'neutral' },
      { id: 'carlos', x0: 0.0, z0: -0.6, x1: 0.0, z1: -3.2, action: 'walk', facing: 'threeQuarter', expr: 'worried' },
    ],
  },
  // 32.70 - 35.40: "Lá dentro, encontraram dezenas de fotografias antigas," -> Wide shot of photo-lined hallway
  {
    id: 's15_hallway_photos_wide',
    start: 32.70,
    end: 35.40,
    setId: 'set_04_house_hallway_photos',
    camStart: [0.0, 1.75, 3.1],
    camEnd: [0.0, 1.65, 1.4],
    lookStart: [0, 1.45, -3.5],
    lookEnd: [0, 1.55, -3.7],
    chars: [
      { id: 'lucas', x0: -0.9, z0: -1.0, x1: -0.9, z1: -1.8, action: 'walk', facing: 'back', expr: 'neutral' },
      { id: 'ana', x0: 0.9, z0: -0.6, x1: 0.9, z1: -1.5, action: 'walk', facing: 'back', expr: 'neutral' },
    ],
  },
  // 35.40 - 38.86: "todas mostrando pessoas da cidade." -> Medium pan along vintage portraits with Lucas & Ana inspecting
  {
    id: 's16_inspecting_portraits',
    start: 35.40,
    end: 38.86,
    setId: 'set_04_house_hallway_photos',
    camStart: [-1.4, 1.55, -0.5],
    camEnd: [1.4, 1.55, -0.8],
    lookStart: [-1.5, 1.65, -3.5],
    lookEnd: [1.2, 1.65, -3.5],
    chars: [
      { id: 'lucas', x0: -1.2, z0: -2.2, x1: -1.2, z1: -2.2, action: 'gesture', facing: 'threeQuarter', expr: 'worried', dir: -1 },
      { id: 'ana', x0: 1.0, z0: -2.2, x1: 1.0, z1: -2.2, action: 'idle', facing: 'threeQuarter', expr: 'worried', dir: 1 },
    ],
  },
  // 38.86 - 41.60: "Na última fotografia, tirada naquela mesma manhã," -> Push-in toward center hero photo
  {
    id: 's17_last_photo_approach',
    start: 38.86,
    end: 41.60,
    setId: 'set_04_house_hallway_photos',
    camStart: [0.35, 1.65, -1.3],
    camEnd: [0.0, 1.65, -2.25],
    lookStart: [0, 1.65, -3.72],
    lookEnd: [0, 1.65, -3.72],
    chars: [],
  },
  // 41.60 - 44.48: "estavam os moradores reunidos em frente à casa." -> Tight framing on the group photo
  {
    id: 's18_photo_group_reveal',
    start: 41.60,
    end: 44.48,
    setId: 'set_04_house_hallway_photos',
    camStart: [0.0, 1.65, -2.25],
    camEnd: [0.0, 1.68, -2.55],
    lookStart: [0, 1.65, -3.72],
    lookEnd: [0, 1.65, -3.72],
    chars: [],
  },
  // 44.48 - 46.86: "Mas havia um detalhe assustador:" -> Shocked reaction shot of Lucas & Carlos
  {
    id: 's19_creepy_detail_shock',
    start: 44.48,
    end: 46.86,
    setId: 'set_04_house_hallway_photos',
    camStart: [0.0, 1.48, 0.4],
    camEnd: [0.0, 1.48, -0.15],
    lookStart: [0, 1.15, -2.1],
    lookEnd: [0, 1.15, -2.1],
    chars: [
      { id: 'lucas', x0: -0.75, z0: -2.0, x1: -0.75, z1: -2.0, action: 'idle', facing: 'front', expr: 'shock' },
      { id: 'carlos', x0: 0.75, z0: -2.1, x1: 0.75, z1: -2.1, action: 'gesture', facing: 'threeQuarter', expr: 'shock', dir: -1 },
    ],
  },
  // 46.86 - 49.40: "todos apareciam de costas," -> Macro zoom on backs-turned figures in photo
  {
    id: 's20_photo_backs_turned',
    start: 46.86,
    end: 49.40,
    setId: 'set_04_house_hallway_photos',
    camStart: [-0.25, 1.56, -2.58],
    camEnd: [0.22, 1.54, -2.72],
    lookStart: [-0.1, 1.54, -3.72],
    lookEnd: [0.1, 1.54, -3.72],
    chars: [],
  },
  // 49.40 - 52.44: "olhando para alguém que não estava na fotografia." -> Focus on empty shadowed center in photo
  {
    id: 's21_photo_empty_spot',
    start: 49.40,
    end: 52.44,
    setId: 'set_04_house_hallway_photos',
    camStart: [0.0, 1.58, -2.65],
    camEnd: [0.0, 1.52, -2.95],
    lookStart: [0, 1.52, -3.72],
    lookEnd: [0, 1.52, -3.72],
    chars: [],
  },
  // 52.44 - 55.00: "Naquela noite, às 23:47," -> Return to night town & clock tower
  {
    id: 's22_night_again_tower',
    start: 52.44,
    end: 55.00,
    setId: 'set_01_town_night',
    camStart: [1.8, 3.0, -5.5],
    camEnd: [0.4, 5.2, -9.8],
    lookStart: [0, 6.3, -14.2],
    lookEnd: [0, 6.45, -14.2],
    chars: [],
  },
  // 55.00 - 57.60: "os relógios pararam novamente" -> Residents in street freezing & looking up in fear
  {
    id: 's23_clocks_stop_again',
    start: 55.00,
    end: 57.60,
    setId: 'set_01_town_night',
    camStart: [-0.2, 1.55, 7.6],
    camEnd: [0.4, 1.62, 6.8],
    lookStart: [-3.7, 1.05, 3.8],
    lookEnd: [-3.7, 1.15, 3.8],
    chars: [
      { id: 'lucas', x0: -4.1, z0: 4.2, x1: -4.1, z1: 4.2, action: 'idle', facing: 'threeQuarter', expr: 'shock', dir: 1 },
      { id: 'ana', x0: -3.3, z0: 3.6, x1: -3.3, z1: 3.6, action: 'akimbo', facing: 'threeQuarter', expr: 'shock', dir: -1 },
    ],
  },
  // 57.60 - 60.00: "e, pela primeira vez, todos ouviram uma voz" -> Eerie TV pulsing with waveform & eye
  {
    id: 's24_tv_voice_begins',
    start: 57.60,
    end: 60.00,
    setId: 'set_03_tv_living_room',
    camStart: [0.0, 1.22, -0.7],
    camEnd: [0.0, 1.18, -1.35],
    lookStart: [-0.04, 1.17, -2.14],
    lookEnd: [-0.04, 1.17, -2.14],
    tvMode: 'voice_wave',
    chars: [],
  },
  // 60.00 - 62.24: "saindo dos televisores." -> Residents terrified hearing the voice from the TV
  {
    id: 's25_residents_hear_tv',
    start: 60.00,
    end: 62.24,
    setId: 'set_03_tv_living_room',
    camStart: [-1.4, 1.48, 1.3],
    camEnd: [-0.9, 1.42, 0.8],
    lookStart: [0.0, 1.05, -0.5],
    lookEnd: [0.0, 1.05, -0.5],
    tvMode: 'voice_wave',
    chars: [
      { id: 'carlos', x0: -0.8, z0: -0.2, x1: -0.8, z1: -0.2, action: 'gesture', facing: 'threeQuarter', expr: 'shock', dir: 1 },
      { id: 'ana', x0: 0.7, z0: -0.4, x1: 0.7, z1: -0.4, action: 'idle', facing: 'threeQuarter', expr: 'shock', dir: -1 },
    ],
  },
  // 62.24 - 64.90: "Agora que vocês descobriram a casa," -> Slow ominous zoom into the watching eye on CRT TV
  {
    id: 's26_tv_watching_eye',
    start: 62.24,
    end: 64.90,
    setId: 'set_03_tv_living_room',
    camStart: [0.0, 1.2, -1.1],
    camEnd: [-0.04, 1.17, -1.52],
    lookStart: [-0.04, 1.17, -2.14],
    lookEnd: [-0.04, 1.17, -2.14],
    tvMode: 'voice_wave',
    chars: [],
  },
  // 64.90 - 67.631: "podemos começar a observar vocês." -> Final eerie pull-back of the town at night
  {
    id: 's27_finale_town_watched',
    start: 64.90,
    end: 67.631,
    setId: 'set_01_town_night',
    camStart: [0.0, 4.5, 4.0],
    camEnd: [0.0, 10.8, 15.5],
    lookStart: [0, 3.5, -10.0],
    lookEnd: [0, 3.5, -12.0],
    chars: [
      { id: 'lucas', x0: -3.7, z0: 3.0, x1: -3.7, z1: 3.0, action: 'idle', facing: 'front', expr: 'shock' },
      { id: 'ana', x0: 3.7, z0: 2.0, x1: 3.7, z1: 2.0, action: 'idle', facing: 'front', expr: 'shock' },
    ],
  },
];

export function getShotAt(t) {
  for (let i = 0; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    if (t >= s.start && t < s.end) return s;
  }
  return SHOTS[SHOTS.length - 1];
}
