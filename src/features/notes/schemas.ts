import { z } from 'zod'

export const noteSchema = z.object({
  title: z
    .string()
    .min(3, { message: 'El título debe tener al menos 3 caracteres' })
    .max(255, { message: 'El título no puede exceder 255 caracteres' }),
  content: z.string(),
})

export type NoteInput = z.infer<typeof noteSchema>
