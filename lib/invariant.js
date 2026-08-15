//#region lib/types/invariant.js
/**
* Package-owned invariant companion for `@deepseek-ai/dsh-client-ui-anime-theme`.
* @module @deepseek-ai/dsh-client-ui-anime-theme/invariant
*/
const PACKAGE_NAME = "@deepseek-ai/dsh-client-ui-anime-theme";
/** Cordis companion plugin name. */
const name = "client-ui-anime-theme-invariant";
/** Service required before the companion can reserve package ownership. */
const inject = ["invariants"];
/**
* No runtime invariant: the settings scope validates and publishes the durable
* custom-theme section, and the browser half owns the region-tint overrides
* and the depth rule. Section/registry agreement is covered directly by this
* package's Host, routes, and browser behavior specs.
*/
const install = () => {};
/**
* Register this package's invariant companion.
* @param ctx - Cordis context carrying the invariant service.
* @returns the installed registration's disposer after setup succeeds.
*/
const apply = (ctx) => Promise.resolve(ctx.invariants.register(PACKAGE_NAME, install));
//#endregion
export { apply, inject, name };
