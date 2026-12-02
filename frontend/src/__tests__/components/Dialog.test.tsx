import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Dialog } from '@/components/ui/dialog';

describe('Dialog', () => {
  it('renders nothing when closed', () => {
    render(<Dialog isOpen={false} onClose={() => {}} title="Hidden">Body</Dialog>);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('is a labelled modal dialog', () => {
    render(<Dialog isOpen onClose={() => {}} title="Cookie settings" description="Choose cookies">Body</Dialog>);
    const dialog = screen.getByRole('dialog', { name: 'Cookie settings' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleDescription('Choose cookies');
  });

  it('closes on Escape, the close button and the backdrop', () => {
    const onClose = vi.fn();
    const { container } = render(<Dialog isOpen onClose={onClose} title="T">Body</Dialog>);

    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.click(document.body.querySelector('[aria-hidden="true"].absolute')!);

    expect(onClose).toHaveBeenCalledTimes(3);
    expect(container).toBeTruthy();
  });

  it('renders a footer and can omit the body', () => {
    render(<Dialog isOpen onClose={() => {}} title="Delete?" footer={<button>Confirm</button>} />);
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
  });

  it('locks page scroll while open and restores it after', () => {
    const { rerender } = render(<Dialog isOpen onClose={() => {}} title="T">Body</Dialog>);
    expect(document.body.style.overflow).toBe('hidden');
    rerender(<Dialog isOpen={false} onClose={() => {}} title="T">Body</Dialog>);
    expect(document.body.style.overflow).not.toBe('hidden');
  });
});
