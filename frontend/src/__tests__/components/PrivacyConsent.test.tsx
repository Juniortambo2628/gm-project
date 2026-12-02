import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { PrivacyConsent } from '@/components/PrivacyConsent';

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

const KEY = 'cm_privacy_consent';

function showBanner() {
  render(<PrivacyConsent />);
  act(() => { vi.advanceTimersByTime(1600); });
}

describe('PrivacyConsent', () => {
  beforeEach(() => { localStorage.clear(); vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('asks first-time visitors', () => {
    showBanner();
    expect(screen.getByRole('region', { name: 'Cookie consent' })).toBeInTheDocument();
  });

  it('does not ask again once a choice is saved', () => {
    localStorage.setItem(KEY, 'rejected');
    showBanner();
    expect(screen.queryByRole('region', { name: 'Cookie consent' })).not.toBeInTheDocument();
  });

  it('stores accept all', () => {
    showBanner();
    fireEvent.click(screen.getByRole('button', { name: 'Accept all' }));
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ essential: true, analytic: true, marketing: true });
  });

  it('stores reject optional', () => {
    showBanner();
    fireEvent.click(screen.getByRole('button', { name: 'Reject optional' }));
    expect(localStorage.getItem(KEY)).toBe('rejected');
  });

  it('starts optional cookies off and saves individual choices', () => {
    showBanner();
    fireEvent.click(screen.getByRole('button', { name: 'Manage settings' }));

    const analytics = screen.getByRole('switch', { name: 'Analytics' });
    const marketing = screen.getByRole('switch', { name: 'Marketing' });
    expect(analytics).toHaveAttribute('aria-checked', 'false');
    expect(marketing).toHaveAttribute('aria-checked', 'false');

    fireEvent.click(analytics);
    fireEvent.click(screen.getByRole('button', { name: 'Save my choices' }));

    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ essential: true, analytic: true, marketing: false });
  });
});
