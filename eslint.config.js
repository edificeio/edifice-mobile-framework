// eslint.config.js
const { fixupConfigRules, fixupPluginRules } = require('@eslint/compat');

const reactNativeConfig = require('@react-native/eslint-config/flat');
const tsParser = require('@typescript-eslint/parser');
const tsPlugin = require('@typescript-eslint/eslint-plugin');
const espree = require('espree');
const globals = require('globals');

const pluginImport = require('eslint-plugin-import');
const pluginNoInlineStyles = require('eslint-plugin-no-inline-styles');
const pluginPrettier = require('eslint-plugin-prettier');
const pluginSortDestructureKeys = require('eslint-plugin-sort-destructure-keys');
const pluginSortKeysFix = require('eslint-plugin-sort-keys-fix');

// Strip @typescript-eslint from the base config (index 5) so we can own
// that registration exclusively in our main config object below.
const fixedRNConfig = fixupConfigRules(reactNativeConfig).map(config => {
  if (config.plugins?.['@typescript-eslint']) {
    const { '@typescript-eslint': _removed, ...remainingPlugins } = config.plugins;
    return { ...config, plugins: remainingPlugins };
  }
  return config;
});

// Components of react-native that the app replaces (shared by the blocks that set `no-restricted-imports`: a rule is replaced as a whole)
const restrictedReactNativeImports = [
  { importNames: ['Text'], message: 'Use the text components of `~/framework/components/text`.', name: 'react-native' },
  { importNames: ['Image'], message: 'Use `Image` of `~/modules/media/components`: it signs its source.', name: 'react-native' },
];
const appInfoMessage = 'Use AppInfo from ~/framework/util/app-info instead.';

// No `navigate` or `push` to a tab (`'$tab/x'`, a template that starts with `$tab/`, `getTabScreenName(…)`), given as the name (first
// argument), as `name` (`navigate({ name })`) or as a nested `screen` (`navigate(TABS_SCREEN_NAME, { screen })`). Called by mistake
// on the current tab, a `navigate('$tab/x', { state })` removes its screens without asking the user (`useConfirmRemove`): `redirect`
// asks, and handles the current tab, another one and the modals.
const navigateToTabCall = 'CallExpression:matches([callee.name=/^(navigate|push)$/], [callee.property.name=/^(navigate|push)$/])';
// The regexps match `$tab/` and not `$tabs` (`TABS_SCREEN_NAME`, the screen of all the tabs).
const tabNameValues = [
  'Literal[value=/^\\$tab\\//]',
  'TemplateLiteral[quasis.0.value.raw=/^\\$tab\\//]',
  'CallExpression[callee.name="getTabScreenName"]',
];
const navigateToTabMessage =
  'Open a tab with `redirect` (`useNavigation` of `~/app/navigation-new`), not `navigate` or `push`: on the current tab, they remove its screens without asking the user.';
const restrictedNavigateToTab = tabNameValues.flatMap(value => [
  { message: navigateToTabMessage, selector: `${navigateToTabCall} > ${value}.arguments:first-child` },
  {
    message: navigateToTabMessage,
    selector: `${navigateToTabCall} > ObjectExpression > Property:matches([key.name="name"], [key.name="screen"]) > ${value}.value`,
  },
]);

