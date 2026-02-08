import { z } from 'zod';

// Exercise validation

export const ExerciseSchema = z.object({
  name: z.string().min(1, 'Exercise name is required').max(100, 'Exercise name too long'),
  category: z.string().min(1, 'Category is required'),
  equipment: z.string().optional(),
  muscle_group: z.string().optional(),
  notes: z.string().max(500, 'Notes too long').optional(),
});

export type ExerciseFormData = z.infer<typeof ExerciseSchema>;

// Program validation

export const ProgramSchema = z.object({
  name: z.string().min(1, 'Program name is required').max(100, 'Program name too long'),
  description: z.string().max(500, 'Description too long').optional(),
  is_active: z.boolean().optional(),
});

export type ProgramFormData = z.infer<typeof ProgramSchema>;

// Program Workout validation

export const ProgramWorkoutSchema = z.object({
  name: z.string().min(1, 'Workout name is required').max(100, 'Workout name too long'),
  day_of_week: z.number().min(0).max(6).optional(),
  notes: z.string().max(500, 'Notes too long').optional(),
});

export type ProgramWorkoutFormData = z.infer<typeof ProgramWorkoutSchema>;

// Program Set validation

export const ProgramSetSchema = z.object({
  target_reps: z
    .number()
    .min(1, 'Reps must be at least 1')
    .max(999, 'Reps too high')
    .int('Reps must be a whole number'),
  target_weight: z
    .number()
    .min(0, 'Weight cannot be negative')
    .max(9999, 'Weight too high'),
  rest_seconds: z
    .number()
    .min(0, 'Rest time cannot be negative')
    .max(600, 'Rest time too long (max 10 minutes)')
    .int('Rest time must be in whole seconds'),
  notes: z.string().max(200, 'Notes too long').optional(),
});

export type ProgramSetFormData = z.infer<typeof ProgramSetSchema>;

// Session Set validation

export const SessionSetSchema = z.object({
  actual_reps: z
    .number()
    .min(0, 'Reps cannot be negative')
    .max(999, 'Reps too high')
    .int('Reps must be a whole number'),
  actual_weight: z
    .number()
    .min(0, 'Weight cannot be negative')
    .max(9999, 'Weight too high'),
  completed: z.boolean().optional(),
  rpe: z
    .number()
    .min(1, 'RPE must be between 1-10')
    .max(10, 'RPE must be between 1-10')
    .int('RPE must be a whole number')
    .optional(),
  rest_seconds: z
    .number()
    .min(0, 'Rest time cannot be negative')
    .max(3600, 'Rest time too long')
    .int('Rest time must be in whole seconds')
    .optional(),
  notes: z.string().max(200, 'Notes too long').optional(),
});

export type SessionSetFormData = z.infer<typeof SessionSetSchema>;

// Workout Session validation

export const WorkoutSessionSchema = z.object({
  notes: z.string().max(1000, 'Notes too long').optional(),
});

export type WorkoutSessionFormData = z.infer<typeof WorkoutSessionSchema>;

// Helper function to safely parse and validate form data

export function validateFormData<T>(schema: z.ZodSchema<T>, data: unknown): {
  success: boolean;
  data?: T;
  errors?: Record<string, string>;
} {
  const result = schema.safeParse(data);

  if (result.success) {
    return {
      success: true,
      data: result.data,
    };
  }

  // Convert Zod errors to a simple object
  const errors: Record<string, string> = {};
  result.error.errors.forEach((error) => {
    const path = error.path.join('.');
    errors[path] = error.message;
  });

  return {
    success: false,
    errors,
  };
}
