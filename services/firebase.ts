
import { createClient } from '@supabase/supabase-js';
import { User, Post, Comment } from "../types";

// ------------------------------------------------------------------
// CONFIGURACIÓN SUPABASE
// ------------------------------------------------------------------
const SUPABASE_URL = 'https://bswybtinjhrkolexecye.supabase.co'; 
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzd3lidGluamhya29sZXhlY3llIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyNTY1NzQsImV4cCI6MjA3OTgzMjU3NH0.4hJ-2EV7CVETMoIko9YEM9MzcyGMu8HIwGXhwOs1lec';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ------------------------------------------------------------------
// AUTH SERVICE
// ------------------------------------------------------------------
export const AuthService = {
  loginUser: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) throw error;
    
    return mapSessionUserToAppUser(data.user);
  },

  loginWithGoogle: async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account',
        },
        redirectTo: window.location.origin,
      },
    });
    if (error) throw error;
    return data;
  },

  registerUser: async (email: string, password: string, name: string, lastName: string) => {
    // Registramos al usuario y guardamos nombre/apellido en metadata
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          lastName,
          avatarUrl: ''
        }
      }
    });

    if (error) throw error;
    if (!data.user) throw new Error("No se pudo crear el usuario");

    // Si hay usuario pero no sesión, significa que se requiere confirmación por email
    if (data.user && !data.session) {
        throw new Error("Registro exitoso. Por favor revisa tu email para confirmar tu cuenta antes de iniciar sesión.");
    }

    return mapSessionUserToAppUser(data.user);
  },

  resendConfirmationEmail: async (email: string) => {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email,
      options: {
        emailRedirectTo: window.location.origin,
      }
    });
    if (error) throw error;
  },

  logout: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) console.error("Error signing out:", error);
  },

  observeAuth: (callback: (user: User | null) => void) => {
    // Verificar estado inicial
    supabase.auth.getSession().then(({ data: { session } }) => {
      callback(session?.user ? mapSessionUserToAppUser(session.user) : null);
    });

    // Suscribirse a cambios
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      callback(session?.user ? mapSessionUserToAppUser(session.user) : null);
    });

    return () => subscription.unsubscribe();
  },

  updateUserData: async (uid: string, data: Partial<User>) => {
    // En Supabase Auth, actualizamos la metadata del usuario
    const updateData: any = {};
    if (data.name) updateData.name = data.name;
    if (data.lastName) updateData.lastName = data.lastName;
    if (data.avatarUrl) updateData.avatarUrl = data.avatarUrl;

    const { error } = await supabase.auth.updateUser({
      data: updateData
    });

    if (error) throw error;
  }
};

// Helper para convertir el usuario de Supabase al tipo User de la App
function mapSessionUserToAppUser(supabaseUser: any): User {
  const metadata = supabaseUser.user_metadata || {};
  
  let name = metadata.name || '';
  let lastName = metadata.lastName || '';

  // Fallback para Google/OAuth que suele devolver full_name
  if (!name && metadata.full_name) {
    const parts = metadata.full_name.split(' ');
    if (parts.length > 0) {
        name = parts[0];
        lastName = parts.slice(1).join(' ');
    }
  }

  return {
    uid: supabaseUser.id,
    email: supabaseUser.email || '',
    name: name,
    lastName: lastName,
    avatarUrl: metadata.avatarUrl || metadata.avatar_url || '' // Maneja ambos casos (camelCase de la app o snake_case de Google)
  };
}


// ------------------------------------------------------------------
// STORAGE SERVICE
// ------------------------------------------------------------------
export const StorageService = {
  uploadImage: async (base64Image: string, folder: string = 'posts'): Promise<string> => {
    try {
      // 1. Convertir Base64 a Blob
      const base64Data = base64Image.split(',')[1];
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'image/jpeg' });

      // 2. Generar nombre único
      const fileName = `${folder}/${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`;

      // 3. Subir a Supabase Storage (Bucket: 'vortex-media')
      const { data, error } = await supabase.storage
        .from('vortex-media')
        .upload(fileName, blob, {
          contentType: 'image/jpeg',
          upsert: true
        });

      if (error) {
        // Error específico cuando el bucket no existe o no se encuentra
        if (error.message.includes('not found') || error.message.toLowerCase().includes('bucket')) {
             throw new Error("Configuración incompleta: No se encontró el bucket 'vortex-media' en Supabase. Créalo en la sección Storage.");
        }
        // Error de permisos RLS
        if (error.message.includes('row-level security')) {
           throw new Error("Permisos denegados (RLS): No tienes permiso para subir archivos al bucket 'vortex-media'. Revisa las Policies en Storage.");
        }
        throw error;
      }

      // 4. Obtener URL pública
      const { data: { publicUrl } } = supabase.storage
        .from('vortex-media')
        .getPublicUrl(fileName);

      return publicUrl;
    } catch (error) {
      console.error("Error uploading image:", error);
      throw error;
    }
  }
};


