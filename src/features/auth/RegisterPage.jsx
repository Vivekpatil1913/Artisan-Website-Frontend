import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { FormInput } from '../../components/forms/FormInput'
import { Button } from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const schema = z
  .object({
    fullName: z.string().min(2, 'Full name is required'),
    mobileNumber: z
      .string()
      .regex(/^[0-9]{10}$/, 'Enter a valid 10-digit mobile number'),
    email: z.string().email('Invalid email'),
    password: z
      .string()
      .min(8, 'Minimum 8 characters')
      .regex(/[A-Z]/, 'One uppercase required')
      .regex(/[0-9]/, 'One number required'),
    confirmPassword: z.string().min(8, 'Please confirm your password'),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export default function RegisterPage() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', mobileNumber: '', email: '', password: '', confirmPassword: '' },
  })

  return (
    <form
      className="space-y-3"
      onSubmit={handleSubmit(async (value) => {
        setSubmitting(true)
        try {
          await registerUser({
            fullName: value.fullName,
            mobile: value.mobileNumber,
            email: value.email,
            password: value.password,
          })
          navigate('/onboarding')
        } finally {
          setSubmitting(false)
        }
      })}
    >
      <h1 className="text-2xl font-semibold text-navy">Register</h1>
      <FormInput
        label="Full Name"
        {...register('fullName')}
        error={errors.fullName?.message}
        autoComplete="name"
      />
      <FormInput
        label="Mobile Number"
        inputMode="numeric"
        {...register('mobileNumber')}
        error={errors.mobileNumber?.message}
        autoComplete="tel"
      />
      <FormInput
        label="Email"
        type="email"
        {...register('email')}
        error={errors.email?.message}
        autoComplete="email"
      />
      <FormInput
        label="Password"
        type="password"
        {...register('password')}
        error={errors.password?.message}
        autoComplete="new-password"
      />
      <FormInput
        label="Confirm Password"
        type="password"
        {...register('confirmPassword')}
        error={errors.confirmPassword?.message}
        autoComplete="new-password"
      />
      <Button className="w-full" disabled={isSubmitting || submitting}>
        Create account
      </Button>
    </form>
  )
}
