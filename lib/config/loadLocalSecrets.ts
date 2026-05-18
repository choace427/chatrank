import z from 'zod'
import { readFile } from 'fs/promises'
import { secretsSchema, type Schema } from './interface'

export const loadLocalSecrets = async (): Promise<Schema> => {
  const env = secretsSchema.parse(JSON.parse(await readFile('./secrets.json', 'utf-8')))
  return env
}