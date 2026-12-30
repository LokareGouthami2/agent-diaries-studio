import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../App';

function renderAt(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
}

describe('Agent Diaries Studio — Stage 1 UI Foundation', () => {
  it('renders Dashboard with Free Resource Monitor and zero billing/credit UI', () => {
    renderAt('/');
    expect(screen.getByText(/Welcome back, Elena/i)).toBeInTheDocument();
    expect(screen.getByText(/Free Resource Monitor/i)).toBeInTheDocument();
    expect(screen.queryByText(/Daily Budget/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/video credits/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/upgrade plan/i)).not.toBeInTheDocument();
  });

  it('supports switching between Grid and List views and filtering projects', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('button', { name: /List/i }));
    await user.type(screen.getByPlaceholderText(/Search projects/i), 'Neon');
    expect(screen.getByText('Neon Courier')).toBeInTheDocument();
    expect(screen.queryByText('Orbital Silence')).not.toBeInTheDocument();
  });

  it('renders Creator Toolkit tabs and allows saving a new content idea', async () => {
    const user = userEvent.setup();
    renderAt('/toolkit');
    await user.click(screen.getByRole('button', { name: /Idea Research/i }));
    await user.type(screen.getByPlaceholderText(/Add a new content idea/i), 'Test free storyboard guide');
    await user.click(screen.getByRole('button', { name: /Save Idea/i }));
    expect(screen.getByText('Test free storyboard guide')).toBeInTheDocument();
  });

  it('renders Story Builder without credit copy', () => {
    renderAt('/story');
    expect(screen.getByRole('heading', { name: /Story Builder/i })).toBeInTheDocument();
    expect(screen.getByText(/No paid API required/i)).toBeInTheDocument();
    expect(screen.queryByText(/credits/i)).not.toBeInTheDocument();
  });

  it('renders Character Bible with persistent profiles', () => {
    renderAt('/characters');
    expect(screen.getByRole('heading', { name: /Character Bible/i })).toBeInTheDocument();
    expect(screen.getAllByText('Elias Vance').length).toBeGreaterThan(0);
  });

  it('renders Settings showing paid video APIs disabled by policy', () => {
    renderAt('/settings');
    expect(screen.getByText(/Provider Capability Registry/i)).toBeInTheDocument();
    expect(screen.getAllByText(/disabled by policy/i).length).toBeGreaterThanOrEqual(2);
  });

  it('renders Welcome and Signup pages without payment/card fields', () => {
    renderAt('/signup');
    expect(screen.getByText(/Create your free account/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/credit card/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/billing address/i)).not.toBeInTheDocument();
  });
});
