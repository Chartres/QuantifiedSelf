import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('renders the Dnes tab by default with Czech labels', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Dnes' })).toBeInTheDocument();
    expect(screen.getByText('Test u zdi (mezera)')).toBeInTheDocument();
    expect(screen.getByText('Stoj u zdi (výdrž)')).toBeInTheDocument();
  });

  it('switches to Trendy, Cvičení and Fotky via the bottom tab bar', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Trendy/ }));
    expect(await screen.findByRole('heading', { name: 'Trendy' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Cvičení/ }));
    expect(await screen.findByRole('heading', { name: 'Cvičení' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Fotky/ }));
    expect(await screen.findByRole('heading', { name: 'Fotky' })).toBeInTheDocument();
  });

  it('Cvičení lists all 10 exercises with steps, mistakes, dose and a video link', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Cvičení/ }));
    await screen.findByRole('heading', { name: 'Cvičení' });

    expect(screen.getByText(/Andělé u zdi/)).toBeInTheDocument();
    expect(screen.getByText(/wall angels/)).toBeInTheDocument();
    expect(screen.getAllByText('Jak na to')).toHaveLength(10);
    expect(screen.getAllByText('Na co si dát pozor')).toHaveLength(10);
    expect(screen.getAllByText('▶ Video')).toHaveLength(10);
    const videoLinks = screen.getAllByRole('link', { name: '▶ Video' });
    videoLinks.forEach((link) => {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('href', expect.stringContaining('youtube.com/results?search_query='));
    });
  });

  it('saves a Dnes entry and reflects it as the current value on Trendy', async () => {
    render(<App />);

    // wallAngels stepper: click + a few times, then save.
    const incButton = screen.getByRole('button', { name: 'Zvýšit Wall angels (opakování)' });
    fireEvent.click(incButton);
    fireEvent.click(incButton);
    fireEvent.click(screen.getByRole('button', { name: /Uložit/ }));

    fireEvent.click(screen.getByRole('button', { name: /Trendy/ }));
    const card = (await screen.findByText('Wall angels')).closest('section')!;
    expect(card).toHaveTextContent('2×');
  });

  it('corrupt stored data: says so, keeps the original aside, and Uložit does not destroy it', () => {
    localStorage.setItem('telo:v1', '{"entries":[{"date":"2026-01-10"');
    render(<App />);

    expect(screen.getByRole('alert')).toHaveTextContent('nešly celé přečíst');
    expect(screen.getByRole('alert').textContent).not.toContain('telo:v1');
    fireEvent.click(screen.getByRole('button', { name: /Uložit/ }));

    const keptKey = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)!).find(
      (k) => k.startsWith('telo:v1:corrupt:'),
    );
    expect(keptKey).toBeDefined();
    expect(localStorage.getItem(keptKey!)).toBe('{"entries":[{"date":"2026-01-10"');
  });

  it('a failed save tells the user and does not show Uloženo', () => {
    render(<App />);
    const spy = vi.spyOn(globalThis.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    fireEvent.click(screen.getByRole('button', { name: /Uložit/ }));
    spy.mockRestore();

    expect(screen.getByRole('alert')).toHaveTextContent('Uložení se nepovedlo');
    expect(screen.queryByText(/Uloženo/)).not.toBeInTheDocument();
  });

  it('a failed photo save tells the user', async () => {
    // jsdom has no IndexedDB, so savePhoto cannot store the photo.
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Fotky/ }));
    await screen.findByRole('heading', { name: 'Fotky' });

    const input = document.querySelector('.photos__file-input') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(['x'], 'p.jpg', { type: 'image/jpeg' })] } });

    expect(await screen.findByRole('alert')).toHaveTextContent('Fotku se nepodařilo uložit');
  });

  it('picking an already-logged day loads its values, so Uložit keeps the untouched ones', () => {
    localStorage.setItem(
      'telo:v1',
      JSON.stringify({
        version: 1,
        entries: [
          { date: '2026-01-10', wallGapCm: 6, wallAngels: 8, hollowHoldSec: 30, wallHoldSec: 60, energy: 4 },
          { date: '2026-01-11', wallGapCm: 2, wallAngels: 20, hollowHoldSec: 90, wallHoldSec: 120, energy: 2 },
        ],
      }),
    );
    render(<App />);

    fireEvent.change(screen.getByLabelText('Datum'), { target: { value: '2026-01-10' } });
    const angels = screen.getByText('Wall angels (opakování)').parentElement!.querySelector('.stepper__value');
    expect(angels).toHaveTextContent(/^8$/);

    fireEvent.click(screen.getByRole('button', { name: 'Zvýšit Wall angels (opakování)' }));
    fireEvent.click(screen.getByRole('button', { name: /Uložit/ }));

    const saved = JSON.parse(localStorage.getItem('telo:v1')!).entries;
    expect(saved.find((e: { date: string }) => e.date === '2026-01-10')).toEqual({
      date: '2026-01-10',
      wallGapCm: 6,
      wallAngels: 9,
      hollowHoldSec: 30,
      wallHoldSec: 60,
      energy: 4,
    });
  });
});
