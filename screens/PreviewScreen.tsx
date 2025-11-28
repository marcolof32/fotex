
import React, { useState } from 'react';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { Button } from '../components/Button';

interface PreviewScreenProps {
  imageSrc: string;
  onUpload: () => Promise<void>;
  onRetry: () => void;
  onCancel: () => void;
}

const PreviewScreen: React.FC<PreviewScreenProps> = ({ imageSrc, onUpload, onRetry, onCancel }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUploadClick = async () => {
    setIsUploading(true);
    setError(null);
    try {
      await onUpload();
      // Si tiene éxito, el componente se desmontará porque App.tsx cambia de pantalla.
    } catch (error: any) {
      // Si falla, detenemos el loading y mostramos el error
      setIsUploading(false);
      setError(error.message || "Ocurrió un error al subir la imagen. Inténtalo de nuevo.");
    }
  };

  return (
    <div className="flex flex-col h-full bg-vortex-light dark:bg-vortex-dark">
      <div className="flex items-center p-4 border-b border-gray-200 dark:border-gray-800">
        <button onClick={onCancel} className="text-gray-900 dark:text-white p-2 -ml-2">
          <ArrowLeft size={24} />
        </button>
        <h2 className="flex-1 text-center font-bold text-gray-900 dark:text-white text-lg mr-8">Previsualización</h2>
      </div>

      <div className="flex-1 p-4 flex items-center justify-center bg-black/5 dark:bg-black/20 overflow-hidden">
        <img 
          src={imageSrc} 
          alt="Preview" 
          className="rounded-2xl max-h-full max-w-full shadow-2xl object-contain" 
        />
      </div>

      <div className="p-6 space-y-3 bg-white dark:bg-vortex-surface border-t border-gray-200 dark:border-gray-800 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)]">
        
        {error && (
            <div className="flex items-start gap-2 text-red-500 text-sm bg-red-500/10 p-3 rounded-xl border border-red-500/20 mb-2 animate-pulse">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
        )}

        <Button 
          fullWidth 
          size="lg" 
          onClick={handleUploadClick} 
          isLoading={isUploading}
          variant="secondary"
        >
          {isUploading ? 'Subiendo...' : 'Subir Foto'}
        </Button>
        <Button 
          fullWidth 
          size="lg" 
          variant="ghost" 
          onClick={onRetry} 
          disabled={isUploading}
        >
          Reintentar
        </Button>
      </div>
    </div>
  );
};

export default PreviewScreen;
