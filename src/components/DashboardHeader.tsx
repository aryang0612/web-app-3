'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface DashboardHeaderProps {
  userName: string;
  unreviewedCount?: number;
  className?: string;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({ 
  userName, 
  unreviewedCount = 0,
  className = "" 
}) => {
  const [typedText, setTypedText] = useState('');
  const [typedSubtitle, setTypedSubtitle] = useState('');
  const [isGreetingComplete, setIsGreetingComplete] = useState(false);

  const getDynamicGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const getFirstName = (name: string) => {
    return name.split(' ')[0] || name;
  };

  const greeting = getDynamicGreeting();
  const firstName = getFirstName(userName);
  const fullText = `${greeting}, ${firstName}`;
  const subtitleText = "Your business is 95.6% tax-ready for March.";

  // Typing animation effect for greeting
  useEffect(() => {
    let currentIndex = 0;
    let typingInterval: NodeJS.Timeout;
    setTypedText('');
    setIsGreetingComplete(false);
    
    // Start typing after a brief delay
    const startDelay = setTimeout(() => {
      typingInterval = setInterval(() => {
        if (currentIndex <= fullText.length) {
          setTypedText(fullText.slice(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(typingInterval);
          setIsGreetingComplete(true);
        }
      }, 35); // Fast typing speed
    }, 200); // Reduced delay before typing starts

    return () => {
      clearTimeout(startDelay);
      if (typingInterval) clearInterval(typingInterval);
    };
  }, [fullText]);

  // Typing animation effect for subtitle
  useEffect(() => {
    if (!isGreetingComplete) return;
    
    let currentIndex = 0;
    let typingInterval: NodeJS.Timeout;
    setTypedSubtitle('');
    
    // Start typing subtitle after greeting is complete with a small delay
    const startDelay = setTimeout(() => {
      typingInterval = setInterval(() => {
        if (currentIndex <= subtitleText.length) {
          setTypedSubtitle(subtitleText.slice(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(typingInterval);
        }
      }, 30); // Fast subtitle typing
    }, 300); // Faster subtitle delay

    return () => {
      clearTimeout(startDelay);
      if (typingInterval) clearInterval(typingInterval);
    };
  }, [isGreetingComplete, subtitleText]);

  const containerVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { 
      opacity: 1, 
      y: 0
    }
  };

  const textVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { 
      opacity: 1, 
      y: 0
    }
  };

  const subtitleVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { 
      opacity: 1, 
      y: 0
    }
  };

  return (
    <motion.div 
      className={`text-center ${className}`}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      transition={{
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94]
      }}
    >
      <motion.h1 
        className="text-4xl md:text-5xl font-light mb-4 tracking-tight leading-tight py-2"
        variants={textVariants}
        transition={{
          duration: 0.4,
          ease: "easeOut",
          delay: 0.2
        }}
        style={{
          background: 'linear-gradient(135deg, #0D9488 0%, #14B8A6 25%, #2DD4BF 50%, #5EEAD4 75%, #99F6E4 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          filter: 'drop-shadow(0 4px 12px rgba(13, 148, 136, 0.25))',
          minHeight: '1.2em'
        }}
      >
        {typedText}
        {typedText.length < fullText.length && (
          <span className="inline-block w-0.5 h-8 bg-current ml-1 animate-pulse" />
        )}
      </motion.h1>
      
      <motion.p 
        className="text-lg font-light mb-8"
        variants={subtitleVariants}
        transition={{
          duration: 0.4,
          ease: "easeOut",
          delay: 0.4
        }}
        style={{
          background: 'linear-gradient(90deg, #14B8A6, #2DD4BF, #5EEAD4)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          minHeight: '1.5em'
        }}
      >
        {typedSubtitle}
        {isGreetingComplete && typedSubtitle.length < subtitleText.length && (
          <span className="inline-block w-0.5 h-5 bg-current ml-1 animate-pulse" />
        )}
      </motion.p>
    </motion.div>
  );
};

export default DashboardHeader; 