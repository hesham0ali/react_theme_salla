import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { StoryBlock } from '../../../app/components/home/StoryBlock';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/utils/cdn-image', () => ({
  getCdnImageUrl: (src: string | undefined) => src,
}));

// Motion off by default: keeps tests simple; reveal useEffect never runs.
let motionAllowed = false;
vi.mock('../../../app/hooks/useMotionAllowed', () => ({
  useMotionAllowed: () => motionAllowed,
}));

// jsdom has no IntersectionObserver — provide a silent no-op.
class MockIO {
  observe() {}
  disconnect() {}
  unobserve() {}
  takeRecords() { return []; }
}
Object.defineProperty(window, 'IntersectionObserver', {
  value: MockIO,
  writable: true,
});

// ---- helpers ----------------------------------------------------------------

function makeItem(heading = 'Natural fibres first', description = 'Organic cotton.') {
  return { heading, description };
}

function renderStory(overrides: Record<string, unknown> = {}) {
  return render(
    <StoryBlock
      data={{
        image: 'https://cdn.test/story.jpg',
        title: 'Every Detail Matters.',
        items: [makeItem(), makeItem('Made in small runs', 'Fewer pieces.')],
        ...overrides,
      }}
    />
  );
}

// ---- tests ------------------------------------------------------------------

describe('StoryBlock', () => {
  beforeEach(() => {
    motionAllowed = false;
  });

  // ST-T01
  it('returns null when image is undefined', () => {
    const { container } = render(<StoryBlock data={{ title: 'Test', items: [makeItem()] }} />);
    expect(container.firstChild).toBeNull();
  });

  // ST-T02
  it('returns null when image is empty string', () => {
    const { container } = render(
      <StoryBlock data={{ image: '', title: 'Test', items: [makeItem()] }} />
    );
    expect(container.firstChild).toBeNull();
  });

  // ST-T03
  it('renders a section element when image is present', () => {
    const { container } = renderStory();
    expect(container.querySelector('section')).not.toBeNull();
  });

  // ST-T04
  it('section carries an aria-label attribute', () => {
    const { container } = renderStory();
    const section = container.querySelector('section');
    expect(section?.getAttribute('aria-label')).toBeTruthy();
  });

  // ST-T05
  it('renders the title in an h2 with class story__title', () => {
    const { container } = renderStory({ title: 'Every Detail Matters.' });
    const h2 = container.querySelector('h2.story__title');
    expect(h2).not.toBeNull();
    expect(h2!.textContent).toBe('Every Detail Matters.');
  });

  // ST-T06
  it('renders eyebrow when set', () => {
    const { container } = renderStory({ eyebrow: 'Our Story' });
    expect(container.querySelector('.eyebrow')?.textContent).toBe('Our Story');
  });

  // ST-T07
  it('does not render eyebrow element when not set', () => {
    const { container } = renderStory();
    expect(container.querySelector('.eyebrow')).toBeNull();
  });

  // ST-T08
  it('renders lede when set', () => {
    const { container } = renderStory({ lede: 'Thoughtfully considered pieces.' });
    expect(container.querySelector('.lede')?.textContent).toBe('Thoughtfully considered pieces.');
  });

  // ST-T09
  it('renders story__tag when tag is set', () => {
    const { container } = renderStory({ tag: 'The FORME Standard' });
    const tag = container.querySelector('.story__tag');
    expect(tag).not.toBeNull();
    expect(tag!.textContent).toBe('The FORME Standard');
  });

  // ST-T10
  it('does not render story__tag when tag is empty', () => {
    const { container } = renderStory({ tag: '' });
    expect(container.querySelector('.story__tag')).toBeNull();
  });

  // ST-T11
  it('renders CTA button when both cta_text and cta_url are set', () => {
    const { container } = renderStory({ cta_text: 'Discover', cta_url: '/about' });
    const btn = container.querySelector<HTMLAnchorElement>('a.btn');
    expect(btn).not.toBeNull();
    expect(btn!.textContent).toBe('Discover');
  });

  // ST-T12
  it('does not render CTA when only cta_text is set', () => {
    const { container } = renderStory({ cta_text: 'Discover' });
    expect(container.querySelector('a.btn')).toBeNull();
  });

  // ST-T13
  it('does not render CTA when only cta_url is set', () => {
    const { container } = renderStory({ cta_url: '/about' });
    expect(container.querySelector('a.btn')).toBeNull();
  });

  // ST-T14
  it('CTA href matches cta_url', () => {
    const { container } = renderStory({ cta_text: 'Discover', cta_url: '/our-story' });
    expect(container.querySelector('a[href="/our-story"]')).not.toBeNull();
  });

  // ST-T15
  it('renders the correct number of list items', () => {
    const { container } = renderStory({
      items: [makeItem('A'), makeItem('B'), makeItem('C')],
    });
    expect(container.querySelectorAll('.story__list li')).toHaveLength(3);
  });

  // ST-T16
  it('auto-numbers items: 01, 02, 03', () => {
    const { container } = renderStory({
      items: [makeItem('A'), makeItem('B'), makeItem('C')],
    });
    const numbers = [...container.querySelectorAll('.story__list b')].map((b) => b.textContent);
    expect(numbers).toEqual(['01', '02', '03']);
  });

  // ST-T17
  it('renders item heading in a <strong> element', () => {
    const { container } = renderStory({ items: [makeItem('Natural fibres first')] });
    const strong = container.querySelector('.story__list strong');
    expect(strong?.textContent).toBe('Natural fibres first');
  });

  // ST-T18
  it('renders item description when set', () => {
    const { container } = renderStory({ items: [makeItem('Title', 'Organic cotton.')] });
    const desc = container.querySelector('.story__list span');
    expect(desc?.textContent).toBe('Organic cotton.');
  });

  // ST-T19
  it('does not render item description element when empty', () => {
    const { container } = renderStory({ items: [{ heading: 'Title', description: '' }] });
    expect(container.querySelector('.story__list span')).toBeNull();
  });

  // ST-T20
  it('renders a <video> element when video_url is set', () => {
    const { container } = renderStory({ video_url: 'https://cdn.test/story.mp4' });
    const video = container.querySelector('video');
    expect(video).not.toBeNull();
    expect(video!.getAttribute('src')).toBe('https://cdn.test/story.mp4');
  });

  // ST-T21
  it('does not render a <video> element when video_url is empty', () => {
    const { container } = renderStory({ video_url: '' });
    expect(container.querySelector('video')).toBeNull();
  });

  // ST-T22
  it('image has loading="lazy"', () => {
    const { container } = renderStory();
    const img = container.querySelector<HTMLImageElement>('img.story__img');
    expect(img?.getAttribute('loading')).toBe('lazy');
  });

  // ST-T23
  it('focal top → objectPosition: "50% 20%"', () => {
    const { container } = renderStory({ image_focal: 'top' });
    const img = container.querySelector<HTMLImageElement>('img.story__img');
    expect(img?.style.objectPosition).toBe('50% 20%');
  });

  // ST-T24
  it('focal bottom → objectPosition: "50% 80%"', () => {
    const { container } = renderStory({ image_focal: 'bottom' });
    const img = container.querySelector<HTMLImageElement>('img.story__img');
    expect(img?.style.objectPosition).toBe('50% 80%');
  });

  // ST-T25
  it('focal default (undefined) → objectPosition: "50% 50%"', () => {
    const { container } = renderStory();
    const img = container.querySelector<HTMLImageElement>('img.story__img');
    expect(img?.style.objectPosition).toBe('50% 50%');
  });
});
