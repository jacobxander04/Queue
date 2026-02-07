/**
 * Babel configuration for Expo.
 * Uses the default Expo preset which handles React Native + TypeScript.
 */
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
  };
};
