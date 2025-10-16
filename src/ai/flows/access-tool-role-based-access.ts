'use server';

/**
 * @fileOverview Determines user roles and accessible features based on email.
 *
 * - `determineUserAccess` - A function that determines user roles and accessible features.
 * - `UserAccessInput` - The input type for the determineUserAccess function (email).
 * - `UserAccessOutput` - The return type for the determineUserAccess function (role and features).
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const UserAccessInputSchema = z.object({
  email: z.string().describe('The user email address.'),
});
export type UserAccessInput = z.infer<typeof UserAccessInputSchema>;

const UserAccessOutputSchema = z.object({
  role: z.string().describe('The user role (Admin, Doctor, Management).'),
  features: z
    .array(z.string())
    .describe('The list of features accessible to the user.'),
});
export type UserAccessOutput = z.infer<typeof UserAccessOutputSchema>;

export async function determineUserAccess(
  input: UserAccessInput
): Promise<UserAccessOutput> {
  return determineUserAccessFlow(input);
}

const prompt = ai.definePrompt({
  name: 'determineUserAccessPrompt',
  input: {schema: UserAccessInputSchema},
  output: {schema: UserAccessOutputSchema},
  prompt: `You are an access control system. Given a user's email, determine their role and what features they should have access to.

The possible roles are Admin, Doctor, and Management.

- If the email is 'admin@carevision.com', the role is Admin.
- If the email is 'management@carevision.com' or 'mgr@carevision.com', the role is Management.
- For any other email, the role is Doctor.

Email: {{{email}}}

Return a JSON object that include their role and a list of features.

For Admin, features are: ["User Management", "Role Assignment", "System Configuration"].
For Doctor, features are: ["Patient Records", "Appointment Scheduling", "Medical Diagnosis"].
For Management, features are: ["Reporting", "Financial Overview", "Resource Allocation"].

Output a JSON object with role and features fields.`,
});

const determineUserAccessFlow = ai.defineFlow(
  {
    name: 'determineUserAccessFlow',
    inputSchema: UserAccessInputSchema,
    outputSchema: UserAccessOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
