'use server';

/**
 * @fileOverview Generates a polite rejection message for thesis rejections.
 *
 * - generatePoliteRejectionMessage - A function that generates a polite rejection message.
 * - GeneratePoliteRejectionMessageInput - The input type for the generatePoliteRejectionMessage function.
 * - GeneratePoliteRejectionMessageOutput - The return type for the generatePoliteRejectionMessage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePoliteRejectionMessageInputSchema = z.object({
  reason: z.string().describe('The reason for the rejection.'),
  thesisTitle: z.string().describe('The title of the thesis being rejected.'),
  role: z
    .string()
    .describe(
      'The role of the user rejecting the thesis (e.g., Guide, Registrar, VC).' + 'Must be one of Guide, Registrar, or VC.'
    ),
});
export type GeneratePoliteRejectionMessageInput = z.infer<typeof GeneratePoliteRejectionMessageInputSchema>;

const GeneratePoliteRejectionMessageOutputSchema = z.object({
  message: z.string().describe('The polite rejection message.'),
});
export type GeneratePoliteRejectionMessageOutput = z.infer<typeof GeneratePoliteRejectionMessageOutputSchema>;

export async function generatePoliteRejectionMessage(
  input: GeneratePoliteRejectionMessageInput
): Promise<GeneratePoliteRejectionMessageOutput> {
  return generatePoliteRejectionMessageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePoliteRejectionMessagePrompt',
  input: {schema: GeneratePoliteRejectionMessageInputSchema},
  output: {schema: GeneratePoliteRejectionMessageOutputSchema},
  prompt: `You are an AI assistant helping to draft polite and professional rejection messages for thesis submissions.

  Given the following information, generate a rejection message that is constructive and encouraging.

  Reason for rejection: {{{reason}}}
  Thesis Title: {{{thesisTitle}}}
  Rejecting Role: {{{role}}}

  The message should:
  - Clearly state that the thesis has been rejected.
  - Briefly explain the reason for the rejection.
  - Maintain a polite and professional tone.
  - Offer encouragement for future submissions or revisions.
  - Be no more than 150 words.
  `,
});

const generatePoliteRejectionMessageFlow = ai.defineFlow(
  {
    name: 'generatePoliteRejectionMessageFlow',
    inputSchema: GeneratePoliteRejectionMessageInputSchema,
    outputSchema: GeneratePoliteRejectionMessageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
