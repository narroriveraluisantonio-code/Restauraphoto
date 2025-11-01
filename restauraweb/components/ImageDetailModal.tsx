import React, { useEffect } from 'react';
import { ImageFile } from './ImageProcessor';
import ImageCompareSlider from './ImageCompareSlider';

interface ImageDetailModalProps {
    image: ImageFile | null;
    onClose: () => void;
}

const ImageDetailModal: React.FC<ImageDetailModalProps> = ({ image, onClose }) => {
    
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    if (!image || !image.restoredSrc) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4"
            onClick={onClose}
        >
            <div 
                className="bg-gray-900/80 border border-gray-700 rounded-xl shadow-2xl w-full max-w-5xl p-4 sm:p-6 relative"
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
            >
                 <button 
                    onClick={onClose}
                    className="absolute -top-3 -right-3 bg-white text-gray-800 rounded-full h-8 w-8 flex items-center justify-center z-10 text-xl font-bold"
                    aria-label="Close"
                >
                    &times;
                </button>
                <h3 className="text-center text-xl font-semibold mb-4 text-gray-200 truncate">{image.file.name}</h3>
                <ImageCompareSlider 
                    original={image.originalSrc}
                    restored={image.restoredSrc}
                />
                 <div className="text-center mt-4">
                    <a
                        href={image.restoredSrc}
                        download={`restored_${image.file.name}`}
                        className="inline-block px-6 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors duration-300"
                    >
                        Download Image
                    </a>
                </div>
            </div>
        </div>
    );
};

export default ImageDetailModal;