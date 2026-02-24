import { RegisterForm } from '@/features/auth/components/register-form'

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-4 bg-gradient-to-br from-background via-primary/5 to-background">
      <RegisterForm />
    </div>
  )
}
