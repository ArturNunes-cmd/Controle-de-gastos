
import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'eslint.config.js'],
  },
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: {
        ...globals.browser,
        ...globals.node,
        $: 'readonly',
        Conta: 'readonly',
        Login: 'readonly',
        Estado: 'readonly',
        App: 'readonly',
        Util: 'readonly',
        Dashboard: 'readonly',
        Graficos: 'readonly',
        GastosUI: 'readonly',
        CategoriasUI: 'readonly',
        CategoriasAPI: 'readonly',
        GastosAPI: 'readonly',
        supabase: 'readonly',
        Chart: 'readonly',
      },
    },
    rules: {
      ...js.configs.recommended.rules,
      'no-unused-vars': 'off',
      'no-redeclare': 'off',
    },
  },
];
