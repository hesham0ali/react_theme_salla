/**
 * The options forms in the page for a product, for the single-flow rule (research R2,
 * gate G1): FORME must never leave two for one product.
 *
 * `<salla-add-product-button>` finds its options with
 * `document.querySelector('salla-product-options[product-id="…"]')`
 * (`validatePdpOptions` in `@salla.sa/twilight-components` 3.0.85). The React wrapper sets
 * `productId` as a **property**, and the component does not reflect it to the attribute
 * (`"productId": [8, "product-id"]`, no reflect flag), so a form rendered from React may
 * not match that selector at all. Both are reported: every form for the product, and the
 * ones the button's selector would find.
 */
type OptionsHost = Element & { productId?: unknown };

const isNumericId = (id: string) => /^\d+$/.test(id);

/** Every `<salla-product-options>` for the product, by its `productId` property or attribute. */
export function optionFormsFor(productId: number | string, root: ParentNode = document): Element[] {
  const id = String(productId).trim();
  if (!isNumericId(id)) return [];
  return Array.from(root.querySelectorAll<OptionsHost>('salla-product-options')).filter(
    (el) =>
      (el.productId != null && String(el.productId) === id) ||
      el.getAttribute('product-id') === id
  );
}

/** The forms `<salla-add-product-button>`'s attribute selector would find for the product. */
export function sallaSelectorMatches(
  productId: number | string,
  root: ParentNode = document
): Element[] {
  const id = String(productId).trim();
  // Product ids are numeric; anything else cannot be a valid attribute selector value here.
  if (!isNumericId(id)) return [];
  return Array.from(root.querySelectorAll(`salla-product-options[product-id="${id}"]`));
}

/** Whether more than one options form for the product is in `root`. */
export function hasDuplicateOptionForms(
  productId: number | string,
  root: ParentNode = document
): boolean {
  return optionFormsFor(productId, root).length > 1;
}
