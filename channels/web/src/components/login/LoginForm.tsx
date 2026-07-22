// src/components/login/LoginForm.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { User, Lock } from 'lucide-react';
import { loginSchema, type LoginFormValues } from './schema';
import { Input } from '../ui/Input';
import { Checkbox } from '../ui/Checkbox';

interface LoginFormProps {
  onSubmit: (values: LoginFormValues) => void;
  isLoading: boolean;
}

export const LoginForm = ({ onSubmit, isLoading }: LoginFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
      keepLoggedIn: false,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 w-full max-w-sm px-6">
      <h2 className="text-center text-white text-md font-semibold tracking-wider uppercase mb-6">
        User Login
      </h2>

      <Input
        {...register('username')}
        placeholder="USERNAME"
        icon={User}
        error={errors.username?.message}
        disabled={isLoading}
      />

      <Input
        {...register('password')}
        type="password"
        placeholder="PASSWORD"
        icon={Lock}
        error={errors.password?.message}
        disabled={isLoading}
      />

      <div className="flex items-center justify-between px-2">
        <Checkbox
          {...register('keepLoggedIn')}
          label="Keep me logged in"
          disabled={isLoading}
        />
      </div>

      <div className="flex justify-center pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="px-8 py-2 bg-gradient-to-r from-cyan-400 to-purple-500 text-white font-semibold rounded-full shadow-lg hover:brightness-110 active:scale-95 transition-all duration-200 text-xs tracking-wider uppercase disabled:opacity-50 disabled:pointer-events-none"
        >
          {isLoading ? 'Loading...' : 'Login'}
        </button>
      </div>
    </form>
  );
};