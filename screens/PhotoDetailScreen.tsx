import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Heart, Send, MessageCircle } from 'lucide-react';
import { Post, User } from '../types';

interface PhotoDetailScreenProps {
  post: Post;
  onBack: () => void;
  onAddComment: (text: string) => void;
  onToggleLike: () => void;
  currentUser: User;
}

const PhotoDetailScreen: React.FC<PhotoDetailScreenProps> = ({ post, onBack, onAddComment, onToggleLike, currentUser }) => {
  const [commentText, setCommentText] = useState('');
  const commentsEndRef = useRef<HTMLDivElement>(null);
  const maxChars = 250;

  const scrollToBottom = () => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [post.comments]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentText.trim() && commentText.length <= maxChars) {
      onAddComment(commentText);
      setCommentText('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-vortex-light dark:bg-vortex-dark">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-vortex-light/95 dark:bg-vortex-dark/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 flex items-center justify-between p-4">
        <button 
          onClick={onBack} 
          className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-white transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="flex flex-col items-center">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Publicado por</span>
          <span className="text-sm font-bold text-gray-900 dark:text-white">{post.author}</span>
        </div>
        <div className="w-10" /> {/* Spacer for centering */}
      </div>

      {/* Main Content Scrollable Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-24">
        {/* Image */}
        <div className="w-full bg-black">
          <img 
            src={post.imageUrl} 
            alt={`Post by ${post.author}`} 
            className="w-full h-auto max-h-[60vh] object-contain mx-auto"
          />
        </div>

        {/* Actions Bar */}
        <div className="px-4 py-4 flex items-center justify-between border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-4">
            <button 
              onClick={onToggleLike}
              className="flex items-center gap-2 group cursor-pointer"
            >
              <Heart 
                size={28} 
                className={`transition-all duration-300 ${post.isLiked ? "fill-vortex-secondary text-vortex-secondary scale-110" : "text-gray-900 dark:text-white group-hover:text-vortex-secondary group-active:scale-90"}`} 
              />
              <span className="font-bold text-lg text-gray-900 dark:text-white">{post.likes}</span>
            </button>
            
            <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
              <MessageCircle size={26} />
              <span className="font-medium text-lg">{post.comments.length}</span>
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="p-4 space-y-6">
          <h3 className="font-bold text-gray-900 dark:text-white text-lg">Comentarios</h3>
          
          {post.comments.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <p>No hay comentarios aún.</p>
              <p className="text-sm">¡Sé el primero en comentar!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {post.comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-vortex-primary to-vortex-secondary flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {comment.author.charAt(0)}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-gray-900 dark:text-white">{comment.author}</span>
                      <span className="text-[10px] text-gray-400">{comment.timestamp}</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed break-words">
                      {comment.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div ref={commentsEndRef} />
        </div>
      </div>

      {/* Comment Input Fixed Bottom */}
      <div className="absolute bottom-0 left-0 right-0 bg-white dark:bg-vortex-surface border-t border-gray-200 dark:border-gray-700 p-4 pb-safe">
        <form onSubmit={handleSubmit} className="relative flex items-end gap-3">
          <div className="flex-1 relative">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Escribe un comentario..."
              className="w-full bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-vortex-primary resize-none h-12 min-h-[48px] max-h-32 scrollbar-hide"
              rows={1}
              maxLength={maxChars}
            />
            <span className={`absolute right-3 bottom-3 text-[10px] font-medium transition-colors ${
              commentText.length >= maxChars ? 'text-red-500' : 'text-gray-400'
            }`}>
              {commentText.length}/{maxChars}
            </span>
          </div>
          <button 
            type="submit"
            disabled={!commentText.trim()}
            className="h-12 w-12 flex items-center justify-center rounded-xl bg-vortex-primary text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-opacity-90 transition-all active:scale-95"
          >
            <Send size={20} className={commentText.trim() ? "ml-0.5" : ""} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default PhotoDetailScreen;