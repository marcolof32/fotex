
import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, AlertCircle, UserPlus, LogIn, CheckCircle, RefreshCcw } from 'lucide-react';
import { Button } from '../components/Button';
import { AuthService } from '../services/firebase';

interface LoginScreenProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (email: string, password: string, name: string, lastName: string) => Promise<void>;
  onGoogleLogin: () => Promise<void>;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onRegister, onGoogleLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [lastName, setLastName] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showResend, setShowResend] = useState(false);

  // Check for errors in URL (e.g. from Supabase email redirects)
  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.includes('error=')) {
        const params = new URLSearchParams(hash.substring(1));
        const errorDescription = params.get('error_description');
        if (errorDescription) {
            setError(errorDescription.replace(/\+/g, ' '));
        }
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setShowResend(false);
    setIsLoading(true);

    // Validaciones básicas
    if (!email.includes('@')) {
        setError('Por favor ingresa un email válido');
        setIsLoading(false);
        return;
    }
    
    if (password.length < 6) {
        setError('La contraseña debe tener al menos 6 caracteres');
        setIsLoading(false);
        return;
    }

    if (isRegistering) {
        if (!name.trim() || !lastName.trim()) {
            setError('Por favor completa tu nombre y apellido');
            setIsLoading(false);
            return;
        }
    }

    try {
        if (isRegistering) {
            await onRegister(email, password, name, lastName);
        } else {
            await onLogin(email, password);
        }
        setIsLoading(false);
    } catch (e: any) {
        setIsLoading(false);
        
        const msg = e.message || 'Error desconocido';

        // Translate Supabase Errors
        if (msg.includes('Invalid login credentials')) {
            setError('Credenciales incorrectas. Verifica tu email o contraseña.');
            console.error("Auth Error:", msg);
        } else if (msg.includes('Email not confirmed')) {
            setError('Tu email no ha sido confirmado aún.');
            setShowResend(true);
            console.error("Auth Error:", msg);
        } else if (msg.includes('User already registered') || msg.includes('unique constraint')) {
            setError('Este email ya está registrado. Intenta iniciar sesión.');
            setShowResend(true); // Offer resend in case they are unconfirmed
            console.error("Auth Error:", msg);
        } else if (msg.includes('confirmar tu cuenta') || msg.includes('check your email')) {
            // SUCCESS CASE for Registration (Email Confirmation Required)
            setSuccessMessage(msg); 
            setIsRegistering(false); 
            setError(''); 
            // Do NOT log error here to avoid console noise
        } else if (msg.includes('Password should be at least')) {
             setError('La contraseña es muy corta (mínimo 6 caracteres).');
             console.error("Auth Error:", msg);
        } else {
            setError(msg);
            console.error("Auth Error:", e);
        }
    }
  };

  const handleGoogleClick = async () => {
    setError('');
    setSuccessMessage('');
    try {
        await onGoogleLogin();
    } catch (e: any) {
        console.error(e);
        setError(e.message || 'No se pudo iniciar sesión con Google.');
    }
  };

  const handleResendConfirmation = async () => {
    if (!email) {
        setError("Ingresa tu email para reenviar la confirmación.");
        return;
    }
    
    setIsLoading(true);
    setError('');
    setSuccessMessage('');

    try {
        await AuthService.resendConfirmationEmail(email);
        setSuccessMessage("Se ha enviado un nuevo correo de confirmación. Revisa tu bandeja de entrada (y Spam).");
        setShowResend(false);
    } catch (e: any) {
        console.error(e);
        if (e.message && (e.message.includes('security purposes') || e.message.includes('seconds'))) {
            setError("Por seguridad, debes esperar 60 segundos antes de solicitar otro correo.");
        } else {
            setError(e.message || "Error al reenviar correo.");
        }
    } finally {
        setIsLoading(false);
    }
  };

  const toggleMode = () => {
      setIsRegistering(!isRegistering);
      setError('');
      setSuccessMessage('');
      setShowResend(false);
      setPassword(''); 
  };

  return (
    <div className="flex flex-col h-full bg-vortex-light dark:bg-vortex-dark p-6 overflow-y-auto">
      <div className="flex-1 flex flex-col justify-center items-center py-8">
        {/* Logo Placeholder */}
        <div className="mb-6 p-4 bg-vortex-primary/10 rounded-2xl">
          <div className="w-16 h-16 flex items-center justify-center bg-vortex-primary rounded-xl text-white font-bold text-3xl shadow-lg shadow-vortex-primary/40">
            V
          </div>
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-2">
          {isRegistering ? 'Crear Cuenta' : 'Bienvenido'}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-center mb-8 max-w-[250px]">
          {isRegistering 
            ? 'Únete a la fiesta y comparte tus mejores momentos.' 
            : 'Ingresa para ver la galería y subir tus fotos.'}
        </p>

        <form onSubmit={handleSubmit} className="w-full space-y-4">
          
          {/* Campos Extra para Registro */}
          {isRegistering && (
             <div className="flex gap-3 animate-fade-in-down">
                <div className="space-y-2 flex-1">
                    <label className="text-sm font-medium text-gray-900 dark:text-white ml-1">
                    Nombre
                    </label>
                    <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Juan"
                    className="w-full px-4 h-12 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-vortex-surface text-gray-900 dark:text-white focus:ring-2 focus:ring-vortex-primary focus:border-transparent outline-none transition-all"
                    />
                </div>
                <div className="space-y-2 flex-1">
                    <label className="text-sm font-medium text-gray-900 dark:text-white ml-1">
                    Apellido
                    </label>
                    <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Pérez"
                    className="w-full px-4 h-12 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-vortex-surface text-gray-900 dark:text-white focus:ring-2 focus:ring-vortex-primary focus:border-transparent outline-none transition-all"
                    />
                </div>
             </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-900 dark:text-white ml-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nombre@email.com"
              className="w-full px-4 h-14 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-vortex-surface text-gray-900 dark:text-white focus:ring-2 focus:ring-vortex-primary focus:border-transparent outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-900 dark:text-white ml-1">
              Contraseña
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full px-4 h-14 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-vortex-surface text-gray-900 dark:text-white focus:ring-2 focus:ring-vortex-primary focus:border-transparent outline-none transition-all pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {successMessage && (
            <div className="flex items-start gap-2 text-green-600 dark:text-green-400 text-sm bg-green-500/10 p-3 rounded-lg border border-green-500/20 animate-fade-in-down">
              <CheckCircle size={16} className="mt-0.5 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-start gap-2 text-red-500 text-sm bg-red-500/10 p-3 rounded-lg border border-red-500/20 animate-fade-in-down w-full">
              <div className="flex items-start gap-2">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
              
              {showResend && (
                 <button 
                    type="button"
                    onClick={handleResendConfirmation}
                    className="mt-1 ml-6 text-xs font-bold underline hover:text-red-600 flex items-center gap-1"
                 >
                    <RefreshCcw size={12} />
                    ¿No recibiste el email? Reenviar
                 </button>
              )}
            </div>
          )}

          <div className="pt-2">
            <Button 
                type="submit" 
                fullWidth 
                size="lg" 
                isLoading={isLoading} 
                icon={isRegistering ? <UserPlus size={20} /> : <LogIn size={20} />}
            >
              {isRegistering ? 'Registrarse' : 'Iniciar Sesión'}
            </Button>
          </div>
        </form>

        <div className="w-full mt-6">
            <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200 dark:border-gray-800"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-vortex-light dark:bg-vortex-dark text-gray-500">O continúa con</span>
                </div>
            </div>

            <Button
                type="button"
                variant="outline"
                fullWidth
                size="md"
                onClick={handleGoogleClick}
                icon={
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                }
            >
                Google
            </Button>
        </div>

        <div className="mt-8 flex items-center w-full gap-4">
          <div className="h-px bg-gray-200 dark:bg-gray-800 flex-1"></div>
          <span className="text-xs text-gray-400 font-medium">Cuenta</span>
          <div className="h-px bg-gray-200 dark:bg-gray-800 flex-1"></div>
        </div>
        
        <button 
            onClick={toggleMode}
            className="mt-6 text-sm font-medium text-vortex-primary dark:text-vortex-secondary hover:underline p-2"
        >
            {isRegistering 
                ? '¿Ya tienes cuenta? Inicia sesión aquí' 
                : '¿No tienes cuenta? Regístrate aquí'}
        </button>

      </div>
      
      <div className="py-4 text-center">
        <p className="text-[10px] text-gray-400">
            Al continuar, aceptas los términos y condiciones del evento VORTEX.
        </p>
      </div>
    </div>
  );
};

export default LoginScreen;
