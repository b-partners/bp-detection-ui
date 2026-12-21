import { defineConfig } from 'cypress';
import vitePreprocessor from 'cypress-vite';
import { createRequire } from 'node:module';
import { loadEnv } from 'vite';

const timeout = 60000;

export default defineConfig({
  viewportHeight: 500,
  viewportWidth: 700,
  defaultCommandTimeout: timeout,

  reporter: 'cypress-multi-reporters',
  reporterOptions: {
    reporterEnabled: 'spec, cypress-sonarqube-reporter',
    cypressSonarqubeReporterReporterOptions: {
      overwrite: true,
      outputDir: 'dist/test-reports',
      mergeOutputDir: 'dist/test-reports',
      mergeFileName: 'reports.all.xml',
    },
  },

  env: {
    codeCoverage: {
      exclude: ['cypress/**/*.*', 'src/**/*.cy.*'],
    },
  },

  component: {
    devServer: {
      framework: 'react',
      bundler: 'vite',
    },
  },

  e2e: {
    setupNodeEvents(on, config) {
      const require = createRequire(import.meta.url);

      on('file:preprocessor', vitePreprocessor());
      on('after:run', require('cypress-sonarqube-reporter/mergeReports'));

      require('@cypress/code-coverage/task')(on, config);

      // the online specs' key and contact details, read from .env through Cypress.env: vite.config.ts writes only the
      // client prefixes into process.env, and these must never reach the bundle
      config.env = { ...config.env, ...loadEnv('', process.cwd(), ['REACT_PROD_', 'REACT_IT_']) };

      return config;
    },
  },
});
