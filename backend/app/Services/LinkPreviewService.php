<?php

namespace App\Services;

use DOMDocument;
use DOMXPath;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Builds a card for an article published elsewhere: reads the page's
 * Open Graph / meta tags and copies its image and the site's logo into
 * public storage, so the site serves them itself (the CSP blocks
 * arbitrary image hosts).
 *
 * The URL comes from an admin, but the server still fetches it, so every
 * request (including each redirect hop) is limited to public IP addresses
 * on the standard web ports, with the resolved address pinned for the
 * connection.
 */
class LinkPreviewService
{
    protected const MAX_HTML_BYTES = 2 * 1024 * 1024;

    protected const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

    protected const MAX_REDIRECTS = 3;

    protected const EXCERPT_MAX_CHARS = 300;

    protected const IMAGE_TYPES = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/gif' => 'gif',
        'image/webp' => 'webp',
        'image/avif' => 'avif',
        'image/x-icon' => 'ico',
        'image/vnd.microsoft.icon' => 'ico',
    ];

    /**
     * @return array{external_url: string, title: string, excerpt: string, image_path: string|null, source_name: string, source_logo_path: string|null}
     *
     * @throws LinkPreviewException
     */
    public function preview(string $url): array
    {
        [$html, $finalUrl, $contentType] = $this->fetch($url, self::MAX_HTML_BYTES, truncate: true);

        if ($contentType !== '' && ! str_contains($contentType, 'html')) {
            throw new LinkPreviewException('That link does not point to a web page.');
        }

        $xpath = $this->parse($html);

        $title = $this->meta($xpath, ['og:title', 'twitter:title'])
            ?? $this->text($xpath, '//title')
            ?? $this->text($xpath, '//h1');

        $description = $this->meta($xpath, ['og:description', 'twitter:description', 'description'])
            ?? $this->firstParagraphs($xpath);

        $siteName = $this->meta($xpath, ['og:site_name', 'application-name'])
            ?? preg_replace('/^www\./', '', (string) parse_url($finalUrl, PHP_URL_HOST));

        $imageUrl = $this->absoluteUrl($this->meta($xpath, ['og:image', 'og:image:url', 'og:image:secure_url', 'twitter:image']), $finalUrl);
        $logoUrl = $this->absoluteUrl($this->iconHref($xpath), $finalUrl) ?? $this->absoluteUrl('/favicon.ico', $finalUrl);

        return [
            'external_url' => $url,
            'title' => Str::limit($this->clean($title ?? ''), 250, ''),
            'excerpt' => $this->firstSentences($this->clean($description ?? '')),
            'image_path' => $imageUrl ? $this->storeImage($imageUrl) : null,
            'source_name' => Str::limit($this->clean($siteName), 120, ''),
            'source_logo_path' => $logoUrl ? $this->storeImage($logoUrl) : null,
        ];
    }

    /**
     * Fetch a URL, following redirects manually so every hop is checked.
     *
     * @return array{0: string, 1: string, 2: string} body, final URL, content type
     *
     * @throws LinkPreviewException
     */
    protected function fetch(string $url, int $maxBytes, bool $truncate = false): array
    {
        for ($hop = 0; $hop <= self::MAX_REDIRECTS; $hop++) {
            [$host, $port, $ip] = $this->assertPublicUrl($url);

            try {
                $response = Http::timeout(10)
                    ->connectTimeout(5)
                    ->withUserAgent('Mozilla/5.0 (compatible; GMCoachingLinkPreview/1.0)')
                    ->withOptions([
                        'allow_redirects' => false,
                        'stream' => true,
                        // Connect to the address that was checked, not a fresh lookup.
                        'curl' => [CURLOPT_RESOLVE => ["{$host}:{$port}:{$ip}"]],
                    ])
                    ->get($url);
            } catch (ConnectionException) {
                throw new LinkPreviewException('Could not reach that website.');
            }

            if ($response->redirect()) {
                $location = $response->header('Location');
                $next = $location ? $this->absoluteUrl($location, $url) : null;
                if (! $next) {
                    throw new LinkPreviewException('That link redirects somewhere invalid.');
                }
                $url = $next;

                continue;
            }

            if (! $response->successful()) {
                throw new LinkPreviewException("That website responded with an error ({$response->status()}).");
            }

            return [$this->readBody($response, $maxBytes, $truncate), $url, strtolower($response->header('Content-Type'))];
        }

        throw new LinkPreviewException('That link redirects too many times.');
    }

    protected function readBody(Response $response, int $maxBytes, bool $truncate): string
    {
        $stream = $response->toPsrResponse()->getBody();
        $body = '';

        while (! $stream->eof() && strlen($body) <= $maxBytes) {
            $chunk = $stream->read(65536);
            if ($chunk === '') {
                break;
            }
            $body .= $chunk;
        }

        if (strlen($body) > $maxBytes) {
            if (! $truncate) {
                throw new LinkPreviewException('That file is too large.');
            }
            $body = substr($body, 0, $maxBytes);
        }

        return $body;
    }

    /**
     * @return array{0: string, 1: int, 2: string} host, port, resolved public IP
     *
     * @throws LinkPreviewException
     */
    protected function assertPublicUrl(string $url): array
    {
        $parts = parse_url($url);
        $scheme = strtolower($parts['scheme'] ?? '');
        $host = strtolower(trim($parts['host'] ?? '', '[]'));

        if (! in_array($scheme, ['http', 'https'], true) || $host === '' || isset($parts['user']) || isset($parts['pass'])) {
            throw new LinkPreviewException('Please use a normal http(s) link.');
        }

        $port = $parts['port'] ?? ($scheme === 'https' ? 443 : 80);
        if (! in_array($port, [80, 443], true)) {
            throw new LinkPreviewException('Please use a normal http(s) link.');
        }

        $ips = filter_var($host, FILTER_VALIDATE_IP) ? [$host] : $this->resolveHost($host);
        if ($ips === []) {
            throw new LinkPreviewException('Could not find that website.');
        }

        foreach ($ips as $ip) {
            if (! $this->isPublicIp($ip)) {
                throw new LinkPreviewException('That link points to a private address.');
            }
        }

        $ip = $ips[0];

        return [$host, $port, str_contains($ip, ':') ? "[{$ip}]" : $ip];
    }

    protected function isPublicIp(string $ip): bool
    {
        // IPv4-mapped IPv6 (::ffff:127.0.0.1) must be judged as the IPv4 address.
        if (preg_match('/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i', $ip, $m)) {
            $ip = $m[1];
        }

        if (! filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
            return false;
        }

        if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4)) {
            $long = ip2long($ip);
            // Carrier-grade NAT (100.64.0.0/10) is not covered by the flags above.
            if (($long & 0xFFC00000) === (ip2long('100.64.0.0') & 0xFFC00000)) {
                return false;
            }
        }

        return true;
    }

    /**
     * @return list<string>
     */
    protected function resolveHost(string $host): array
    {
        $ips = gethostbynamel($host) ?: [];

        $records = @dns_get_record($host, DNS_AAAA) ?: [];
        foreach ($records as $record) {
            if (! empty($record['ipv6'])) {
                $ips[] = $record['ipv6'];
            }
        }

        return array_values(array_unique($ips));
    }

    /**
     * Download an image into public storage. Failures are not fatal: the
     * card simply has no picture.
     */
    protected function storeImage(string $url): ?string
    {
        try {
            [$bytes, , $contentType] = $this->fetch($url, self::MAX_IMAGE_BYTES);
        } catch (LinkPreviewException) {
            return null;
        }

        $mime = trim(explode(';', $contentType)[0]);
        $ext = self::IMAGE_TYPES[$mime] ?? null;
        if (! $ext || $bytes === '') {
            return null;
        }

        $isIcon = $ext === 'ico';
        if ($isIcon ? ! str_starts_with($bytes, "\x00\x00\x01\x00") : @getimagesizefromstring($bytes) === false) {
            return null;
        }

        $path = 'cms/external/'.Str::random(32).'.'.$ext;
        Storage::disk('public')->put($path, $bytes);

        return Storage::disk('public')->url($path);
    }

    protected function parse(string $html): DOMXPath
    {
        $doc = new DOMDocument;
        $previous = libxml_use_internal_errors(true);
        $doc->loadHTML('<?xml encoding="UTF-8">'.$html, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING);
        libxml_clear_errors();
        libxml_use_internal_errors($previous);

        return new DOMXPath($doc);
    }

    /**
     * @param  list<string>  $names
     */
    protected function meta(DOMXPath $xpath, array $names): ?string
    {
        foreach ($names as $name) {
            foreach ($xpath->query('//meta[@property or @name]') ?: [] as $node) {
                /** @var \DOMElement $node */
                $key = strtolower($node->getAttribute('property') ?: $node->getAttribute('name'));
                $content = trim($node->getAttribute('content'));
                if ($key === $name && $content !== '') {
                    return $content;
                }
            }
        }

        return null;
    }

    protected function text(DOMXPath $xpath, string $query): ?string
    {
        $node = $xpath->query($query)?->item(0);
        $text = $node ? trim($node->textContent) : '';

        return $text !== '' ? $text : null;
    }

    protected function firstParagraphs(DOMXPath $xpath): ?string
    {
        $text = '';
        foreach ($xpath->query('//article//p | //main//p | //p') ?: [] as $node) {
            $paragraph = trim($node->textContent);
            if (strlen($paragraph) >= 40) {
                $text .= ' '.$paragraph;
            }
            if (strlen($text) > 400) {
                break;
            }
        }

        return trim($text) !== '' ? trim($text) : null;
    }

    protected function iconHref(DOMXPath $xpath): ?string
    {
        $best = null;
        foreach ($xpath->query('//link[@rel and @href]') ?: [] as $node) {
            /** @var \DOMElement $node */
            $rel = strtolower($node->getAttribute('rel'));
            $href = trim($node->getAttribute('href'));
            if ($href === '' || str_ends_with(strtolower(strtok($href, '?')), '.svg')) {
                continue;
            }
            if (str_contains($rel, 'apple-touch-icon')) {
                return $href; // Larger and usually square: the best logo.
            }
            if ($best === null && preg_match('/(^|\s)icon(\s|$)/', $rel)) {
                $best = $href;
            }
        }

        return $best;
    }

    protected function absoluteUrl(?string $href, string $base): ?string
    {
        $href = trim((string) $href);
        if ($href === '' || str_starts_with($href, 'data:')) {
            return null;
        }

        if (preg_match('#^https?://#i', $href)) {
            return $href;
        }

        $parts = parse_url($base);
        if (! isset($parts['scheme'], $parts['host'])) {
            return null;
        }
        $origin = $parts['scheme'].'://'.$parts['host'].(isset($parts['port']) ? ':'.$parts['port'] : '');

        if (str_starts_with($href, '//')) {
            return $parts['scheme'].':'.$href;
        }
        if (str_starts_with($href, '/')) {
            return $origin.$href;
        }
        if (preg_match('#^[a-z][a-z0-9+.-]*:#i', $href)) {
            return null; // Some other scheme, e.g. javascript:
        }

        $dir = preg_replace('#/[^/]*$#', '/', $parts['path'] ?? '/');

        return $origin.$dir.$href;
    }

    protected function clean(string $text): string
    {
        return trim(preg_replace('/\s+/u', ' ', html_entity_decode($text, ENT_QUOTES | ENT_HTML5, 'UTF-8')) ?? '');
    }

    /**
     * The first two sentences, as the client asked, capped for the card.
     */
    protected function firstSentences(string $text, int $count = 2): string
    {
        $sentences = preg_split('/(?<=[.!?])\s+(?=[A-Z0-9"“‘(])/u', $text) ?: [$text];
        $excerpt = implode(' ', array_slice($sentences, 0, $count));

        return Str::limit($excerpt, self::EXCERPT_MAX_CHARS);
    }
}