// ------------------------------------------------------------------
// DATABASE SERVICE
// ------------------------------------------------------------------
export const DatabaseService = {
  subscribeToPosts: (currentUserId: string, callback: (posts: Post[]) => void) => {
    
    // Función para obtener posts con sus relaciones
    const fetchPosts = async () => {
      const { data: postsData, error } = await supabase
        .from('posts')
        .select(`
          *,
          likes ( user_id ),
          comments ( 
            id, 
            text, 
            created_at, 
            user_id,
            author_name 
          )
        `)
        .order('created_at', { ascending: false });

      if (error) {
        // Silenciosamente fallar en consola si la tabla no existe para no romper la app
        // El error real saltará al intentar crear un post
        console.error("Error fetching posts:", error.message);
        return;
      }

      // Mapear respuesta de Supabase a tipo Post
      const mappedPosts: Post[] = postsData.map((p: any) => ({
        id: p.id,
        imageUrl: p.image_url,
        author: p.author_name || 'Usuario', // Asumiendo que guardamos el nombre al crear el post
        userId: p.user_id,
        timestamp: new Date(p.created_at).toLocaleString(),
        likes: p.likes ? p.likes.length : 0,
        likedBy: p.likes ? p.likes.map((l: any) => l.user_id) : [],
        isLiked: p.likes ? p.likes.some((l: any) => l.user_id === currentUserId) : false,
        comments: p.comments ? p.comments.map((c: any) => ({
          id: c.id,
          author: c.author_name || 'Usuario',
          text: c.text,
          timestamp: new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        })) : []
      }));

      callback(mappedPosts);
    };

    fetchPosts();

    // Suscripción Realtime a cambios en las tablas relevantes
    const channel = supabase
      .channel('public:vortex')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, fetchPosts)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'likes' }, fetchPosts)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, fetchPosts)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  createPost: async (imageUrl: string, user: User) => {
    const { error } = await supabase
      .from('posts')
      .insert({
        image_url: imageUrl,
        user_id: user.uid,
        author_name: `${user.name} ${user.lastName}`, // Guardamos snapshot del nombre
        created_at: new Date().toISOString()
      });

    if (error) {
       // Error Código 42P01: relation does not exist (tabla no existe)
       if (error.code === '42P01') {
           throw new Error("Configuración incompleta: La tabla 'posts' no existe en Supabase. Ejecuta el script SQL de inicialización.");
       }
       if (error.message.includes('row-level security')) {
           throw new Error("Permisos denegados (RLS): No se pudo guardar el post en la base de datos.");
       }
       throw error;
    }
  },

  toggleLike: async (postId: string, userId: string, isCurrentlyLiked: boolean) => {
    if (isCurrentlyLiked) {
      // Eliminar like
      await supabase
        .from('likes')
        .delete()
        .match({ post_id: postId, user_id: userId });
    } else {
      // Crear like
      await supabase
        .from('likes')
        .insert({ post_id: postId, user_id: userId });
    }
  },

  addComment: async (postId: string, user: User, text: string) => {
    await supabase
      .from('comments')
      .insert({
        post_id: postId,
        user_id: user.uid,
        author_name: `${user.name} ${user.lastName}`,
        text: text,
        created_at: new Date().toISOString()
      });
  }
};


/*
==================================================================================
 GUÍA DE CONFIGURACIÓN SUPABASE (SQL EDITOR)
 Copia y pega esto en el SQL Editor de tu proyecto Supabase para crear las tablas.
==================================================================================

-- 1. Crear tabla de posts
create table if not exists posts (
  id uuid default gen_random_uuid() primary key,
  image_url text not null,
  user_id uuid default auth.uid() not null,
  author_name text,
  created_at timestamptz default now()
);

-- 2. Crear tabla de likes
create table if not exists likes (
  id uuid default gen_random_uuid() primary key,
  post_id uuid references posts(id) on delete cascade not null,
  user_id uuid default auth.uid() not null,
  created_at timestamptz default now(),
  unique(post_id, user_id)
);

-- 3. Crear tabla de comentarios
create table if not exists comments (
  id uuid default gen_random_uuid() primary key,
  post_id uuid references posts(id) on delete cascade not null,
  user_id uuid default auth.uid() not null,
  author_name text,
  text text not null,
  created_at timestamptz default now()
);

-- 4. Habilitar RLS (Seguridad)
alter table posts enable row level security;
alter table likes enable row level security;
alter table comments enable row level security;

-- 5. Crear Políticas de Seguridad (Permitir lectura pública, escritura autenticada)

-- Policies for posts
create policy "Public read posts" on posts for select using (true);
create policy "Auth insert posts" on posts for insert with check (auth.role() = 'authenticated');

-- Policies for likes
create policy "Public read likes" on likes for select using (true);
create policy "Auth insert likes" on likes for insert with check (auth.role() = 'authenticated');
create policy "Auth delete likes" on likes for delete using (auth.uid() = user_id);

-- Policies for comments
create policy "Public read comments" on comments for select using (true);
create policy "Auth insert comments" on comments for insert with check (auth.role() = 'authenticated');

-- NOTA IMPORTANTE STORAGE:
-- Ve a la sección 'Storage', crea un bucket nuevo llamado 'vortex-media'.
-- Hazlo 'Public' o agrega una policy para permitir lectura pública.
-- Agrega una policy para permitir INSERT a usuarios autenticados.
*/
