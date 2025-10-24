'use server';

/**
 * @fileOverview Generates a weekly summary of key research insights from the latest thesis submissions.
 *
 * - generateWeeklyResearchInsights - A function that generates the weekly research insights summary.
 * - GenerateWeeklyResearchInsightsInput - The input type for the generateWeeklyResearchInsights function.
 * - GenerateWeeklyResearchInsightsOutput - The return type for the generateWeeklyResearchInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateWeeklyResearchInsightsInputSchema = z.object({
  thesisData: z
    .string()
    .describe(
      'A string representing the thesis data (e.g., JSON array of thesis objects) for the week.'
    ),
});
export type GenerateWeeklyResearchInsightsInput = z.infer<
  typeof GenerateWeeklyResearchInsightsInputSchema
>;

const GenerateWeeklyResearchInsightsOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'A summary of key research insights derived from the latest thesis submissions.'
    ),
});
export type GenerateWeeklyResearchInsightsOutput = z.infer<
  typeof GenerateWeeklyResearchInsightsOutputSchema
>;

export async function generateWeeklyResearchInsights(
  input: GenerateWeeklyResearchInsightsInput
): Promise<GenerateWeeklyResearchInsightsOutput> {
  return generateWeeklyResearchInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateWeeklyResearchInsightsPrompt',
  input: {schema: GenerateWeeklyResearchInsightsInputSchema},
  output: {schema: GenerateWeeklyResearchInsightsOutputSchema},
  prompt: `You are an AI assistant tasked with summarizing research insights from thesis submissions.
  Given the following data of thesis submissions for the week, generate a concise summary of the key research insights, trends, and potential areas of focus.  Consider department-wise thesis counts, plagiarism averages, and milestone completion percentages.

Thesis Data: {{{thesisData}}}`,
});

const generateWeeklyResearchInsightsFlow = ai.defineFlow(
  {
    name: 'generateWeeklyResearchInsightsFlow',
    inputSchema: GenerateWeeklyResearchInsightsInputSchema,
    outputSchema: GenerateWeeklyResearchInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
