import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('App', () => {
  it('shows demo data on first visit', () => {
    render(<App />);
    expect(screen.getByText('Northwind Labs')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /Interview column/ })).toBeInTheDocument();
  });

  it('adds a job through the form', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /Add job/ }));
    const dialog = screen.getByRole('dialog');

    // Validation blocks an empty form
    await user.click(within(dialog).getByRole('button', { name: 'Add job' }));
    expect(within(dialog).getByText('Company is required')).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText(/Company/), 'Initech');
    await user.type(within(dialog).getByLabelText(/Role/), 'Junior React Developer');
    await user.click(within(dialog).getByRole('button', { name: 'Add job' }));

    const applied = screen.getByRole('region', { name: /Applied column/ });
    expect(within(applied).getByText('Initech')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('job-tracker:v1')!)[0].company).toBe('Initech');
  });

  it('deletes a job and can undo it', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Delete Coral Systems' }));
    expect(screen.queryByText('Coral Systems')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByText('Coral Systems')).toBeInTheDocument();
  });

  it('shows follow-up reminders and saves a follow-up date', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByText('Follow-up overdue by 1 day')).toBeInTheDocument(); // demo data
    expect(screen.getByText('1 follow-up due')).toBeInTheDocument();
    expect(screen.getByText('Follow up in 5 days')).toBeInTheDocument(); // Coral Systems

    await user.click(screen.getByRole('button', { name: 'Edit Coral Systems' }));
    const dialog = screen.getByRole('dialog');
    const field = within(dialog).getByLabelText('Follow-up date');
    await user.clear(field);
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));
    expect(screen.queryByText(/Follow up in 5 days/)).not.toBeInTheDocument();
  });

  it('filters by search text', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole('searchbox', { name: 'Search jobs' }), 'harbor');
    expect(screen.getByText('Harbor Tech')).toBeInTheDocument();
    expect(screen.queryByText('Northwind Labs')).not.toBeInTheDocument();
    expect(screen.getByText(/Showing 1 of 6 jobs/)).toBeInTheDocument();
  });
});
