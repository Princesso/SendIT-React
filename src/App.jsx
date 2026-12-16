import { BrowserRouter, Route, Routes } from 'react-router-dom';

function Home() {
  return (
    <main>
      <h1>SendIT</h1>
      <p>Parcel delivery made simple.</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}
