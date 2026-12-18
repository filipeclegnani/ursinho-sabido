import type { VoiceId } from '../audio/voiceManifest';

export type AreaId =
  | 'treehouse'
  | 'kitchen'
  | 'toybox'
  | 'farm'
  | 'house'
  | 'stories'
  | 'music';

export type MinigameId =
  | '1.1'
  | '1.2'
  | '1.3'
  | '2.1'
  | '2.2'
  | '2.3'
  | '2.4'
  | '3.1'
  | '3.2'
  | '4.1'
  | '4.2'
  | '5.1'
  | '5.2'
  | '5.3'
  | '5.4'
  | '6.1'
  | '6.2'
  | '6.3'
  | '7.1'
  | '7.2';

export interface MinigameDef {
  id: MinigameId;
  areaId: AreaId;
  iconKey: string;
  accentColor: string;
  labelForAria: string;
}

export interface AreaDef {
  id: AreaId;
  titleForAria: string;
  welcomeVoice: VoiceId;
  backdropUrl: string;
  hubPosition: { x: number; y: number }; // percentage on 16:9 panoramic hub
  accentColor: string;
  minigames: MinigameDef[];
}

export const BACKDROPS = {
  hub: '/src/assets/images/park_hub_backdrop_1797541807048.jpg',
  treehouse: '/src/assets/images/treehouse_backdrop_1797541808126.jpg',
  kitchen: '/src/assets/images/kitchen_picnic_backdrop_1797541809309.jpg',
  farm: '/src/assets/images/farm_garden_backdrop_1797541809218.jpg',
  music: '/src/assets/images/music_stage_backdrop_1797541808884.jpg',
} as const;

export const AREAS: AreaDef[] = [
  {
    id: 'treehouse',
    titleForAria: 'A Casa da Árvore',
    welcomeVoice: 'area_treehouse_welcome',
    backdropUrl: BACKDROPS.treehouse,
    hubPosition: { x: 16, y: 36 },
    accentColor: '#D97706',
    minigames: [
      { id: '1.1', areaId: 'treehouse', iconKey: 'shapes', accentColor: '#EF4444', labelForAria: 'Encaixe Geométrico' },
      { id: '1.2', areaId: 'treehouse', iconKey: 'paint', accentColor: '#F59E0B', labelForAria: 'Pote de Tinta Mágico' },
      { id: '1.3', areaId: 'treehouse', iconKey: 'sizes', accentColor: '#10B981', labelForAria: 'Grande ou Pequeno' },
    ],
  },
  {
    id: 'kitchen',
    titleForAria: 'A Cozinha e Piquenique',
    welcomeVoice: 'area_kitchen_welcome',
    backdropUrl: BACKDROPS.kitchen,
    hubPosition: { x: 37, y: 63 },
    accentColor: '#EA580C',
    minigames: [
      { id: '2.1', areaId: 'kitchen', iconKey: 'spatial', accentColor: '#3B82F6', labelForAria: 'Onde está o brinquedo?' },
      { id: '2.2', areaId: 'kitchen', iconKey: 'cup', accentColor: '#0EA5E9', labelForAria: 'Encher o Copo' },
      { id: '2.3', areaId: 'kitchen', iconKey: 'match', accentColor: '#F43F5E', labelForAria: 'Par Igual ou Diferente' },
      { id: '2.4', areaId: 'kitchen', iconKey: 'moreless', accentColor: '#F59E0B', labelForAria: 'Mais ou Menos' },
    ],
  },
  {
    id: 'toybox',
    titleForAria: 'O Baú de Brinquedos',
    welcomeVoice: 'area_toybox_welcome',
    backdropUrl: BACKDROPS.treehouse,
    hubPosition: { x: 52, y: 47 },
    accentColor: '#8B5CF6',
    minigames: [
      { id: '3.1', areaId: 'toybox', iconKey: 'sort', accentColor: '#EC4899', labelForAria: 'Guardar cada coisa no seu lugar' },
      { id: '3.2', areaId: 'toybox', iconKey: 'rings', accentColor: '#8B5CF6', labelForAria: 'Torre de Argolas' },
    ],
  },
  {
    id: 'farm',
    titleForAria: 'A Horta e Fazenda',
    welcomeVoice: 'area_farm_welcome',
    backdropUrl: BACKDROPS.farm,
    hubPosition: { x: 83, y: 54 },
    accentColor: '#16A34A',
    minigames: [
      { id: '4.1', areaId: 'farm', iconKey: 'snack', accentColor: '#F59E0B', labelForAria: 'Hora do Lanche' },
      { id: '4.2', areaId: 'farm', iconKey: 'bubbles', accentColor: '#06B6D4', labelForAria: 'Estourar Bolhas de Sabão' },
    ],
  },
  {
    id: 'house',
    titleForAria: 'A Casinha do Guia',
    welcomeVoice: 'area_house_welcome',
    backdropUrl: BACKDROPS.treehouse,
    hubPosition: { x: 30, y: 31 },
    accentColor: '#0284C7',
    minigames: [
      { id: '5.1', areaId: 'house', iconKey: 'bath', accentColor: '#0EA5E9', labelForAria: 'Hora do Banho e Dentes' },
      { id: '5.2', areaId: 'house', iconKey: 'daynight', accentColor: '#6366F1', labelForAria: 'Dia e Noite' },
      { id: '5.3', areaId: 'house', iconKey: 'dress', accentColor: '#EC4899', labelForAria: 'Vestir o Personagem' },
      { id: '5.4', areaId: 'house', iconKey: 'emotions', accentColor: '#F59E0B', labelForAria: 'Espelho das Emoções' },
    ],
  },
  {
    id: 'stories',
    titleForAria: 'O Coreto de Histórias',
    welcomeVoice: 'area_stories_welcome',
    backdropUrl: BACKDROPS.music,
    hubPosition: { x: 67, y: 33 },
    accentColor: '#E11D48',
    minigames: [
      { id: '6.1', areaId: 'stories', iconKey: 'sounds', accentColor: '#10B981', labelForAria: 'Que som faz?' },
      { id: '6.2', areaId: 'stories', iconKey: 'guess', accentColor: '#F59E0B', labelForAria: 'Adivinhe quem é!' },
      { id: '6.3', areaId: 'stories', iconKey: 'story', accentColor: '#EC4899', labelForAria: 'História em 3 Passos' },
    ],
  },
  {
    id: 'music',
    titleForAria: 'O Palquinho da Música',
    welcomeVoice: 'area_music_welcome',
    backdropUrl: BACKDROPS.music,
    hubPosition: { x: 74, y: 74 },
    accentColor: '#7C3AED',
    minigames: [
      { id: '7.1', areaId: 'music', iconKey: 'xylophone', accentColor: '#F97316', labelForAria: 'Bandinha Livre' },
      { id: '7.2', areaId: 'music', iconKey: 'tempo', accentColor: '#8B5CF6', labelForAria: 'Tartaruga e Coelho' },
    ],
  },
];

export const AREA_MAP = Object.fromEntries(AREAS.map((a) => [a.id, a])) as Record<AreaId, AreaDef>;
