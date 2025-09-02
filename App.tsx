
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { TextInput } from './components/TextInput';
import { Button } from './components/Button';
import { Spinner } from './components/Spinner';
import { generatePortrait } from './services/geminiService';
import { ImageResult } from './types';
import { SparklesIcon, UserIcon, DownloadIcon } from './components/Icons';

function App() {
  const [originalImage, setOriginalImage] = useState<ImageResult | null>(null);
  const [clothingPrompt, setClothingPrompt] = useState<string>('a professional dark navy blue business suit');
  const [backgroundPrompt, setBackgroundPrompt] = useState<string>('a modern office with a blurred background');
  const [generatedImage, setGeneratedImage] = useState<ImageResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setOriginalImage({
        base64: reader.result as string,
        mimeType: file.type,
      });
      setGeneratedImage(null); // Clear previous result on new upload
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = useCallback(async () => {
    if (!originalImage) {
      setError('Please upload an image first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const result = await generatePortrait(originalImage, clothingPrompt, backgroundPrompt);
      if (result) {
        setGeneratedImage(result);
      } else {
        setError('The AI could not generate an image from the response. Please try again.');
      }
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(`Generation failed: ${errorMessage}`);
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, clothingPrompt, backgroundPrompt]);

  const handleDownload = () => {
    if (!generatedImage) return;

    const link = document.createElement('a');
    link.href = generatedImage.base64;
    const extension = generatedImage.mimeType.split('/')[1] || 'png';
    link.download = `professional-portrait.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col p-4 sm:p-6 lg:p-8">
      <header className="text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300">
          AI Professional Portrait Studio
        </h1>
        <p className="mt-2 text-lg text-gray-400 max-w-2xl mx-auto">
          Upload your photo, describe your desired style, and get a realistic, DSLR-quality portrait in seconds.
        </p>
      </header>

      <main className="flex-grow flex flex-col lg:flex-row gap-8">
        {/* Controls Panel */}
        <aside className="w-full lg:w-1/3 xl:w-1/4 bg-gray-800/50 p-6 rounded-2xl shadow-lg border border-gray-700 flex flex-col">
          <h2 className="text-2xl font-bold mb-6 text-teal-300 border-b border-gray-600 pb-3">Style Controls</h2>
          <div className="flex flex-col gap-6 flex-grow">
            <ImageUploader onImageUpload={handleImageUpload} />
            <TextInput
              label="Describe Clothing"
              value={clothingPrompt}
              onChange={(e) => setClothingPrompt(e.target.value)}
              placeholder="e.g., black turtleneck sweater"
            />
            <TextInput
              label="Describe Background"
              value={backgroundPrompt}
              onChange={(e) => setBackgroundPrompt(e.target.value)}
              placeholder="e.g., blurred cityscape at dusk"
            />
          </div>
          <div className="mt-8">
            <Button
              onClick={handleGenerate}
              disabled={!originalImage || isLoading}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Spinner /> Generating...
                </>
              ) : (
                <>
                  <SparklesIcon /> Generate Portrait
                </>
              )}
            </Button>
            {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
          </div>
        </aside>

        {/* Image Display */}
        <section className="flex-grow w-full lg:w-2/3 xl:w-3/4 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="flex flex-col items-center justify-center bg-gray-800/50 p-4 rounded-2xl shadow-lg border border-gray-700">
            <h3 className="text-xl font-semibold text-gray-300 mb-4">Original</h3>
            <div className="aspect-w-3 aspect-h-4 w-full bg-gray-900 rounded-lg overflow-hidden flex items-center justify-center">
              {originalImage ? (
                <img src={originalImage.base64} alt="Original upload" className="object-cover w-full h-full" />
              ) : (
                <div className="text-gray-500 flex flex-col items-center">
                   <UserIcon className="w-16 h-16"/>
                   <p>Upload an image to begin</p>
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-col items-center justify-center bg-gray-800/50 p-4 rounded-2xl shadow-lg border border-gray-700">
            <h3 className="text-xl font-semibold text-gray-300 mb-4">Generated Portrait</h3>
            <div className="aspect-w-3 aspect-h-4 w-full bg-gray-900 rounded-lg overflow-hidden flex items-center justify-center relative">
              {isLoading ? (
                  <div className="flex flex-col items-center text-center text-gray-400">
                    <Spinner />
                    <p className="mt-4">Conjuring your professional portrait...</p>
                    <p className="text-sm text-gray-500">This may take a moment.</p>
                  </div>
              ) : generatedImage ? (
                <>
                  <img src={generatedImage.base64} alt="Generated portrait" className="object-cover w-full h-full" />
                  <button
                    onClick={handleDownload}
                    aria-label="Download Image"
                    className="absolute top-3 right-3 p-2 rounded-full bg-black/50 text-white hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-teal-500 transition-colors duration-200"
                  >
                    <DownloadIcon className="w-6 h-6" />
                  </button>
                </>
              ) : (
                 <div className="text-gray-500 flex flex-col items-center text-center p-4">
                   <SparklesIcon className="w-16 h-16"/>
                   <p>Your AI-generated portrait will appear here</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

       <footer className="text-center text-gray-500 text-sm mt-8">
        <p>Powered by Google Gemini. © 2024 AI Professional Portrait Studio.</p>
      </footer>
    </div>
  );
}

export default App;
