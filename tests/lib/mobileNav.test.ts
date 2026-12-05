import { describe, it, expect } from 'vitest';
import { computeEffectiveHeaderBtn } from '../../app/lib/mobileNav';

describe('computeEffectiveHeaderBtn — mobile navigation safety fallback', () => {
  describe('default configuration (bottom bar on, categories on, header btn off)', () => {
    it('returns false — bottom bar + categories is sufficient nav', () => {
      expect(computeEffectiveHeaderBtn({
        headerMenuBtn: false,
        bottomBarEnabled: true,
        bottomBarCategories: true,
      })).toBe(false);
    });
  });

  describe('merchant explicitly enables header menu button', () => {
    it('returns true when headerMenuBtn is true, regardless of bottom bar', () => {
      expect(computeEffectiveHeaderBtn({
        headerMenuBtn: true,
        bottomBarEnabled: true,
        bottomBarCategories: true,
      })).toBe(true);
    });

    it('returns true even when bottom bar is also disabled', () => {
      expect(computeEffectiveHeaderBtn({
        headerMenuBtn: true,
        bottomBarEnabled: false,
        bottomBarCategories: false,
      })).toBe(true);
    });
  });

  describe('safety fallback — bottom bar disabled', () => {
    it('forces hamburger on when bottom bar is off (categories irrelevant)', () => {
      expect(computeEffectiveHeaderBtn({
        headerMenuBtn: false,
        bottomBarEnabled: false,
        bottomBarCategories: true,
      })).toBe(true);
    });

    it('forces hamburger on when bottom bar is off and categories is also off', () => {
      expect(computeEffectiveHeaderBtn({
        headerMenuBtn: false,
        bottomBarEnabled: false,
        bottomBarCategories: false,
      })).toBe(true);
    });
  });

  describe('safety fallback — bottom bar on but categories tab disabled', () => {
    it('forces hamburger on when categories tab is off (drawer unreachable via bar)', () => {
      expect(computeEffectiveHeaderBtn({
        headerMenuBtn: false,
        bottomBarEnabled: true,
        bottomBarCategories: false,
      })).toBe(true);
    });

    it('still returns true when headerMenuBtn is also explicitly true', () => {
      expect(computeEffectiveHeaderBtn({
        headerMenuBtn: true,
        bottomBarEnabled: true,
        bottomBarCategories: false,
      })).toBe(true);
    });
  });
});
