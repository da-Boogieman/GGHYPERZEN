import { discretize } from './Sexagesimal';
import type { HexagramReading } from '../../types/loom';

const HEXAGRAM_NAMES = [
  'Qian, The Creative', 'Kun, The Receptive', 'Zhun, Difficulty at the Beginning',
  'Meng, Youthful Folly', 'Xu, Waiting', 'Song, Conflict', 'Shi, The Army',
  'Bi, Holding Together', 'Xiao Xu, Small Taming', 'Lü, Treading', 'Tai, Peace',
  'Pi, Standstill', 'Tong Ren, Fellowship', 'Da You, Great Possession',
  'Qian, Modesty', 'Yu, Enthusiasm', 'Sui, Following', 'Gu, Decay',
  'Lin, Approach', 'Guan, Contemplation', 'Shi He, Biting Through', 'Bi, Grace',
  'Bo, Splitting Apart', 'Fu, Return', 'Wu Wang, Innocence', 'Da Xu, Great Taming',
  'Yi, Nourishment', 'Da Guo, Great Excess', 'Kan, The Abysmal', 'Li, The Clinging',
  'Xian, Influence', 'Heng, Duration', 'Dun, Retreat', 'Da Zhuang, Great Power',
  'Jin, Progress', 'Ming Yi, Darkening of the Light', 'Jia Ren, The Family',
  'Kui, Opposition', 'Jian, Obstruction', 'Xie, Deliverance', 'Sun, Decrease',
  'Yi, Increase', 'Guai, Breakthrough', 'Gou, Coming to Meet', 'Cui, Gathering',
  'Sheng, Pushing Upward', 'Kun, Oppression', 'Jing, The Well', 'Ge, Revolution',
  'Ding, The Cauldron', 'Zhen, Arousing Thunder', 'Gen, Keeping Still',
  'Jian, Development', 'Gui Mei, The Marrying Maiden', 'Feng, Abundance',
  'Lü, The Wanderer', 'Xun, The Gentle', 'Dui, The Joyous', 'Huan, Dispersion',
  'Jie, Limitation', 'Zhong Fu, Inner Truth', 'Xiao Guo, Small Excess',
  'Ji Ji, After Completion', 'Wei Ji, Before Completion'
];

const TRIGRAMS = [
  { name: 'Kun', element: 'Earth' },
  { name: 'Zhen', element: 'Thunder' },
  { name: 'Kan', element: 'Water' },
  { name: 'Dui', element: 'Lake' },
  { name: 'Gen', element: 'Mountain' },
  { name: 'Li', element: 'Fire' },
  { name: 'Xun', element: 'Wind' },
  { name: 'Qian', element: 'Heaven' }
];

const YANG_THRESHOLD = 30;

export function readHexagram(states: number[]): HexagramReading {
  const lines: number[] = states
    .slice(0, 6)
    .map(state => (discretize(state) >= YANG_THRESHOLD ? 1 : 0));
  const bits = lines.reduce((sum, bit, i) => sum + bit * Math.pow(2, i), 0);

  const lower = TRIGRAMS[bits & 7];
  const upper = TRIGRAMS[(bits >> 3) & 7];

  return {
    bits,
    kingWen: bits + 1,
    name: HEXAGRAM_NAMES[bits],
    judgment: `${upper.name} (${upper.element}) above ${lower.name} (${lower.element})`
  };
}
