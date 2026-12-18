import { AuthLayout } from '../components/auth/AuthLayout';
import { OtpVerification } from '../components/auth/OtpVerification';

export function VerifyEmail() {
  return (
    <AuthLayout>
      <OtpVerification />
    </AuthLayout>
  );
}
