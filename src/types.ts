/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Planet {
  id: string;
  name: string;
  color: string;
  colorSec: string;
  size: number; // visually rendered size
  realSizeKm: number;
  distance: number; // orbital radius
  orbitalSpeed: number; // rotation speed factor
  description: string;
  triviaList: string[];
  mass: string;
  gravity: number; // m/s^2
  tempRange: string;
  dayLength: string;
  yearLength: string;
  satellites: string[];
  atmosphere: string[];
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface GameState {
  score: number;
  rank: string;
  discoveredPlanets: string[];
  quizCompletedCount: number;
  unlockedContent: string[];
}
