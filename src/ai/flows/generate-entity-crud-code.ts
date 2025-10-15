'use server';

/**
 * @fileOverview A code generation AI agent for generating Next.js UI and API handler code.
 *
 * - generateEntityCrudCode - A function that handles the code generation process.
 * - GenerateEntityCrudCodeInput - The input type for the generateEntityCrudCode function.
 * - GenerateEntityCrudCodeOutput - The return type for the generateEntityCrudCode function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateEntityCrudCodeInputSchema = z.object({
  entityName: z.string().describe('The name of the entity (e.g., Task, Note, Product).'),
  entityFields: z.string().describe('A JSON string representing the fields of the entity, including their types and descriptions.'),
  authModel: z.string().optional().describe('A JSON string representing the authentication and authorization model.'),
  primaryColor: z.string().optional().describe('Primary color for the UI.'),
  backgroundColor: z.string().optional().describe('Background color for the UI.'),
  accentColor: z.string().optional().describe('Accent color for the UI.'),
  fontFamily: z.string().optional().describe('Font family for the UI.'),
  iconStyle: z.string().optional().describe('Icon style for the UI.'),
});
export type GenerateEntityCrudCodeInput = z.infer<typeof GenerateEntityCrudCodeInputSchema>;

const GenerateEntityCrudCodeOutputSchema = z.object({
  uiCode: z.string().describe('The generated Next.js UI code for performing CRUD operations on the entity.'),
  apiHandlerCode: z.string().describe('The generated Next.js API handler code for performing CRUD operations on the entity, including authentication and role-based access control.'),
  apiDocumentation: z.string().describe('The API documentation for the generated API endpoints.'),
});
export type GenerateEntityCrudCodeOutput = z.infer<typeof GenerateEntityCrudCodeOutputSchema>;

export async function generateEntityCrudCode(
  input: GenerateEntityCrudCodeInput
): Promise<GenerateEntityCrudCodeOutput> {
  return generateEntityCrudCodeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateEntityCrudCodePrompt',
  input: {schema: GenerateEntityCrudCodeInputSchema},
  output: {schema: GenerateEntityCrudCodeOutputSchema},
  prompt: `You are an expert full-stack developer specializing in Next.js and API development. You will generate Next.js UI code and API handler code for performing CRUD operations on a specified entity, while also ensuring secure authentication and authorization.

  Instructions:
  1.  Understand the Entity: The entity is named "{{{entityName}}}". Its fields are described in JSON format:
      {{{entityFields}}}
  2.  Authentication and Authorization Model (if provided):
      {{{authModel}}}
      If not provided, implement basic JWT authentication and role-based access control (admin vs. user).
  3.  UI Generation: Create Next.js UI components for:
      -   Displaying a list of entities.
      -   Creating new entities.
      -   Viewing details of an entity.
      -   Updating existing entities.
      -   Deleting entities.
  4.  API Handler Generation: Create Next.js API routes for:
      -   Creating a new entity (POST).
      -   Reading an entity (GET).
      -   Updating an entity (PUT).
      -   Deleting an entity (DELETE).
      Implement API versioning, error handling, and validation.
  5.  Security: Enforce JWT authentication for all API routes. Implement role-based access control to restrict access to certain routes based on user roles (e.g., admin).
  6.  API Documentation: Provide API documentation in a suitable format (e.g., Swagger/OpenAPI).
  7.  Styling (if styles are provided):
      -   Primary color: {{{primaryColor}}}
      -   Background color: {{{backgroundColor}}}
      -   Accent color: {{{accentColor}}}
      -   Font family: {{{fontFamily}}}
      -   Icon style: {{{iconStyle}}}

  Output:
  -   uiCode: The generated Next.js UI code.
  -   apiHandlerCode: The generated Next.js API handler code.
  -   apiDocumentation: The API documentation.

  Ensure code is well-structured, modular, and scalable.

  Here's the generated code:
  UI Code:
  {{uiCode}}

  API Handler Code:
  {{apiHandlerCode}}

 API Documentation:
 {apiDocumentation}
  `,
});

const generateEntityCrudCodeFlow = ai.defineFlow(
  {
    name: 'generateEntityCrudCodeFlow',
    inputSchema: GenerateEntityCrudCodeInputSchema,
    outputSchema: GenerateEntityCrudCodeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
