'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating polite and professional approval messages.
 *
 * The flow takes the approver's role and the thesis title as input and returns a generated approval message.
 * - generateApprovalMessage - A function that generates an approval message.
 * - GenerateApprovalMessageInput - The input type for the generateApprovalMessage function.
 * - GenerateApprovalMessageOutput - The return type for the generateApprovalMessage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateApprovalMessageInputSchema = z.object({
  approverRole: z
    .string()
    .describe("The role of the approver (e.g., 'Guide', 'Registrar', 'VC')."),
  thesisTitle: z.string().describe('The title of the thesis being approved.'),
});

export type GenerateApprovalMessageInput = z.infer<
  typeof GenerateApprovalMessageInputSchema
>;

const GenerateApprovalMessageOutputSchema = z.object({
  approvalMessage: z
    .string()
    .describe('A polite and professional approval message.'),
});

export type GenerateApprovalMessageOutput = z.infer<
  typeof GenerateApprovalMessageOutputSchema
>;

export async function generateApprovalMessage(
  input: GenerateApprovalMessageInput
): Promise<GenerateApprovalMessageOutput> {
  return generateApprovalMessageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateApprovalMessagePrompt',
  input: {schema: GenerateApprovalMessageInputSchema},
  output: {schema: GenerateApprovalMessageOutputSchema},
  prompt: `You are an AI assistant tasked with generating polite and professional approval messages for thesis submissions.

  Generate an approval message from the perspective of a {{approverRole}} for a thesis titled "{{thesisTitle}}". Ensure the message is courteous and conveys a sense of support for the scholar's work.
  The message should be no more than 3 sentences.
  `,
});

const generateApprovalMessageFlow = ai.defineFlow(
  {
    name: 'generateApprovalMessageFlow',
    inputSchema: GenerateApprovalMessageInputSchema,
    outputSchema: GenerateApprovalMessageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
