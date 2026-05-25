import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { HudBar } from './components/HudBar';
import { SolarSystem } from './components/SolarSystem';
import { SpaceBackdrop } from './components/SpaceBackdrop';
import { WebGLErrorBoundary } from './components/WebGLErrorBoundary';

import { AboutModule } from './components/modules/AboutModule';
import { SkillsModule } from './components/modules/SkillsModule';
import { ProjectsModule } from './components/modules/ProjectsModule';
import { ExperienceModule } from './components/modules/ExperienceModule';
import { ResumeModule } from './components/modules/ResumeModule';
import { ContactModule } from './components/modules/ContactModule';

export type ModuleType =
  | 'ABOUT'
  | 'SKILLS'
  | 'PROJECTS'
  | 'EXPERIENCE'
  | 'RESUME'
  | 'CONTACT'
  | null;

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleType>(null);
  const [visibleModule, setVisibleModule] = useState<ModuleType>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [introStage, setIntroStage] = useState<'hi' | 'welcome' | 'fadeout' | 'done'>('hi');

  useEffect(() => {
    // Cinematic Intro Sequence Timer Orchestration
    const timer1 = setTimeout(() => {
      setIntroStage('welcome');
    }, 2200);

    const timer2 = setTimeout(() => {
      setIntroStage('fadeout');
    }, 4700);

    const timer3 = setTimeout(() => {
      setIntroStage('done');
    }, 5500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      });
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Delay panel visibility until spaceship warp arrives at the target planet
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    if (activeModule) {
      timer = setTimeout(() => {
        setVisibleModule(activeModule);
      }, 750); // Matches the warp time in CameraAndShipRig
    } else {
      setVisibleModule(null);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [activeModule]);

  const handleModuleClick = useCallback((mod: ModuleType) => {
    setActiveModule((prev) => (prev === mod ? null : mod));
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black text-cyan-400">

      {/* Dynamic Specular Windshield Glare - shifts opposite to cursor to simulate glass depth */}
      <div 
        className="cockpit-glass-glare" 
        style={{ 
          transform: `translate(${mousePos.x * -12}px, ${mousePos.y * -12}px)` 
        }} 
      />

      {/* Tactical Targeting Crosshair Reticle - reacts visually when warp lock is active */}
      <div 
        className="hud-reticle" 
        style={{ 
          opacity: activeModule ? 0.38 : 0.08, 
          transform: `translate(-50%, -50%) scale(${activeModule ? 1.12 : 0.95})`,
          transition: 'all 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28)'
        }}
      >
        <div className="hud-reticle-circle" />
        <div className="hud-reticle-inner" />
        <div className="hud-reticle-crosshair-h" />
        <div className="hud-reticle-crosshair-v" />
      </div>

      <SpaceBackdrop mouseX={mousePos.x} mouseY={mousePos.y} />

      <div className="scanlines z-[6]" />

      <WebGLErrorBoundary>
        <SolarSystem
          mousePos={mousePos}
          activeModule={activeModule}
          onModuleClick={handleModuleClick}
        />
      </WebGLErrorBoundary>

      <HudBar activeModule={activeModule} onNavigate={handleModuleClick} />

      {/* Futuristic floating overlay diagnostics in cockpit corners */}
      <div className="fixed top-[26px] left-[260px] z-30 font-mono text-[7px] text-cyan-500/50 select-none tracking-widest hidden md:block">
        SYS_HEADING: 148.9° // PITCH: -2.4° // ROLL: 0.15°
      </div>

      <div className="fixed top-[26px] right-[240px] z-30 font-mono text-[7px] text-cyan-500/50 select-none tracking-widest text-right hidden md:block">
        AUTOPILOT: STANDBY // HUD_GRID: ACTIVE // SCANNER_FREQ: 8.44GHZ
      </div>

      <div className="fixed inset-0 flex items-center justify-center z-[50] pointer-events-none">
        <div className="pointer-events-auto w-full max-w-2xl px-4" style={{ marginTop: '72px' }}>
          <AnimatePresence mode="wait">
            {visibleModule === 'ABOUT' && <AboutModule key="ABOUT" />}
            {visibleModule === 'SKILLS' && <SkillsModule key="SKILLS" />}
            {visibleModule === 'PROJECTS' && <ProjectsModule key="PROJECTS" />}
            {visibleModule === 'EXPERIENCE' && <ExperienceModule key="EXPERIENCE" />}
            {visibleModule === 'RESUME' && <ResumeModule key="RESUME" />}
            {visibleModule === 'CONTACT' && <ContactModule key="CONTACT" />}
          </AnimatePresence>
        </div>
      </div>

      {/* Cinematic Sci-Fi Onboarding Intro Sequence */}
      <AnimatePresence>
        {introStage !== 'done' && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.9, ease: 'easeInOut' } }}
            className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#000000] select-none font-mono ${
              introStage === 'fadeout' ? 'opacity-0 pointer-events-none' : ''
            }`}
            style={{ transition: 'opacity 0.8s ease-in-out' }}
          >
            {/* Ambient Background Grid and Pulsing Light */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,30,60,0.12)_0%,rgba(0,0,0,1)_85%)]" />
            
            {/* Telemetry Ring in background */}
            <div className="absolute w-[280px] h-[280px] border border-cyan-500/10 rounded-full animate-[spin_40s_linear_infinite]" />
            <div className="absolute w-[290px] h-[290px] border border-dashed border-cyan-500/5 rounded-full animate-[spin_60s_linear_infinite_reverse]" />
            
            <div className="relative z-10 text-center px-6">
              <AnimatePresence mode="wait">
                {introStage === 'hi' && (
                  <motion.div
                    key="hi"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="text-cyan-400 font-sans tracking-[0.25em] text-2xl md:text-3xl font-extralight uppercase select-none drop-shadow-[0_0_12px_rgba(0,255,204,0.45)]"
                  >
                    Hii there...
                  </motion.div>
                )}

                {introStage === 'welcome' && (
                  <motion.div
                    key="welcome"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    className="flex flex-col items-center gap-3"
                  >
                    <span className="text-cyan-500/60 text-[9px] uppercase tracking-[0.4em] font-mono mb-1">
                      Initiating Neural Interface
                    </span>
                    <h1 className="text-cyan-400 font-sans tracking-[0.22em] text-lg md:text-2xl font-light uppercase select-none text-center leading-relaxed drop-shadow-[0_0_15px_rgba(0,255,204,0.5)]">
                      Welcome to <span className="font-semibold text-cyan-300">Rama Charan's</span> Portfolio
                    </h1>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            {/* Bottom Cybernetic Tech Details */}
            <div className="absolute bottom-10 z-10 font-mono text-[8px] text-cyan-500/30 uppercase tracking-[0.3em]">
              SYS_BOOT // COGNITIVE_SYNC_INIT // PORTFOLIO_V2.0
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
