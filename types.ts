
export enum Screen {
  LOGIN = 'LOGIN',
  GALLERY = 'GALLERY',
  CAMERA = 'CAMERA',
  PREVIEW = 'PREVIEW',
  PROFILE = 'PROFILE',
  PHOTO_DETAIL = 'PHOTO_DETAIL'
}

export interface User {
  uid: string; // ID único de Firebase Auth
  name: string;
  lastName: string;
  email: string;
  avatarUrl?: string;
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
}

export interface Post {
  id: string;
  imageUrl: string;
  likes: number; // Computed length of likedBy
  likedBy: string[]; // Array of UIDs to track who liked what
  isLiked: boolean; // Derived state for UI (does likedBy contain current user?)
  author: string;
  timestamp: string;
  comments: Comment[];
  userId?: string; // ID of the author
}

export interface DesignTokens {
  colors: {
    primary: string;
    secondary: string;
    dark: string;
    light: string;
  };
}
