/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Planet } from '../types';
import { PLANETS } from '../data/planets';
import { sounds } from '../utils/sound';
import { Rotate3d, ZoomIn, ZoomOut, Play, Pause, Compass, ArrowUpLeft } from 'lucide-react';

interface SolarSystemCanvasProps {
  onSelectPlanet: (planet: Planet) => void;
  selectedPlanetId: string | null;
  timeSpeed: number;
  setTimeSpeed: (speed: number) => void;
}

// 3D Star definition for the background
interface Star3D {
  x: number;
  y: number;
  z: number;
  brightness: number;
  size: number;
}

// 3D Asteroid definition
interface Asteroid3D {
  radius: number; // orbital radius
  angle: number;  // current orbital angle
  yOffset: number; // floating height
  size: number;
  speed: number;
}

export default function SolarSystemCanvas({
  onSelectPlanet,
  selectedPlanetId,
  timeSpeed,
  setTimeSpeed,
}: SolarSystemCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // 3D Camera Angles (in Radians)
  const [yaw, setYaw] = useState<number>(-0.8);    // Left-right rotation
  const [pitch, setPitch] = useState<number>(0.6);   // Up-down tilt
  const [zoom, setZoom] = useState<number>(1.1);
  const [showOrbits, setShowOrbits] = useState<boolean>(true);
  
  const [hoveredPlanet, setHoveredPlanet] = useState<Planet | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const lastAngles = useRef({ yaw: -0.8, pitch: 0.6 });

  // Store angles in ref so the animation loop can access the latest values without re-subscribing
  const yawRef = useRef<number>(-0.8);
  const pitchRef = useRef<number>(0.6);
  const zoomRef = useRef<number>(1.1);
  
  useEffect(() => {
    yawRef.current = yaw;
  }, [yaw]);

  useEffect(() => {
    pitchRef.current = pitch;
  }, [pitch]);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  // Generate 3D Space Background Stars on init
  const stars: Star3D[] = useMemo(() => {
    const starList: Star3D[] = [];
    for (let i = 0; i < 250; i++) {
      // Scatter stars in a sphere of radius 600 - 1000
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const r = 500 + Math.random() * 400;
      
      starList.push({
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta),
        z: r * Math.cos(phi),
        brightness: 0.3 + Math.random() * 0.7,
        size: 0.5 + Math.random() * 1.5,
      });
    }
    return starList;
  }, []);

  // Generate Asteroids for the Asteroid Belt (between Mars and Jupiter)
  const asteroids: Asteroid3D[] = useMemo(() => {
    const asteroidList: Asteroid3D[] = [];
    for (let i = 0; i < 120; i++) {
      asteroidList.push({
        radius: 175 + Math.random() * 25, // between Mars (155) and Jupiter (210)
        angle: Math.random() * Math.PI * 2,
        yOffset: (Math.random() - 0.5) * 15, // slight 3D thickness
        size: 0.4 + Math.random() * 1.2,
        speed: (0.004 + Math.random() * 0.003) * 0.5,
      });
    }
    return asteroidList;
  }, []);

  // Track coordinates of planets over time to render them and check mouse collisions
  const planetPositions = useRef<{ [key: string]: { x: number; y: number; size: number; depth: number } }>({});
  
  // Real-time planetary angles
  const planetAngles = useRef<{ [key: string]: number }>({
    mercurius: Math.random() * 10,
    venus: Math.random() * 10,
    bumi: Math.random() * 10,
    mars: Math.random() * 10,
    yupiter: Math.random() * 10,
    saturnus: Math.random() * 10,
    uranus: Math.random() * 10,
    neptunus: Math.random() * 10,
  });

  // Sound triggers on state changes
  const prevHovered = useRef<string | null>(null);
  useEffect(() => {
    if (hoveredPlanet && hoveredPlanet.id !== prevHovered.current) {
      sounds.playBeep(650, 'sine', 0.04);
    }
    prevHovered.current = hoveredPlanet ? hoveredPlanet.id : null;
  }, [hoveredPlanet]);

  // Handle Resize of Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      canvas.width = (rect?.width || 800) * window.devicePixelRatio;
      canvas.height = (rect?.height || 500) * window.devicePixelRatio;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  // Main Canvas Rendering & Physics Update Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let sunCoronaPhase = 0;

    const render = () => {
      if (!ctx || !canvas) return;
      const width = canvas.width;
      const height = canvas.height;
      const dpr = window.devicePixelRatio || 1;
      const centerX = width / 2;
      const centerY = height / 2;

      // Clear Screen with deep cosmic background
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#020204'; // Elegant Dark
      ctx.fillRect(0, 0, width, height);

      // Draw beautiful dynamic deep space star dust gradients
      const spaceGrad = ctx.createRadialGradient(centerX, centerY, 50 * dpr, centerX, centerY, Math.max(width, height));
      spaceGrad.addColorStop(0, '#010102'); // dark space center
      spaceGrad.addColorStop(0.5, '#020204');
      spaceGrad.addColorStop(1, '#020204');
      ctx.fillStyle = spaceGrad;
      ctx.fillRect(0, 0, width, height);

      const currentYaw = yawRef.current;
      const currentPitch = pitchRef.current;
      const currentZoom = zoomRef.current * dpr;

      // Safe trig utilities
      const cosY = Math.cos(currentYaw);
      const sinY = Math.sin(currentYaw);
      const cosP = Math.cos(currentPitch);
      const sinP = Math.sin(currentPitch);

      // Helper: 3D Projection onto 2D screen
      const project3D = (x: number, y: number, z: number) => {
        // Step 1: Rotate around Y-axis (Yaw)
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y1 = y;

        // Step 2: Rotate around X-axis (Pitch)
        const x2 = x1;
        const y2 = y1 * cosP - z1 * sinP;
        const z2 = y1 * sinP + z1 * cosP;

        // Step 3: Orthographic Perspective effect using Z depth
        const depthScale = 400 / (400 + z2 * 0.35);
        const px = centerX + x2 * currentZoom * depthScale;
        const py = centerY + y2 * currentZoom * depthScale;

        return { x: px, y: py, depth: z2, scale: depthScale };
      };

      // --- 1. RENDER BACKROUND STARS IN 3D ---
      stars.forEach((star) => {
        const { x, y, depth } = project3D(star.x, star.y, star.z);
        // Fade stars based on depth and give flickering effect
        const opacity = Math.max(0.1, star.brightness * (1 - (depth + 800) / 2000)) * (0.8 + Math.random() * 0.2);
        
        ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
        ctx.beginPath();
        ctx.arc(x, y, star.size * dpr, 0, Math.PI * 2);
        ctx.fill();
      });

      // Update Planet and Asteroid angles
      PLANETS.forEach((p) => {
        planetAngles.current[p.id] += p.orbitalSpeed * timeSpeed;
      });
      asteroids.forEach((ast) => {
        ast.angle += ast.speed * timeSpeed;
      });

      // Update Sun Corona breathing animation
      sunCoronaPhase += 0.05;

      // --- 2. COMPILE ALL RENDER OBJECTS FOR DEPTH SORTING (Z-INDEX) ---
      // This is crucial! Drawn objects must be sorted so back elements are drawn first.
      interface RenderObject {
        type: 'sun' | 'planet' | 'asteroid' | 'orbit';
        id?: string;
        depth: number;
        draw: () => void;
      }

      const drawQueue: RenderObject[] = [];

      // Orbits (can render below/above planets based on individual segments, but for simplicity
      // we draw orbit paths as fading layers or within the background queue, or sorted!)
      if (showOrbits) {
        PLANETS.forEach((p) => {
          // Calculate an average depth for orbital path to render transparently
          // We can also sort individual planet coordinates
          const orbitRadius = p.distance;
          
          drawQueue.push({
            type: 'orbit',
            id: p.id,
            // Average depth of orbital plane at center is roughly 0, but let's give it slightly back-priority
            depth: 50,
            draw: () => {
              ctx.strokeStyle = selectedPlanetId === p.id 
                ? 'rgba(59, 130, 246, 0.5)' // Blue-500
                : 'rgba(255, 255, 255, 0.08)'; // Subtle white path
              ctx.lineWidth = selectedPlanetId === p.id ? 1.5 * dpr : 1 * dpr;
              
              // Draw 3D Ellipse orbit pathway using 72 points
              ctx.beginPath();
              for (let i = 0; i <= 72; i++) {
                const angle = (i * Math.PI * 2) / 72;
                const ox = orbitRadius * Math.cos(angle);
                const oz = orbitRadius * Math.sin(angle);
                const proj = project3D(ox, 0, oz);
                if (i === 0) ctx.moveTo(proj.x, proj.y);
                else ctx.lineTo(proj.x, proj.y);
              }
              ctx.stroke();
            }
          });
        });
      }

      // Sun Object
      const sunProj = project3D(0, 0, 0);
      drawQueue.push({
        type: 'sun',
        depth: sunProj.depth,
        draw: () => {
          const sunRadius = 38 * dpr;
          
          // Outer plasma breathing glow
          const coronaGlow = sunRadius * (1.15 + Math.sin(sunCoronaPhase) * 0.06);
          const coronaGrad = ctx.createRadialGradient(
            sunProj.x, sunProj.y, sunRadius * 0.4,
            sunProj.x, sunProj.y, coronaGlow
          );
          coronaGrad.addColorStop(0, 'rgba(254, 240, 138, 1)'); // yellow-100
          coronaGrad.addColorStop(0.3, 'rgba(249, 115, 22, 0.7)'); // orange-500
          coronaGrad.addColorStop(0.7, 'rgba(239, 68, 68, 0.25)'); // red-500
          coronaGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
          
          ctx.fillStyle = coronaGrad;
          ctx.beginPath();
          ctx.arc(sunProj.x, sunProj.y, coronaGlow, 0, Math.PI * 2);
          ctx.fill();

          // Core Sun Spherical body
          const sunCoreGrad = ctx.createRadialGradient(
            sunProj.x - sunRadius * 0.2, sunProj.y - sunRadius * 0.2, sunRadius * 0.1,
            sunProj.x, sunProj.y, sunRadius
          );
          sunCoreGrad.addColorStop(0, '#ffffff');
          sunCoreGrad.addColorStop(0.2, '#fef08a'); // gold
          sunCoreGrad.addColorStop(0.8, '#f97316'); // solar orange
          sunCoreGrad.addColorStop(1, '#ea580c');
          
          ctx.fillStyle = sunCoreGrad;
          ctx.beginPath();
          ctx.arc(sunProj.x, sunProj.y, sunRadius, 0, Math.PI * 2);
          ctx.fill();

          // Core details / solar flare textures
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
          ctx.lineWidth = 1 * dpr;
          ctx.stroke();
        }
      });

      // Asteroids belt
      asteroids.forEach((ast, index) => {
        const ax = ast.radius * Math.cos(ast.angle);
        const az = ast.radius * Math.sin(ast.angle);
        const astProj = project3D(ax, ast.yOffset, az);
        
        drawQueue.push({
          type: 'asteroid',
          depth: astProj.depth,
          draw: () => {
            // Shadow transparency based on depth & size
            const alpha = Math.max(0.2, 0.8 * (1 - (astProj.depth + 300) / 700));
            ctx.fillStyle = `rgba(156, 163, 175, ${alpha})`; // gray-400
            ctx.beginPath();
            ctx.arc(astProj.x, astProj.y, ast.size * dpr * astProj.scale, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      });

      // Planets
      PLANETS.forEach((p) => {
        const angle = planetAngles.current[p.id];
        const px = p.distance * Math.cos(angle);
        const pz = p.distance * Math.sin(angle);
        const proj = project3D(px, 0, pz);

        const renderRadius = p.size * dpr * proj.scale;
        
        // Cache planet position for collision checks
        planetPositions.current[p.id] = {
          x: proj.x,
          y: proj.y,
          size: renderRadius,
          depth: proj.depth
        };

        drawQueue.push({
          type: 'planet',
          id: p.id,
          depth: proj.depth,
          draw: () => {
            const isSelected = selectedPlanetId === p.id;
            const isHovered = hoveredPlanet?.id === p.id;

            // Highlight Ring for Selection
            if (isSelected) {
              ctx.strokeStyle = '#3b82f6'; // blue-500
              ctx.lineWidth = 1.5 * dpr;
              ctx.beginPath();
              ctx.arc(proj.x, proj.y, renderRadius + 10 * dpr, 0, Math.PI * 2);
              ctx.stroke();

              // Draw neat targeting corners
              ctx.strokeStyle = '#3b82f6';
              ctx.lineWidth = 1 * dpr;
              const r = renderRadius + 10 * dpr;
              
              // Angle tick markings
              ctx.beginPath();
              // top left
              ctx.moveTo(proj.x - r - 4 * dpr, proj.y - 2 * dpr);
              ctx.lineTo(proj.x - r, proj.y);
              ctx.lineTo(proj.x - r - 4 * dpr, proj.y + 2 * dpr);
              // top right
              ctx.moveTo(proj.x + r + 4 * dpr, proj.y - 2 * dpr);
              ctx.lineTo(proj.x + r, proj.y);
              ctx.lineTo(proj.x + r + 4 * dpr, proj.y + 2 * dpr);
              ctx.stroke();
            }

            if (isHovered) {
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
              ctx.lineWidth = 1 * dpr;
              ctx.beginPath();
              ctx.arc(proj.x, proj.y, renderRadius + 6 * dpr, 0, Math.PI * 2);
              ctx.stroke();
            }

            // Beautiful spherical lighting gradient simulation (light source comes from Sun at origin)
            // Solar light vector subtraction (center toward Sun)
            // Vector sun to planet relative projection
            const dx = proj.x - sunProj.x;
            const dy = proj.y - sunProj.y;
            const len = Math.sqrt(dx * dx + dy * dy);
            
            // Normalized direction vector toward Sun
            const ndx = len > 0 ? dx / len : 0;
            const ndy = len > 0 ? dy / len : 0;

            // Light sources are modeled by shifting the center of the sphere gradient slightly toward Sun
            const gradX = proj.x - ndx * renderRadius * 0.35;
            const gradY = proj.y - ndy * renderRadius * 0.35;

            const planetGrad = ctx.createRadialGradient(
              gradX, gradY, renderRadius * 0.05,
              proj.x, proj.y, renderRadius
            );
            
            planetGrad.addColorStop(0, p.color);
            planetGrad.addColorStop(0.3, p.color);
            // Shadow gradient transition
            planetGrad.addColorStop(0.85, p.colorSec);
            planetGrad.addColorStop(1, '#090d16'); // back shadow

            ctx.fillStyle = planetGrad;
            ctx.beginPath();
            ctx.arc(proj.x, proj.y, renderRadius, 0, Math.PI * 2);
            ctx.fill();

            // Special detail: Rings for Saturn & Uranus
            if (p.id === 'saturnus') {
              ctx.save();
              ctx.translate(proj.x, proj.y);
              // Rotate ring with camera tilt and custom structural angle
              const ringTilt = sinP * 0.4; // scale vertical ring width based on camera tilt
              ctx.scale(1.8, ringTilt);
              
              // Draw outer rings to inner rings
              const rInner = renderRadius * 1.35;
              const rOuter = renderRadius * 2.3;
              
              const ringGrad = ctx.createRadialGradient(0, 0, rInner, 0, 0, rOuter);
              ringGrad.addColorStop(0, 'rgba(251, 191, 36, 0.05)'); // subtle inner transition
              ringGrad.addColorStop(0.4, 'rgba(217, 119, 6, 0.55)'); // gold ring
              ringGrad.addColorStop(0.65, 'rgba(245, 158, 11, 0.45)');
              ringGrad.addColorStop(0.8, 'rgba(251, 191, 36, 0.04)');
              ringGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
              
              ctx.strokeStyle = ringGrad;
              ctx.lineWidth = 8 * dpr * proj.scale;
              ctx.beginPath();
              ctx.arc(0, 0, (rInner + rOuter) / 2, 0, Math.PI * 2);
              ctx.stroke();

              // Ring shading line gaps
              ctx.strokeStyle = 'rgba(120, 53, 4, 0.25)';
              ctx.lineWidth = 1 * dpr;
              ctx.beginPath();
              ctx.arc(0, 0, rInner + (rOuter - rInner) * 0.5, 0, Math.PI * 2);
              ctx.stroke();

              ctx.restore();
            }

            if (p.id === 'uranus') {
              ctx.save();
              ctx.translate(proj.x, proj.y);
              // Uranus has vertical, very thin vertical pitch rings
              ctx.rotate(Math.PI / 3); // incline mired
              ctx.scale(1.5, sinP * 0.2);
              
              ctx.strokeStyle = 'rgba(103, 232, 249, 0.2)';
              ctx.lineWidth = 1.5 * dpr;
              ctx.beginPath();
              ctx.arc(0, 0, renderRadius * 1.6, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }

            // Draw Planet labels when hovered or selected, or for Earth/Mars/Jupiter
            const shouldShowLabel = isSelected || isHovered || renderRadius > 10 * dpr;
            if (shouldShowLabel) {
              ctx.fillStyle = isSelected 
                ? '#eff6ff' // text-blue-50
                : (isHovered ? '#ffffff' : '#9ca3af'); // hover:white / inactive:gray
              ctx.font = isSelected 
                ? `bold ${10 * dpr}px "Inter", sans-serif` 
                : `${9 * dpr}px "Inter", sans-serif`;
              ctx.textAlign = 'center';
              ctx.fillText(p.name, proj.x, proj.y - renderRadius - 12 * dpr);
              
              // Draw tiny distance/gravity status under selected planet
              if (isSelected) {
                ctx.fillStyle = '#60a5fa'; // blue-400
                ctx.font = `600 ${7.5 * dpr}px "JetBrains Mono", monospace`;
                ctx.fillText(`${p.gravity} m/s²`, proj.x, proj.y + renderRadius + 12 * dpr);
              }
            }
          }
        });
      });

      // --- 3. SORT QUEUE IN REVERSE DEPTH ORDER (PAINTER'S ALGORITHM) ---
      // We sort so that objects with larger "depth" values (which represent objects
      // further back in 3D space, meaning higher `z2` values) are rendered FIRST.
      drawQueue.sort((a, b) => b.depth - a.depth);

      // Execute all draw instructions in sorted sequence!
      drawQueue.forEach((obj) => obj.draw());

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [stars, asteroids, selectedPlanetId, hoveredPlanet, showOrbits, timeSpeed]);

  // Handle Planet Clicking on Canvas
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging) return; // ignore click if dragged

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * window.devicePixelRatio;
    const y = (e.clientY - rect.top) * window.devicePixelRatio;

    // Check click collisions with depth sorted priority (click the front one first!)
    const clickedPlanet = PLANETS.map(p => {
      const pos = planetPositions.current[p.id];
      if (!pos) return null;
      // distance formulas
      const dist = Math.sqrt((pos.x - x) ** 2 + (pos.y - y) ** 2);
      return { planet: p, dist, depth: pos.depth, hit: dist <= pos.size + 14 };
    })
    .filter(res => res && res.hit)
    .sort((a, b) => (a?.depth || 0) - (b?.depth || 0))[0]; // lowest depth = closest in front

    if (clickedPlanet) {
      onSelectPlanet(clickedPlanet.planet);
      sounds.playClick();
    }
  };

  // Drag listeners to rotate camera around Pitch And Yaw axes
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(false);
    dragStart.current = { x: e.clientX, y: e.clientY };
    lastAngles.current = { yaw, pitch };
    window.addEventListener('mouseup', handleMouseUpGlobal);
    window.addEventListener('mousemove', handleMouseMoveGlobal);
  };

  const handleMouseMoveGlobal = (e: MouseEvent) => {
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;

    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      setIsDragging(true);
    }

    // Yaw speed (left-right), pitch speed (up-down)
    const newYaw = lastAngles.current.yaw - dx * 0.007;
    // Cap vertical tilt (pitch) to avoid gimbal flipping lock (between roughly horizontal and vertical overhead)
    const newPitch = Math.max(0.1, Math.min(Math.PI / 2 - 0.05, lastAngles.current.pitch + dy * 0.007));

    setYaw(newYaw);
    setPitch(newPitch);
  };

  const handleMouseUpGlobal = () => {
    window.removeEventListener('mouseup', handleMouseUpGlobal);
    window.removeEventListener('mousemove', handleMouseMoveGlobal);
  };

  // Hover detection overlay
  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * window.devicePixelRatio;
    const y = (e.clientY - rect.top) * window.devicePixelRatio;

    const possibleHovers = PLANETS.map(p => {
      const pos = planetPositions.current[p.id];
      if (!pos) return null;
      const dist = Math.sqrt((pos.x - x) ** 2 + (pos.y - y) ** 2);
      return { planet: p, dist, size: pos.size, hit: dist <= pos.size + 12 };
    })
    .filter(res => res && res.hit);

    if (possibleHovers.length > 0) {
      setHoveredPlanet(possibleHovers[0]!.planet);
    } else {
      setHoveredPlanet(null);
    }
  };

  // Button panning mechanics
  const changeZoom = (factor: number) => {
    setZoom(prev => Math.max(0.4, Math.min(3.5, prev * factor)));
    sounds.playBeep(440, 'sine', 0.05);
  };

  const resetView = () => {
    setYaw(-0.8);
    setPitch(0.6);
    setZoom(1.1);
    sounds.playBeep(480, 'sine', 0.1);
  };

  return (
    <div className="relative w-full h-full bg-[#020204] rounded-xl overflow-hidden shadow-glow border border-white/10" id="cosmic-canvas-container">
      {/* HUD Navigation Elements */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2" id="space-telemetry-hud">
        <div className="bg-black/50 backdrop-blur-md border border-white/10 rounded-lg px-3 py-2 text-white/90">
          <div className="flex items-center gap-2 text-blue-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <Compass size={14} className="animate-pulse" />
            <span>Telemetri Posisi</span>
          </div>
          <div className="font-mono text-[10px] text-slate-400 flex flex-col gap-0.5">
            <div>KAMERA YAW: {yaw.toFixed(2)} rad</div>
            <div>KAMERA TILT: {pitch.toFixed(2)} rad</div>
            <div>MULTIPLIER: {zoom.toFixed(1)}x</div>
            <div>STATUS FLUX: AKTIF</div>
          </div>
        </div>

        {/* Orbit Trail toggle */}
        <button
          onClick={() => {
            setShowOrbits(!showOrbits);
            sounds.playClick();
          }}
          className={`px-3 py-1 text-xs font-medium rounded-lg border transition-all text-left flex items-center gap-2 ${
            showOrbits 
              ? 'bg-blue-600/20 border-blue-500/50 text-blue-200 shadow-glow' 
              : 'bg-black/50 border-white/10 text-slate-400'
          }`}
          id="toggle-orbit-paths"
        >
          <div className={`w-2 h-2 rounded-full ${showOrbits ? 'bg-blue-400 shadow-glow' : 'bg-slate-600'}`}></div>
          {showOrbits ? 'Sembunyikan Orbit' : 'Tampilkan Orbit'}
        </button>
      </div>

      {/* Control Buttons (Right Side) */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2" id="canvas-control-deck">
        {/* Zoom */}
        <div className="bg-black/60 backdrop-blur-md border border-white/10 rounded-lg p-1 flex flex-col gap-1 shadow-lg">
          <button
            onClick={() => changeZoom(1.15)}
            className="p-1.5 hover:bg-blue-600/20 rounded text-slate-400 hover:text-blue-400 transition-colors"
            title="Perbesar"
            id="btn-zoom-in"
          >
            <ZoomIn size={16} />
          </button>
          <button
            onClick={() => changeZoom(0.85)}
            className="p-1.5 hover:bg-blue-600/20 rounded text-slate-400 hover:text-blue-400 transition-colors"
            title="Perkecil"
            id="btn-zoom-out"
          >
            <ZoomOut size={16} />
          </button>
          <button
            onClick={resetView}
            className="p-1.5 hover:bg-blue-600/20 rounded text-slate-400 hover:text-blue-400 transition-colors"
            title="Reset Posisi Kamera"
            id="btn-reset-view"
          >
            <Rotate3d size={16} />
          </button>
        </div>

        {/* Time Speed Modifier */}
        <div className="bg-black/60 backdrop-blur-md border border-white/10 rounded-lg p-1.5 flex flex-col items-center gap-1.5 text-white shadow-lg">
          <span className="text-[9px] font-mono font-medium tracking-wide text-slate-400 uppercase">Orbit</span>
          <div className="flex gap-1">
            <button
              onClick={() => {
                setTimeSpeed(0);
                sounds.playClick();
              }}
              className={`p-1 rounded transition-colors ${timeSpeed === 0 ? 'bg-amber-500 text-slate-950 font-bold' : 'hover:bg-white/5 text-slate-400'}`}
              title="Pause Revolusi"
              id="pause-orbit"
            >
              <Pause size={12} />
            </button>
            {[0.5, 1, 2.5, 5].map((speed) => (
              <button
                key={speed}
                onClick={() => {
                  setTimeSpeed(speed);
                  sounds.playClick();
                }}
                className={`py-0.5 px-1.5 rounded text-[10px] font-mono font-bold transition-all ${
                  timeSpeed === speed 
                    ? 'bg-blue-500 text-slate-950 shadow-glow' 
                    : 'hover:bg-white/5 text-slate-400'
                }`}
                title={`Kecepatan ${speed}x`}
                id={`speed-${speed}`}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Canvas Layer */}
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onClick={handleCanvasClick}
        onMouseMove={handleCanvasMouseMove}
        className="w-full h-full cursor-grab active:cursor-grabbing block"
        style={{ touchAction: 'none' }}
        id="solar-system-webgl-canvas"
      />

      {/* Bottom overlay drag tutorial */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none text-center" id="hud-navigation-tutorial">
        <p className="text-[10px] font-mono font-medium text-slate-500 flex items-center justify-center gap-1.5 bg-black/80 backdrop-blur border border-white/10 px-3 py-1 rounded-full">
          <Rotate3d size={10} className="text-slate-400 animate-spin" />
          <span>Klik & seret mouse untuk memutar orbit • Klik planet untuk menjelajah</span>
        </p>
      </div>

      {/* Tiny instructions arrow for selected planetary overview */}
      {!selectedPlanetId && (
        <div className="absolute right-4 bottom-4 z-10 flex items-center gap-1 text-blue-400/80 animate-bounce" id="click-planet-guide">
          <span className="text-[10px] font-mono font-medium lowercase">klik salah satu planet di samping kiri</span>
          <ArrowUpLeft size={14} className="rotate-90" />
        </div>
      )}
    </div>
  );
}
