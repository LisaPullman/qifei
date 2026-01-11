import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    files: ['**/*.ts'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.node
    },
    rules: {
      'no-console': 'off',
      'import/order': [
        'warn',
        {
          'newlines-between': 'always'
        }
      ]
    }
  }
];
