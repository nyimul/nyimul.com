import type { MetadataRoute } from 'next';

/**
 * robots.txt. Search engines are welcome (that is how people find the photos), but the crawlers
 * that collect pages and images for AI are asked to stay out of the whole site.
 *
 * This is a request, not a lock. The companies below say they follow it; a scraper that ignores
 * robots.txt is not stopped by it. next.config.ts also sends "noai, noimageai" on every response.
 * New AI crawlers appear every few months: add their names here.
 *
 * Do NOT list /hridee here: this file is public and would advertise the URL. The wedding site is
 * kept out of search by its own noindex headers and metadata.
 */
const AI_CRAWLERS = [
  // OpenAI: training, ChatGPT search, and ChatGPT opening a page someone asked it about
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  // Anthropic
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'anthropic-ai',
  // Google and Apple AI training only. Google Search, Google Images, Siri and Spotlight still work.
  'Google-Extended',
  'Applebot-Extended',
  // Meta (link previews on Instagram and Facebook use a different crawler and still work)
  'meta-externalagent',
  'meta-externalfetcher',
  'FacebookBot',
  // crawls that end up in the big public training datasets
  'CCBot',
  'img2dataset',
  'ImagesiftBot',
  'Diffbot',
  'omgili',
  'omgilibot',
  'Webzio-Extended',
  'AI2Bot',
  'Ai2Bot-Dolma',
  // other AI companies
  'Bytespider',
  'TikTokSpider',
  'PerplexityBot',
  'Perplexity-User',
  'Amazonbot',
  'cohere-ai',
  'cohere-training-data-crawler',
  'MistralAI-User',
  'YouBot',
  'Timpibot',
  'PanguBot',
  'Kangaroo Bot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      { userAgent: AI_CRAWLERS, disallow: '/' },
    ],
  };
}
