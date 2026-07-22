// src/components/login/LoginHeaderBanner.tsx

interface LoginHeaderBannerProps {
  imageUrl: string;
}

export const LoginHeaderBanner = ({ imageUrl }: LoginHeaderBannerProps) => {
  return (
    <div 
      className="relative h-64 w-full bg-cover bg-center rounded-t-2xl" 
      style={{ backgroundImage: `url(${imageUrl})` }}
    >      
    </div>
  );
};