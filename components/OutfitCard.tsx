
import React, { useState } from 'react';
import type { Outfit, OutfitCategory } from '../types';
import { Loader } from './Loader';

interface OutfitCardProps {
  outfit: Outfit;
  onEdit: (outfitId: OutfitCategory, prompt: string) => void;
}

export const OutfitCard: React.FC<OutfitCardProps> = ({ outfit, onEdit }) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onEdit(outfit.id, prompt);
    setPrompt('');
  };

  return (
    <div className="bg-gray-800 rounded-2xl shadow-lg overflow-hidden flex flex-col">
      <div className="relative aspect-square w-full">
        <img
          src={outfit.imageUrl}
          alt={`${outfit.title} outfit`}
          className="w-full h-full object-cover"
        />
        {outfit.isEditing && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
            <Loader />
          </div>
        )}
      </div>
      <div className="p-6 flex-grow flex flex-col">
        <h3 className="text-2xl font-bold text-indigo-400 mb-4">{outfit.title}</h3>
        <form onSubmit={handleSubmit} className="mt-auto space-y-3">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., add a gold watch"
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
            disabled={outfit.isEditing}
          />
          <button
            type="submit"
            disabled={!prompt || outfit.isEditing}
            className="w-full bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
            </svg>
            Edit & Regenerate
          </button>
        </form>
      </div>
    </div>
  );
};
