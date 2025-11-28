import React, { useState } from 'react';
import { Heart, Camera, Sparkles } from 'lucide-react';
import { Post } from '../types';

interface GalleryScreenProps {
  posts: Post[];
  onPostClick: (postId: string) => void;
}

const GalleryScreen: React.FC<GalleryScreenProps> = ({ posts, onPostClick }) => {
  const [activeTab, setActiveTab] = useState<'recent' | 'likes'>('recent');

  // Sort posts based on tab
  const sortedPosts = [...posts].sort((a, b) => {
    if (activeTab === 'likes') {
      return b.likes - a.likes;
    }
    // Assume higher ID is more recent for this mock
    return parseInt(b.id) - parseInt(a.id);
  });

  return (
    <div className="flex flex-col min-h-screen pb-24 bg-vortex-light dark:bg-vortex-dark">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-vortex-light/90 dark:bg-vortex-dark/90 backdrop-blur-md px-4 py-3 shadow-sm border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 flex items-center justify-center bg-vortex-primary rounded-lg text-white font-bold text-sm">
              V
            </div>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Convención anual VORTEX</h1>
          </div>
        </div>

        {/* Tabs - Only show if there are posts */}
        {posts.length > 0 && (
          <div className="flex p-1 bg-gray-200 dark:bg-gray-800 rounded-xl">
            <button
              onClick={() => setActiveTab('recent')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'recent'
                  ? 'bg-white dark:bg-vortex-primary text-vortex-primary dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              Más recientes
            </button>
            <button
              onClick={() => setActiveTab('likes')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'likes'
                  ? 'bg-white dark:bg-vortex-primary text-vortex-primary dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              Más likes
            </button>
          </div>
        )}
      </div>

      {/* Grid or Empty State */}
      <div className="p-3 flex-1">
        {sortedPosts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center p-6 animate-fade-in">
            <div className="w-24 h-24 rounded-full bg-vortex-secondary/10 flex items-center justify-center mb-6 relative">
              <Camera size={48} className="text-vortex-secondary" />
              <div className="absolute top-0 right-0">
                <Sparkles size={24} className="text-vortex-primary animate-pulse-fast" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3 max-w-[250px]">
              Compartí tus mejores momentos en VORTEX
            </h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-[280px]">
              La galería está esperando tu primera foto. ¡Captura la magia del evento!
            </p>
          </div>
        ) : (
          <div className="columns-2 gap-3 space-y-3">
            {sortedPosts.map((post) => (
              <div 
                key={post.id} 
                onClick={() => onPostClick(post.id)}
                className="relative group break-inside-avoid rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 cursor-pointer active:opacity-90 transition-opacity"
              >
                <img 
                  src={post.imageUrl} 
                  alt={`Photo by ${post.author}`}
                  className="w-full h-auto object-cover transform transition-transform duration-500 group-hover:scale-110"
                  loading="lazy"
                />
                
                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-100" />
                
                {/* Info */}
                <div className="absolute bottom-0 left-0 w-full p-3 flex justify-between items-end">
                  <div className="flex flex-col">
                     <span className="text-[10px] text-gray-300 font-medium">{post.author}</span>
                     <div className="flex items-center gap-1">
                        <Heart 
                          size={14} 
                          className={post.isLiked ? "fill-vortex-secondary text-vortex-secondary" : "text-white"} 
                        />
                        <span className="text-xs text-white font-bold">{post.likes}</span>
                     </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GalleryScreen;