
import React, { useState, useEffect } from 'react';
import { Screen, User, Post } from './types';
import LoginScreen from './screens/LoginScreen';
import GalleryScreen from './screens/GalleryScreen';
import CameraScreen from './screens/CameraScreen';
import PreviewScreen from './screens/PreviewScreen';
import ProfileScreen from './screens/ProfileScreen';
import PhotoDetailScreen from './screens/PhotoDetailScreen';
import { BottomNav } from './components/BottomNav';
import { AuthService, DatabaseService, StorageService } from './services/firebase';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.LOGIN);
  const [user, setUser] = useState<User | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [posts, setPosts] = useState<Post[]>([]); 
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [loadingAuth, setLoadingAuth] = useState(true);

  // Initialize theme
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // 1. Listen for Auth Changes
  useEffect(() => {
    const unsubscribe = AuthService.observeAuth((userData) => {
      setUser(userData);
      setLoadingAuth(false);
      if (userData) {
        // If user is logged in and on Login screen, go to Gallery
        if (currentScreen === Screen.LOGIN) {
            setCurrentScreen(Screen.GALLERY);
        }
      } else {
        // If user is not logged in, force Login screen
        setCurrentScreen(Screen.LOGIN);
      }
    });
    return () => unsubscribe();
  }, [currentScreen]);

  // 2. Listen for Posts Changes (Real-time DB)
  useEffect(() => {
    if (user && user.uid) {
      // Pasamos el UID para que el servicio sepa qué posts le gustan al usuario actual
      const unsubscribe = DatabaseService.subscribeToPosts(user.uid, (fetchedPosts) => {
        setPosts(fetchedPosts);
      });
      return () => unsubscribe();
    }
  }, [user]);

  const handleLogin = async (email: string, password: string) => {
     try {
       await AuthService.loginUser(email, password);
       // Navigation handled by observeAuth useEffect
     } catch (error) {
       console.error("Login failed", error);
       throw error; // Let the component handle UI feedback
     }
  };

  const handleGoogleLogin = async () => {
    try {
        await AuthService.loginWithGoogle();
        // Navigation implicitly handled by redirect or observeAuth
    } catch (error) {
        console.error("Google Login failed", error);
        throw error;
    }
  };

  const handleRegister = async (email: string, password: string, name: string, lastName: string) => {
      try {
          await AuthService.registerUser(email, password, name, lastName);
          // Navigation handled by observeAuth useEffect
      } catch (error: any) {
          // Suppress console error if it's the success message for email verification
          if (error.message && (error.message.includes('Registro exitoso') || error.message.includes('check your email'))) {
             // Just rethrow so the UI can display the message
             throw error;
          }
          console.error("Registration failed", error);
          throw error;
      }
  };

  const handleLogout = () => {
    AuthService.logout();
    setPosts([]); // Limpiar posts al salir
  };

  const handleCapture = (imageSrc: string) => {
    setCapturedImage(imageSrc);
    setCurrentScreen(Screen.PREVIEW);
  };

  const handleUpload = async () => {
    // Basic validations
    if (!user) {
        throw new Error("Debes iniciar sesión para subir fotos.");
    }
    if (!capturedImage) return;

    try {
      // 1. Upload to Storage
      const downloadUrl = await StorageService.uploadImage(capturedImage, 'posts');
      
      // 2. Save to Firestore
      await DatabaseService.createPost(downloadUrl, user);
      
      setCapturedImage(null);
      setCurrentScreen(Screen.GALLERY);
    } catch (error: any) {
      console.error("Upload failed", error);
      
      // We throw the error so PreviewScreen can catch it and display it in the red box
      // We assume the service layer (firebase.ts) has already formatted a nice message.
      throw error;
    }
  };

  const handleRetry = () => {
    setCapturedImage(null);
    setCurrentScreen(Screen.CAMERA);
  };

  const handlePostClick = (postId: string) => {
    setSelectedPostId(postId);
    setCurrentScreen(Screen.PHOTO_DETAIL);
  };

  const handleAddComment = (text: string) => {
    if (!selectedPostId || !user) return;
    DatabaseService.addComment(selectedPostId, user, text);
  };

  const handleToggleLike = (postId: string) => {
    if (!user) return;
    const post = posts.find(p => p.id === postId);
    if (post) {
        DatabaseService.toggleLike(postId, user.uid, post.isLiked);
    }
  };

  const handleUpdateUser = async (updatedUser: User) => {
    if (!user) return;
    
    // Optimistic update locally
    setUser(updatedUser);
    
    try {
        let avatarDownloadUrl = updatedUser.avatarUrl;

        // Si el avatar es una cadena base64 (empieza con data:), significa que es una imagen nueva
        // que necesitamos subir a Storage. Si es http..., es una URL ya existente.
        if (updatedUser.avatarUrl && updatedUser.avatarUrl.startsWith('data:')) {
            avatarDownloadUrl = await StorageService.uploadImage(updatedUser.avatarUrl, 'avatars');
        }

        // Actualizar Firestore
        await AuthService.updateUserData(user.uid, { 
            name: updatedUser.name,
            lastName: updatedUser.lastName,
            avatarUrl: avatarDownloadUrl
        });

    } catch (e) {
        console.error("Error updating profile", e);
        alert("Error al guardar perfil");
    }
  };

  if (loadingAuth) {
      return (
        <div className="flex justify-center items-center min-h-screen bg-neutral-900 text-white">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-vortex-primary"></div>
        </div>
      );
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case Screen.LOGIN:
        return <LoginScreen onLogin={handleLogin} onRegister={handleRegister} onGoogleLogin={handleGoogleLogin} />;
      case Screen.GALLERY:
        return <GalleryScreen posts={posts} onPostClick={handlePostClick} />;
      case Screen.CAMERA:
        return <CameraScreen onCapture={handleCapture} onClose={() => setCurrentScreen(Screen.GALLERY)} />;
      case Screen.PREVIEW:
        return (
          <PreviewScreen 
            imageSrc={capturedImage!} 
            onUpload={handleUpload} 
            onRetry={handleRetry} 
            onCancel={() => setCurrentScreen(Screen.GALLERY)}
          />
        );
      case Screen.PHOTO_DETAIL:
        const selectedPost = posts.find(p => p.id === selectedPostId);
        if (!selectedPost) return <GalleryScreen posts={posts} onPostClick={handlePostClick} />;
        return (
          <PhotoDetailScreen
            post={selectedPost}
            onBack={() => setCurrentScreen(Screen.GALLERY)}
            onAddComment={handleAddComment}
            onToggleLike={() => handleToggleLike(selectedPost.id)}
            currentUser={user!}
          />
        );
      case Screen.PROFILE:
        return (
          <ProfileScreen 
            user={user!} 
            isDarkMode={isDarkMode}
            toggleTheme={() => setIsDarkMode(!isDarkMode)}
            onLogout={handleLogout}
            onBack={() => setCurrentScreen(Screen.GALLERY)}
            onUpdateUser={handleUpdateUser}
          />
        );
      default:
        return <LoginScreen onLogin={handleLogin} onRegister={handleRegister} onGoogleLogin={handleGoogleLogin} />;
    }
  };

  return (
    <div className="flex justify-center min-h-screen bg-neutral-900">
      <div className="w-full max-w-md bg-vortex-light dark:bg-vortex-dark h-[100dvh] flex flex-col relative overflow-hidden shadow-2xl">
        <main className="flex-1 overflow-y-auto no-scrollbar relative">
          {renderScreen()}
        </main>
        
        {/* Navigation is visible on Gallery and Profile, ensuring sticky access */}
        {(currentScreen === Screen.GALLERY || currentScreen === Screen.PROFILE) && (
          <BottomNav 
            currentScreen={currentScreen} 
            onNavigate={setCurrentScreen} 
          />
        )}
      </div>
    </div>
  );
}
