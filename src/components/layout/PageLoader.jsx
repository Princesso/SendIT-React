import Spinner from '../ui/Spinner.jsx';

export default function PageLoader() {
  return (
    <div className="grid min-h-[50dvh] place-items-center text-brand-600">
      <Spinner label="Loading page" />
    </div>
  );
}
