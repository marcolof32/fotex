
import React, { useRef } from 'react';
import { ArrowLeft, Edit2, LogOut, Moon, Sun, Lock, User as UserIcon, Check } from 'lucide-react';
import { User } from '../types';
import { Button } from '../components/Button';

interface ProfileScreenProps {
  user: User;
  isDarkMode: boolean;
  toggleTheme: () => void;
  onLogout: () => void;
  onBack: () => void;
  onUpdateUser: (user: User) => void;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ user, isDarkMode, toggleTheme, onLogout, onBack, onUpdateUser }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result) {
          // This will trigger the parent's update handler which uploads to storage
          onUpdateUser({ ...user, avatarUrl: reader.result as string });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col min-h-screen pb-24 bg-vortex-light dark:bg-vortex-dark">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-vortex-light/90 dark:bg-vortex-dark/90 backdrop-blur-md px-4 py-3 flex items-center border-b border-gray-200 dark:border-gray-800">
        <button onClick={onBack} className="text-gray-900 dark:text-white p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="flex-1 text-center font-bold text-lg text-gray-900 dark:text-white mr-8">Mi Perfil</h1>
      </div>

      <div className="flex-1 px-6 py-8 flex flex-col items-center max-w-sm mx-auto w-full overflow-y-auto no-scrollbar">
        {/* Avatar */}
        <div className="relative mb-6">
          <div className="w-32 h-32 rounded-full border-4 border-white dark:border-gray-800 shadow-xl overflow-hidden bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <UserIcon size={64} className="text-gray-400 dark:text-gray-500" />
            )}
          </div>
          <button 
            onClick={triggerFileInput}
            className="absolute bottom-0 right-0 w-10 h-10 bg-vortex-secondary text-vortex-primary rounded-full border-4 border-vortex-light dark:border-vortex-dark flex items-center justify-center shadow-lg hover:scale-105 transition-transform active:scale-95 cursor-pointer"
          >
            <Edit2 size={16} />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            className="hidden" 
            accept="image/*"
          />
        </div>

        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {user.name} {user.lastName}
          </h2>
          <p className="text-gray-500 dark:text-gray-400">{user.email}</p>
        </div>

        {/* Settings Form */}
        <div className="w-full space-y-5">
          {/* Name Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-900 dark:text-gray-300 ml-1">Nombre</label>
            <input 
              type="text" 
              value={user.name}
              onChange={(e) => onUpdateUser({...user, name: e.target.value})}
              className="w-full px-4 h-14 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-vortex-surface text-gray-900 dark:text-white focus:ring-2 focus:ring-vortex-primary focus:border-transparent outline-none transition-all"
              placeholder="Tu nombre"
            />
          </div>

          {/* Last Name Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-900 dark:text-gray-300 ml-1">Apellido</label>
            <input 
              type="text" 
              value={user.lastName}
              onChange={(e) => onUpdateUser({...user, lastName: e.target.value})}
              className="w-full px-4 h-14 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-vortex-surface text-gray-900 dark:text-white focus:ring-2 focus:ring-vortex-primary focus:border-transparent outline-none transition-all"
              placeholder="Tu apellido"
            />
          </div>

          {/* Email Input (Read Only) */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-900 dark:text-gray-300 ml-1">Email</label>
            <div className="relative">
              <input 
                type="email" 
                value={user.email}
                readOnly
                className="w-full px-4 h-14 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 focus:outline-none cursor-not-allowed pr-12"
              />
              <Lock size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
            </div>
          </div>

          {/* Theme Toggle */}
          <button 
            onClick={toggleTheme}
            className="w-full h-16 flex items-center justify-between px-4 rounded-xl bg-white dark:bg-vortex-surface border border-gray-200 dark:border-gray-800 shadow-sm active:scale-[0.98] transition-all mt-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-vortex-primary dark:text-vortex-secondary">
                {isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
              </div>
              <span className="font-medium text-gray-900 dark:text-white">Modo Oscuro</span>
            </div>
            
            <div className={`w-12 h-7 rounded-full transition-colors duration-300 relative ${isDarkMode ? 'bg-vortex-primary' : 'bg-gray-300'}`}>
              <div className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-300 ${isDarkMode ? 'left-6' : 'left-1'}`} />
            </div>
          </button>
        </div>

        {/* Footer Actions */}
        <div className="w-full mt-8 mb-4">
          <Button 
            fullWidth 
            variant="ghost" 
            className="text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 h-14"
            onClick={onLogout}
            icon={<LogOut size={20} />}
          >
            Cerrar Sesión
          </Button>
          
          <p className="text-center text-xs text-gray-400 mt-4">
            VORTEX Event App v2.0.0
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProfileScreen;
