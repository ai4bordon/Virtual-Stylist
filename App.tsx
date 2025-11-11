
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { OutfitCard } from './components/OutfitCard';
import { Loader } from './components/Loader';
import { generateOutfits, editImage } from './services/geminiService';
import type { Outfit, ImageFile, OutfitCategory } from './types';
import { WelcomeScreen } from './components/WelcomeScreen';

const App: React.FC = () => {
  const [uploadedImage, setUploadedImage] = useState<ImageFile | null>(null);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = useCallback(async (imageFile: ImageFile) => {
    setUploadedImage(imageFile);
    setOutfits([]);
    setError(null);
    setIsLoading(true);

    try {
      const generated = await generateOutfits(imageFile);
      setOutfits(generated);
    } catch (err) {
      console.error(err);
      setError('Failed to generate outfits. Please try a different image or check your API key.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleImageEdit = useCallback(async (outfitId: OutfitCategory, prompt: string) => {
    const targetOutfit = outfits.find(o => o.id === outfitId);
    if (!targetOutfit || !prompt) return;

    setOutfits(current =>
      current.map(o => (o.id === outfitId ? { ...o, isEditing: true } : o))
    );

    try {
      const originalImage: ImageFile = {
        base64: targetOutfit.imageUrl.split(',')[1],
        mimeType: targetOutfit.imageUrl.match(/data:(.*);/)?.[1] || 'image/png'
      };
      
      const newImageUrl = await editImage(originalImage, prompt);
      setOutfits(current =>
        current.map(o =>
          o.id === outfitId ? { ...o, imageUrl: newImageUrl, isEditing: false } : o
        )
      );
    } catch (err) {
      console.error(err);
      setError(`Failed to edit the ${outfitId} outfit. Please try again.`);
      // Reset editing state on error
      setOutfits(current =>
        current.map(o => (o.id === outfitId ? { ...o, isEditing: false } : o))
      );
    }
  }, [outfits]);
  
  const resetApp = () => {
    setUploadedImage(null);
    setOutfits([]);
    setError(null);
    setIsLoading(false);
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        {!uploadedImage && <WelcomeScreen onImageUpload={handleImageUpload} />}

        {uploadedImage && (
          <div className="flex flex-col items-center">
            <button
                onClick={resetApp}
                className="mb-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 flex items-center gap-2"
              >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V4a1 1 0 011-1zm10 8a1 1 0 011-1v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 011.885-.666A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101z" clipRule="evenodd" />
              </svg>
              Start Over
            </button>
            <div className="w-full max-w-sm bg-gray-800 rounded-2xl shadow-lg p-4 mb-8">
                <h2 className="text-xl font-bold text-center text-indigo-400 mb-3">Your Item</h2>
                <img
                  src={uploadedImage.base64}
                  alt="Uploaded clothing item"
                  className="w-full h-auto object-contain rounded-lg max-h-96"
                />
            </div>
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col items-center justify-center text-center">
            <Loader />
            <p className="mt-4 text-lg text-gray-300 animate-pulse">Styling your outfits... this can take a moment.</p>
          </div>
        )}

        {error && (
          <div className="text-center my-8 p-4 bg-red-900/50 border border-red-700 rounded-lg max-w-2xl mx-auto">
            <p className="font-bold text-red-400">An Error Occurred</p>
            <p className="text-red-300">{error}</p>
          </div>
        )}

        {outfits.length > 0 && (
          <div>
            <h2 className="text-3xl font-bold text-center mb-8 text-indigo-300">Generated Outfits</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {outfits.map(outfit => (
                <OutfitCard
                  key={outfit.id}
                  outfit={outfit}
                  onEdit={handleImageEdit}
                />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
