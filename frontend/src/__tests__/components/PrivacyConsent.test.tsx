import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { PrivacyConsent } from '@/components/PrivacyConsent';
import { ConsentGate } from '@/components/ConsentGate';
import { CONSENT_STORAGE_KEY, CONSENT_VERSION, hasConsent, openCookieSettings, readConsent } from '@/lib/consent';

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

function showBanner() {
  render(<PrivacyConsent />);
  act(() => { vi.advanceTimersByTime(1500); });
}

const banner = () => screen.queryByRole('region', { name: 'Cookie consent' });

describe('Cookie consent', () => {
  beforeEach(() => { localStorage.clear(); vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('asks first-time visitors', () => {
    showBanner();
    expect(banner()).toBeInTheDocument();
  });

  it('does not ask again once a choice is saved', () => {
    showBanner();
    fireEvent.click(screen.getByRole('button', { name: 'Reject optional' }));
    expect(banner()).not.toBeInTheDocument();
  });

  it('asks again when the saved choice is from the old banner', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify({ essential: true, analytic: true, marketing: false }));
    showBanner();
    expect(banner()).toBeInTheDocument();
    expect(hasConsent('analytics')).toBe(false);
  });

  it('stores accept all with the version and time of the choice', () => {
    showBanner();
    fireEvent.click(screen.getByRole('button', { name: 'Accept all' }));
    const saved = readConsent();
    expect(saved).toMatchObject({ version: CONSENT_VERSION, analytics: true });
    expect(Number.isNaN(Date.parse(saved!.decidedAt))).toBe(false);
  });

  it('stores reject optional', () => {
    showBanner();
    fireEvent.click(screen.getByRole('button', { name: 'Reject optional' }));
    expect(readConsent()).toMatchObject({ analytics: false });
  });

  it('offers only essential and analytics, with analytics off by default', () => {
    showBanner();
    fireEvent.click(screen.getByRole('button', { name: 'Manage settings' }));
    expect(screen.queryByRole('switch', { name: 'Marketing' })).not.toBeInTheDocument();
    const analytics = screen.getByRole('switch', { name: 'Analytics' });
    expect(analytics).toHaveAttribute('aria-checked', 'false');

    fireEvent.click(analytics);
    fireEvent.click(screen.getByRole('button', { name: 'Save my choices' }));
    expect(hasConsent('analytics')).toBe(true);
  });

  it('can be reopened from anywhere to withdraw consent', () => {
    showBanner();
    fireEvent.click(screen.getByRole('button', { name: 'Accept all' }));

    act(() => { openCookieSettings(); });
    const analytics = screen.getByRole('switch', { name: 'Analytics' });
    expect(analytics).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(analytics);
    fireEvent.click(screen.getByRole('button', { name: 'Save my choices' }));
    expect(hasConsent('analytics')).toBe(false);
  });

  it('only renders gated content after consent, and removes it when withdrawn', () => {
    render(
      <>
        <PrivacyConsent />
        <ConsentGate category="analytics"><p>analytics script</p></ConsentGate>
      </>
    );
    act(() => { vi.advanceTimersByTime(1500); });
    expect(screen.queryByText('analytics script')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Accept all' }));
    expect(screen.getByText('analytics script')).toBeInTheDocument();

    act(() => { openCookieSettings(); });
    fireEvent.click(screen.getByRole('switch', { name: 'Analytics' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save my choices' }));
    expect(screen.queryByText('analytics script')).not.toBeInTheDocument();
  });
});
