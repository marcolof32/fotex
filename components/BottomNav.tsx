import React from 'react';
import { LayoutGrid, User, Camera } from 'lucide-react';
import { Screen } from '../types';

interface BottomNavProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentScreen, onNavigate }) => {
  const getIconColor = (screen: Screen) => {
    return currentScreen === screen 
      ? "text-vortex-primary dark:text-vortex-secondary" 
      : "text-gray-400 dark:text-gray-500";
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-white/90 dark:bg-vortex-dark/90 backdrop-blur-md border-t border-gray-200 dark:border-gray-800 pb-safe pt-2 px-6 h-20 z-50">
      <div className="flex justify-between items-center h-full pb-2">
        <button 
          onClick={() => onNavigate(Screen.GALLERY)}
          className={`flex flex-col items-center gap-1 flex-1 ${getIconColor(Screen.GALLERY)}`}
        >
          <LayoutGrid size={24} strokeWidth={currentScreen === Screen.GALLERY ? 2.5 : 2} />
          <span className="text-[10px] font-semibold">Galería</span>
        </button>

        <div className="relative -top-6 flex-1 flex justify-center">
          <button 
            onClick={() => onNavigate(Screen.CAMERA)}
            className="flex items-center justify-center w-16 h-16 bg-vortex-primary rounded-full shadow-lg shadow-vortex-primary/40 text-white hover:scale-105 transition-transform active:scale-95 border-4 border-vortex-light dark:border-vortex-dark"
          >
            <Camera size={28} />
          </button>
        </div>

        <button 
          onClick={() => onNavigate(Screen.PROFILE)}
          className={`flex flex-col items-center gap-1 flex-1 ${getIconColor(Screen.PROFILE)}`}
        >
          <User size={24} strokeWidth={currentScreen === Screen.PROFILE ? 2.5 : 2} />
          <span className="text-[10px] font-semibold">Perfil</span>
        </button>
      </div>
    </div>
  );
};