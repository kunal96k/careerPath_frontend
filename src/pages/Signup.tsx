import { AuthLayout } from '../components/auth/AuthLayout';
import { SignupForm } from '../components/auth/SignupForm';

export function Signup() {
  return (
    <AuthLayout cardMaxWidthClass="max-w-[540px] md:max-w-[560px] lg:max-w-[580px]">
      <SignupForm />
    </AuthLayout>
  );
}
