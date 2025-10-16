"use server";

import { determineUserAccess as determineUserAccessFlow, UserAccessOutput } from '@/ai/flows/access-tool-role-based-access';

export async function determineUserAccess(email: string): Promise<UserAccessOutput> {
  const result = await determineUserAccessFlow({ email });
  return result;
}
