import React, { useState, useRef, useCallback } from 'react';
import { restorePhoto } from '../services/geminiService';
import { UploadIcon, WandIcon, TrashIcon } from './icons';
import ImageGrid from './ImageGrid';
import ImageDetailModal from './ImageDetailModal';

const DEFAULT_PROMPT = 'Restore the photo, significantly improving clarity, sharpness, and overall color balance. Fix any lighting issues and enhance fine details.';

export type ImageFile = {
  id: string;
  file: File;
  originalSrc: string;
  restoredSrc: string | null;
  status: 'ready' | 'processing' | 'done' | 'error';
  error: string | null;
};

const ImageProcessor: React.FC = () => {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [prompt, setPrompt] = useState<string>(DEFAULT_PROMPT);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedImage, setSelectedImage] = useState<ImageFile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = (files: FileList) => {
    const newImageFiles: ImageFile[] = Array.from(files)
      .filter(file => file.type.startsWith('image/'))
      .map(file => {
        const id = `${file.name}-${file.lastModified}-${file.size}`;
        return {
          id,
          file,
          originalSrc: URL.createObjectURL(file),
          restoredSrc: null,
          status: 'ready',
          error: null,
        };
      });

    // Avoid duplicates
    setImages(prev => {
        const existingIds = new Set(prev.map(img => img.id));
        return [...prev, ...newImageFiles.filter(img => !existingIds.has(img.id))];
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      processFiles(event.target.files);
      // Reset input value to allow re-uploading the same file
      event.target.value = '';
    }
  };
  
  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleRestoreAll = useCallback(async () => {
    if (!prompt.trim() || !images.some(img => img.status === 'ready')) return;

    setIsLoading(true);

    const imagesToProcess = images.filter(img => img.status === 'ready');

    for (const image of imagesToProcess) {
      // Set status to processing
      setImages(prev => prev.map(i => i.id === image.id ? { ...i, status: 'processing' } : i));
      
      try {
        const reader = new FileReader();
        reader.readAsDataURL(image.file);
        await new Promise<void>((resolve, reject) => {
          reader.onload = async () => {
            try {
              const base64Data = (reader.result as string).split(',')[1];
              const restoredBase64 = await restorePhoto(base64Data, image.file.type, prompt);
              const newRestoredImage = `data:${image.file.type};base64,${restoredBase64}`;
              setImages(prev => prev.map(i => i.id === image.id ? { ...i, status: 'done', restoredSrc: newRestoredImage } : i));
              resolve();
            } catch (err) {
              reject(err);
            }
          };
          reader.onerror = error => reject(error);
        });
      } catch (err) {
        console.error(`Failed to process ${image.file.name}:`, err);
        let errorMessage = 'Failed to restore image.';
        if (err instanceof Error) {
            errorMessage = err.message.replace('The AI model failed to process the image. Reason: ', '');
        }
        setImages(prev => prev.map(i => i.id === image.id ? { ...i, status: 'error', error: errorMessage } : i));
      }
    }

    setIsLoading(false);
  }, [images, prompt]);
  
  const handleReset = () => {
    // Revoke object URLs to prevent memory leaks
    images.forEach(image => {
      URL.revokeObjectURL(image.originalSrc);
      if (image.restoredSrc) {
        URL.revokeObjectURL(image.restoredSrc);
      }
    });
    setImages([]);
    setIsLoading(false);
    setPrompt(DEFAULT_PROMPT);
  };
  
  const handleRemoveImage = (idToRemove: string) => {
    setImages(prev => prev.filter(image => {
      if (image.id === idToRemove) {
        URL.revokeObjectURL(image.originalSrc);
         if (image.restoredSrc) {
            URL.revokeObjectURL(image.restoredSrc);
        }
        return false;
      }
      return true;
    }));
  };

  const handleDragEvents = (e: React.DragEvent<HTMLDivElement>, isEntering: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(isEntering);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    handleDragEvents(e, false);
    if (e.dataTransfer.files) {
      processFiles(e.dataTransfer.files);
    }
  };
  
  const hasReadyImages = images.some(img => img.status === 'ready');

  return (
    <div className="w-full space-y-8">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*"
        multiple
      />

      {images.length === 0 ? (
        <div
          onClick={triggerFileInput}
          onDragEnter={(e) => handleDragEvents(e, true)}
          onDragOver={(e) => handleDragEvents(e, true)}
          onDragLeave={(e) => handleDragEvents(e, false)}
          onDrop={handleDrop}
          className={`w-full h-80 border-2 border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${isDragging ? 'border-blue-400 bg-gray-800/60 scale-105' : 'border-gray-600 hover:border-blue-400 hover:bg-gray-800/60'}`}
        >
          <UploadIcon className="w-16 h-16 text-gray-500" />
          <p className="mt-4 text-xl text-gray-400">{isDragging ? 'Drop your images here!' : 'Click or Drag to Upload Images'}</p>
          <p className="text-sm text-gray-500">You can select multiple files</p>
        </div>
      ) : (
        <div className="space-y-6 animate-fade-in">
          <ImageGrid images={images} onRemove={handleRemoveImage} onSelect={setSelectedImage} onAddMore={triggerFileInput} />

          <div className="flex flex-col items-center justify-center gap-4 p-6 bg-gray-800/50 backdrop-blur-sm rounded-lg border border-gray-700">
              <div className="w-full">
                <label htmlFor="prompt-input" className="block mb-2 text-sm font-medium text-gray-300">
                  Describe the restoration goal for all images:
                </label>
                <textarea
                  id="prompt-input"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={3}
                  className="w-full p-2.5 bg-gray-700/50 border border-gray-600 rounded-lg text-gray-200 placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500 transition resize-none"
                  placeholder="e.g., Remove scratches, improve colors..."
                />
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4 mt-2">
                <button
                  onClick={handleRestoreAll}
                  disabled={isLoading || !hasReadyImages || !prompt.trim()}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-blue-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-300"
                >
                  <WandIcon className="w-5 h-5"/>
                  <span>{isLoading ? 'Restoring...' : `Restore All (${images.filter(i => i.status === 'ready').length})`}</span>
                </button>
                 <button
                    onClick={handleReset}
                    className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors duration-300"
                  >
                    <TrashIcon className="w-5 h-5"/>
                    <span>Start Over</span>
                  </button>
              </div>
          </div>
        </div>
      )}
      
      {selectedImage && (
        <ImageDetailModal 
            image={selectedImage}
            onClose={() => setSelectedImage(null)}
        />
      )}
    </div>
  );
};

export default ImageProcessor;

// Simple fade-in animation
const style = document.createElement('style');
style.innerHTML = `
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in {
  animation: fadeIn 0.5s ease-in-out;
}
`;
document.head.appendChild(style);