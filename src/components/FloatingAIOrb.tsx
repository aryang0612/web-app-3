'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Zap, Brain, Mic, MicOff } from 'lucide-react';

interface FloatingAIOrbProps {
  onActivate?: () => void;
  className?: string;
  onSpeakingChange?: (isSpeaking: boolean) => void;
  chatMode?: boolean; // When true, disables voice and only triggers onActivate
  onShowShopifyModal?: () => void; // Called after voice clip ends to show Shopify modal
}

export default function FloatingAIOrb({ onActivate, className = "", onSpeakingChange, chatMode = false, onShowShopifyModal }: FloatingAIOrbProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isConversing, setIsConversing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const recognitionRef = useRef<any>(null);
  const conversationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const startVoiceConversation = () => {
    setIsConversing(true);
    playVoiceDemos();
  };

  const playVoiceDemos = () => {
    setIsSpeaking(true);
    onSpeakingChange?.(true);
    
    console.log('🎵 Starting voice demos...');
    
    // Play first voice demo
    const audio1 = new Audio('/ElevenLabs_2025-08-03T00_50_35_Laura_pre_sp100_s50_sb75_v3.mp3');
    
    // Preload the audio
    audio1.preload = 'auto';
    
    // Add error handling for audio
    audio1.onerror = (e) => {
      console.error('❌ Audio 1 error:', e);
      console.error('Audio 1 error details:', audio1.error);
      // Try to play the second audio if first fails
      setTimeout(() => {
        console.log('🔄 Trying audio 2 as fallback...');
        const audio2 = new Audio('/ElevenLabs_2025-08-03T00_51_15_Laura_pre_sp100_s50_sb75_v3.mp3');
        audio2.preload = 'auto';
        audio2.onended = () => {
          console.log('✅ Audio 2 ended successfully');
          setIsSpeaking(false);
          onSpeakingChange?.(false);
          setTimeout(() => {
            endConversation();
          }, 2000); // Increased from 1000ms to 2000ms
        };
        audio2.onerror = (e) => {
          console.error('❌ Audio 2 error:', e);
          // Try WAV files as final fallback
          console.log('🔄 Trying WAV files as final fallback...');
          const fallbackAudio = new Audio('/voicedemo1.wav');
          fallbackAudio.preload = 'auto';
          fallbackAudio.onended = () => {
            console.log('✅ Fallback audio ended successfully');
            setIsSpeaking(false);
            onSpeakingChange?.(false);
            setTimeout(() => {
              endConversation();
            }, 2000); // Increased from 1000ms to 2000ms
          };
          fallbackAudio.onerror = (e) => {
            console.error('❌ Fallback audio error:', e);
            setIsSpeaking(false);
            onSpeakingChange?.(false);
            endConversation();
          };
          fallbackAudio.play().catch(err => {
            console.error('❌ Failed to play fallback audio:', err);
            setIsSpeaking(false);
            onSpeakingChange?.(false);
            endConversation();
          });
        };
        audio2.play().catch(err => {
          console.error('❌ Failed to play audio 2:', err);
          // Try WAV files as final fallback
          console.log('🔄 Trying WAV files as final fallback...');
          const fallbackAudio = new Audio('/voicedemo1.wav');
          fallbackAudio.preload = 'auto';
          fallbackAudio.onended = () => {
            console.log('✅ Fallback audio ended successfully');
            setIsSpeaking(false);
            onSpeakingChange?.(false);
            setTimeout(() => {
              endConversation();
            }, 2000); // Increased from 1000ms to 2000ms
          };
          fallbackAudio.onerror = (e) => {
            console.error('❌ Fallback audio error:', e);
            setIsSpeaking(false);
            onSpeakingChange?.(false);
            endConversation();
          };
          fallbackAudio.play().catch(err => {
            console.error('❌ Failed to play fallback audio:', err);
            setIsSpeaking(false);
            onSpeakingChange?.(false);
            endConversation();
          });
        });
      }, 4000); // Increased from 3000ms to 4000ms for longer pause between clips
    };
    
    audio1.onloadstart = () => console.log('📥 Audio 1 loading started');
    audio1.oncanplay = () => console.log('🎵 Audio 1 can play');
    audio1.oncanplaythrough = () => console.log('🎵 Audio 1 can play through');
    
    audio1.onended = () => {
      console.log('✅ Audio 1 ended successfully');
      // Wait 4 seconds after first audio ends for longer pause
      setTimeout(() => {
        console.log('🔄 Playing audio 2...');
        const audio2 = new Audio('/ElevenLabs_2025-08-03T00_51_15_Laura_pre_sp100_s50_sb75_v3.mp3');
        audio2.preload = 'auto';
        
        audio2.onended = () => {
          console.log('✅ Audio 2 ended successfully');
          setIsSpeaking(false);
          onSpeakingChange?.(false);
          // End conversation after second audio with longer pause
          setTimeout(() => {
            endConversation();
          }, 2000); // Increased from 1000ms to 2000ms
        };
        
        audio2.onerror = (e) => {
          console.error('❌ Audio 2 error:', e);
          setIsSpeaking(false);
          onSpeakingChange?.(false);
          endConversation();
        };
        
        audio2.play().catch(err => {
          console.error('❌ Failed to play audio 2:', err);
          setIsSpeaking(false);
          onSpeakingChange?.(false);
          endConversation();
        });
      }, 3000);
    };
    
    console.log('🎵 Attempting to play audio 1...');
    audio1.play().catch(err => {
      console.error('❌ Failed to play audio 1:', err);
      setIsSpeaking(false);
      onSpeakingChange?.(false);
      endConversation();
    });
  };

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert('Voice recognition is not supported in this browser.');
      return;
    }

    // Clear any existing timeout
    if (conversationTimeoutRef.current) {
      clearTimeout(conversationTimeoutRef.current);
    }

    setIsListening(true);
    recognitionRef.current = new (window as any).webkitSpeechRecognition();
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      setIsListening(false);
      
      // Check if user wants to stop
      if (transcript.toLowerCase().includes('stop') || transcript.toLowerCase().includes('goodbye') || transcript.toLowerCase().includes('bye')) {
        endConversation();
        return;
      }
      
      // Send to ChatGPT
      await sendToChatGPT(transcript);
    };

    recognitionRef.current.onerror = (event: any) => {
      console.log('Speech recognition error:', event.error);
      setIsListening(false);
      
      // Only handle non-no-speech errors
      if (isConversing && event.error !== 'no-speech') {
        // Just end conversation on error
        endConversation();
      }
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
      
      // Set a timeout to end conversation if no activity
      conversationTimeoutRef.current = setTimeout(() => {
        if (isConversing && !isSpeaking) {
          endConversation();
        }
      }, 10000); // 10 second timeout
    };

    recognitionRef.current.start();
  };

  const sendToChatGPT = async (question: string) => {
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: question,
          conversationHistory: []
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to get response');
      }
      
      const data = await response.json();
      
      // Just end conversation after getting response
      endConversation();
      
    } catch (error) {
      console.error('Chat error:', error);
      endConversation();
    }
  };

  const endConversation = () => {
    setIsConversing(false);
    setIsListening(false);
    setIsSpeaking(false);
    onSpeakingChange?.(false);
    
    // Clear any timeouts
    if (conversationTimeoutRef.current) {
      clearTimeout(conversationTimeoutRef.current);
      conversationTimeoutRef.current = null;
    }
    
    // Stop any ongoing speech
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
    }
    
    // Stop recognition if it's running
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    // Show Shopify modal after voice clip ends
    if (onShowShopifyModal) {
      setTimeout(() => {
        onShowShopifyModal();
      }, 500); // Small delay to ensure smooth transition
    }
  };

  const handleActivate = () => {
    setIsActive(true);
    
    if (chatMode) {
      // In chat mode, only trigger onActivate callback
      if (onActivate) {
        onActivate();
      }
    } else {
      // In voice mode, handle voice conversation
      if (isConversing) {
        endConversation();
      } else {
        startVoiceConversation();
      }
      
      if (onActivate) {
        onActivate();
      }
    }
    
    // Reset after animation
    setTimeout(() => setIsActive(false), chatMode ? 1000 : 3000);
  };

  return (
    <>
      <motion.div
        onClick={handleActivate}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        className={`relative FloatingAIOrb cursor-pointer ${className}`}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleActivate();
          }
        }}
      >
      {/* Main Orb Core */}
      <motion.div
        className="relative w-10 h-10"
        animate={{
          y: [0, -2, 0],
          scale: [1, 1.02, 1], // Subtle breathing effect
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        {/* Outer Glow Ring */}
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-400/20 via-blue-400/20 to-cyan-400/20 blur-lg"
          animate={{
            scale: isHovered ? [1, 1.3, 1] : [1, 1.15, 1], // More pronounced breathing
            opacity: isHovered ? [0.3, 0.6, 0.3] : [0.15, 0.45, 0.15], // Deeper breathing opacity
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />

        {/* Middle Glow Ring */}
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-300/30 via-blue-300/30 to-cyan-300/30 blur-md"
          animate={{
            scale: isHovered ? [1, 1.2, 1] : [1, 1.08, 1], // Enhanced breathing
            opacity: isHovered ? [0.4, 0.7, 0.4] : [0.25, 0.55, 0.25], // Deeper breathing opacity
          }}
          transition={{
            duration: 3.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.3
          }}
        />

        {/* Core Orb */}
        <motion.div
          className="relative w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-500 flex items-center justify-center shadow-2xl"
          animate={{
            scale: isHovered ? 1.1 : [1, 1.03, 1], // Subtle core breathing when not hovered
            boxShadow: isHovered 
              ? "0 0 30px rgba(147, 51, 234, 0.4), 0 0 60px rgba(59, 130, 246, 0.3), 0 0 90px rgba(6, 182, 212, 0.2)"
              : [
                  "0 0 20px rgba(147, 51, 234, 0.3), 0 0 40px rgba(59, 130, 246, 0.2), 0 0 60px rgba(6, 182, 212, 0.1)",
                  "0 0 25px rgba(147, 51, 234, 0.4), 0 0 50px rgba(59, 130, 246, 0.3), 0 0 75px rgba(6, 182, 212, 0.2)",
                  "0 0 20px rgba(147, 51, 234, 0.3), 0 0 40px rgba(59, 130, 246, 0.2), 0 0 60px rgba(6, 182, 212, 0.1)"
                ]
          }}
          transition={{
            duration: isHovered ? 0.3 : 4,
            ease: isHovered ? "easeOut" : "easeInOut",
            repeat: isHovered ? 0 : Infinity
          }}
        >
          {/* Inner Core */}
          <motion.div
            className="w-6 h-6 rounded-full bg-gradient-to-br from-white/90 to-white/70 dark:from-gray-800/90 dark:to-gray-700/70 flex items-center justify-center"
            animate={{
              scale: isActive ? [1, 1.3, 1] : 1,
            }}
            transition={{
              duration: 0.6,
              ease: "easeInOut"
            }}
          >
            <motion.div
              className="w-3 h-3 rounded-full bg-gradient-to-br from-purple-400 to-blue-400"
              animate={{
                scale: isActive ? [1, 1.5, 1] : 1,
                opacity: isActive ? [0.8, 1, 0.8] : 1,
              }}
              transition={{
                duration: 0.8,
                ease: "easeInOut"
              }}
            />
          </motion.div>
        </motion.div>

        {/* Conversation Status Indicators */}
        <AnimatePresence>
          {isConversing && (
            <>
              {/* Speaking Indicator */}
              {isSpeaking && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  className="absolute -top-2 -right-2 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center"
                >
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="w-2 h-2 bg-white rounded-full"
                  />
                </motion.div>
              )}

              {/* Listening Indicator */}
              {isListening && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center"
                >
                  <Mic className="w-2 h-2 text-white" />
                </motion.div>
              )}
            </>
          )}
        </AnimatePresence>

        {/* Shimmer Trails */}
        <AnimatePresence>
          {isHovered && (
            <>
              {/* Trail 1 */}
              <motion.div
                initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                animate={{ 
                  opacity: [0, 1, 0], 
                  scale: [0, 1, 0],
                  x: [0, 20, 40],
                  y: [0, -10, -20]
                }}
                exit={{ opacity: 0, scale: 0 }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeOut"
                }}
                className="absolute top-1/2 left-1/2 w-1 h-1 bg-gradient-to-r from-purple-400 to-transparent rounded-full"
              />
              
              {/* Trail 2 */}
              <motion.div
                initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                animate={{ 
                  opacity: [0, 1, 0], 
                  scale: [0, 1, 0],
                  x: [0, -15, -30],
                  y: [0, 5, 10]
                }}
                exit={{ opacity: 0, scale: 0 }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeOut",
                  delay: 0.3
                }}
                className="absolute top-1/2 left-1/2 w-1 h-1 bg-gradient-to-r from-blue-400 to-transparent rounded-full"
              />
              
              {/* Trail 3 */}
              <motion.div
                initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                animate={{ 
                  opacity: [0, 1, 0], 
                  scale: [0, 1, 0],
                  x: [0, 10, 20],
                  y: [0, 15, 30]
                }}
                exit={{ opacity: 0, scale: 0 }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeOut",
                  delay: 0.6
                }}
                className="absolute top-1/2 left-1/2 w-1 h-1 bg-gradient-to-r from-cyan-400 to-transparent rounded-full"
              />
            </>
          )}
        </AnimatePresence>

        {/* Particle Effects */}
        <AnimatePresence>
          {isActive && (
            <>
              {/* Particle 1 */}
              <motion.div
                initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                animate={{ 
                  opacity: [0, 1, 0], 
                  scale: [0, 1, 0],
                  x: [0, 30],
                  y: [0, -20]
                }}
                exit={{ opacity: 0, scale: 0 }}
                transition={{
                  duration: 2,
                  ease: "easeOut"
                }}
                className="absolute top-1/2 left-1/2 w-2 h-2 bg-purple-400 rounded-full blur-sm"
              />
              
              {/* Particle 2 */}
              <motion.div
                initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                animate={{ 
                  opacity: [0, 1, 0], 
                  scale: [0, 1, 0],
                  x: [0, -25],
                  y: [0, 15]
                }}
                exit={{ opacity: 0, scale: 0 }}
                transition={{
                  duration: 2,
                  ease: "easeOut",
                  delay: 0.2
                }}
                className="absolute top-1/2 left-1/2 w-2 h-2 bg-blue-400 rounded-full blur-sm"
              />
              
              {/* Particle 3 */}
              <motion.div
                initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                animate={{ 
                  opacity: [0, 1, 0], 
                  scale: [0, 1, 0],
                  x: [0, 20],
                  y: [0, 25]
                }}
                exit={{ opacity: 0, scale: 0 }}
                transition={{
                  duration: 2,
                  ease: "easeOut",
                  delay: 0.4
                }}
                className="absolute top-1/2 left-1/2 w-2 h-2 bg-cyan-400 rounded-full blur-sm"
              />
            </>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>


    </>
  );
} 