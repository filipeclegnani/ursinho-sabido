import React from 'react';

export type ObjectKind =
  | 'apple'
  | 'banana'
  | 'strawberry'
  | 'carrot'
  | 'cookie'
  | 'ball'
  | 'car'
  | 'teddy'
  | 'duck'
  | 'elephant'
  | 'cat'
  | 'dog'
  | 'monkey'
  | 'rabbit'
  | 'cow'
  | 'sheep'
  | 'train'
  | 'plane'
  | 'flower'
  | 'tree';

const OBJECT_LABELS: Record<ObjectKind, string> = {
  apple: 'Maçã',
  banana: 'Banana',
  strawberry: 'Morango',
  carrot: 'Cenoura',
  cookie: 'Biscoito',
  ball: 'Bola',
  car: 'Carrinho',
  teddy: 'Ursinho',
  duck: 'Patinho',
  elephant: 'Elefante',
  cat: 'Gatinho',
  dog: 'Cachorrinho',
  monkey: 'Macaquinho',
  rabbit: 'Coelhinho',
  cow: 'Vaquinha',
  sheep: 'Ovelhinha',
  train: 'Trem',
  plane: 'Avião',
  flower: 'Flor',
  tree: 'Árvore',
};

export const IllustratedObject: React.FC<{
  kind: ObjectKind;
  size?: number;
  colorOverride?: string;
  outlineOnly?: boolean;
  className?: string;
}> = ({ kind, size = 80, colorOverride, outlineOnly = false, className = '' }) => {
  let filter: string | undefined;

  if (outlineOnly) {
    filter = 'grayscale(1) contrast(1.08) brightness(1.06)';
  } else if (colorOverride === '#3B82F6') {
    filter = 'sepia(1) hue-rotate(175deg) saturate(4.5) brightness(0.95)';
  } else if (colorOverride === '#EF4444' && kind !== 'car' && kind !== 'apple' && kind !== 'strawberry') {
    filter = 'sepia(1) hue-rotate(315deg) saturate(4.5) brightness(0.95)';
  }

  return (
    <img
      src={`/sprites/objects/${kind}.png`}
      alt={OBJECT_LABELS[kind] || kind}
      draggable={false}
      referrerPolicy="no-referrer"
      style={{ width: size, height: size, filter }}
      className={`object-contain select-none drop-shadow-md transition-[filter] duration-300 ${className}`}
    />
  );
};
