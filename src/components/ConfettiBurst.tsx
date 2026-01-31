'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  color: string;
  shape: 'circle' | 'square' | 'triangle';
  size: number;
  rotation: number;
  velocity: {
    x: number;
    y: number;
  };
}

interface ConfettiBurstProps {
  trigger: boolean;
  onComplete?: () => void;
  duration?: number;
  intensity?: number;
}

const colors = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#FF8A80', '#80CBC4', '#A5D6A7', '#FFCC80'
];

export default function ConfettiBurst({ 
  trigger, 
  onComplete, 
  duration = 3000,
  intensity = 50 
}: ConfettiBurstProps) {
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const [isActive, setIsActive] = useState(false);

  const generateConfetti = (): ConfettiPiece[] => {
    const pieces: ConfettiPiece[] = [];
    
    for (let i = 0; i < intensity; i++) {
      pieces.push({
        id: i,
        x: Math.random() * 100,
        y: -10,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: ['circle', 'square', 'triangle'][Math.floor(Math.random() * 3)] as 'circle' | 'square' | 'triangle',
        size: Math.random() * 8 + 4,
        rotation: Math.random() * 360,
        velocity: {
          x: (Math.random() - 0.5) * 100,
          y: Math.random() * 50 + 50
        }
      });
    }
    
    return pieces;
  };

  useEffect(() => {
    if (trigger && !isActive) {
      setIsActive(true);
      setConfetti(generateConfetti());
      
      const timer = setTimeout(() => {
        setIsActive(false);
        setConfetti([]);
        onComplete?.();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [trigger, isActive, duration, intensity, onComplete]);

  const renderConfettiPiece = (piece: ConfettiPiece) => {
    const shapeElements = {
      circle: (
        <div 
          className="rounded-full"
          style={{ 
            backgroundColor: piece.color,
            width: piece.size,
            height: piece.size
          }}
        />
      ),
      square: (
        <div 
          style={{ 
            backgroundColor: piece.color,
            width: piece.size,
            height: piece.size
          }}
        />
      ),
      triangle: (
        <div 
          style={{
            width: 0,
            height: 0,
            borderLeft: `${piece.size / 2}px solid transparent`,
            borderRight: `${piece.size / 2}px solid transparent`,
            borderBottom: `${piece.size}px solid ${piece.color}`
          }}
        />
      )
    };

    return (
      <motion.div
        key={piece.id}
        className="absolute pointer-events-none"
        initial={{
          x: `${piece.x}vw`,
          y: `${piece.y}vh`,
          rotate: piece.rotation,
          opacity: 1,
          scale: 1
        }}
        animate={{
          x: `${piece.x + piece.velocity.x}vw`,
          y: `${piece.y + piece.velocity.y + 120}vh`,
          rotate: piece.rotation + 720,
          opacity: [1, 1, 0.8, 0],
          scale: [1, 1.2, 0.8, 0.4]
        }}
        transition={{
          duration: duration / 1000,
          ease: [0.25, 0.46, 0.45, 0.94],
          times: [0, 0.3, 0.7, 1]
        }}
        style={{ zIndex: 1000 }}
      >
        {shapeElements[piece.shape]}
      </motion.div>
    );
  };

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className="fixed inset-0 pointer-events-none overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ zIndex: 999 }}
        >
          {confetti.map(renderConfettiPiece)}
          
          {/* Sparkle overlay for extra magical effect */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: [0, 0.3, 0],
              scale: [0.8, 1.1, 0.8]
            }}
            transition={{
              duration: 1,
              repeat: 2,
              ease: "easeInOut"
            }}
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-radial from-white/20 via-transparent to-transparent rounded-full" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}