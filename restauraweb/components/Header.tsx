import React from 'react';
import { PhotoIcon } from './icons';

export const Header: React.FC = () => {
  return (
    <header className="text-center">
      <div className="flex items-center justify-center gap-4">
        <PhotoIcon className="w-12 h-12 text-blue-400" />
        <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-blue-400 to-teal-300 text-transparent bg-clip-text">
          AI Photo Restorer
        </h1>
      </div>
      <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
        Breathe new life into your old photos. Upload an image to remove watermarks, fix blemishes, and enhance quality instantly.
      </p>
    </header>
  );
};