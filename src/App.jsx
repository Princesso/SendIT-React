import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import AuthProvider from './auth/AuthProvider.jsx';
import { createQueryClient } from './lib/queryClient.js';

const queryClient = createQueryClient();

function Home() {
  return (
    <main>
      <h1>SendIT</h1>
      <p>Parcel delivery made simple.</p>
    </main>
  );
}

/** Route table, exported so tests can render it inside a MemoryRouter. */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
          <Toaster richColors closeButton position="top-right" />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
