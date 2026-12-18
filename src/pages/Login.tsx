import { useState } from 'react';
import { AuthLayout } from '../components/auth/AuthLayout';
import { ForgotPasswordForm } from '../components/auth/ForgotPasswordForm';
import { LoginForm } from '../components/auth/LoginForm';
import type { LoginMode } from '../utils/authService';

type AuthView = 'signin' | 'forgot-password';

export function Login() {
  const [loginMode, setLoginMode] = useState<LoginMode>('student');
  const [activeView, setActiveView] = useState<AuthView>('signin');

  return (
    <AuthLayout>
      {activeView === 'signin' ? (
        <LoginForm
          mode={loginMode}
          onModeChange={setLoginMode}
          onForgotPassword={() => setActiveView('forgot-password')}
        />
      ) : (
        <ForgotPasswordForm
          mode={loginMode}
          onBackToSignIn={() => setActiveView('signin')}
        />
      )}
    </AuthLayout>
  );
}
