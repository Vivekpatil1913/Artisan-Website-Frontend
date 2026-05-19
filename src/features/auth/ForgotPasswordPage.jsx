import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { z } from 'zod'
import { FormInput } from '../../components/forms/FormInput'
import { Button } from '../../components/ui/Button'

const schema = z.object({ email: z.string().email('Invalid email') })

export default function ForgotPasswordPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) })

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit(async () => toast.success('Reset link sent'))}
    >
      <h1 className="text-2xl font-semibold text-navy">Forgot Password</h1>
      <FormInput label="Email" {...register('email')} error={errors.email?.message} />
      <Button className="w-full" disabled={isSubmitting}>
        Send Link
      </Button>
    </form>
  )
}
