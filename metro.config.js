const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const defaultConfig = getDefaultConfig(__dirname);
const { assetExts, sourceExts } = defaultConfig.resolver;

/**
 * Metro configuration
 * https://facebook.github.io/metro/docs/configuration
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  resolver: {
    assetExts: assetExts.filter(ext => ext !== 'svg'),
    sourceExts: [...sourceExts, 'svg', 'cjs'],
  },
  server: {
    // Dev only: disable Metro's lazy bundling. With it, every `import()` (see `src/app/config/modules.ts`) is served as a
    // separate bundle that embeds the whole transitive graph again, each with its own ~13 MB source map. React Native
    // DevTools loads all of them and runs out of memory. Without it, async imports are included in the main bundle.
    rewriteRequestUrl: url => url.replace(/([?&])lazy=true\b/, '$1lazy=false'),
  },
  transformer: {
    babelTransformerPath: require.resolve('react-native-svg-transformer'),
  },
};

module.exports = mergeConfig(defaultConfig, config);
