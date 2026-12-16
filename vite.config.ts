import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import istanbul from 'vite-plugin-istanbul';
import viteTsconfigPaths from 'vite-tsconfig-paths';

// The only variables written into the browser bundle. Defining process.env as the unprefixed environment published every
// variable of the build machine on the public site, Amplify's buildspec and the AWS access keys it holds included.
const CLIENT_ENV_PREFIXES = ['REACT_APP_', 'RECAPTCHA_', 'LLM_', 'SENTRY_DSN', 'SENTRY_ENVIRONMENT'];

export default defineConfig(({ mode }) => {
  const clientEnv = loadEnv(mode, process.cwd(), CLIENT_ENV_PREFIXES);
  return {
    define: {
      'process.env': clientEnv,
    },
    plugins: [
      react(),
      viteTsconfigPaths(),
      istanbul({
        requireEnv: false,
        cypress: true,
        forceBuildInstrument: true,
      }),
    ],
    optimizeDeps: {
      entries: ['cypress/**/*', 'src/**/*'],
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  };
});
