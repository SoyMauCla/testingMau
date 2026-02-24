import React from 'react';
import { motion } from 'framer-motion';

const PururuSlide14Final: React.FC = () => {
  return (
    <div className="relative z-10 flex flex-col items-center justify-center min-h-screen">
      {/* Yellow glow behind text - large and spanning the whole text */}
      <div 
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 50% at center, rgba(251, 191, 36, 0.35) 0%, rgba(251, 191, 36, 0.15) 30%, transparent 70%)'
        }}
      />
      
      {/* Central PURURU Logo */}
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ 
          delay: 0.3, 
          duration: 0.8,
          type: "spring",
          stiffness: 100
        }}
        className="text-center relative"
      >
        {/* Additional subtle yellow glow layer */}
        <div 
          className="absolute inset-0 blur-3xl opacity-40 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(251, 191, 36, 0.5) 0%, rgba(251, 191, 36, 0.2) 40%, transparent 70%)'
          }}
        />
        
        <motion.h1 
          className="relative text-7xl md:text-9xl lg:text-[12rem] font-black text-red-500 tracking-wider"
          style={{
            textShadow: '0 0 80px rgba(251, 191, 36, 0.6), 0 0 160px rgba(251, 191, 36, 0.4), 0 0 40px rgba(239, 68, 68, 0.3), 0 4px 20px rgba(0,0,0,0.8)'
          }}
          animate={{
            textShadow: [
              '0 0 80px rgba(251, 191, 36, 0.6), 0 0 160px rgba(251, 191, 36, 0.4), 0 0 40px rgba(239, 68, 68, 0.3), 0 4px 20px rgba(0,0,0,0.8)',
              '0 0 100px rgba(251, 191, 36, 0.8), 0 0 200px rgba(251, 191, 36, 0.5), 0 0 60px rgba(239, 68, 68, 0.4), 0 4px 20px rgba(0,0,0,0.8)',
              '0 0 80px rgba(251, 191, 36, 0.6), 0 0 160px rgba(251, 191, 36, 0.4), 0 0 40px rgba(239, 68, 68, 0.3), 0 4px 20px rgba(0,0,0,0.8)'
            ]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          PURURU
        </motion.h1>
        
        {/* Subtitle in bright white */}
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="text-lg md:text-xl mt-6 font-light tracking-widest uppercase text-white"
          style={{ textShadow: '0 0 20px rgba(255,255,255,0.5)' }}
        >
          Neuro-Operational Brain
        </motion.p>
        
        {/* Microtexto in bright white */}
        <motion.p
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.6, duration: 0.5 }}
          className="text-xs md:text-sm mt-3 font-light tracking-wide text-white/90"
        >
          Technology with soul. Intelligence with purpose.
        </motion.p>
      </motion.div>
    </div>
  );
};

export default PururuSlide14Final;