import React, { useState } from 'react';
import { Camera, X } from 'lucide-react';

interface PhotoUploadProps {
  label: string;
  onImageSelect: (imageUrl: string) => void;
  selectedImage?: string;
  className?: string;
}

export default function PhotoUpload({ label, onImageSelect, selectedImage, className = "" }: PhotoUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileSelect = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        onImageSelect(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const removeImage = () => {
    onImageSelect('');
  };

  return (
    <div className={`relative ${className}`}>
      {selectedImage ? (
        <div className="relative group">
          <img 
            src={selectedImage} 
            alt={label}
            className="w-full h-40 object-cover rounded-xl shadow-lg"
          />
          <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center">
            <button
              onClick={removeImage}
              className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`
            border-2 border-dashed rounded-xl p-6 h-40 flex flex-col items-center justify-center
            transition-all cursor-pointer hover:border-pink-400 hover:bg-pink-50
            ${isDragging ? 'border-pink-400 bg-pink-50' : 'border-gray-300'}
          `}
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onClick={() => document.getElementById(`file-input-${label}`)?.click()}
        >
          <Camera className="w-8 h-8 text-gray-400 mb-2" />
          <p className="text-sm text-gray-600 text-center font-medium">{label}</p>
          <p className="text-xs text-gray-400 text-center mt-1">Click or drag to upload</p>
          
          <input
            id={`file-input-${label}`}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleInputChange}
          />
        </div>
      )}
      
      <p className="text-xs text-gray-500 mt-2 text-center">{label}</p>
    </div>
  );
}
