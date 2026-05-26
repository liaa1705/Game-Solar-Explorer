/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { QuizQuestion } from '../types';
import { GENERAL_QUIZ } from '../data/planets';
import { sounds } from '../utils/sound';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, HelpCircle, ArrowRight, RotateCcw, Award, Star, StarOff } from 'lucide-react';

interface AstronomyQuizProps {
  onAddScore: (points: number) => void;
  onClose: () => void;
  currentScore: number;
}

export default function AstronomyQuiz({ onAddScore, onClose, currentScore }: AstronomyQuizProps) {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [isChecked, setIsChecked] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [pointsEarnedSub, setPointsEarnedSub] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);

  const currentQuestion: QuizQuestion = GENERAL_QUIZ[currentIdx];

  const handleSelect = (idx: number) => {
    if (isChecked) return;
    setSelectedOpt(idx);
    sounds.playClick();
  };

  const handleCheck = () => {
    if (selectedOpt === null) return;
    setIsChecked(true);
    
    const isCorrect = selectedOpt === currentQuestion.answerIndex;
    if (isCorrect) {
      setCorrectCount(prev => prev + 1);
      setPointsEarnedSub(prev => prev + 100); // 100 points per general quiz correct
      sounds.playSuccess();
    } else {
      sounds.playExplode();
    }
  };

  const handleNext = () => {
    setSelectedOpt(null);
    setIsChecked(false);
    
    if (currentIdx + 1 < GENERAL_QUIZ.length) {
      setCurrentIdx(prev => prev + 1);
      sounds.playRadar();
    } else {
      setIsFinished(true);
      onAddScore(pointsEarnedSub);
      sounds.playSuccess();
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOpt(null);
    setIsChecked(false);
    setIsFinished(false);
    setPointsEarnedSub(0);
    setCorrectCount(0);
    sounds.playRadar();
  };

  return (
    <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden shadow-2xl p-6 max-w-xl mx-auto w-full text-slate-100 space-y-6" id="general-astronomy-quiz-component">
      {/* Quiz Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3" id="quiz-header-toolbar">
        <div className="flex items-center gap-2">
          <HelpCircle size={18} className="text-blue-400 animate-pulse" />
          <div>
            <h3 className="font-bold text-white text-base">Kuis Cerdas Astronomi</h3>
            <p className="text-[10px] text-slate-400 font-mono">Uji pemahaman kosmos umum Anda • 100 pts per tanya</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="text-[10px] uppercase tracking-wider font-mono bg-black/40 border border-white/10 hover:bg-white/5 py-1 px-2.5 rounded text-slate-400 hover:text-white transition-all shadow"
          id="btn-quit-general-quiz"
        >
          Keluar [X]
        </button>
      </div>

      <AnimatePresence mode="wait">
        {!isFinished ? (
          <motion.div
            key="quiz-body"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Question Progress bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                <span>Soal ke {currentIdx + 1} dari {GENERAL_QUIZ.length}</span>
                <span>Poin Terkumpul: {pointsEarnedSub} pts</span>
              </div>
              <div className="w-full bg-black/40 rounded-full h-1.5 border border-white/5 overflow-hidden">
                <div 
                  className="bg-blue-500 h-full transition-all duration-300" 
                  style={{ width: `${((currentIdx) / GENERAL_QUIZ.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Question title */}
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
              <h4 className="text-sm sm:text-base font-semibold leading-relaxed text-white">
                {currentQuestion.question}
              </h4>
            </div>

            {/* Answer Options */}
            <div className="flex flex-col gap-2" id="general-quiz-options">
              {currentQuestion.options.map((opt, oIdx) => {
                const isSelected = selectedOpt === oIdx;
                const isCorrect = oIdx === currentQuestion.answerIndex;
                
                let btnStyle = 'border-white/10 bg-black/20 text-slate-300 hover:bg-white/5';
                if (isSelected && !isChecked) {
                  btnStyle = 'border-blue-500 bg-blue-600/10 text-blue-200 font-medium';
                } else if (isChecked) {
                  if (isCorrect) {
                     btnStyle = 'border-emerald-500 bg-emerald-500/10 text-emerald-300 font-semibold';
                  } else if (isSelected) {
                     btnStyle = 'border-rose-500 bg-rose-500/10 text-rose-300';
                  } else {
                     btnStyle = 'border-white/5 opacity-40 text-slate-500';
                  }
                }

                return (
                  <button
                    key={oIdx}
                    disabled={isChecked}
                    onClick={() => handleSelect(oIdx)}
                    className={`w-full p-3.5 text-xs text-left rounded-xl border flex items-center gap-3 transition-all ${btnStyle}`}
                    id={`btn-gquiz-opt-${oIdx}`}
                  >
                    <span className="font-mono text-[9px] bg-[#020204] border border-white/10 py-0.5 px-2 rounded-md font-bold text-slate-400">
                      {String.fromCharCode(65 + oIdx)}
                    </span>
                    <span className="leading-tight">{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Explanation box */}
            {isChecked && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`p-3 rounded-xl border text-xs leading-relaxed ${
                  selectedOpt === currentQuestion.answerIndex
                    ? 'bg-emerald-950/20 border-emerald-500/20 text-slate-300'
                    : 'bg-rose-950/20 border-rose-500/20 text-slate-300'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5 mb-1">
                  {selectedOpt === currentQuestion.answerIndex ? (
                    <span className="text-emerald-400 flex items-center gap-1"><Star size={12} fill="currentColor" /> Benar! +100pts</span>
                  ) : (
                    <span className="text-rose-400 flex items-center gap-1"><StarOff size={12} /> Jawaban Kurang Tepat</span>
                  )}
                </div>
                <p className="antialiased">{currentQuestion.explanation}</p>
              </motion.div>
            )}

            {/* Action buttons */}
            <div className="flex justify-end pt-2">
              {!isChecked ? (
                <button
                  onClick={handleCheck}
                  disabled={selectedOpt === null}
                  className={`py-2 px-5 text-xs font-semibold rounded-lg text-white tracking-wider transition-all uppercase ${
                    selectedOpt === null
                      ? 'bg-white/5 border border-white/10 text-slate-500 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-500 active:scale-95 shadow-glow-blue'
                  }`}
                  id="btn-gquiz-check"
                >
                  Periksa Jawaban
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="py-2 px-5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white tracking-wider transition-all active:scale-95 shadow-glow-blue flex items-center gap-1.5 uppercase"
                  id="btn-gquiz-next"
                >
                  <span>{currentIdx + 1 < GENERAL_QUIZ.length ? 'Maju Soal' : 'Lihat Hasil Akhir'}</span>
                  <ArrowRight size={14} />
                </button>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="quiz-finished-layout"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-6 space-y-6"
            id="general-quiz-success-result"
          >
            <div className="relative inline-block" id="quiz-trophy-ring">
              <div className="text-5xl animate-bounce">🏆</div>
              <div className="absolute -top-1 -right-1 text-yellow-400 text-xl animate-ping">✨</div>
            </div>

            <div className="space-y-2">
              <h4 className="text-base font-bold text-white font-sans uppercase tracking-widest">Sertifikat Wisuda Akademi Kosmis</h4>
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                Luar biasa! Anda telah membuktikan pemahaman astronomi yang tangguh dalam Kuis Cerdas Tata Surya.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto text-left" id="quiz-achievement-table">
              <div className="bg-black/40 backdrop-blur p-3 rounded-lg border border-white/10">
                <span className="text-[9px] text-slate-500 block uppercase font-mono">Ketepatan Jawab</span>
                <span className="font-bold text-xs text-blue-400">{correctCount} / {GENERAL_QUIZ.length} Soal</span>
              </div>
              <div className="bg-black/40 backdrop-blur p-3 rounded-lg border border-white/10">
                <span className="text-[9px] text-slate-500 block uppercase font-mono">Bonus Skor Diraih</span>
                <span className="font-bold text-xs text-emerald-400">+{pointsEarnedSub} Poin</span>
              </div>
            </div>

            <div className="flex gap-3 justify-center pt-2">
              <button
                onClick={handleRestart}
                className="py-2 px-4 rounded-lg border border-white/10 text-xs text-slate-300 hover:bg-white/5 transition-colors flex items-center gap-1.5 uppercase"
                id="btn-restart-quiz"
              >
                <RotateCcw size={13} />
                Ulangi Kuis
              </button>
              <button
                onClick={onClose}
                className="py-2 px-5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-glow-blue uppercase"
                id="btn-quiz-done"
              >
                <Award size={13} />
                Kembali ke Lab
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
