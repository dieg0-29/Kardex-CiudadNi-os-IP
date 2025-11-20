import React, { useState } from 'react';
import { Producto } from '../types';
import { getChefSuggestions } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';
import { Button } from './UiComponents';

interface AiChefModalProps {
  isOpen: boolean;
  onClose: () => void;
  inventory: Producto[];
}

export const AiChefModal: React.FC<AiChefModalProps> = ({ isOpen, onClose, inventory }) => {
  const [suggestion, setSuggestion] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleConsult = async () => {
    setLoading(true);
    const result = await getChefSuggestions(inventory);
    setSuggestion(result || '');
    setLoading(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="bg-brand-orange p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="text-3xl">👨‍🍳</span>
            <h2 className="text-2xl font-bold">Chef Virtual - Ciudad de los Niños</h2>
          </div>
          <button onClick={onClose} className="hover:bg-white/20 rounded-full p-2 transition">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-grow">
          {!suggestion && !loading && (
            <div className="text-center py-10">
              <p className="text-gray-600 mb-6 text-lg">
                Analizaré tus ingredientes actuales y sugeriré un menú nutritivo para los niños.
              </p>
              <Button onClick={handleConsult} className="mx-auto text-lg px-8 py-4 shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                ✨ Generar Sugerencia de Menú
              </Button>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-12 text-brand-blue animate-pulse">
              <div className="h-12 w-12 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-lg font-medium">El Chef está pensando...</p>
            </div>
          )}

          {suggestion && !loading && (
            <div className="prose prose-blue max-w-none">
              <ReactMarkdown>{suggestion}</ReactMarkdown>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 flex justify-end">
          <Button variant="outline" onClick={onClose}>Cerrar</Button>
        </div>
      </div>
    </div>
  );
};