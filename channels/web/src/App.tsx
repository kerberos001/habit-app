// src/App.tsx
import { LoginPage } from './components/login/LoginPage';
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { LOGIN_IMAGES } from './constants/images';
import { useAuthStore } from './store/authStore';

function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (isAuthenticated) {
    return <DashboardLayout />;
  }

  return (
    <LoginPage 
      backgroundImageUrl={LOGIN_IMAGES.BACKGROUND} 
      bannerImageUrl={LOGIN_IMAGES.BANNER} 
    />
  );
}

export default App;