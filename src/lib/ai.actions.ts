'use server';

import { z } from 'zod';
import { generateEntityCrudCode, type GenerateEntityCrudCodeInput } from '@/ai/flows/generate-entity-crud-code';
import { getSession } from './session';

const CodegenSchema = z.object({
  entityName: z.string().min(1, 'Entity name is required'),
  entityFields: z.string().min(1, 'Entity fields are required'),
});

export type CodegenState = {
  uiCode?: string;
  apiHandlerCode?: string;
  apiDocumentation?: string;
  error?: string;
};

export async function generateCodeAction(prevState: CodegenState, formData: FormData): Promise<CodegenState> {
  const session = await getSession();
  if (session?.role !== 'admin') {
    return { error: 'You are not authorized to perform this action.' };
  }

  const validatedFields = CodegenSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return { error: validatedFields.error.flatten().fieldErrors.entityName?.[0] || validatedFields.error.flatten().fieldErrors.entityFields?.[0] || 'Invalid input.' };
  }

  try {
    const input: GenerateEntityCrudCodeInput = validatedFields.data;
    const result = await generateEntityCrudCode(input);
    return result;
  } catch (e) {
    console.error(e);
    return { error: 'An unexpected error occurred while generating code.' };
  }
}
