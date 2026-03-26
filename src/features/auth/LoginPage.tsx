import { useEffect, useCallback } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { z } from 'zod';
import { Zap } from 'lucide-react';
import { toast } from 'sonner';
import { loginWithPassword } from '@/lib/api/auth';
import { getApiBaseUrl } from '@/lib/api/config';
import { getStoredToken } from '@/lib/api/client';
import { Button } from '@/app/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/app/components/ui/card';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { cn } from '@/lib/utils';

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập email')
    .email('Email không hợp lệ'),
  password: z
    .string()
    .min(1, 'Vui lòng nhập mật khẩu')
    .min(6, 'Mật khẩu cần ít nhất 6 ký tự'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo =
    (location.state as { from?: string } | null)?.from ?? '/';

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
    /** Tránh mất giá trị khi unmount; hợp với autofill */
    shouldUnregister: false,
  });

  /** Autofill (Chrome/Safari) thường không gọi onChange → RHF vẫn rỗng; đồng bộ sau paint. */
  const syncFromDom = useCallback(() => {
    const u = document.getElementById('login-email') as HTMLInputElement | null;
    const p = document.getElementById(
      'login-password'
    ) as HTMLInputElement | null;
    if (u?.value) {
      setValue('email', u.value, { shouldDirty: true, shouldValidate: true });
    }
    if (p?.value) {
      setValue('password', p.value, { shouldDirty: true, shouldValidate: true });
    }
  }, [setValue]);

  useEffect(() => {
    const id = requestAnimationFrame(() => syncFromDom());
    const t = window.setTimeout(syncFromDom, 100);
    const t2 = window.setTimeout(syncFromDom, 500);
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(t);
      window.clearTimeout(t2);
    };
  }, [syncFromDom]);

  const submitLogin = handleSubmit(async (values) => {
    if (!getApiBaseUrl()) {
      toast.error('Chưa cấu hình VITE_API_BASE_URL trong .env');
      return;
    }
    try {
      await loginWithPassword(values.email, values.password);
      toast.success('Đăng nhập thành công');
      navigate(redirectTo, { replace: true });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Đăng nhập thất bại');
    }
  });

  /** Trước khi validate: lấy đúng giá trị đang hiển thị trong ô (autofill / paste). */
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const form = e.currentTarget;
    const u =
      form.querySelector<HTMLInputElement>('input[name="email"]')?.value ?? '';
    const p =
      form.querySelector<HTMLInputElement>('input[name="password"]')?.value ??
      '';
    setValue('email', u, { shouldDirty: true });
    setValue('password', p, { shouldDirty: true });
    clearErrors();
    void submitLogin(e);
  };

  if (getStoredToken()) {
    return <Navigate to={redirectTo} replace />;
  }

  const emailField = register('email');
  const passwordField = register('password');

  return (
    <div className="flex min-h-svh items-center justify-center bg-[#f5f7f5] p-4">
      <Card className="w-full max-w-md border-slate-200 shadow-lg">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#2ec99e]">
            <Zap className="h-7 w-7 text-white" fill="white" />
          </div>
          <div>
            <CardTitle className="text-xl font-bold tracking-wide text-[#0d2318]">
              VAYLA ARENA
            </CardTitle>
            <CardDescription className="text-slate-600">
              Sign in to the admin dashboard
            </CardDescription>
          </div>
        </CardHeader>
        <form onSubmit={onSubmit} noValidate>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="login-email">Email</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                aria-invalid={Boolean(errors.email)}
                className={cn(errors.email && 'border-destructive')}
                {...emailField}
                onChange={(ev) => {
                  emailField.onChange(ev);
                  clearErrors('email');
                }}
              />
              {errors.email && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="login-password">Password</Label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                className={cn(errors.password && 'border-destructive')}
                {...passwordField}
                onChange={(ev) => {
                  passwordField.onChange(ev);
                  clearErrors('password');
                }}
              />
              {errors.password && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.password.message}
                </p>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3 border-t border-slate-100 pt-6">
            <Button
              type="submit"
              size="lg"
              className="w-full bg-[#1a7a5e] hover:bg-[#0f5e47]"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
