import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../auth/useAuth.js';
import { safeRedirect } from '../auth/redirect.js';
import { rules, validate } from '../lib/validation.js';
import Button from '../components/ui/Button.jsx';
import Field from '../components/ui/Field.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(values, { email: rules.email, password: rules.password });
    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length) return;
    setSubmitting(true);
    try {
      const user = await login(values);
      toast.success(`Welcome back${user.name ? `, ${user.name}` : ''}!`);
      navigate(safeRedirect(location.state?.from, user.isAdmin ? '/admin' : '/dashboard'), {
        replace: true,
      });
    } catch (err) {
      setFormError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <>
      <title>Log in · SendIT</title>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Welcome back</h1>
      <p className="mt-2 text-slate-500">Log in to book and track your deliveries.</p>
      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        {formError && (
          <p
            role="alert"
            className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-100"
          >
            {formError}
          </p>
        )}
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={update('email')}
          error={errors.email}
          required
        />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          onChange={update('password')}
          error={errors.password}
          required
        />
        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          Log in
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        New to SendIT?{' '}
        <Link to="/signup" className="font-semibold text-brand-600 hover:text-brand-700">
          Create an account
        </Link>
      </p>
    </>
  );
}
