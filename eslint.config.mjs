import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default [
  {
    // The same frozen or generated files as in .prettierignore.
    ignores: ['client/dist/', 'checks/', 'docs/', 'js/', 'tools/contract-check.mjs', '**/uploads/'],
  },
  js.configs.recommended,
  {
    // An eslint-disable comment that hides nothing is an error, so none stays behind.
    linterOptions: { reportUnusedDisableDirectives: 'error' },
  },
  {
    files: ['server/**/*.js'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
  },
  {
    files: ['mock/**/*.mjs', 'client/vite.config.js', '*.mjs'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['client/src/**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
];
