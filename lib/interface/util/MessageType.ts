export type MessageType<Schema extends object, Key extends keyof Schema = keyof Schema> = Key extends string ? {
  key: Key,
  value: Schema[Key]
} : never
