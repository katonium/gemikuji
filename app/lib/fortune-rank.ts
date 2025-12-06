// app/lib/fortune-rank.ts
import { FORTUNE_RANKS, FortuneRank } from "./types";

/**
 * Randomly select a fortune rank with weighted probability
 * More positive ranks have higher probability
 */
export function pollFortuneRank(): FortuneRank {
  // Weights for each rank (higher index = worse fortune)
  // Give more weight to positive/neutral ranks
  const weights = [
    15, // 超吉 - super rare
    25, // 大吉 - great luck
    30, // 中吉 - medium-great luck
    40, // 小吉 - small-great luck
    50, // 吉 - luck
    40, // 末吉 - least luck
    30, // 凶 - bad luck
    5,  // 大凶 - great bad luck (rare)
  ];

  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  let random = Math.random() * totalWeight;

  for (let i = 0; i < FORTUNE_RANKS.length; i++) {
    random -= weights[i];
    if (random <= 0) {
      return FORTUNE_RANKS[i];
    }
  }

  // Fallback (should never reach here)
  return FORTUNE_RANKS[4]; // 吉
}

/**
 * Get both brother and younger fortune ranks
 */
export function pollBothFortuneRanks(): {
  brother: FortuneRank;
  younger: FortuneRank;
} {
  return {
    brother: pollFortuneRank(),
    younger: pollFortuneRank(),
  };
}
