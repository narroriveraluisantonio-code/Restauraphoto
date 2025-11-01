import React, { useState, useRef, useCallback, useEffect } from 'react';
import { CompareIcon } from './icons';

interface ImageCompareSliderProps {
  original: string;
  restored: string;
}

const ImageCompareSlider: React.FC<ImageCompareSliderProps> = ({ original, restored }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percent = (x / rect.width) * 100;
    setSliderPosition(percent);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };
  
  const handlePointerUp = useCallback(() => {
    setIsDragging(false);
  }, []);
  
  const handlePointerMove = useCallback((e: PointerEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  }, [isDragging, handleMove]);
  
  useEffect(() => {
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [handlePointerMove, handlePointerUp]);


  return (
    <div className="w-full max-w-4xl mx-auto space-y-4">
      <div className="flex justify-around text-sm sm:text-lg font-semibold text-gray-300">
        <h3>Original</h3>
        <h3>Restored</h3>
      </div>
      <div
        ref={containerRef}
        className="relative w-full aspect-square sm:aspect-video rounded-lg overflow-hidden select-none cursor-ew-resize"
        onPointerDown={handlePointerDown}
      >
        <img
          src={original}
          alt="Original"
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
        />
        <div
          className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
        >
          <img
            src={restored}
            alt="Restored"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          />
        </div>
        <div
          className="absolute top-0 bottom-0 w-1 bg-white/70 pointer-events-none"
          style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-10 w-10 bg-white/80 text-gray-800 rounded-full flex items-center justify-center shadow-2xl backdrop-blur-sm">
            <CompareIcon className="w-6 h-6 rotate-90" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageCompareSlider;