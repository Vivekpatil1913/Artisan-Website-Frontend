import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { FormInput } from '../../components/forms/FormInput'
import { Button } from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Minimum 8 characters'),
})

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const { t } = useLanguage()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) })

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit(async (value) => {
        await login(value)
        navigate('/dashboard')
      })}
    >
      <h1 className="text-2xl font-semibold text-navy">{t('login')}</h1>
      <FormInput label="Email" {...register('email')} error={errors.email?.message} />
      <FormInput
        label="Password"
        type="password"
        {...register('password')}
        error={errors.password?.message}
      />
      <Button className="w-full" disabled={isSubmitting}>
        {t('login')}
      </Button>
      <div className="flex justify-between text-sm">
        <Link to="/auth/forgot">{t('forgotPassword')}</Link>
        <Link to="/auth/register">{t('register')}</Link>
      </div>
      <div className="border-t border-border-gray pt-3 text-center text-sm">
        <Link to="/admin/login" className="font-medium text-navy underline underline-offset-2">
          Admin Portal
        </Link>
      </div>
    </form>
  )
}
