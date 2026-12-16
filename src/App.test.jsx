import { render, screen } from '@testing-library/react';
import App from './App.jsx';

describe('App', () => {
  it('renders the landing page', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: /send parcels/i })).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: /get started|create your account/i }).length,
    ).toBeGreaterThan(0);
  });
});
