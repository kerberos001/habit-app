// components/login/types.ts
export interface LoginPageProps {
  backgroundImageUrl: string;
  bannerImageUrl: string;
}

export interface LoginFormValues {
  username: string;
  password:  string;
  keepLoggedIn: boolean;
}