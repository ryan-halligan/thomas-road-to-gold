export type GearId =
  | 'dynamo-brief'
  | 'mirrored-goggles'
  | 'dynamo-parka'
  | 'fastskin-suit'
  | 'carbon-pro-suit'
  | 'olympic-gold-suit';

export interface GearItemDef {
  id: GearId;
  name: string;
  shortName: string;
  icon: string;
  slot: 'suit' | 'goggles' | 'deck';
  unlockCondition: string;
  bonusLabel: string;
  /** Seconds shaved from projected 200yd baseline (scaled 0.48x on 100yd) */
  dragDrop200Sec: number;
  /** Extra start reaction boost multiplier */
  startBoostMult?: number;
  /** Post-meet fatigue reduction % */
  postMeetFatigueSave?: number;
  /** Visual styling hook for 3D PoolCanvas */
  visualTier: 'standard' | 'mirrored' | 'fastskin' | 'carbon' | 'gold';
}

export const GEAR_ITEMS: GearItemDef[] = [
  {
    id: 'dynamo-brief',
    name: 'Dynamo Practice Brief',
    shortName: 'Practice Brief',
    icon: '🩳',
    slot: 'suit',
    unlockCondition: 'Starter Gear',
    bonusLabel: 'Classic Kelly Green',
    dragDrop200Sec: 0,
    visualTier: 'standard',
  },
  {
    id: 'mirrored-goggles',
    name: 'Mirrored Racing Goggles',
    shortName: 'Mirrored Goggles',
    icon: '🥽',
    slot: 'goggles',
    unlockCondition: 'Finish Meet #1',
    bonusLabel: '+5% Start Reaction',
    dragDrop200Sec: 0,
    startBoostMult: 1.05,
    visualTier: 'mirrored',
  },
  {
    id: 'dynamo-parka',
    name: 'Dynamo Team Parka',
    shortName: 'Team Parka',
    icon: '🧥',
    slot: 'deck',
    unlockCondition: 'Reach Act 2 (Dunwoody)',
    bonusLabel: '-8% Post-Meet Fatigue',
    dragDrop200Sec: 0,
    postMeetFatigueSave: 8,
    visualTier: 'standard',
  },
  {
    id: 'fastskin-suit',
    name: 'Fastskin Tech Suit',
    shortName: 'Fastskin',
    icon: '⚡',
    slot: 'suit',
    unlockCondition: 'Act 2 or Futures Cut',
    bonusLabel: '-0.35s Water Drag',
    dragDrop200Sec: 0.35,
    visualTier: 'fastskin',
  },
  {
    id: 'carbon-pro-suit',
    name: 'Arena Carbon Pro Suit',
    shortName: 'Carbon Pro',
    icon: '🦾',
    slot: 'suit',
    unlockCondition: 'Reach Act 3 (NCAA)',
    bonusLabel: '-0.55s Water Drag',
    dragDrop200Sec: 0.55,
    visualTier: 'carbon',
  },
  {
    id: 'olympic-gold-suit',
    name: 'Olympic Gold Tech Suit',
    shortName: 'Gold Tech Suit',
    icon: '🥇',
    slot: 'suit',
    unlockCondition: 'Qualify for Olympics',
    bonusLabel: '-0.70s Water Drag',
    dragDrop200Sec: 0.70,
    visualTier: 'gold',
  },
];

export function getGearById(id: GearId): GearItemDef {
  return GEAR_ITEMS.find((g) => g.id === id) ?? GEAR_ITEMS[0];
}

export function getEquippedSuitEffects(equippedSuitId: GearId, unlockedIds: GearId[]) {
  const suit = getGearById(equippedSuitId);
  const hasMirrored = unlockedIds.includes('mirrored-goggles');
  const hasParka = unlockedIds.includes('dynamo-parka');
  return {
    dragDrop200Sec: suit.dragDrop200Sec,
    suitVisualTier: suit.visualTier,
    hasMirroredGoggles: hasMirrored,
    startBoostMult: hasMirrored ? 1.05 : 1.0,
    postMeetFatigueSave: hasParka ? 8 : 0,
  };
}
