/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Planet } from '../types';
import { sounds } from '../utils/sound';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Info, Weight, Trophy, HelpCircle, 
  Orbit, Compass, ShieldAlert, Sparkles, 
  ArrowLeftRight, Rocket, Timer, Sun, Flame, Zap
} from 'lucide-react';

interface PlanetDetailsProps {
  planet: Planet;
  onClose: () => void;
  onAddScore: (points: number) => void;
  onMarkDiscovered: (planetId: string) => void;
  isDiscovered: boolean;
}

type TabType = 'sains' | 'gravitasi' | 'rover' | 'kuis';

interface MineralSample {
  id: number;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  type: 'mineral' | 'debris';
  name: string;
  points: number;
  color: string;
}

export default function PlanetDetails({
  planet,
  onClose,
  onAddScore,
  onMarkDiscovered,
  isDiscovered
}: PlanetDetailsProps) {
  const [activeTab, setActiveTab] = useState<TabType>('sains');

  // --- TAB 2: GRAVITY JUMP SIMULATOR STATE ---
  const [character, setCharacter] = useState<'astronot' | 'kucing' | 'robot'>('astronot');
  const [isJumping, setIsJumping] = useState<boolean>(false);
  const [jumpHeight, setJumpHeight] = useState<number>(0); // in meters
  const [jumpTimeElapsed, setJumpTimeElapsed] = useState<number>(0); // in seconds
  const jumpAnimRef = useRef<number | null>(null);

  // --- TAB 3: ROVER MINER STATE ---
  const [roverX, setRoverX] = useState<number>(50); // percentage 5-95
  const [roverScore, setRoverScore] = useState<number>(0);
  const [roverLives, setRoverLives] = useState<number>(3);
  const [roverGamePlaying, setRoverGamePlaying] = useState<boolean>(false);
  const [roverGameFinished, setRoverGameFinished] = useState<boolean>(false);
  const [minerals, setMinerals] = useState<MineralSample[]>([]);
  const roverGameTimer = useRef<number | null>(null);
  const mineralIdCounter = useRef<number>(0);
  const mineralSpawnTimer = useRef<number | null>(null);

  // --- TAB 4: PLANET MINI-QUIZ STATE ---
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [quizSelectedAnswer, setQuizSelectedAnswer] = useState<number | null>(null);
  const [quizChecked, setQuizChecked] = useState<boolean>(false);
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);
  const [quizSucessCount, setQuizSuccessCount] = useState<number>(0);

  // Planet specific questions
  const planetQuestions = {
    mercurius: [
      {
        q: "Berapa lama waktu revolusi Merkurius (satu tahun Merkurius)?",
        o: ["88 hari Bumi", "365 hari Bumi", "243 hari Bumi", "30 hari Bumi"],
        a: 0,
        exp: "Merkurius memiliki orbit tercepat di Tata Surya, hanya membutuhkan 88 hari Bumi untuk mengelilingi Matahari."
      },
      {
        q: "Mengapa suhu malam di Merkurius bisa sangat dingin (-180°C)?",
        o: [
          "Karena letaknya paling jauh dari Matahari",
          "Karena tidak memiliki atmosfer tebal untuk menahan panas",
          "Karena ditutupi oleh gletser es padat",
          "Karena air lautnya langsung membeku"
        ],
        a: 1,
        exp: "Tanpanya termos atmosfer tebal, panas matahari langsung terpantul kembali ke luar angkasa saat wilayah tersebut menghadap kegelapan malam."
      }
    ],
    venus: [
      {
        q: "Apa sebutan terkenal dari planet Venus?",
        o: ["Bintang Kejora / Kembaran Bumi", "Planet Merah", "Planet Cincin", "Penguasa Gas"],
        a: 0,
        exp: "Venus disebut Bintang Kejora karena bersinar terang fajar/senja, dan Kembaran Bumi dibilang ukurannya mirip Bumi."
      },
      {
        q: "Bagaimana sifat putaran rotasi planet Venus?",
        o: ["Sangat cepat (10 jam)", "Kearah bawah kutub", "Berlawanan dengan planet lain dan sangat lambat", "Sejajar dengan garis orbit Bumi"],
        a: 2,
        exp: "Venus berotasi retrograde (timur ke barat) lambat sekali sehingga 1 hari di Venus lebih panjang dibanding 1 tahun revolusinya!"
      }
    ],
    bumi: [
      {
        q: "Berapa persentase wilayah Bumi yang diselimuti oleh air?",
        o: ["Hanya 25%", "Sekitar 50%", "Persis 95%", "Sekitar 71%"],
        a: 3,
        exp: "Lautan asin melimpah menutupi sekitar 71% dari permukaan Bumi secara keseluruhan."
      },
      {
        q: "Komponen gas terbanyak di selubung atmosfer Bumi adalah...",
        o: ["Oksigen (O2)", "Nitrogen (N2)", "Karbon Dioksida (CO2)", "Helium (He)"],
        a: 1,
        exp: "Atmosfer kita didominasi oleh gas nitrogen yang murni sekitar 78%, diikuti oksigen sekitar 21%."
      }
    ],
    mars: [
      {
        q: "Apa nama gunung berapi tertinggi di Tata Surya kita yang ada di Mars?",
        o: ["Mount Everest", "Olympus Mons", "Mauna Kea", "Gunung Krakatau di Mars"],
        a: 1,
        exp: "Olympus Mons adalah gunung berapi tameng raksasa setinggi 21-25 km, tiga kali tinggi Everest!"
      },
      {
        q: "Satelit alami (bulan) milik Mars dinamakan...",
        o: ["Phobos dan Deimos", "Io dan Europa", "Triton dan Titan", "Luna dan Charon"],
        a: 0,
        exp: "Mars dikitari oleh dua satelit alami asteroid tidak beraturan kecil bernama Phobos (ketakutan) dan Deimos (kengerian)."
      }
    ],
    yupiter: [
      {
        q: "Bintik Merah Raksasa (Great Red Spot) khas Yupiter sebenarnya adalah...",
        o: ["Lautan magma vulkanik", "Badai topan kolosal purba", "Danau gas metana", "Pantulan cahaya matahari"],
        a: 1,
        exp: "Ini adalah badai pusaran antisiklon kolosal raksasa yang lebih lebar dari bumi dan telah mengamuk lebih dari 300 tahun."
      },
      {
        q: "Berapa lama Yupiter menyelesaikan satu putaran rotasi penuhnya?",
        o: ["24 jam", "10 hari", "Sekitar 10 jam", "88 hari Bumi"],
        a: 2,
        exp: "Yupiter adalah planet berotasi tercepat di Tata Surya, hanya membutuhkan waktu sekitar 9 jam 56 menit saja!"
      }
    ],
    saturnus: [
      {
        q: "Material apa yang mendominasi pembentukan cincin elok Saturnus?",
        o: ["Awan gas beracun warna kuning", "Material magnetik besi", "Bongkahan es murni air, debu, dan batuan", "Emas cair angkasa"],
        a: 2,
        exp: "Cincinnya tersusun atas triliunan butiran es air beku (99%) berukuran butiran debu hingga bongkahan besar."
      },
      {
        q: "Bulan Saturnus mana yang terkenal memiliki samudra air di balik selubung es kutubnya?",
        o: ["Mimas", "Enceladus", "Triton", "Phobos"],
        a: 1,
        exp: "Enceladus memancarkan geyser air es aktif di kutub selatannya, mengindikasikan samudra cair hangat di balik kerak esnya."
      }
    ],
    uranus: [
      {
        q: "Kenapa Uranus berotasi dengan sangat unik?",
        o: [
          "Maju mundur secara acak",
          "Miring 98 derajat sehingga menggelinding menyamping",
          "Berputar secepat peluru",
          "Tidak berotasi sama sekali"
        ],
        a: 1,
        exp: "Uranus miring ekstrem diduga karena hantaman kosmik masif di masa mudanya, menjadikannya seolah menggelinding menyamping."
      },
      {
        q: "Gas apa yang membuat atmosfer Uranus berwarna biru-teal pucat?",
        o: ["Klorin kuning", "Gas Metana (CH4)", "Karbon monoksida", "Uap belerang murni"],
        a: 1,
        exp: "Keberadaan gas metana menyerap cahaya merah dari Matahari dan memantulkan spektrum biru-cyan pucat ke mata kita."
      }
    ],
    neptunus: [
      {
        q: "Berapa kecepatan angin tertinggi yang bisa berembus di planet Neptunus?",
        o: ["210 km/jam", "50 km/jam", "Setara badai pasir Bumi", "Mencapai lebih dari 2.100 km/jam (Supersonik)"],
        a: 3,
        exp: "Neptunus memecahkan rekor badai tercepat di Tata Surya kita dengan kecepatan angin melampaui hambatan suara."
      },
      {
        q: "Apa nama satelit alami terbesar Neptunus yang mengorbit terbalik?",
        o: ["Triton", "Titan", "Charon", "Europa"],
        a: 0,
        exp: "Triton adalah satelit beku yang mengorbit secara retrogard (mundur), diprediksi diculik dari sabuk Kuiper luar."
      }
    ]
  };

  const activeQuestions = planetQuestions[planet.id as keyof typeof planetQuestions] || [
    {
      q: "Planet ini mengitari Matahari dalam lintasan orbit berbentuk...",
      o: ["Bulat sempurna", "Segitiga siku-siku", "Elips", "Tolak Angin"],
      a: 2,
      exp: "Semua lintasan edar orbit planet berbentuk elips sesuai dengan Hukum Keppler Pertama."
    }
  ];

  // Sounds control inside tabs
  useEffect(() => {
    sounds.playRadar();
  }, [activeTab]);

  // RESET state on planet changed
  useEffect(() => {
    setActiveTab('sains');
    setQuizIndex(0);
    setQuizSelectedAnswer(null);
    setQuizChecked(false);
    setQuizCompleted(false);
    setQuizSuccessCount(0);
    setRoverGamePlaying(false);
    setRoverGameFinished(false);
    setRoverScore(0);
    setRoverLives(3);
    setMinerals([]);
    setIsJumping(false);
    setJumpHeight(0);
    setJumpTimeElapsed(0);
    if (jumpAnimRef.current) cancelAnimationFrame(jumpAnimRef.current);
    if (roverGameTimer.current) clearInterval(roverGameTimer.current);
    if (mineralSpawnTimer.current) clearInterval(mineralSpawnTimer.current);
  }, [planet]);

  // Clean-up timers on unmount
  useEffect(() => {
    return () => {
      if (jumpAnimRef.current) cancelAnimationFrame(jumpAnimRef.current);
      if (roverGameTimer.current) clearInterval(roverGameTimer.current);
      if (mineralSpawnTimer.current) clearInterval(mineralSpawnTimer.current);
    };
  }, []);


  // ==================== TAB 2: GRAVITY JUMP SIMULATOR LOGIC ====================
  // Math: y(t) = v0 * t - 0.5 * g * t^2
  // We trigger animation
  const handleJump = () => {
    if (isJumping) return;
    setIsJumping(true);
    sounds.playJump();
    
    const v0 = 4.5; // initial velocity in m/s (standard jump power)
    const g = planet.gravity; // m/s^2
    const startTime = performance.now();
    
    const animate = (now: number) => {
      const elapsedSec = (now - startTime) / 1000;
      // Real physics calculation
      const currentH = v0 * elapsedSec - 0.5 * g * (elapsedSec ** 2);
      
      if (currentH < 0) {
        // Landed
        setJumpHeight(0);
        setJumpTimeElapsed(2 * v0 / g);
        setIsJumping(false);
        sounds.playBeep(220, 'square', 0.1); // Thud sound
      } else {
        setJumpHeight(currentH);
        setJumpTimeElapsed(elapsedSec);
        jumpAnimRef.current = requestAnimationFrame(animate);
      }
    };
    
    jumpAnimRef.current = requestAnimationFrame(animate);
  };

  // Peak Height: H = v0^2 / 2g. Hang Time: T = 2 * v0 / g
  const v0_ref = 4.5;
  const theoreticalMaxH = (v0_ref ** 2) / (2 * planet.gravity);
  const theoreticalAirTime = (2 * v0_ref) / planet.gravity;


  // ==================== TAB 3: ROVER MINERALS MINER LOGIC ====================
  const handleStartRoverGame = () => {
    setRoverScore(0);
    setRoverLives(3);
    setRoverGamePlaying(true);
    setRoverGameFinished(false);
    setMinerals([]);
    mineralIdCounter.current = 0;
    sounds.playSuccess();

    // 1. Movement key listeners in game
    const handleKeys = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') {
        setRoverX(prev => Math.max(5, prev - 8));
      }
      if (e.key === 'ArrowRight' || e.key === 'd') {
        setRoverX(prev => Math.min(95, prev + 8));
      }
    };
    window.addEventListener('keydown', handleKeys);

    // 2. Game loop timer (Ticks at 60fps / 16ms approx)
    let lastTime = performance.now();
    const gameTick = setInterval(() => {
      setMinerals((prevMinerals) => {
        // Fall down according to planet's gravity factor
        const fallSpeed = 0.5 + (planet.gravity * 0.12);
        
        const updated = prevMinerals.map(m => ({ ...m, y: m.y + fallSpeed }));
        
        // Check collisions with Rover
        // Rover is situated at y = 82% to 92%, width is about 15% (roverX - 7.5 to roverX + 7.5)
        const kept: MineralSample[] = [];
        
        updated.forEach(m => {
          if (m.y >= 80 && m.y <= 92 && Math.abs(m.x - roverX) < 10) {
            // Picked up!
            if (m.type === 'mineral') {
              setRoverScore(s => s + m.points);
              sounds.playCollect();
            } else {
              setRoverLives(l => {
                const updatedLives = l - 1;
                sounds.playExplode();
                if (updatedLives <= 0) {
                  // Game over
                  handleStopRoverGame(true, roverScore + m.points); // wait, let's trigger stop properly outside state setter
                }
                return updatedLives;
              });
            }
          } else if (m.y < 98) {
            kept.push(m);
          } else {
            // Hit ground without catching
            if (m.type === 'mineral') {
              // no life loss, just missed
            }
          }
        });

        return kept;
      });
    }, 16);
    roverGameTimer.current = gameTick as any;

    // 3. Spawning minerals
    const spawnTick = setInterval(() => {
      const isDebris = Math.random() < 0.35; // 35% obstacle risk
      const x = 8 + Math.random() * 84;
      
      const mineralNames = {
        mercurius: ["Basalt Silikat", "Sodium Kristal", "Debu Kosmik"],
        venus: ["Asam Beku", "Belerang Emas", "Piroksen Sulfur"],
        bumi: ["Kuarsa Laut", "Serpihan Basalt", "Silika Hijau"],
        mars: ["Besi Oksida", "Hematit Merah", "Batu Olivin"],
        yupiter: ["Kristal Amoniak", "Helium Beku", "Pecahan Batuan Gas"],
        saturnus: ["Pecahan Es Air", "Batuan Ring", "Kondrit Silikat"],
        uranus: ["Metana Padat", "Es Amonia", "Silika Sian"],
        neptunus: ["Berlian Tekanan Tinggi", "Es Metana Biru", "Triton Nitrogen"]
      };

      const plist = mineralNames[planet.id as keyof typeof mineralNames] || ["Mineral Silikat", "Batuan Besi", "Regolit"];
      const randName = isDebris ? "Meteorit Kerdil" : plist[Math.floor(Math.random() * plist.length)];

      const newSample: MineralSample = {
        id: mineralIdCounter.current++,
        x,
        y: 0,
        type: isDebris ? 'debris' : 'mineral',
        name: randName,
        points: isDebris ? 0 : 25,
        color: isDebris ? '#f87171' : planet.color
      };

      setMinerals(prev => [...prev, newSample]);
    }, 1200 - planet.gravity * 25); // spawn speed scales slightly with gravity
    mineralSpawnTimer.current = spawnTick as any;

    // Timeout game after 30 seconds
    const stopTimeout = setTimeout(() => {
      handleStopRoverGame(false, 0); // finish peacefully with score preserved
    }, 25000);

    return () => {
      window.removeEventListener('keydown', handleKeys);
      clearTimeout(stopTimeout);
    };
  };

  const handleStopRoverGame = (isDead: boolean, finalPointsAcc: number) => {
    if (roverGameTimer.current) clearInterval(roverGameTimer.current);
    if (mineralSpawnTimer.current) clearInterval(mineralSpawnTimer.current);
    setRoverGamePlaying(false);
    setRoverGameFinished(true);
    
    // Add score to overall Game State
    onAddScore(roverScore);
    if (roverScore >= 100) {
      onMarkDiscovered(planet.id);
    }
  };


  // ==================== TAB 4: PLANET MINI-QUIZ LOGIC ====================
  const handleQuizAnswerSelect = (optIndex: number) => {
    if (quizChecked) return;
    setQuizSelectedAnswer(optIndex);
    sounds.playClick();
  };

  const handleQuizCheck = () => {
    const qDesc = activeQuestions[quizIndex];
    const correct = quizSelectedAnswer === qDesc.a;
    setQuizChecked(true);
    
    if (correct) {
      setQuizSuccessCount(prev => prev + 1);
      sounds.playSuccess();
    } else {
      sounds.playExplode();
    }
  };

  const handleQuizNext = () => {
    setQuizSelectedAnswer(null);
    setQuizChecked(false);
    
    if (quizIndex + 1 < activeQuestions.length) {
      setQuizIndex(prev => prev + 1);
      sounds.playRadar();
    } else {
      // Completed!
      setQuizCompleted(true);
      const finishPoints = quizSucessCount * 50; // 50 credits per correct answer
      onAddScore(finishPoints);
      if (quizSucessCount === activeQuestions.length) {
        onMarkDiscovered(planet.id); // mark fully unlocked/explored
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#020204]/90 text-slate-100 overflow-hidden" id="planet-details-sidebar">
      {/* Header Info */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/40" id="planet-hud-header">
        <div className="flex items-center gap-3">
          <div 
            className="w-5 h-5 rounded-full shadow-glow animate-pulse"
            style={{ 
              backgroundColor: planet.color,
              boxShadow: `0 0 12px ${planet.color}` 
            }}
          />
          <div>
            <h2 className="text-sm sm:text-base font-bold font-sans tracking-tight text-white flex items-center gap-2 uppercase">
              {planet.name}
              {isDiscovered && (
                <span className="text-[9px] bg-blue-500/10 border border-blue-500/20 text-blue-300 font-mono py-0.5 px-2 rounded-full uppercase tracking-wider font-bold">
                  TERSERTIFIKASI ✔
                </span>
              )}
            </h2>
            <p className="text-[10px] text-slate-400 font-mono">D_RAD: {planet.realSizeKm.toLocaleString()} km • G: {planet.gravity} m/s²</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 hover:bg-white/5 rounded-lg transition-all text-slate-400 hover:text-white"
          title="Tutup Detil"
          id="btn-close-sidebar"
        >
          <X size={16} />
        </button>
      </div>

      {/* Tabs list (Indonesian translations) */}
      <div className="flex bg-black/40 border-b border-white/10 p-1" id="sub-panel-tabs">
        {[
          { id: 'sains', label: 'Eksplorasi', icon: <Info size={13} /> },
          { id: 'gravitasi', label: 'Simulasi H-Jump', icon: <Weight size={13} /> },
          { id: 'rover', label: 'Rover Miner', icon: <Rocket size={13} /> },
          { id: 'kuis', label: 'Kuis Planet', icon: <HelpCircle size={13} /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id as TabType);
              sounds.playClick();
            }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-1 text-xs font-medium rounded-lg transition-all ${
              activeTab === tab.id
                ? 'bg-blue-600/10 border border-blue-500/30 text-blue-400 font-semibold shadow-glow'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
            id={`tab-button-${tab.id}`}
          >
            {tab.icon}
            <span className="hidden sm:inline text-[11px] font-mono tracking-wider uppercase">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Dynamic Content Frame */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" id="tab-viewport-container">
        <AnimatePresence mode="wait">
          {/* TAB 1: ENSIKLOPEDIA SAINS */}
          {activeTab === 'sains' && (
            <motion.div
              key="tab-sains"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-4 text-sm"
              id="view-encyclopedia"
            >
              <div className="space-y-2">
                <span className="text-[9px] font-mono tracking-wider uppercase text-blue-400 font-bold">Ikhtisar Planet</span>
                <p className="text-slate-300 leading-relaxed text-xs antialiased">{planet.description}</p>
              </div>

              {/* Grid Statistics */}
              <div className="grid grid-cols-2 gap-2" id="planet-metric-dashboard">
                {[
                  { label: 'Suhu Rata-rata', val: planet.tempRange, icon: <Flame size={12} className="text-orange-400" /> },
                  { label: 'Kekuatan Gravitasi', val: `${planet.gravity} m/s²`, icon: <Weight size={12} className="text-blue-400" /> },
                  { label: 'Panjang Hari', val: planet.dayLength, icon: <Timer size={12} className="text-cyan-400" /> },
                  { label: 'Panjang Tahun', val: planet.yearLength, icon: <Orbit size={12} className="text-amber-400" /> },
                  { label: 'Massa Planet', val: planet.mass, icon: <Compass size={12} className="text-teal-400" /> },
                  { label: 'Satelit / Bulan', val: planet.satellites.join(', '), icon: <Sun size={12} className="text-yellow-400" /> },
                ].map((stat, i) => (
                  <div key={i} className="bg-white/5 p-2.5 rounded-lg border border-white/10">
                    <span className="text-[10px] text-slate-500 font-medium tracking-wide flex items-center gap-1">
                      {stat.icon}
                      {stat.label}
                    </span>
                    <p className="font-semibold text-white mt-1 text-xs break-words">{stat.val}</p>
                  </div>
                ))}
              </div>

              {/* Atmosphere Elements */}
              <div className="bg-white/5 p-3 rounded-lg border border-white/10 space-y-2">
                <span className="text-[9px] font-mono tracking-wider text-blue-400 uppercase block font-bold">Komposisi Atmosfer</span>
                <div className="flex flex-wrap gap-1.5">
                  {planet.atmosphere.map((gas, k) => (
                    <span key={k} className="bg-blue-600/10 border border-blue-500/20 text-blue-300 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium">
                      {gas}
                    </span>
                  ))}
                </div>
              </div>

              {/* Comparison visual meter */}
              <div className="bg-white/5 p-3 rounded-lg border border-white/10 space-y-2">
                <span className="text-[9px] font-mono tracking-wider text-blue-400 uppercase flex items-center justify-between font-bold">
                  <span>Perbandingan Ukuran Fisik</span>
                  <span className="text-slate-400 text-[9px] lowercase font-semibold">vs Bumi</span>
                </span>
                <div className="flex items-center gap-4 py-2">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-400/50 flex items-center justify-center text-[8px] font-mono font-bold text-white shadow-md">Bumi</div>
                    <span className="text-[8px] text-slate-400 mt-1 font-mono">1.0x</span>
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="w-full bg-[#020204]/80 border border-white/5 rounded-full h-1.5 overflow-hidden">
                      {/* comparison width is the ratio of their diameters */}
                      <div 
                        className="bg-blue-500 h-full rounded-full shadow-glow" 
                        style={{ width: `${Math.min(100, (planet.realSizeKm / 12742) * 40)}%` }}
                      />
                    </div>
                    <span className="text-[9px] text-slate-300 mt-1">
                      Diameter: <strong>{planet.realSizeKm.toLocaleString()} km</strong> ({(planet.realSizeKm / 12742).toFixed(2)}x diameter Bumi)
                    </span>
                  </div>
                </div>
              </div>

              {/* Trivia Scroll */}
              <div className="space-y-2">
                <span className="text-[9px] font-mono tracking-wider uppercase text-emerald-400 flex items-center gap-1 font-bold">
                  <Sparkles size={11} />
                  Fakta Menarik Astronomi
                </span>
                <ul className="space-y-1.5">
                  {planet.triviaList.map((t, idx) => (
                    <li key={idx} className="bg-black/30 p-2 rounded border-l border-emerald-500 text-xs text-slate-300 antialiased leading-relaxed">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}

          {/* TAB 2: GRAVITY JUMP SIMULATOR */}
          {activeTab === 'gravitasi' && (
            <motion.div
              key="tab-gravitasi"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-4"
              id="view-gravity-simulator"
            >
              <div className="space-y-2">
                <h3 className="font-semibold text-white text-sm flex items-center gap-1.5 uppercase tracking-wide">
                  <Weight size={14} className="text-blue-400" />
                  Mengapa Gravitasi Setiap Planet Berbeda?
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Gravitasi planet ditentukan oleh <strong>massa</strong> dan <strong>ukuran radialnya</strong>. Di Yupiter, berat badan Anda akan berlipat ganda, sementara di Bulan Anda melayang seperti gelembung kembung!
                </p>
              </div>

              {/* Character Chooser */}
              <div className="flex gap-1.5 bg-black/40 p-1 rounded-lg border border-white/10">
                {[
                  { id: 'astronot', label: 'Astronot', icon: '👩‍🚀' },
                  { id: 'kucing', label: 'Kucing Kosmik', icon: '🐱' },
                  { id: 'robot', label: 'Rover Bot', icon: '🤖' },
                ].map((char) => (
                  <button
                    key={char.id}
                    onClick={() => {
                      setCharacter(char.id as any);
                      sounds.playClick();
                    }}
                    className={`flex-1 py-1 text-[11px] font-medium rounded-lg flex flex-col items-center gap-0.5 justify-center transition-all ${
                      character === char.id 
                        ? 'bg-blue-600/10 border border-blue-500/30 text-blue-300 shadow-glow' 
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                    id={`btn-char-${char.id}`}
                  >
                    <span className="text-sm">{char.icon}</span>
                    <span>{char.label}</span>
                  </button>
                ))}
              </div>

              {/* Jump Physics Screen Box */}
              <div className="relative w-full h-44 bg-[#020204] rounded-lg border border-white/10 overflow-hidden flex flex-col justify-end p-2 shadow-inner">
                {/* Space sky grid back */}
                <div className="absolute inset-0 bg-space-grid opacity-5 pointer-events-none" />

                {/* Sky metrics display */}
                <div className="absolute top-2 left-2 flex flex-col gap-0.5 font-mono text-[9px] text-slate-400 z-10">
                  <div>Tinggi Lompatan : <strong className="text-blue-300">{jumpHeight.toFixed(2)} m</strong></div>
                  <div>Waktu Melayang : <strong className="text-blue-300">{jumpTimeElapsed.toFixed(2)} s / {theoreticalAirTime.toFixed(1)}s</strong></div>
                  <div>Gravitasi Planet: <span className="text-white">{planet.gravity} m/s²</span></div>
                  <div>G-Bumi: 9.81 m/s²</div>
                </div>

                {/* Visual comparative comparison bars */}
                <div className="absolute top-2 right-2 flex flex-col items-end gap-1 font-mono text-[8px]">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-400 font-bold">H-Max Planet:</span>
                    <span className="bg-blue-600/10 border border-blue-500/20 text-blue-300 px-1 rounded-md font-bold">{(theoreticalMaxH).toFixed(2)} m</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-400 font-bold">H-Max di Bumi:</span>
                    <span className="bg-white/5 text-slate-400 px-1 rounded-md">{(4.5**2 / (2*9.81)).toFixed(2)} m</span>
                  </div>
                </div>

                {/* Character sprite jumping */}
                {/* Floor is situated at bottom, 16px height */}
                <div className="relative w-full h-full flex justify-center items-end pb-8">
                  <div 
                    className="flex flex-col items-center transition-all absolute"
                    style={{ 
                      // 1 meter = 60 pixels
                      bottom: `${jumpHeight * 60 + 10}px`,
                      transform: `scale(${1 + (jumpHeight * 0.1)})`
                    }}
                  >
                    <span className="text-3xl filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)]">
                      {character === 'astronot' ? '👩‍🚀' : character === 'kucing' ? '🐱' : '🤖'}
                    </span>
                    {/* Shadow scaling down as height scaling up */}
                    <div 
                      className="w-4 h-1 bg-black/60 rounded-full blur-[1px] transition-transform" 
                      style={{ 
                        transform: `scale(${Math.max(0.1, 1 - jumpHeight * 0.8)})`,
                        opacity: Math.max(0.1, 1 - jumpHeight * 0.9)
                      }}
                    />
                  </div>
                </div>

                {/* Surface Floor level */}
                <div 
                  className="w-full h-3.5 rounded-md flex items-center justify-center font-mono text-[8px] text-white/50 tracking-widest leading-none shadow shadow-inner"
                  style={{ backgroundColor: planet.colorSec }}
                >
                  PERMUKAAN {planet.name.toUpperCase()}
                </div>
              </div>

              {/* Jump trigger */}
              <button
                onClick={handleJump}
                disabled={isJumping}
                className={`w-full py-2 px-4 rounded-lg flex items-center justify-center gap-2 font-semibold transition-all ${
                  isJumping 
                    ? 'bg-white/5 border border-white/10 text-slate-500 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-500 active:scale-95 text-white shadow-glow-blue uppercase tracking-wider font-mono text-[11px]'
                }`}
                id="btn-perform-gravity-jump"
              >
                <ArrowLeftRight size={15} className="rotate-90" />
                {isJumping ? 'Sedang Melayang di Udara...' : `Lompat tinggi di ${planet.name}!`}
              </button>

              <div className="bg-white/5 p-3 rounded-lg border border-white/10 space-y-1.5 text-xs text-slate-400">
                <span className="text-[9px] uppercase font-mono font-bold tracking-wide text-blue-400">Analisis Ilmiah Lompatan:</span>
                <p className="leading-relaxed text-[11px] antialiased">
                  Dengan tenaga lompatan standar Bumi (4.5 m/s), di {planet.name} Anda akan melayang setinggi <strong>{theoreticalMaxH.toFixed(2)} meter</strong> selama <strong>{theoreticalAirTime.toFixed(1)} detik</strong>. 
                  {planet.gravity > 12 ? ' Gravitasi raksasa di sini akan mempersulit gerak lutut Anda dan membuat Anda mendarat keras!' : ' Gravitasi yang rendah di sini memberi tantangan kontrol manuver melayang tinggi!'}
                </p>
              </div>
            </motion.div>
          )}

          {/* TAB 3: ROVER MINERALS MINER */}
          {activeTab === 'rover' && (
            <motion.div
              key="tab-rover"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-4"
              id="view-rover-miner-game"
            >
              <div className="space-y-1">
                <h3 className="font-semibold text-white text-sm flex items-center gap-1.5 uppercase tracking-wide">
                  <Rocket size={14} className="text-blue-400" />
                  Misi Penjelajah Rover Rekayasa
                </h3>
                <p className="text-xs text-slate-300">
                  Kemudikan robot rover pendarat Anda untuk menambang material langka {planet.name}! Gerakkan rover ke kiri dan kanan untuk menangkap mineral berkilau. Awas material debu asteroid bahaya!
                </p>
              </div>

              {/* Rover Game Board Screen */}
              {!roverGamePlaying && !roverGameFinished ? (
                <div className="w-full h-48 bg-[#020204] rounded-lg border border-white/10 flex flex-col items-center justify-center p-4 text-center gap-3">
                  <div className="text-4xl">🛰️</div>
                  <div>
                    <h4 className="font-semibold text-white text-xs uppercase tracking-wider">Misi Berdasarkan Gravitasi {planet.name}</h4>
                    <p className="text-[10px] text-slate-400 mt-1">Kecepatan jatuh batu dan penanganan rover terpengaruh gravitasi : {planet.gravity} m/s²</p>
                  </div>
                  <button
                    onClick={handleStartRoverGame}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold transition-all active:scale-95 uppercase tracking-wider font-mono shadow-glow-blue"
                    id="btn-start-rover-mission"
                  >
                    Luncurkan Rover!
                  </button>
                </div>
              ) : roverGamePlaying ? (
                <div className="relative w-full h-48 bg-[#020204] rounded-lg border border-white/10 overflow-hidden flex flex-col justify-between p-2">
                  {/* Sky background with stars */}
                  <div className="absolute top-2 left-2 z-15 flex items-center justify-between w-[95%] text-[9px] font-mono text-slate-400">
                    <div className="flex gap-2">
                      <span>SPESIMEN: <strong className="text-white">{roverScore}</strong></span>
                      <span>NYAWA: <strong className="text-rose-400">{'❤️'.repeat(roverLives)}</strong></span>
                    </div>
                    <span>Gravitasi: {planet.gravity}</span>
                  </div>

                  {/* Falling elements */}
                  <div className="absolute inset-0 z-10 pointer-events-none">
                    {minerals.map((item) => (
                      <div
                        key={item.id}
                        className="absolute text-sm font-semibold flex flex-col items-center -translate-x-1/2 transition-all duration-75"
                        style={{ 
                          left: `${item.x}%`, 
                          top: `${item.y}%` 
                        }}
                      >
                        <span className="text-base">{item.type === 'debris' ? '☄️' : '💎'}</span>
                        <span className="text-[7px] text-white/40 font-mono scale-90">{item.name}</span>
                      </div>
                    ))}
                  </div>

                  {/* Rover on floor */}
                  <div className="relative w-full h-full flex items-end justify-center pb-6 z-10">
                    <div 
                      className="absolute bottom-1 text-2xl transition-all duration-100 -translate-x-1/2"
                      style={{ left: `${roverX}%` }}
                    >
                      🚜
                      <div className="w-5 h-1 bg-green-500/25 blur-[1px] mx-auto rounded-full mt-0.5 animate-pulse" />
                    </div>
                  </div>

                  {/* Keyboard controls and touch indicators */}
                  <div className="absolute bottom-1 left-0 right-0 z-20 flex gap-2 justify-between px-1.5 pointer-events-auto">
                    <button
                      onClick={() => setRoverX(prev => Math.max(5, prev - 12))}
                      className="p-1 px-3 bg-black/80 hover:bg-white/5 active:bg-blue-600/20 border border-white/10 rounded-lg text-slate-300 text-xs font-bold"
                      id="btn-rover-left"
                    >
                      ◀ Kiri [A]
                    </button>
                    <span className="text-[8px] font-mono text-slate-600 self-center">ATAU tombol A & D</span>
                    <button
                      onClick={() => setRoverX(prev => Math.min(95, prev + 12))}
                      className="p-1 px-3 bg-black/80 hover:bg-white/5 active:bg-blue-600/20 border border-white/10 rounded-lg text-slate-300 text-xs font-bold"
                      id="btn-rover-right"
                    >
                      Kanan [D] ▶
                    </button>
                  </div>
                </div>
              ) : (
                <div className="w-full h-48 bg-[#020204] rounded-lg border border-white/10 flex flex-col items-center justify-center p-4 text-center gap-2">
                  <div className="text-4xl">{roverScore >= 100 ? '🏅' : '⚙️'}</div>
                  <div>
                    <h4 className="font-semibold text-white text-xs uppercase tracking-wider">Misi Selesai!</h4>
                    <p className="text-slate-300 text-[11px] mt-1">Anda menambang <strong>{roverScore} spesimen kredit</strong> mineral.</p>
                    {roverScore >= 100 ? (
                      <p className="text-emerald-400 font-mono text-[9px] uppercase mt-1">Sertifikasi Penelitian planet ini terbuka!</p>
                    ) : (
                      <p className="text-slate-500 font-mono text-[9px] uppercase mt-1">Kumpulkan minimal 100 poin untuk sertifikasi!</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleStartRoverGame}
                      className="px-3 py-1.5 bg-black/60 border border-white/10 hover:bg-white/5 text-slate-300 rounded-lg text-xs transition-all uppercase tracking-wider font-mono"
                      id="btn-retry-rover-mission"
                    >
                      Coba Lagi
                    </button>
                    <button
                      onClick={() => setRoverGameFinished(false)}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs transition-shadow shadow-glow-blue uppercase tracking-wider font-mono"
                      id="btn-close-rover-game"
                    >
                      Kembali ke Menu
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 4: PLANET MINI-QUIZ */}
          {activeTab === 'kuis' && (
            <motion.div
              key="tab-kuis"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-4"
              id="view-planet-quiz"
            >
              <div className="space-y-1">
                <span className="text-[9px] font-mono tracking-wider text-amber-400 uppercase font-bold">Misi Sertifikasi Pengetahuan</span>
                <p className="text-xs text-slate-300">Jawab pertanyaan-pertanyaan di bawah ini berdasarkan Ensign ensiklopedia {planet.name} untuk memenangkan lencana luhur!</p>
              </div>

              {!quizCompleted ? (
                <div className="bg-black/30 p-4 rounded-xl border border-white/10 space-y-3" id="quiz-question-box">
                  <div className="flex justify-between items-center text-[9px] font-mono text-slate-500">
                    <span>PERTANYAAN: {quizIndex + 1} / {activeQuestions.length}</span>
                    <span>SKOR KUIS: {quizSucessCount * 50} pts</span>
                  </div>
                  
                  <h4 className="text-sm font-semibold text-white leading-relaxed">{activeQuestions[quizIndex]?.q}</h4>

                  <div className="flex flex-col gap-2 pt-1" id="quiz-options-list">
                    {activeQuestions[quizIndex]?.o.map((opt, oIdx) => {
                      const isSelected = quizSelectedAnswer === oIdx;
                      const isCorrect = oIdx === activeQuestions[quizIndex].a;
                      
                      let btnStyle = 'border-white/10 bg-black/20 text-slate-300 hover:bg-white/5';
                      if (isSelected && !quizChecked) {
                        btnStyle = 'border-blue-500 bg-blue-600/10 text-blue-300';
                      } else if (quizChecked) {
                        if (isCorrect) {
                          btnStyle = 'border-emerald-500 bg-emerald-500/10 text-emerald-300 font-medium';
                        } else if (isSelected) {
                          btnStyle = 'border-rose-500 bg-rose-500/10 text-rose-300';
                        } else {
                          btnStyle = 'border-white/5 opacity-40 text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={oIdx}
                          disabled={quizChecked}
                          onClick={() => handleQuizAnswerSelect(oIdx)}
                          className={`w-full text-left p-3 rounded-lg border text-xs transition-all flex items-start gap-2 ${btnStyle}`}
                          id={`btn-quiz-option-${oIdx}`}
                        >
                          <span className="font-mono bg-[#020204] border border-white/10 text-[10px] font-bold text-slate-400 py-0.5 px-1.5 rounded-md min-w-[20px] text-center">
                            {String.fromCharCode(65 + oIdx)}
                          </span>
                          <span className="leading-tight">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Feedback Explanation */}
                  {quizChecked && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className={`p-3 rounded-lg text-xs leading-relaxed border ${
                        quizSelectedAnswer === activeQuestions[quizIndex].a 
                          ? 'bg-emerald-950/20 border-emerald-500/30 text-slate-300' 
                          : 'bg-rose-950/20 border-rose-500/30 text-slate-300'
                      }`}
                      id="quiz-explanation-box"
                    >
                      <div className="flex items-center gap-1.5 font-bold mb-1">
                        {quizSelectedAnswer === activeQuestions[quizIndex].a ? (
                          <span className="text-emerald-400 font-mono uppercase tracking-wider text-[10px]">✔ Jawab Benar!</span>
                        ) : (
                          <span className="text-rose-400 font-mono uppercase tracking-wider text-[10px]">❌ Kurang Tepat</span>
                        )}
                      </div>
                      <p>{activeQuestions[quizIndex].exp}</p>
                    </motion.div>
                  )}

                  {/* Action Button */}
                  <div className="flex justify-end pt-2">
                    {!quizChecked ? (
                      <button
                        onClick={handleQuizCheck}
                        disabled={quizSelectedAnswer === null}
                        className={`text-xs px-4 py-1.5 rounded-lg font-semibold transition-all uppercase tracking-wider font-mono ${
                          quizSelectedAnswer === null 
                            ? 'bg-white/5 border border-white/10 text-slate-500 cursor-not-allowed' 
                            : 'bg-blue-600 hover:bg-blue-500 text-white shadow-glow-blue'
                        }`}
                        id="btn-quiz-submit"
                      >
                        Periksa Jawaban
                      </button>
                    ) : (
                      <button
                        onClick={handleQuizNext}
                        className="text-xs px-4 py-1.5 rounded-lg font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-all uppercase tracking-wider font-mono shadow-glow-blue"
                        id="btn-quiz-next"
                      >
                        {quizIndex + 1 < activeQuestions.length ? 'Pertanyaan Berikutnya' : 'Selesai'}
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="w-full bg-[#020204] rounded-lg border border-white/10 p-4 text-center space-y-4" id="quiz-finish-box">
                  <div className="text-4xl font-bold text-center">🏆</div>
                  <div>
                    <h4 className="font-bold text-white text-sm uppercase tracking-wider">Kuis {planet.name} Selesai!</h4>
                    <p className="text-xs text-slate-400 mt-1">Anda menjawab benar <strong>{quizSucessCount} dari {activeQuestions.length}</strong> pertanyaan.</p>
                    <p className="text-xs text-slate-300 mt-2">Kredit sains yang didapatkan: <strong className="text-blue-400">+{quizSucessCount * 50}</strong> kupon skor!</p>
                  </div>

                  {quizSucessCount === activeQuestions.length ? (
                    <div className="bg-blue-500/10 p-2 border border-blue-500/20 rounded text-[10px] text-blue-300 font-mono flex items-center justify-center gap-1 shadow-glow">
                      <Sparkles size={12} />
                      LENCANA DISCOVERER {planet.name.toUpperCase()} TERBUKA!
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-500 font-mono">Jawab semua benar untuk mengunci sertifikat lencana!</p>
                  )}

                  <div className="flex gap-2 justify-center">
                    <button
                      onClick={() => {
                        setQuizIndex(0);
                        setQuizSelectedAnswer(null);
                        setQuizChecked(false);
                        setQuizCompleted(false);
                        setQuizSuccessCount(0);
                        sounds.playClick();
                      }}
                      className="px-3 py-1.5 bg-black/60 border border-white/10 rounded-lg text-xs text-slate-300 transition-colors uppercase tracking-wider font-mono"
                      id="btn-quiz-retry"
                    >
                      Coba Lagi
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab('sains');
                        sounds.playClick();
                      }}
                      className="px-3 py-1.5 bg-blue-600 text-xs text-white rounded-lg transition-colors uppercase tracking-wider font-mono"
                      id="btn-quiz-back-encyclonesia"
                    >
                      Kembali ke Sains
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
