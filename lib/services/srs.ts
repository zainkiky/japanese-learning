// SRS (Spaced Repetition System) Algorithm Implementation
// Based on SM-2 algorithm for optimal review scheduling

export interface SRSData {
  easeFactor: number; // 1.3 to 3.0 multiplier (stored as integer 130-300)
  interval: number;   // days until next review
  nextReview: Date;
  correctCount: number;
  incorrectCount: number;
  isLearned: boolean;
}

export interface ReviewResult {
  quality: number; // 0-5 (0=wrong, 5=perfect)
}

export interface UpdatedSRSData {
  easeFactor: number;
  interval: number;
  nextReview: Date;
  correctCount: number;
  incorrectCount: number;
  isLearned: boolean;
}

/**
 * Calculate new SRS values based on user response quality
 * @param current Current SRS data
 * @param result User's response quality (0-5)
 * @returns Updated SRS data
 */
export function calculateSRSUpdate(
  current: SRSData,
  result: ReviewResult
): UpdatedSRSData {
  let { easeFactor, interval, correctCount, incorrectCount, isLearned } = current;
  
  // Increment counters
  if (result.quality >= 3) {
    correctCount += 1;
  } else {
    incorrectCount += 1;
  }

  // Calculate quality-based ease factor adjustment
  if (result.quality < 3) {
    // Incorrect answer: reset interval and decrease ease factor
    interval = 1;
    easeFactor = Math.max(130, easeFactor - 15); // Minimum 1.3x
  } else {
    // Correct answer: increase interval based on ease factor
    if (current.interval === 1) {
      // First review after new item: 1 day if correct
      interval = 3;
    } else if (current.interval === 3) {
      // Second review: 6 days if correct
      interval = 7;
    } else {
      // Subsequent reviews: interval * easeFactor
      interval = Math.round(current.interval * (easeFactor / 100));
    }
    
    // Adjust ease factor based on quality
    const qualityAdjustment = (result.quality - 2) * 10; // -10 to +30
    easeFactor = Math.min(300, Math.max(130, easeFactor + qualityAdjustment)); // Keep between 1.3x and 3.0x
  }

  // Check if item is "learned" (3+ correct answers with <2 incorrect)
  if (correctCount >= 3 && incorrectCount < 2) {
    isLearned = true;
  }

  // Calculate next review date
  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + interval);

  return {
    easeFactor,
    interval,
    nextReview,
    correctCount,
    incorrectCount,
    isLearned
  };
}

/**
 * Initialize SRS data for a new flashcard
 * @returns Default SRS data for new items
 */
export function initializeSRS(): SRSData {
  return {
    easeFactor: 250, // Default 2.5x multiplier
    interval: 1,     // Start with 1 day interval
    nextReview: new Date(),
    correctCount: 0,
    incorrectCount: 0,
    isLearned: false
  };
}

/**
 * Get items due for review
 * @param items Array of flashcard items with SRS data
 * @returns Array of items that are due for review
 */
export function getDueItems<T extends { nextReview: Date | string }>(items: T[]): T[] {
  const now = new Date();
  return items.filter(item => {
    const nextReview = typeof item.nextReview === 'string' 
      ? new Date(item.nextReview) 
      : item.nextReview;
    return nextReview <= now;
  });
}

/**
 * Calculate the number of days until review
 */
export function daysUntilReview(nextReview: Date): number {
  const now = new Date();
  const diffTime = nextReview.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}