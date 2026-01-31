'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Music, 
  Play, 
  Pause, 
  Volume2, 
  SkipBack, 
  SkipForward,
  Shuffle,
  Repeat,
  Heart,
  ExternalLink
} from 'lucide-react';

interface SpotifyTrack {
  id: string;
  name: string;
  artist: string;
  album: string;
  albumArt: string;
  duration: number;
  progress: number;
  isPlaying: boolean;
  uri: string;
}

interface SpotifyDevice {
  id: string;
  name: string;
  type: string;
  isActive: boolean;
}

export default function SpotifyIntegration() {
  const [isConnected, setIsConnected] = useState(true); // Start as connected for demo
  const [isLoading, setIsLoading] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<SpotifyTrack | null>({
    id: '1',
    name: 'Blinding Lights',
    artist: 'The Weeknd',
    album: 'After Hours',
    albumArt: 'https://i.scdn.co/image/ab67616d0000b273c02f1aab4bac33bdcd6def4a',
    duration: 200000, // 3:20 in milliseconds
    progress: 90000, // 1:30 in milliseconds
    isPlaying: true,
    uri: 'spotify:track:1'
  });
  const [volume, setVolume] = useState(50);
  const [devices, setDevices] = useState<SpotifyDevice[]>([
    {
      id: 'device1',
      name: 'MacBook Pro',
      type: 'Computer',
      isActive: true
    },
    {
      id: 'device2',
      name: 'iPhone',
      type: 'Smartphone',
      isActive: false
    }
  ]);
  const [activeDevice, setActiveDevice] = useState<string>('device1');
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<'off' | 'track' | 'context'>('off');

  // Mock progress update
  useEffect(() => {
    if (currentTrack?.isPlaying) {
      const interval = setInterval(() => {
        setCurrentTrack(prev => {
          if (!prev) return null;
          const newProgress = prev.progress + 1000; // Add 1 second
          if (newProgress >= prev.duration) {
            // Song finished, reset or move to next
            return {
              ...prev,
              progress: 0,
              isPlaying: false
            };
          }
          return {
            ...prev,
            progress: newProgress
          };
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [currentTrack?.isPlaying]);

  const togglePlayback = () => {
    setCurrentTrack(prev => prev ? {
      ...prev,
      isPlaying: !prev.isPlaying
    } : null);
  };

  const skipToNext = () => {
    // Mock next track
    setCurrentTrack({
      id: '2',
      name: 'Save Your Tears',
      artist: 'The Weeknd',
      album: 'After Hours',
      albumArt: 'https://i.scdn.co/image/ab67616d0000b273c02f1aab4bac33bdcd6def4a',
      duration: 215000,
      progress: 0,
      isPlaying: true,
      uri: 'spotify:track:2'
    });
  };

  const skipToPrevious = () => {
    // Mock previous track
    setCurrentTrack({
      id: '1',
      name: 'Blinding Lights',
      artist: 'The Weeknd',
      album: 'After Hours',
      albumArt: 'https://i.scdn.co/image/ab67616d0000b273c02f1aab4bac33bdcd6def4a',
      duration: 200000,
      progress: 0,
      isPlaying: true,
      uri: 'spotify:track:1'
    });
  };

  const updateVolume = (newVolume: number) => {
    setVolume(newVolume);
  };

  const toggleShuffle = () => {
    setShuffle(!shuffle);
  };

  const setRepeatMode = (mode: 'off' | 'track' | 'context') => {
    setRepeat(mode);
  };

  const connectSpotify = () => {
    setIsConnected(true);
    // In real implementation, this would redirect to Spotify OAuth
    console.log('Connecting to Spotify...');
  };

  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    if (!currentTrack) return 0;
    return (currentTrack.progress / currentTrack.duration) * 100;
  };

  if (isLoading) {
    return (
      <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
          <span className="ml-3">Connecting to Spotify...</span>
        </div>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-xl"
      >
        <div className="text-center">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Music className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold mb-2">Connect Spotify</h3>
          <p className="text-green-100 mb-4">Connect your Spotify account to control playback</p>
          <button
            onClick={connectSpotify}
            className="bg-white text-green-600 px-6 py-3 rounded-xl font-semibold hover:bg-green-50 transition-colors flex items-center gap-2 mx-auto"
          >
            <ExternalLink className="w-4 h-4" />
            Connect Spotify Account
          </button>
        </div>
      </motion.div>
    );
  }

  if (!currentTrack) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-xl"
      >
        <div className="text-center">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Music className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold mb-2">No Active Device</h3>
          <p className="text-green-100">Open Spotify on any device to start playing</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-900 dark:bg-[#121212] rounded-xl p-6 shadow-xl border border-gray-700 dark:border-gray-800"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="#1DB954">
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.84-.179-.84-.66 0-.36.24-.66.54-.78 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.66.242 1.021zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.297.42-1.02.599-1.559.3z"/>
          </svg>
          <div>
            <h3 className="font-semibold text-gray-100 dark:text-white text-lg">Spotify</h3>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-[#1DB954] rounded-full"></div>
              <span className="text-[#1DB954] text-sm font-medium">
                {currentTrack.isPlaying ? 'Now playing' : 'Paused'}
              </span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[#1DB954] text-sm font-medium">Connected</div>
          <div className="text-gray-400 dark:text-[#B3B3B3] text-xs font-medium">Premium Account</div>
        </div>
      </div>

      {/* Track Info */}
      <div className="flex items-center gap-4 mb-4">
        <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-700 dark:bg-[#282828] flex items-center justify-center">
          {currentTrack.albumArt ? (
            <img 
              src={currentTrack.albumArt} 
              alt={currentTrack.album}
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                target.parentElement!.innerHTML = '<div class="w-8 h-8 text-[#B3B3B3]"><svg viewBox="0 0 24 24" fill="currentColor" class="w-8 h-8"><path d="M12 3v9.28l1.59-1.59L15 12.3 10 17.3 5 12.3l1.41-1.61L8 12.28V3h4z"/></svg></div>';
              }}
            />
          ) : (
            <Music className="w-8 h-8 text-[#B3B3B3]" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-gray-100 dark:text-white text-lg truncate mb-1">
            {currentTrack.name}
          </div>
          <div className="text-gray-300 dark:text-[#B3B3B3] text-base truncate">{currentTrack.artist}</div>
          <div className="text-gray-400 dark:text-[#B3B3B3] text-sm truncate">{currentTrack.album}</div>
        </div>
        <button className="text-gray-400 dark:text-[#B3B3B3] hover:text-gray-100 dark:hover:text-white transition-colors p-2 hover:bg-gray-700 dark:hover:bg-[#282828] rounded-full">
          <Heart className="w-5 h-5" />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-400 dark:text-[#B3B3B3] mb-2">
          <span>{formatTime(currentTrack.progress)}</span>
          <span>{formatTime(currentTrack.duration)}</span>
        </div>
        <div className="w-full bg-gray-600 dark:bg-[#404040] rounded-full h-1 relative group cursor-pointer">
          <motion.div
            className="bg-white h-1 rounded-full relative"
            initial={{ width: "0%" }}
            animate={{ width: `${getProgressPercentage()}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </motion.div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 mb-4">
        <button
          onClick={() => setShuffle(!shuffle)}
          className={`p-2 rounded-full transition-colors ${
            shuffle ? 'text-[#1DB954]' : 'text-gray-400 dark:text-[#B3B3B3] hover:text-gray-100 dark:hover:text-white'
          }`}
        >
          <Shuffle className="w-4 h-4" />
        </button>
        
        <button
          onClick={skipToPrevious}
          className="text-gray-400 dark:text-[#B3B3B3] hover:text-gray-100 dark:hover:text-white transition-colors p-2"
        >
          <SkipBack className="w-5 h-5" />
        </button>
        
        <button
          onClick={togglePlayback}
          className="w-8 h-8 bg-white rounded-full flex items-center justify-center hover:scale-105 transition-transform text-black"
        >
          {currentTrack.isPlaying ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4 ml-0.5" />
          )}
        </button>
        
        <button
          onClick={skipToNext}
          className="text-gray-400 dark:text-[#B3B3B3] hover:text-gray-100 dark:hover:text-white transition-colors p-2"
        >
          <SkipForward className="w-5 h-5" />
        </button>
        
        <button
          onClick={() => setRepeatMode(repeat === 'off' ? 'context' : repeat === 'context' ? 'track' : 'off')}
          className={`p-2 rounded-full transition-colors ${
            repeat !== 'off' ? 'text-[#1DB954]' : 'text-gray-400 dark:text-[#B3B3B3] hover:text-gray-100 dark:hover:text-white'
          }`}
        >
          <Repeat className="w-4 h-4" />
        </button>
      </div>

      {/* Volume Control */}
      <div className="flex items-center gap-3">
        <Volume2 className="w-4 h-4 text-gray-400 dark:text-[#B3B3B3]" />
        <div className="flex-1 bg-gray-600 dark:bg-[#404040] rounded-full h-1 group cursor-pointer">
          <div 
            className="bg-white h-1 rounded-full relative group-hover:bg-[#1DB954] transition-colors"
            style={{ width: `${volume}%` }}
          >
            <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
        </div>
        <span className="text-xs text-gray-400 dark:text-[#B3B3B3] w-8">{volume}%</span>
      </div>

      {/* Device Selection */}
      {devices.length > 1 && (
        <div className="mt-6 pt-4 border-t border-gray-600 dark:border-[#282828]">
          <div className="text-sm text-gray-400 dark:text-[#B3B3B3] mb-2 font-medium">Active Device:</div>
          <select
            value={activeDevice}
            onChange={(e) => setActiveDevice(e.target.value)}
            className="bg-gray-700 dark:bg-[#282828] text-gray-100 dark:text-white text-sm rounded-md px-3 py-2 border border-gray-600 dark:border-[#404040] focus:outline-none focus:border-[#1DB954] w-full"
          >
            {devices.map((device) => (
              <option key={device.id} value={device.id} className="bg-gray-700 dark:bg-[#282828]">
                {device.name} ({device.type})
              </option>
            ))}
          </select>
        </div>
      )}
    </motion.div>
  );
} 