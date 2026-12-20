import { useState } from 'react';
import { type UseFormReturn, Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, KeyRound, Loader2, Mail } from 'lucide-react';

import {
  Button,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
  // FieldSeparator,
  // GoogleIcon,
} from '@evovocab/ui';

import { loginSchema, type LoginFormValues } from '../schemas/login.schema';
import { Link } from '@tanstack/react-router';

interface LoginFormProps {
  onSubmitForm: (
    form: UseFormReturn<LoginFormValues>,
    payload: LoginFormValues,
  ) => Promise<void> | void;
  onGoogleLogin?: () => void;
  isSubmitting?: boolean;
}

export function LoginForm({
  onSubmitForm,
  // onGoogleLogin,
  isSubmitting = false,
}: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
    mode: 'onTouched',
  });

  const handleSubmit = async (values: LoginFormValues) => {
    await onSubmitForm(form, {
      email: values.email.trim().toLowerCase(),
      password: values.password,
    });
  };

  const pending = isSubmitting || form.formState.isSubmitting;

  return (
    <>
      <div className="flex items-center justify-center gap-3">
        <p className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">Đăng nhập</p>
      </div>

      <form className="w-full" onSubmit={form.handleSubmit(handleSubmit)}>
        <FieldGroup className="gap-3.5">
          {/* Email */}
          <Controller
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                <FieldLabel className="text-xs md:text-sm" htmlFor={field.name}>
                  Email
                </FieldLabel>
                <InputGroup className="h-9 sm:h-10">
                  <InputGroupAddon>
                    <Mail className="pointer-events-none size-4" />
                  </InputGroupAddon>
                  <InputGroupInput
                    {...field}
                    aria-invalid={fieldState.invalid}
                    autoComplete="email"
                    className="h-full text-sm font-medium"
                    disabled={pending}
                    id={field.name}
                    placeholder="Nhập email của bạn"
                  />
                </InputGroup>
                {fieldState.invalid && (
                  <FieldError className="text-xs md:text-sm" errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          {/* Mật khẩu */}
          <Controller
            control={form.control}
            name="password"
            render={({ field, fieldState }) => (
              <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                <div className="flex items-center justify-between">
                  <FieldLabel className="text-xs md:text-sm" htmlFor={field.name}>
                    Mật khẩu
                  </FieldLabel>
                  {/* Tính năng đang phát triển */}
                  {/* <Link
                    className="text-muted-foreground hover:text-primary text-xs underline-offset-4 hover:underline"
                    to="."
                  >
                    Quên mật khẩu?
                  </Link> */}
                </div>
                <InputGroup className="h-9 sm:h-10">
                  <InputGroupAddon>
                    <KeyRound className="pointer-events-none size-4" />
                  </InputGroupAddon>
                  <InputGroupAddon align="inline-end">
                    <Button
                      aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
                      size="icon"
                      type="button"
                      variant="ghost"
                      onClick={() => {
                        setShowPassword((previous) => !previous);
                      }}
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </Button>
                  </InputGroupAddon>
                  <InputGroupInput
                    {...field}
                    aria-invalid={fieldState.invalid}
                    autoComplete="current-password"
                    className="h-full text-sm font-medium"
                    disabled={pending}
                    id={field.name}
                    placeholder="Nhập mật khẩu của bạn"
                    type={showPassword ? 'text' : 'password'}
                  />
                </InputGroup>
                {fieldState.invalid && (
                  <FieldError className="text-xs" errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Button
            className="h-10 w-full text-sm font-medium sm:h-10 lg:text-base"
            disabled={pending}
            type="submit"
          >
            {pending && <Loader2 className="mr-2 size-4 animate-spin" />}
            Đăng nhập
          </Button>
        </FieldGroup>
      </form>

      <p className="text-muted-foreground text-center text-sm">
        Chưa có tài khoản?
        <Button variant="link">
          <Link to="/register">Đăng ký</Link>
        </Button>
      </p>

      {/* Tính năng đang phát triển */}
      {/* <FieldSeparator className="w-full">Hoặc</FieldSeparator>

      <Button
        className="h-9 w-full text-sm font-medium sm:h-11 lg:h-12 lg:text-base"
        type="button"
        variant="outline"
        onClick={onGoogleLogin}
      >
        <GoogleIcon data-icon="inline-start" />
        Tiếp tục với Google
      </Button> */}
    </>
  );
}