module.exports = [
  // ── Ignores (replaces eslintIgnore in package.json) ──────────────────
  {
    ignores: [
      'eslint.config.js',
      '.eslintrc.js',
      '__tests__/**',
      '__overrides__/**',
      '__stashSpec__/**',
      'cli/**',
      'gen/**',
      'lib/**',
      'node_modules/**',
      'scaffolder/**',
      'src/app/override/**',
    ],
  },
  // ── React Native base (includes RN, React, TS-eslint, prettier-compat) ─
  ...fixedRNConfig,
  // ── Main config for all source files ─────────────────────────────────
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
        project: './tsconfig.json',
      },
      globals: {
        ...globals.browser,
        ...globals.node,
        __DEV__: 'readonly',
      },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      'import': fixupPluginRules(pluginImport),
      'no-inline-styles': fixupPluginRules(pluginNoInlineStyles),
      'prettier': pluginPrettier,
      'sort-destructure-keys': pluginSortDestructureKeys,
      'sort-keys-fix': fixupPluginRules(pluginSortKeysFix),
    },
    settings: {
      'import/resolver': {
        typescript: {
          project: './tsconfig.json',
        },
      },
    },
    rules: {
      // ── TypeScript ──────────────────────────────────────────────────
      '@typescript-eslint/no-shadow': 'error',
      // Allow unused names prefixed by `_` (e.g. `infer _State` in conditional types).
      '@typescript-eslint/no-unused-vars': ['error', { varsIgnorePattern: '^_' }],
      'no-shadow': 'off',
      'no-undef': 'off',
      // ── React ───────────────────────────────────────────────────────
      'react/no-unstable-nested-components': 'off',
      // ── React Hooks ─────────────────────────────────────────────────
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      // ── React Native ────────────────────────────────────────────────
      'react-native/no-raw-text': ['error', {
        skip: [
          'HeadingXLText', 'HeadingLText', 'HeadingMText', 'HeadingSText',
          'HeadingXSText', 'HeadingXXSText', 'BodyText', 'BodyBoldText',
          'BodyItalicText', 'BodyBoldItalicText', 'SmallText', 'SmallBoldText',
          'SmallItalicText', 'SmallBoldItalicText', 'CaptionText',
          'CaptionBoldText', 'CaptionItalicText', 'CaptionBoldItalicText',
          'SmallInverseText', 'SmallActionText', 'NestedText', 'NestedBoldText',
          'NestedItalicText', 'NestedActionText',
        ],
      }],
      // ── No inline styles ────────────────────────────────────────────
      'no-inline-styles/no-inline-styles': 'error',
      // ── Imports ─────────────────────────────────────────────────────
      'import/newline-after-import': ['warn', { count: 1 }],
      'import/no-duplicates': 'error',
      'import/order': ['error', {
        alphabetize: { caseInsensitive: true, order: 'asc' },
        groups: [['external', 'builtin'], 'internal', ['sibling', 'parent'], 'index'],
        'newlines-between': 'always',
        pathGroups: [
          { group: 'external', pattern: '@(react|react-native)', position: 'before' },
          { group: 'internal', pattern: '@miBoilerplate/**' },
          { group: 'internal', pattern: '@src/**' },
        ],
        pathGroupsExcludedImportTypes: ['internal', 'react'],
      }],
      // ── Sorting ─────────────────────────────────────────────────────
      'sort-imports': ['error', {
        ignoreCase: true,
        ignoreDeclarationSort: true,
        ignoreMemberSort: false,
      }],
      'sort-destructure-keys/sort-destructure-keys': ['error', { caseSensitive: false }],
      'sort-keys-fix/sort-keys-fix': ['error', 'asc', { caseSensitive: false, natural: true }],
      // ── Console ─────────────────────────────────────────────────────
      'no-console': ['error', { allow: ['debug', 'error', 'info', 'warn'] }],
      // ── Restricted imports ──────────────────────────────────────────
      'no-restricted-imports': ['error', {
        paths: [
          ...restrictedReactNativeImports,
          { allowTypeImports: true, message: 'Use `FastImage` of `~/modules/media/components`: it signs its source.', name: '@d11/react-native-fast-image' },
          { allowTypeImports: true, message: 'Use `Video` of `~/modules/media/components`: it signs its source.', name: 'react-native-video' },
          { allowTypeImports: true, message: 'Use `Pdf` of `~/modules/media/components`: it signs its source.', name: 'react-native-pdf' },
          { message: appInfoMessage, name: 'react-native-device-info' },
          { message: appInfoMessage, name: '~/specs/NativeBuildInfo' },
        ],
      }],
      // ── Restricted syntax ───────────────────────────────────────────
      'no-restricted-syntax': ['error', ...restrictedNavigateToTab],
      // ── Prettier ────────────────────────────────────────────────────
      'prettier/prettier': ['error', {
        arrowParens: 'avoid',
        bracketSpacing: true,
        importOrder: ['^[~/]', '^[./]'],
        importOrderSeparation: true,
        importOrderSortSpecifiers: true,
        jsxBracketSameLine: true,
        printWidth: 132,
        quoteProps: 'consistent',
        semi: true,
        singleQuote: true,
        tabWidth: 2,
        trailingComma: 'all',
      }],
    },
  },
  // ── Media module ────────────────────────────────────────────────────────
  // It holds the bridges of FastImage, react-native-video and react-native-pdf (they sign their `source`), so it may use them.
  // Note: a rule is replaced as a whole, so the restrictions of `Text` and `Image` are stated again (shared constant).
  {
    files: ['src/modules/media/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        paths: [
          ...restrictedReactNativeImports,
          { message: appInfoMessage, name: 'react-native-device-info' },
          { message: appInfoMessage, name: '~/specs/NativeBuildInfo' },
        ],
      }],
    },
  },
  // ── AppInfo — the only place allowed to read device and build info ────
  // Note: a rule is replaced as a whole, so the other restrictions are stated again.
  {
    files: ['src/framework/util/app-info/**'],
    rules: {
      'no-restricted-imports': ['error', {
        paths: [
          ...restrictedReactNativeImports,
          { allowTypeImports: true, message: 'Use `FastImage` of `~/modules/media/components`: it signs its source.', name: '@d11/react-native-fast-image' },
          { allowTypeImports: true, message: 'Use `Video` of `~/modules/media/components`: it signs its source.', name: 'react-native-video' },
          { allowTypeImports: true, message: 'Use `Pdf` of `~/modules/media/components`: it signs its source.', name: 'react-native-pdf' },
        ],
      }],
    },
  },
  // ── Jest — only for test files ────────────────────────────────────────
  {
    files: ['**/__tests__/**/*.{js,ts,tsx}', '**/*.{spec,test}.{js,ts,tsx}'],
    rules: {
      'jest/expect-expect': 'warn',
      'jest/no-disabled-tests': 'warn',
      'jest/no-focused-tests': 'error',
      'jest/valid-expect': 'error',
    },
  },
  // ── rawjs files management ────────────────────────────────────────────
  {
    files: ['**/*.rawjs'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: {
        ...globals.browser,
        renderMathInElement: 'readonly',
      },
      parser: espree,
      parserOptions: { project: null },
      sourceType: 'script',
    },
    rules: {
      'no-console': 'off',
      'no-unused-vars': 'off',
      'no-var': 'off',
    },
  },
];
