'use server';

/**
 * @fileOverview Generates a concise feedback summary for a thesis document.
 *
 * - generateFeedbackSummary - A function that generates the feedback summary.
 * - GenerateFeedbackSummaryInput - The input type for the generateFeedbackSummary function.
 * - GenerateFeedbackSummaryOutput - The return type for the generateFeedbackSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateFeedbackSummaryInputSchema = z.object({
  thesisText: z.string().describe('The full text content of the thesis document.'),
});
export type GenerateFeedbackSummaryInput = z.infer<typeof GenerateFeedbackSummaryInputSchema>;

const GenerateFeedbackSummaryOutputSchema = z.object({
  summary: z.string().describe('A concise summary of feedback points for the thesis.'),
});
export type GenerateFeedbackSummaryOutput = z.infer<typeof GenerateFeedbackSummaryOutputSchema>;

export async function generateFeedbackSummary(input: GenerateFeedbackSummaryInput): Promise<GenerateFeedbackSummaryOutput> {
  return generateFeedbackSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFeedbackSummaryPrompt',
  input: {schema: GenerateFeedbackSummaryInputSchema},
  output: {schema: GenerateFeedbackSummaryOutputSchema},
  prompt: `You are an expert thesis reviewer. Please provide a concise summary of the key feedback points for the following thesis document:\n\n{{{thesisText}}}`,
});

const generateFeedbackSummaryFlow = ai.defineFlow(
  {
    name: 'generateFeedbackSummaryFlow',
    inputSchema: GenerateFeedbackSummaryInputSchema,
    outputSchema: GenerateFeedbackSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
