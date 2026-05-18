import { config } from 'dotenv';
import { defineConfig } from 'drizzle-kit';

if (process.env.NODE_ENV === 'production') {
  config({ path: '.prod.vars' });
} else {
  config({ path: '.dev.vars' });
}

const url = process.env.PG_CONNECTION_STRING;

if (!url) {
  throw new Error('Missing PG_CONNECTION_STRING');
}

export default defineConfig({
  out: './drizzle',
  schema: './src/schema.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url,
  },
});
