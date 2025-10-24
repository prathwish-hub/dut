// This file is empty but serves as a placeholder for server actions.
// In a real application, you would define your server-side logic here.
'use server';

import { generateApprovalMessage } from "@/ai/flows/generate-approval-message";
import { generatePoliteRejectionMessage } from "@/ai/flows/generate-polite-rejection-message";

export async function getAIPoliteRejection(reason: string, thesisTitle: string, role: string) {
  try {
    const result = await generatePoliteRejectionMessage({ reason, thesisTitle, role });
    return { success: true, message: result.message };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'Failed to generate AI message.' };
  }
}

export async function getAIApprovalMessage(thesisTitle: string, approverRole: string) {
    try {
      const result = await generateApprovalMessage({ thesisTitle, approverRole });
      return { success: true, message: result.approvalMessage };
    } catch (error) {
      console.error(error);
      return { success: false, message: 'Failed to generate AI message.' };
    }
  }
