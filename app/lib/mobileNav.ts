/**
 * Mobile navigation safety fallback.
 *
 * The hamburger button (header nav trigger) must be available whenever there is
 * no other accessible navigation entry point for phone users.
 *
 * Rules:
 *  - If the merchant explicitly enables `mobile_header_menu_btn` → hamburger on.
 *  - If the bottom bar is disabled (`mobile_bottom_nav: false`) → hamburger forced
 *    on so navigation is not lost.
 *  - If the bottom bar is on but its categories tab is disabled
 *    (`mobile_bottom_nav_categories: false`) → hamburger forced on, since the
 *    categories tab is the only bottom-bar entry that opens the nav drawer.
 *  - Otherwise (bar on + categories tab on) → merchant controls via
 *    `mobile_header_menu_btn` (default false).
 */
export function computeEffectiveHeaderBtn(opts: {
  headerMenuBtn: boolean;
  bottomBarEnabled: boolean;
  bottomBarCategories: boolean;
}): boolean {
  const { headerMenuBtn, bottomBarEnabled, bottomBarCategories } = opts;
  const navAccessibleViaBottomBar = bottomBarEnabled && bottomBarCategories;
  return headerMenuBtn || !navAccessibleViaBottomBar;
}
