/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Planet } from './types';
import { PLANETS } from './data/planets';
import { sounds } from './utils/sound';
import SolarSystemCanvas from './components/SolarSystemCanvas';
import PlanetDetails from './components/PlanetDetails';
import AstronomyQuiz from './components/AstronomyQuiz';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, Trophy, Volume2, VolumeX, Sparkles, 
  HelpCircle, Rocket, ShieldCheck, Sun, Info, Target, ChevronRight
} from 'lucide-react';

export default function App() {
  const [selectedPlanet, setSelectedPlanet] = useState<Planet | null>(null);
  const [timeSpeed, setTimeSpeed] = useState<number>(1);
  const [score, setScore] = useState<number>(() => {
    const saved = localStorage.getItem('solar_explorer_score');
    return saved ? parseInt(saved, 10) : 0;
  });
  
  const [discoveredPlanets, setDiscoveredPlanets] = useState<string[]>(() => {
    const saved = localStorage.getItem('solar_explorer_discovered');
    return saved ? JSON.parse(saved) : [];
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [generalQuizActive, setGeneralQuizActive] = useState<boolean>(false);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('solar_explorer_score', score.toString());
  }, [score]);

  useEffect(() => {
    localStorage.setItem('solar_explorer_discovered', JSON.stringify(discoveredPlanets));
  }, [discoveredPlanets]);

  // Compute Cadet rank badges based on accumulated score
  const getRank = (pts: number) => {
    if (pts < 200) return { name: 'Kadet Junior Kosmis', lvl: 'Lv 1', color: 'text-slate-300 border-white/10 bg-white/5' };
    if (pts < 500) return { name: 'Penjelajah Sumbu Orbit', lvl: 'Lv 2', color: 'text-blue-400 border-blue-500/20 bg-blue-600/10' };
    if (pts < 1000) return { name: 'Letnan Navigator Voyager', lvl: 'Lv 3', color: 'text-amber-400 border-amber-500/20 bg-amber-600/10' };
    if (pts < 2000) return { name: 'Komandan Armada Galaksi', lvl: 'Lv 4', color: 'text-blue-300 border-blue-400/20 bg-blue-500/10' };
    return { name: 'Ahli Astrofisika Agung', lvl: 'Lv MAX', color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' };
  };

  const rank = getRank(score);

  const handleSelectPlanet = (planet: Planet) => {
    setSelectedPlanet(planet);
    setGeneralQuizActive(false); // Close general quiz when focused on a planet
  };

  const handleAddScore = (points: number) => {
    if (points <= 0) return;
    setScore(prev => prev + points);
  };

  const handleMarkDiscovered = (planetId: string) => {
    if (!discoveredPlanets.includes(planetId)) {
      setDiscoveredPlanets(prev => [...prev, planetId]);
      handleAddScore(150); // bonus 150 points for first certification!
      sounds.playSuccess();
    }
  };

  const toggleSound = () => {
    const nextState = sounds.toggle();
    setSoundEnabled(nextState);
    sounds.playClick();
  };

  const handleStartGeneralQuiz = () => {
    setGeneralQuizActive(true);
    setSelectedPlanet(null); // Close planet details when jumping to trivia
    sounds.playRadar();
  };

  const resetAllProgress = () => {
    if (window.confirm('Apakah Anda yakin ingin menyetel ulang seluruh kemajuan petualangan luar angkasa Anda?')) {
      setScore(0);
      setDiscoveredPlanets([]);
      setSelectedPlanet(null);
      setGeneralQuizActive(false);
      localStorage.clear();
      sounds.playExplode();
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#020204] text-[#e2e8f0] flex flex-col font-sans select-none antialiased relative overflow-x-hidden" id="space-applet-root">
      
      {/* Background Starfield Simulation Overlay */}
      <div className="absolute inset-0 opacity-20 pointer-events-none z-0">
        <div className="absolute top-10 left-20 w-1 h-1 bg-white rounded-full"></div>
        <div className="absolute top-40 left-80 w-0.5 h-0.5 bg-blue-200 rounded-full"></div>
        <div className="absolute top-60 right-20 w-1 h-1 bg-white rounded-full"></div>
        <div className="absolute bottom-20 left-[33%] w-0.5 h-0.5 bg-yellow-100 rounded-full"></div>
        <div className="absolute bottom-40 right-[25%] w-1 h-1 bg-white rounded-full"></div>
        <div className="absolute top-[50%] right-[50%] w-0.5 h-0.5 bg-red-200 rounded-full"></div>
      </div>

      {/* Top Navigation / HUD Bar */}
      <header className="h-16 border-b border-white/10 bg-black/40 backdrop-blur-md px-6 flex flex-col sm:flex-row justify-between items-center gap-4 z-20 shrink-0" id="deck-navbar">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-blue-500 flex items-center justify-center" id="app-launcher-logo">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-widest text-white uppercase flex items-center gap-1.5 leading-none">
              SOLAR EXPLORER <span className="text-blue-500 font-mono text-[10px] font-bold opacity-[0.7]">v2.6</span>
            </h1>
            <p className="text-[9px] text-blue-400/60 font-mono uppercase tracking-tighter mt-0.5">Deep Space Telemetry Active</p>
          </div>
        </div>

        {/* Space Stats HUD */}
        <div className="flex items-center gap-3 justify-end" id="app-hud-stats">
          
          {/* Rank Badge */}
          <div className={`border px-3 py-1 rounded-lg flex items-center gap-1.5 ${rank.color}`} title="Pangkat Astronot Anda">
            <span className="text-[9px] font-mono font-bold tracking-tight bg-black/40 py-0.5 px-1.5 rounded uppercase">
              {rank.lvl}
            </span>
            <span className="text-[11px] font-semibold tracking-tight">{rank.name}</span>
          </div>

          {/* Credits Score */}
          <div className="bg-white/5 border border-white/10 px-3 py-1 rounded-lg flex items-center gap-2" id="credits-hud-score">
            <Trophy size={13} className="text-amber-400 animate-pulse" />
            <div className="flex flex-col text-right">
              <span className="text-[8px] font-mono text-slate-500 uppercase leading-none">Kredit Sains</span>
              <span className="text-[11px] font-bold text-amber-300 leading-none mt-0.5">{score} <span className="text-[8px] text-slate-400">pts</span></span>
            </div>
          </div>

          {/* Volume control toggles */}
          <button 
            onClick={toggleSound}
            className={`p-1.5 rounded-lg border transition-all ${
              soundEnabled 
                ? 'bg-blue-600/20 border-blue-500/50 text-blue-400 shadow-glow' 
                : 'bg-black/40 border-white/10 text-slate-600'
            }`}
            title={soundEnabled ? "Mute Suara" : "Unmute Suara"}
            id="btn-sound-toggle"
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>
        </div>
      </header>

      {/* Main Bridge Layout Grid */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden z-10" id="dashboard-bridge-grid">
        
        {/* Left Column: Outer Space Simulator (takes 7 columns) */}
        <section className="lg:col-span-7 xl:col-span-8 flex flex-col h-[50vh] lg:h-[73vh]" id="panel-canvas-col">
          <SolarSystemCanvas
            onSelectPlanet={handleSelectPlanet}
            selectedPlanetId={selectedPlanet ? selectedPlanet.id : null}
            timeSpeed={timeSpeed}
            setTimeSpeed={setTimeSpeed}
          />
        </section>

        {/* Right Column: Telescopic Interactive Panels (takes 5 columns) */}
        <section className="lg:col-span-5 xl:col-span-4 flex flex-col h-auto lg:h-[73vh] min-h-[400px] overflow-hidden" id="panel-details-col">
          <AnimatePresence mode="wait">
            
            {/* If General Trivia Quiz is active */}
            {generalQuizActive && (
              <motion.div
                key="quiz-outer-container"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full flex flex-col"
              >
                <AstronomyQuiz
                  currentScore={score}
                  onAddScore={handleAddScore}
                  onClose={() => {
                    setGeneralQuizActive(false);
                    sounds.playClick();
                  }}
                />
              </motion.div>
            )}

            {/* If a Planet details panel is selected */}
            {selectedPlanet && !generalQuizActive && (
              <motion.div
                key={`planet-details-${selectedPlanet.id}`}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="h-full flex flex-col overflow-hidden bg-black/40 backdrop-blur-md border border-white/10 rounded-xl shadow-2xl"
              >
                <PlanetDetails
                  planet={selectedPlanet}
                  onClose={() => {
                    setSelectedPlanet(null);
                    sounds.playClick();
                  }}
                  onAddScore={handleAddScore}
                  onMarkDiscovered={handleMarkDiscovered}
                  isDiscovered={discoveredPlanets.includes(selectedPlanet.id)}
                />
              </motion.div>
            )}

            {/* Default Welcome Home Bridge Console */}
            {!selectedPlanet && !generalQuizActive && (
              <motion.div
                key="welcome-panel"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="h-full bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-5 flex flex-col justify-between overflow-y-auto shadow-2xl space-y-6"
                id="panel-welcome-card"
              >
                <div className="space-y-4">
                  {/* Space Icon Header */}
                  <div className="flex items-center gap-2 pb-3 border-b border-white/10" id="welcome-title-row">
                    <Rocket className="text-blue-400 animate-pulse" size={16} />
                    <h3 className="font-bold text-white text-xs uppercase tracking-widest font-sans">Pusat Kendali Voyager</h3>
                  </div>

                  {/* Intro greeting */}
                  <div className="space-y-1.5">
                    <h4 className="text-sm font-bold text-white leading-snug font-sans uppercase tracking-wider">Jelajahi Tata Surya 3D</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed antialiased">
                      Selamat datang di sistem navigasi teleskopik mandiri. Gunakan mouse untuk memutar orbit planet, cubit/gulir untuk memperbesar sudut pandang, serta kumpulkan info sains tata surya.
                    </p>
                  </div>

                  {/* Research progress indicators */}
                  <div className="bg-white/5 p-4 rounded-lg border border-white/10 space-y-3" id="research-progress-card">
                    <span className="text-[9px] font-mono tracking-wider text-blue-400 uppercase block">Laporan Sertifikat Penelitian (Discovered)</span>
                    
                    <div className="flex items-center justify-between font-mono text-xs text-slate-300">
                      <span>Progres Pencapaian:</span>
                      <strong className="text-blue-300">{discoveredPlanets.length} / 8 Planet</strong>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full bg-black/40 rounded-full h-1.5 overflow-hidden border border-white/5">
                      <div 
                        className="bg-gradient-to-r from-blue-600 to-blue-400 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${(discoveredPlanets.length / 8) * 100}%` }}
                      />
                    </div>

                    {/* Checklist of certified explorer planets */}
                    <div className="grid grid-cols-2 gap-1.5 pt-2" id="discovered-planets-checklist">
                      {PLANETS.map((p) => {
                        const isCert = discoveredPlanets.includes(p.id);
                        return (
                          <div 
                            key={p.id}
                            onClick={() => {
                              handleSelectPlanet(p);
                              sounds.playClick();
                            }}
                            className={`flex items-center gap-1.5 p-1 px-2 rounded cursor-pointer transition-all ${
                              isCert 
                                ? 'bg-blue-600/20 border border-blue-500/40 text-blue-300 shadow-glow' 
                                : 'bg-black/30 border border-white/5 text-slate-400 hover:text-slate-200 hover:border-white/20'
                            }`}
                            id={`certified-check-${p.id}`}
                          >
                            <span className="text-[9px]">{isCert ? '⭐' : '⭕'}</span>
                            <span className="text-[10px] font-medium truncate">{p.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Scientific guidance list */}
                  <div className="space-y-2" id="scientific-guidance-card">
                    <span className="text-[9px] font-mono tracking-wider text-amber-400 uppercase block">Tujuan Misi Akademi:</span>
                    <div className="space-y-1.5">
                      {[
                        { text: 'Klik planet di orbit, pelajari data fisik dan trivia kuncinya di Ensiklopedia.', icon: <Info size={11} className="text-blue-400" /> },
                        { text: 'Masuki tab jump gravitasi untuk menyimulasikan kelentingan astronot di planet lain.', icon: <Target size={11} className="text-blue-400" /> },
                        { text: 'Bantu Robot Rover menambang spesimen berharga di bawah gravitasi ekstrem.', icon: <Rocket size={11} className="text-blue-400" /> },
                        { text: 'Selesaikan tantangan kuis planet & kuis umum ilmu astronomis.', icon: <HelpCircle size={11} className="text-amber-400" /> }
                      ].map((task, k) => (
                        <div key={k} className="flex gap-2 text-[10px] text-slate-400 items-start leading-snug">
                          <span className="mt-0.5">{task.icon}</span>
                          <span>{task.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Foot buttons */}
                <div className="space-y-2 pt-4 border-t border-white/10" id="welcome-action-buttons">
                  <button
                    onClick={handleStartGeneralQuiz}
                    className="w-full bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-semibold py-2 px-4 rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-glow-blue transition-all uppercase tracking-widest font-display whitespace-nowrap"
                    id="btn-trigger-general-quiz"
                  >
                    <HelpCircle size={14} />
                    Mulai Uji Kuis Cerdas Astronomi (+100 pts)
                  </button>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        // Pick random planet to jumpstart exploration
                        const rand = PLANETS[Math.floor(Math.random() * PLANETS.length)];
                        handleSelectPlanet(rand);
                      }}
                      className="flex-1 bg-black/40 hover:bg-white/5 text-slate-300 py-2 border border-white/10 rounded-lg text-[10px] transition-colors flex items-center justify-center gap-1 uppercase tracking-wider font-display font-medium"
                      id="btn-random-planet"
                    >
                      <span>Planet Acak</span>
                      <ChevronRight size={11} />
                    </button>
                    
                    <button
                      onClick={resetAllProgress}
                      className="px-3 bg-red-950/10 hover:bg-red-950/30 text-red-400 hover:text-red-300 border border-red-950/40 py-2 rounded-lg text-[10px] font-mono transition-colors uppercase tracking-wider font-display"
                      title="Reset Kemajuan"
                      id="btn-reset-cosmos-progress"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* Bottom Interface Log / Cosmic Deck Status Bar Footer */}
      <footer className="h-auto md:h-12 border-t border-white/10 bg-black/60 flex flex-col md:flex-row items-center justify-between px-6 py-3 md:py-0 gap-3 z-10 shrink-0" id="deck-footer">
        <div className="flex-1 flex flex-wrap gap-6 items-center justify-center md:justify-start">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-blue-500 font-mono font-bold tracking-widest">ST_COORD:</span>
            <span className="text-[10px] text-gray-400 font-mono">X: 142.22 Y: 890.11 Z: -12.40</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-green-500 font-mono font-bold tracking-widest">STATUS DECK:</span>
            <span className="text-[10px] text-gray-400 font-mono uppercase">ONLINE (STASIUN BUMI 2026)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-green-500 font-mono font-bold tracking-widest">SIGNAL:</span>
            <div className="flex gap-0.5 items-end">
               <div className="w-1 h-2 bg-green-500"></div>
               <div className="w-1 h-3 bg-green-500"></div>
               <div className="w-1 h-2.5 bg-green-500"></div>
               <div className="w-1 h-4 bg-green-500"></div>
            </div>
          </div>
        </div>
        <div className="text-[10px] text-gray-500 font-mono tracking-wider text-center md:text-right">
          LATENCY: 1.2s | PKT_LOSS: 0.00% | SOLAR-VOYAGER ENGINE v2.6
        </div>
      </footer>
    </div>
  );
}
