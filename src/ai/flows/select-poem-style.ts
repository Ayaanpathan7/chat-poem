'use server';

/**
 * @fileOverview Allows users to select a specific style or theme for the generated poem.
 *
 * - selectPoemStyle - A function that handles the poem style selection.
 * - SelectPoemStyleInput - The input type for the selectPoemStyle function.
 * - SelectPoemStyleOutput - The return type for the selectPoemStyle function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SelectPoemStyleInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo to inspire the poem, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected description
    ),
  poemStyle: z
    .string()
    .describe('The style of poem to generate, e.g., haiku, sonnet, free verse.'),
  previousPoem: z.string().optional().describe('The previously generated poem, if any.'),
});
export type SelectPoemStyleInput = z.infer<typeof SelectPoemStyleInputSchema>;

const SelectPoemStyleOutputSchema = z.object({
  poem: z.string().describe('The generated poem in the specified style.'),
});
export type SelectPoemStyleOutput = z.infer<typeof SelectPoemStyleOutputSchema>;

export async function selectPoemStyle(input: SelectPoemStyleInput): Promise<SelectPoemStyleOutput> {
  return selectPoemStyleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'selectPoemStylePrompt',
  input: {schema: SelectPoemStyleInputSchema},
  output: {schema: SelectPoemStyleOutputSchema},
  prompt: `You are a creative AI that generates poems based on images and user-specified styles.

  Based on the image provided and the desired poem style, create a poem.
  The poem should reflect the content and emotions evoked by the image, while adhering to the structure and conventions of the specified style.

  Desired Poem Style: {{{poemStyle}}}

  Image: {{media url=photoDataUri}}

  {{#if previousPoem}}
  Previous Poem: {{{previousPoem}}}
  Use the previous poem as inspiration to continue the poem in the same style.
  {{/if}}
  `,
});

const selectPoemStyleFlow = ai.defineFlow(
  {
    name: 'selectPoemStyleFlow',
    inputSchema: SelectPoemStyleInputSchema,
    outputSchema: SelectPoemStyleOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
