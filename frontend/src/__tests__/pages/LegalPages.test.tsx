import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { legalDocuments } from '@/app/legal/[slug]/content';

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

vi.mock('next/navigation', () => ({ notFound: () => { throw new Error('NOT_FOUND'); } }));

async function renderLegal(slug: string) {
  const { default: LegalPage } = await import('@/app/legal/[slug]/page');
  render(await LegalPage({ params: Promise.resolve({ slug }) }));
}

describe('Legal pages', () => {
  it.each(Object.keys(legalDocuments))('renders the %s page with every section', async (slug) => {
    await renderLegal(slug);
    const doc = legalDocuments[slug];
    expect(screen.getByRole('heading', { level: 1, name: doc.title })).toBeInTheDocument();
    for (const section of doc.sections) {
      expect(document.getElementById(section.id)).not.toBeNull();
    }
  });

  it.each(Object.keys(legalDocuments))('%s: never published with unconfirmed details', async (slug) => {
    await renderLegal(slug);
    const unconfirmed = document.body.textContent?.includes('To confirm:');
    // A page may only drop its draft notice once every placeholder is filled in.
    if (!legalDocuments[slug].draft) {
      expect(unconfirmed).toBe(false);
    } else {
      expect(screen.getByRole('note')).toHaveTextContent('Draft');
    }
  });

  it('returns not found for unknown pages', async () => {
    await expect(renderLegal('developer-api')).rejects.toThrow('NOT_FOUND');
  });
});
