import { afterEach, describe, expect, it } from 'vitest';
import {
  hasDuplicateOptionForms,
  optionFormsFor,
  sallaSelectorMatches,
} from '../../app/lib/optionForms';

/** An options host with the id as an attribute (as server-rendered or set by hand). */
function addByAttribute(productId: string, parent: HTMLElement = document.body) {
  const el = document.createElement('salla-product-options');
  el.setAttribute('product-id', productId);
  parent.appendChild(el);
  return el;
}

/** An options host with the id as a property only, as the React wrapper sets it. */
function addByProperty(productId: number, parent: HTMLElement = document.body) {
  const el = document.createElement('salla-product-options') as HTMLElement & {
    productId?: number;
  };
  el.productId = productId;
  parent.appendChild(el);
  return el;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('optionFormsFor (gate G1 guard)', () => {
  it('finds no form when none is rendered', () => {
    expect(optionFormsFor(42)).toEqual([]);
    expect(hasDuplicateOptionForms(42)).toBe(false);
  });

  it('counts one form for a product page alone', () => {
    addByAttribute('42');
    expect(optionFormsFor(42)).toHaveLength(1);
    expect(hasDuplicateOptionForms('42')).toBe(false);
  });

  it('finds a form whose product id is only a property', () => {
    addByProperty(42);
    expect(optionFormsFor(42)).toHaveLength(1);
  });

  it('reports a duplicate when a second form for the same product is mounted', () => {
    addByAttribute('42');
    addByProperty(42);
    expect(optionFormsFor(42)).toHaveLength(2);
    expect(hasDuplicateOptionForms(42)).toBe(true);
  });

  it('does not count forms for other products', () => {
    addByAttribute('42');
    addByProperty(7);
    expect(hasDuplicateOptionForms(42)).toBe(false);
    expect(optionFormsFor(7)).toHaveLength(1);
  });

  it('scopes the search to a root when given one', () => {
    const sheet = document.createElement('div');
    document.body.appendChild(sheet);
    addByAttribute('42');
    addByAttribute('42', sheet);
    expect(optionFormsFor(42, sheet)).toHaveLength(1);
    expect(optionFormsFor(42)).toHaveLength(2);
  });

  it('ignores non-numeric ids instead of building a bad selector', () => {
    addByAttribute('42');
    expect(optionFormsFor('42"] , *[x="')).toEqual([]);
    expect(sallaSelectorMatches('42"] , *[x="')).toEqual([]);
  });
});

describe('sallaSelectorMatches', () => {
  it("matches only forms carrying the attribute, like the add button's selector", () => {
    addByAttribute('42');
    addByProperty(42);
    expect(sallaSelectorMatches(42)).toHaveLength(1);
    expect(optionFormsFor(42)).toHaveLength(2);
  });
});
