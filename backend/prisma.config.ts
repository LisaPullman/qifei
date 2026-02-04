import { defineConfig } from '@prisma/config'

export default defineConfig({
  schema: './prisma/schema.prisma',
  database: {
    url: 'postgresql://postgres:postgres@db:5432/aerospace?schema=public',
  },
})