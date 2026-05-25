import { useState, useEffect } from 'react';
import type { ModuleType } from '../App';
import { PLANETS, SECTION_LABELS } from '../config/planets';
import { useFluctuatingValue } from '../hooks/useFluctuatingValue';

const NAV_SECTIONS: { mod: NonNullable<ModuleType>; label: string }[] = [
  { mod: 'ABOUT', label: 'EARTH · ABOUT' },
  { mod: 'SKILLS', label: 'VENUS · SKILLS' },
  { mod: 'PROJECTS', label: 'MARS · PROJECTS' },
  { mod: 'EXPERIENCE', label: 'JUPITER · EXPERIENCE' },
  { mod: 'RESUME', label: 'MERCURY · RESUME' },
  { mod: 'CONTACT', label: 'SATURN · CONTACT' },
];

interface HudBarProps {
  activeModule: ModuleType;
  onNavigate: (mod: ModuleType) => void;
}

export function HudBar({ activeModule, onNavigate }: HudBarProps) {
  // Fluctuating values for real-time telemetry diagnostics
  const stability = useFluctuatingValue(97.5, 0.2, 3500);
  const orbitalSync = useFluctuatingValue(96.7, 0.15, 2500);
  const neuralSync = useFluctuatingValue(98.6, 0.4, 4500);

  const [telemetryWaves, setTelemetryWaves] = useState([30, 60, 45, 80, 55]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetryWaves((prev) => prev.map(() => 15 + Math.random() * 75));
    }, 180);
    return () => clearInterval(interval);
  }, []);

  const activePlanet = PLANETS.find((p) => p.section === activeModule);

  return (
    <>
      {/* 1. FLOATING WELCOME PANEL (CENTER TOP) - Shown when no module is open */}
      {!activeModule && (
        <div className="fixed top-[14%] left-1/2 -translate-x-1/2 z-[35] w-full max-w-lg px-4 pointer-events-none select-none">
          <div 
            className="p-6 text-center relative pointer-events-auto"
            style={{
              background: 'transparent',
              border: 'none',
              boxShadow: 'none',
              backdropFilter: 'none'
            }}
          >
            <div className="font-mono text-[9px] text-[#00ffcc] tracking-[0.28em] uppercase mb-2 opacity-90">
              Hii there, explorer.
            </div>
            <h1 
              className="text-lg font-bold text-white tracking-[0.16em] uppercase mb-2.5"
              style={{
                fontFamily: "'Orbitron', sans-serif",
                textShadow: '0 0 10px rgba(0, 212, 255, 0.5)'
              }}
            >
              What do you want to see?
            </h1>
            <div className="font-mono text-[8px] text-cyan-400/80 tracking-[0.18em] uppercase">
              Select a planet to navigate.
            </div>
          </div>
        </div>
      )}

      {/* 2. TOP HUD HEADER BAR */}
      <div className="fixed top-0 left-0 right-0 z-30 flex items-start justify-between px-8 pt-6 pointer-events-none select-none font-mono">
        {/* Top Left: Title & Logo */}
        <div className="flex flex-col border-l border-cyan-500/40 pl-3">
          <span 
            className="text-lg font-bold tracking-[0.18em] text-white leading-none"
            style={{
              fontFamily: "'Orbitron', sans-serif",
              textShadow: '0 0 8px rgba(0,212,255,0.4)'
            }}
          >
            RAMA CHARAN
          </span>
          <span className="text-[7.5px] font-mono text-cyan-400/85 tracking-[0.45em] mt-2 uppercase">
            PORTFOLIO
          </span>
        </div>

        {/* Top Right: System Status Diagnostics */}
        <div className="text-right text-[8.5px] text-cyan-400/90 tracking-widest space-y-1 pl-4 border-r border-cyan-500/30 pr-3">
          <div className="flex items-center justify-end gap-2 mb-1.5">
            <span className="text-[#00ffcc] font-bold tracking-widest">ONLINE</span>
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399] animate-pulse" />
          </div>
          <div>STAR CORE STABILITY : {stability.toFixed(1)}%</div>
          <div>ORBITAL SYNC : {orbitalSync.toFixed(1)}%</div>
        </div>
      </div>

      {/* 3. BOTTOM COCKPIT HUD INTERFACE */}
      <div className="fixed bottom-6 left-8 right-8 z-30 pointer-events-none select-none font-mono">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 w-full">
          
          {/* Bottom Left: Systems, Waveform and Power */}
          <div className="flex flex-col gap-1 min-w-[170px] pointer-events-auto">
            <div className="flex items-center gap-1.5 text-[8.5px] font-mono text-cyan-400 tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399] animate-pulse" />
              <span>SYSTEMS : ACTIVE</span>
            </div>
            <div className="flex items-center gap-3">
              {/* Telemetry Waveform */}
              <div className="flex items-end gap-[1.5px]" style={{ height: '14px', width: '28px' }}>
                {telemetryWaves.map((h, i) => (
                  <div
                    key={i}
                    style={{
                      width: '2px',
                      height: `${h}%`,
                      backgroundColor: '#00d4ff',
                      boxShadow: '0 0 4px rgba(0,212,255,0.4)',
                      transition: 'height 0.15s ease',
                    }}
                  />
                ))}
              </div>
              {/* Power progress bar */}
              <div className="flex flex-col">
                <span className="text-[8px] text-cyan-400/90 font-mono tracking-widest">POWER : 100%</span>
                <div className="w-20 h-1 border border-cyan-500/20 rounded-sm overflow-hidden bg-black/60 mt-0.5">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-600 to-[#00ffcc] shadow-[0_0_6px_#00ffcc]" 
                    style={{ width: '100%' }} 
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Center: Tactical Warp Prompt deck */}
          <div className="flex flex-col items-center gap-2 flex-1 max-w-xl">
            {/* Warp Prompt Box */}
            <div 
              className="px-6 py-2.5 rounded border border-cyan-500/35 glass-hud pointer-events-auto cursor-pointer"
              style={{
                fontFamily: "'Orbitron', sans-serif",
                fontSize: '9.5px',
                fontWeight: 700,
                letterSpacing: '0.22em',
                color: '#00ffcc',
                textShadow: '0 0 10px rgba(0, 255, 204, 0.6)',
                boxShadow: '0 0 20px rgba(0, 255, 204, 0.05) inset',
                background: 'rgba(0, 8, 20, 0.65)',
                minWidth: '320px',
                textAlign: 'center'
              }}
            >
              {activeModule ? (
                <span className="animate-pulse">
                  &lt;&lt; WARP TO {activePlanet?.displayName} ENGAGED &gt;&gt;
                </span>
              ) : (
                <span>&lt;&lt; SELECT A PLANET TO ENGAGE WARP &gt;&gt;</span>
              )}
            </div>

            {/* Sub-nav quick navigation deck */}
            <div className="flex flex-wrap justify-center gap-1.5 pointer-events-auto opacity-70 hover:opacity-100 transition-opacity">
              {NAV_SECTIONS.map(({ mod, label }) => (
                <button
                  key={mod}
                  type="button"
                  onClick={() => onNavigate(mod)}
                  className="hud-nav-btn text-[7px] py-0.5 px-2 tracking-widest font-display font-medium rounded border border-cyan-500/10 bg-black/50 hover:bg-cyan-500/10 hover:border-cyan-500/40 transition-all cursor-pointer text-cyan-400"
                  data-active={activeModule === mod}
                >
                  {label.split(' · ')[1]}
                </button>
              ))}
              {activeModule && (
                <button
                  type="button"
                  onClick={() => onNavigate(null)}
                  className="text-[7px] py-0.5 px-2 tracking-widest font-bold border border-rose-500/30 bg-rose-950/20 text-rose-400 hover:bg-rose-500/20 transition-all rounded cursor-pointer animate-pulse"
                >
                  DISENGAGE
                </button>
              )}
            </div>
          </div>

          {/* Bottom Right: Neural Sync Telemetry & Tech Globe */}
          <div className="flex items-center gap-3.5 text-right min-w-[170px] justify-end pointer-events-auto">
            <div className="flex flex-col">
              <span className="text-[8.5px] text-cyan-400 tracking-widest">NEURAL SYNC : {neuralSync.toFixed(1)}%</span>
              <span className="text-[6.5px] text-cyan-500/40 uppercase tracking-widest">AUTO_CALIBRATION::OK</span>
            </div>
            {/* Spinning holographic grid globe */}
            <div className="relative w-7 h-7 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-cyan-500/30 animate-[spin_10s_linear_infinite]" />
              <div className="absolute inset-[3px] rounded-full border border-dashed border-[#00ffcc]/35 animate-[spin-reverse_6s_linear_infinite]" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#00ffcc] shadow-[0_0_6px_#00ffcc] animate-pulse" />
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
