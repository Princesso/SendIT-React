import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../auth/useAuth.js';
import { rules, validate } from '../lib/validation.js';
import Button from '../components/ui/Button.jsx';
import Field from '../components/ui/Field.jsx';

const schema = {
  firstname: rules.firstname,
  lastname: rules.lastname,
  username: rules.username,
  email: rules.email,
  password: rules.newPassword,
};

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    firstname: '',
    lastname: '',
    username: '',
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(values, schema);
    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length) return;
    setSubmitting(true);
    try {
      await signup(values);
      toast.success('Account created. Welcome to SendIT!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setFormError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <>
      <title>Create account · SendIT</title>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Create your account</h1>
      <p className="mt-2 text-slate-500">Start sending parcels in under a minute.</p>
      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        {formError && (
          <p
            role="alert"
            className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-100"
          >
            {formError}
          </p>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="First name"
            autoComplete="given-name"
            value={values.firstname}
            onChange={update('firstname')}
            error={errors.firstname}
            maxLength={30}
            required
          />
          <Field
            label="Last name"
            autoComplete="family-name"
            value={values.lastname}
            onChange={update('lastname')}
            error={errors.lastname}
            maxLength={30}
            required
          />
        </div>
        <Field
          label="Username"
          autoComplete="username"
          value={values.username}
          onChange={update('username')}
          error={errors.username}
          maxLength={30}
          required
        />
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
          autoComplete="new-password"
          value={values.password}
          onChange={update('password')}
          error={errors.password}
          hint="At least 8 characters, with letters and numbers."
          required
        />
        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          Create account
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
          Log in
        </Link>
      </p>
    </>
  );
}
