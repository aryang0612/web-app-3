'use client';

import React, { useState, useRef, useEffect } from 'react';

interface TruncatedWithTooltipProps {
  text: string;
  maxWidth?: string;
  className?: string;
  showTooltip?: boolean;
  children?: React.ReactNode;
  allowWrapping?: boolean;
  maxLines?: number;
}

export default function TruncatedWithTooltip({ 
  text, 
  maxWidth = "max-w-full", 
  className = "", 
  showTooltip = true,
  children,
  allowWrapping = false,
  maxLines = 2
}: TruncatedWithTooltipProps) {
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [showTooltipState, setShowTooltipState] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkOverflow = () => {
      if (textRef.current) {
        const element = textRef.current;
        // Check for horizontal overflow
        const horizontalOverflow = element.scrollWidth > element.clientWidth;
        // Check for vertical overflow (if maxLines is specified)
        const verticalOverflow = maxLines > 0 && element.scrollHeight > element.clientHeight;
        setIsOverflowing(horizontalOverflow || verticalOverflow);
      }
    };

    checkOverflow();
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [text, maxLines]);

  const handleMouseEnter = () => {
    if (isOverflowing && showTooltip) {
      setShowTooltipState(true);
    }
  };

  const handleMouseLeave = () => {
    setShowTooltipState(false);
  };

  // Determine the appropriate CSS classes based on props
  const getTextClasses = () => {
    if (allowWrapping) {
      // Allow wrapping with optional line clamping
      if (maxLines > 0) {
        return `break-words ${maxWidth} ${className}`;
      }
      return `break-words ${maxWidth} ${className}`;
    } else {
      // Traditional truncation
      return `truncate ${maxWidth} ${className}`;
    }
  };

  // Apply line clamping if specified
  const getLineClampStyle = () => {
    if (allowWrapping && maxLines > 0) {
      return {
        display: '-webkit-box',
        WebkitLineClamp: maxLines,
        WebkitBoxOrient: 'vertical' as const,
        overflow: 'hidden',
        textOverflow: 'ellipsis'
      };
    }
    return {};
  };

  return (
    <div className="relative">
      <div
        ref={textRef}
        className={getTextClasses()}
        style={getLineClampStyle()}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        title={isOverflowing && showTooltip ? text : undefined}
      >
        {children || text}
      </div>
      
      {/* Enhanced Custom Tooltip */}
      {showTooltipState && isOverflowing && showTooltip && (
        <div className="absolute z-50 px-4 py-3 text-sm text-white bg-gray-900 rounded-lg shadow-xl whitespace-pre-wrap max-w-xs pointer-events-none transform -translate-x-1/2 left-1/2 -top-16 border border-gray-700">
          <div className="font-medium mb-1">Full Description:</div>
          <div className="text-gray-100 leading-relaxed">{text}</div>
          {/* Tooltip arrow */}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
        </div>
      )}
    </div>
  );
} 