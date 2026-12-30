import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '@/App';

describe('Agent Diaries Studio UI Foundation', () => {
  it('renders the Creative Dashboard with projects, budget, and navigation', () => {
    render(<App />);
    expect(screen.getByText(/Welcome back, Elena/i)).toBeInTheDocument();
    expect(screen.getAllByText('The Whispering Door').length).toBeGreaterThan(0);
    expect(screen.getByText(/Daily Budget/i)).toBeInTheDocument();
    expect(screen.getByText('$14.20')).toBeInTheDocument();
  });

  it('switches projects view between grid and list', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /List/i }));
    expect(screen.getByRole('columnheader', { name: /Project/i })).toBeInTheDocument();
  });

  it('navigates to Story Builder and Character Bible', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: /Story Builder/i }));
    expect(screen.getByText('AI Story Director')).toBeInTheDocument();
    expect(screen.getByText(/Zero video credits used/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Characters/i }));
    expect(screen.getByText('Character Bible')).toBeInTheDocument();
    expect(screen.getAllByText('CHR-014').length).toBeGreaterThan(0);
  });

  it('navigates to Video Studio and shows honest cost estimate modal', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: /^Studio$/i }));
    expect(screen.getByText('Scene Director & Video Studio')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Generate · \$/i }));
    expect(screen.getByText('Confirm Scene Generation')).toBeInTheDocument();
  });

  it('navigates to AI Video Editor and Asset Library', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: /Editor/i }));
    expect(screen.getByText('AI Video Editor')).toBeInTheDocument();
    expect(screen.getAllByText('Video · V1').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('link', { name: /Asset Library/i }));
    expect(screen.getByText('Creative Asset Library')).toBeInTheDocument();
  });
});
