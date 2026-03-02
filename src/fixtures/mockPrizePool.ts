import type { PrizePool, Prize } from '@/types/domain';

// picsum.photos/seed/{n}/300/400 → consistent 3:4 portrait image, matches tile aspect-ratio
const pic = (seed: number) => `https://picsum.photos/seed/${seed}/300/400`;

const prizes: Prize[] = [
  { id: 'p01', name: 'Rusty Spatula',     imageUrl: pic(10),  rarity: 'common',    creditValue: 50,    weight: 120 },
  { id: 'p02', name: 'Wobbly Chair',      imageUrl: pic(20),  rarity: 'common',    creditValue: 75,    weight: 110 },
  { id: 'p03', name: 'Mystery Sock',      imageUrl: pic(30),  rarity: 'common',    creditValue: 60,    weight: 115 },
  { id: 'p04', name: 'Dented Can',        imageUrl: pic(40),  rarity: 'common',    creditValue: 40,    weight: 130 },
  { id: 'p05', name: 'Vintage Spoon',     imageUrl: pic(50),  rarity: 'common',    creditValue: 80,    weight: 100 },
  { id: 'p06', name: 'Worn Keychain',     imageUrl: pic(60),  rarity: 'common',    creditValue: 65,    weight: 105 },
  { id: 'p07', name: 'Broken Compass',    imageUrl: pic(70),  rarity: 'uncommon',  creditValue: 200,   weight: 60  },
  { id: 'p08', name: 'Faded Map',         imageUrl: pic(80),  rarity: 'uncommon',  creditValue: 250,   weight: 55  },
  { id: 'p09', name: 'Cracked Lens',      imageUrl: pic(90),  rarity: 'uncommon',  creditValue: 300,   weight: 50  },
  { id: 'p10', name: 'Tarnished Ring',    imageUrl: pic(100), rarity: 'uncommon',  creditValue: 350,   weight: 45  },
  { id: 'p11', name: 'Strange Coin',      imageUrl: pic(110), rarity: 'uncommon',  creditValue: 280,   weight: 52  },
  { id: 'p12', name: 'Old Pocket Watch',  imageUrl: pic(120), rarity: 'rare',      creditValue: 800,   weight: 20  },
  { id: 'p13', name: 'Painted Dagger',    imageUrl: pic(130), rarity: 'rare',      creditValue: 950,   weight: 18  },
  { id: 'p14', name: 'Crystal Vial',      imageUrl: pic(140), rarity: 'rare',      creditValue: 750,   weight: 22  },
  { id: 'p15', name: 'Silver Locket',     imageUrl: pic(150), rarity: 'rare',      creditValue: 1100,  weight: 15  },
  { id: 'p16', name: 'Engraved Flask',    imageUrl: pic(160), rarity: 'rare',      creditValue: 900,   weight: 17  },
  { id: 'p17', name: 'Obsidian Cube',     imageUrl: pic(170), rarity: 'epic',      creditValue: 3000,  weight: 5   },
  { id: 'p18', name: 'Holographic Card',  imageUrl: pic(180), rarity: 'epic',      creditValue: 4500,  weight: 3   },
  { id: 'p19', name: 'Glowing Shard',     imageUrl: pic(190), rarity: 'epic',      creditValue: 3500,  weight: 4   },
  { id: 'p20', name: 'The Infinite Box',  imageUrl: pic(200), rarity: 'legendary', creditValue: 25000, weight: 1   },
];

const totalWeight = prizes.reduce((s, p) => s + p.weight, 0);

export const mockPrizePool: PrizePool = {
  id: 'pool-mystery-01',
  prizes,
  totalWeight,
};
