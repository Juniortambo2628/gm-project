import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { makeBlogPost } from '@/__test-utils__/factories';
import type { BlogPost } from '@/lib/api';

let posts: BlogPost[] = [];

vi.mock('next/image', () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean; unoptimized?: boolean }) => {
    const rest = { ...props };
    delete rest.fill;
    delete rest.unoptimized;
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...rest} alt={props.alt || ''} />;
  },
}));

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

vi.mock('@/components/layout/PublicLayout', () => ({
  PublicLayout: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/context/SiteSettingsContext', () => ({
  useSiteSettings: () => ({
    getSetting: (_key: string, fallback = '') => fallback,
    getHeroProps: () => ({}),
  }),
}));

vi.mock('@/context/CMSContentContext', () => ({
  useCMSContent: () => ({ blog_posts: posts }),
}));

const shared = makeBlogPost({
  id: 2,
  title: 'The State of African Consulting',
  slug: 'state-of-african-consulting',
  type: 'external',
  external_url: 'https://www.example.com/insights/africa',
  source_name: 'Example Consulting',
  source_logo_path: 'https://api.gm-coaching.com/storage/cms/external/logo.png',
  content: null,
});

describe('Blog listing', () => {
  beforeEach(() => {
    posts = [makeBlogPost({ type: 'original' }), shared];
  });

  it('links shared articles to the original site in a new tab', async () => {
    const { default: BlogListingPage } = await import('@/app/blog/page');
    render(<BlogListingPage />);

    const link = screen.getByText(/Read on Example Consulting/).closest('a');
    expect(link).toHaveAttribute('href', 'https://www.example.com/insights/africa');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('keeps own articles on the site', async () => {
    const { default: BlogListingPage } = await import('@/app/blog/page');
    render(<BlogListingPage />);

    expect(screen.getByText(/Read full article/).closest('a')).toHaveAttribute('href', '/blog/ace-mba-interview');
  });

  it('filters between own articles and shared reads', async () => {
    const { default: BlogListingPage } = await import('@/app/blog/page');
    render(<BlogListingPage />);

    fireEvent.click(screen.getByRole('tab', { name: 'Shared reads' }));
    expect(screen.queryByText('How to Ace Your MBA Interview')).not.toBeInTheDocument();
    expect(screen.getByText('The State of African Consulting')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'My articles' }));
    expect(screen.getByText('How to Ace Your MBA Interview')).toBeInTheDocument();
    expect(screen.queryByText('The State of African Consulting')).not.toBeInTheDocument();
  });

  it('hides the filter when there is only one kind of post', async () => {
    posts = [makeBlogPost()];
    const { default: BlogListingPage } = await import('@/app/blog/page');
    render(<BlogListingPage />);

    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
  });

  it('uses the website name when no publisher name was saved', async () => {
    posts = [{ ...shared, source_name: null }];
    const { default: BlogListingPage } = await import('@/app/blog/page');
    render(<BlogListingPage />);

    expect(screen.getByText(/Read on example\.com/)).toBeInTheDocument();
  });
});
