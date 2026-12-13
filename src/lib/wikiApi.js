import { resolveBilingualText } from './historyUtils.js';

export function cleanWikiSlug(raw) {
  if (!raw || typeof raw !== 'string') return '';
  let slug = raw.trim();
  slug = slug.replace(/^https?:\/\/[^/]+\/(?:wiki|zh-[a-z]+)\//i, '');
  if (slug.includes('%')) {
    try {
      slug = decodeURIComponent(slug);
    } catch {
      // Keep original slug if decode fails
    }
  }
  return slug.replace(/\s+/g, '_').replace(/^_+|_+$/g, '');
}

export function getWikiCacheKey(target, lang) {
  const wikiObj = target?.wiki || target;
  const labelObj = target?.label || {};
  const wikiPart =
    typeof wikiObj === 'string'
      ? wikiObj
      : wikiObj?.[lang] || wikiObj?.zh || wikiObj?.en || '';
  const labelPart = resolveBilingualText(labelObj, lang, '');
  return `${lang}:${wikiPart || labelPart}`;
}

export async function fetchExactWikiSummary(slug, lang, signal) {
  if (lang === 'en') {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`,
      { signal }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.type === 'https://mediawiki.org/wiki/HyperSwitch/errors/not_found') {
      throw new Error('Article not found');
    }
    const paragraphs = (data.extract || '').split('\n').map((p) => p.trim()).filter(Boolean);
    if (paragraphs.length === 0) throw new Error('Empty summary');
    return {
      title: data.title,
      subtitle: data.description || '',
      paragraphs,
      thumbnail: data.thumbnail?.source || null,
      url:
        data.content_urls?.desktop?.page ||
        `https://en.wikipedia.org/wiki/${encodeURIComponent(slug)}`,
      actualLang: 'en',
    };
  }

  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    variant: 'zh-hk',
    prop: 'extracts|pageimages|info',
    inprop: 'url',
    exintro: '1',
    explaintext: '1',
    pithumbsize: '600',
    redirects: '1',
    titles: slug,
  });

  const res = await fetch(`https://zh.wikipedia.org/w/api.php?${params.toString()}`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  const pages = json?.query?.pages || {};
  const page = Object.values(pages)[0];

  if (!page || page.missing) throw new Error('Article not found');
  const paragraphs = (page.extract || '').split('\n').map((p) => p.trim()).filter(Boolean);
  if (paragraphs.length === 0) throw new Error('Empty summary');

  const zhUrl = page.fullurl
    ? page.fullurl.replace('zh.wikipedia.org/wiki/', 'zh.wikipedia.org/zh-hk/')
    : `https://zh.wikipedia.org/zh-hk/${encodeURIComponent(slug)}`;

  return {
    title: page.title,
    subtitle: '',
    paragraphs,
    thumbnail: page.thumbnail?.source || null,
    url: zhUrl,
    actualLang: 'zh',
  };
}

async function searchBestWikiTitle(query, lang, signal) {
  const host = lang === 'en' ? 'en.wikipedia.org' : 'zh.wikipedia.org';
  const params = new URLSearchParams({
    action: 'opensearch',
    format: 'json',
    origin: '*',
    limit: '1',
    namespace: '0',
    search: query,
  });
  const res = await fetch(`https://${host}/w/api.php?${params.toString()}`, { signal });
  if (!res.ok) return null;
  const data = await res.json();
  return Array.isArray(data?.[1]) && data[1][0] ? data[1][0] : null;
}

export async function fetchWikipediaSummary(target, lang, signal) {
  const wikiObj = target?.wiki || target;
  const labelObj = target?.label || {};
  const otherLang = lang === 'zh' ? 'en' : 'zh';

  const primarySlug = cleanWikiSlug(
    typeof wikiObj === 'string' ? wikiObj : wikiObj?.[lang]
  );
  const secondarySlug = cleanWikiSlug(
    typeof wikiObj === 'string' ? '' : wikiObj?.[otherLang]
  );

  // Step 1: Try exact slug in requested language
  if (primarySlug) {
    try {
      return await fetchExactWikiSummary(primarySlug, lang, signal);
    } catch (err) {
      if (err?.name === 'AbortError') throw err;
    }
  }

  // Step 2: Opensearch in requested language using display label or cleaned slug
  const searchQuery =
    resolveBilingualText(labelObj, lang, '') ||
    primarySlug.replace(/_/g, ' ') ||
    secondarySlug.replace(/_/g, ' ');

  if (searchQuery) {
    try {
      const bestTitle = await searchBestWikiTitle(searchQuery, lang, signal);
      if (bestTitle) {
        const result = await fetchExactWikiSummary(cleanWikiSlug(bestTitle), lang, signal);
        return { ...result, isFallback: true };
      }
    } catch (err) {
      if (err?.name === 'AbortError') throw err;
    }
  }

  // Step 3: Cross-language fallback if target language has no article
  if (secondarySlug) {
    const crossResult = await fetchExactWikiSummary(secondarySlug, otherLang, signal);
    return { ...crossResult, isFallback: true };
  }

  throw new Error('Article not found');
}
