"use server";

import { determineUserAccess as determineUserAccessFlow, UserAccessOutput } from '@/ai/flows/access-tool-role-based-access';
import { v4 as uuidv4 } from 'uuid';

export async function determineUserAccess(email: string): Promise<UserAccessOutput> {
  const result = await determineUserAccessFlow({ email });
  return result;
}

export async function getReportUploadPath(patientId: string, fileName: string): Promise<string> {
    const reportId = uuidv4();
    const fileExtension = fileName.split('.').pop();
    return `reports/${patientId}/${reportId}.${fileExtension}`;
}
