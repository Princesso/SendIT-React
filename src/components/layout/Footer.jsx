import Logo from '../ui/Logo.jsx';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/70 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Logo />
        <p>
          © {new Date().getFullYear()} SendIT · Built by{' '}
          <a
            className="font-medium text-slate-700 hover:text-brand-600"
            href="https://github.com/Princesso"
            target="_blank"
            rel="noreferrer noopener"
          >
            Princess Egbuna
          </a>
        </p>
      </div>
    </footer>
  );
}
