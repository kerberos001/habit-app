// src/components/login/LoginPage.tsx
import { useEffect } from 'react';
import { LoginHeaderBanner } from './LoginHeaderBanner';
import { LoginForm } from './LoginForm';
import type { LoginFormValues } from './schema';
import { useAuthStore } from '../../store/authStore';

interface LoginPageProps {
  backgroundImageUrl: string;
  bannerImageUrl: string;
}

export const LoginPage = ({ backgroundImageUrl, bannerImageUrl }: LoginPageProps) => {
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const clearError = useAuthStore((state) => state.clearError);

  // Efecto para redirigir si la autenticación es exitosa
  useEffect(() => {
    if (isAuthenticated) {
      console.log('✅ Usuario autenticado, redirigiendo al Dashboard...');
      // Más adelante aquí usaremos React Router: navigate('/dashboard')
    }
  }, [isAuthenticated]);

  const handleLoginSubmit = async (values: LoginFormValues) => {
    await login(values);
  };

  return (
    <div 
      className="min-h-screen w-full flex flex-col items-center justify-center bg-cover bg-center p-4 transition-all duration-300"
      style={{ backgroundImage: `url(${backgroundImageUrl})` }}
    >
      <div className="w-full max-w-md bg-[#24303c] rounded-2xl shadow-2xl overflow-visible flex flex-col items-center pb-8 border border-slate-800/50">
        
        <LoginHeaderBanner imageUrl={bannerImageUrl} />
        
        <div className="w-full pt-10 flex flex-col items-center">
          {/* Mensaje de error global */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-sm px-4 py-2 rounded mb-4 w-3/4 text-center">
              {error}
              <button onClick={clearError} className="ml-2 font-bold hover:text-red-400">×</button>
            </div>
          )}

          <LoginForm onSubmit={handleLoginSubmit} isLoading={isLoading} />
        </div>
      </div>

      <div className="mt-6 text-xs text-white/40 tracking-wide select-none">
        designed by <span className="font-bold">jmontenegro</span>
      </div>
    </div>
  );
};