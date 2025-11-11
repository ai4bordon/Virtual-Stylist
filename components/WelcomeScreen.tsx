
import React from 'react';
import { ImageUploader } from './ImageUploader';
import type { ImageFile } from '../types';

interface WelcomeScreenProps {
  onImageUpload: (file: ImageFile) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onImageUpload }) => {
  return (
    <div className="text-center py-10 px-4">
      <h2 className="text-4xl md:text-5xl font-extrabold mb-4">
        Stuck on what to wear?
      </h2>
      <p className="max-w-3xl mx-auto text-lg text-gray-400 mb-12">
        Upload a photo of a single clothing item and let our AI stylist create three perfect outfits for you. From casual days to nights out, we've got you covered.
      </p>
      <div className="max-w-2xl mx-auto">
        <ImageUploader onImageUpload={onImageUpload} />
      </div>
    </div>
  );
};
