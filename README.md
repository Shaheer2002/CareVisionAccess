# Care Vision Access - Technical README

## 1. Overview

**Care Vision Access** is a modern, role-based web application designed for a healthcare setting. It provides secure and segregated access to patient data and administrative functionalities for different user roles within the organization. The application is built on a robust tech stack, leveraging Next.js for the frontend, Firebase for backend services (Authentication, Firestore, Storage), and Genkit for AI-powered role determination.

The core premise is to ensure that users can only access the data and tools relevant to their specific role, creating a secure and efficient workflow.

---

## 2. Tech Stack & Architecture

-   **Framework**: [Next.js](https://nextjs.org/) (with App Router)
-   **UI**: [React](https://react.dev/), [ShadCN UI](https://ui.shadcn.com/), [Tailwind CSS](https://tailwindcss.com/)
-   **Backend-as-a-Service (BaaS)**: [Firebase](https://firebase.google.com/)
    -   **Authentication**: Secure email/password login.
    -   **Database**: [Firestore](https://firebase.google.com/docs/firestore) for storing user and patient data.
    -   **File Storage**: [Firebase Storage](https://firebase.google.com/docs/storage) for patient medical reports.
-   **Generative AI**: [Genkit (Google AI)](https://firebase.google.com/docs/genkit) for dynamic role assignment.
-   **Styling**: Tailwind CSS with CSS-in-JS.
-   **Form Management**: [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/) for validation.

### Architecture Diagram

```
[User] -> [Next.js Frontend] -> [Firebase Auth]
                                      |
                               (Successful Login)
                                      |
                                      v
                        [Genkit AI Flow: determineUserAccess]
                                      |
                                (Returns Role)
                                      |
                                      v
      [Redirects to] -> /admin | /management | /doctor
                            |         |           |
                            v         v           v
                          [Firestore & Firebase Storage]
```

---

## 3. Roles & Functionalities

The application defines three distinct user roles, each with a specific set of permissions and a dedicated dashboard.

### 3.1. Admin

-   **Role Email:** `admin@carevision.com`
-   **Dashboard:** `/admin`
-   **Functionalities:**
    -   **User Management (Conceptual):** The Admin dashboard is designed to manage system users. It currently contains a UI form for adding new doctors. *Note: This form is a placeholder and is not yet connected to the database.*
    -   **High-Level Access:** This role is intended for system administrators who manage user accounts and system configurations.

### 3.2. Management

-   **Role Emails:** `management@carevision.com`, `mgr@carevision.com`
-   **Dashboard:** `/management`
-   **Functionalities:**
    -   **Add New Patients:** Can add new patient records to the Firestore database. This includes name, age, gender, contact, and address.
    -   **Upload Patient Reports:** Can upload medical reports (e.g., PDFs, images) for any patient. The system links the uploaded file to the patient's record.
    -   **View Patient Records:** Can view a complete list of all patients in a searchable table, providing a comprehensive overview of the patient database.

### 3.3. Doctor

-   **Role Email:** Any email address not assigned to Admin or Management.
-   **Dashboard:** `/doctor`
-   **Functionalities:**
    -   **Search Patients:** Can search for specific patients by name or contact number. The dashboard displays a real-time list of matching patients from Firestore.
    -   **View Patient Details:** Can click on a patient to navigate to a detailed view, showing their personal information.
    -   **Access Reports:** Can view and download all medical reports that have been uploaded for a patient by the Management team.

---

## 4. AI Integration: The Access Tool

A key feature of this application is the "Access Tool," an AI-powered flow built with **Genkit**.

-   **Flow File:** `src/ai/flows/access-tool-role-based-access.ts`
-   **Purpose:** To dynamically determine a user's role and feature set based on their email address upon login.
-   **Workflow:**
    1.  After a user successfully authenticates, the frontend calls the `determineUserAccess` server action.
    2.  This action invokes the `determineUserAccessFlow` Genkit flow, passing the user's email.
    3.  The flow uses a Gemini model with a structured prompt to analyze the email and return a JSON object containing the `role` (e.g., "Admin") and a list of `features` (e.g., ["User Management"]).
    4.  The frontend uses this role to redirect the user to the appropriate dashboard.

This AI-driven approach makes the access control logic flexible and easy to modify without changing the application's core code. To change role assignments, one only needs to update the prompt in the Genkit flow.

---

## 5. Firebase Structure

### 5.1. Firestore

-   **`patients/{patientId}`**: A collection to store individual patient documents.
    -   **Fields:** `name`, `age`, `gender`, `contact`, `address`.
    -   **Sub-collection/Array:** Each patient document contains a `reports` array, where each object has a `name`, `uploadedAt` timestamp, and the `url` of the report stored in Firebase Storage.
-   **`users/{userId}`**: Stores basic user profile information.
-   **`roles_admin/{userId}`**: A collection used for existence-based role checks in security rules to grant admin privileges.

### 5.2. Firebase Storage

-   **Path:** `reports/{patientId}/`
-   **Usage:** All patient medical reports are uploaded to this directory. Each patient has a folder named with their unique ID to keep files organized.

---

## 6. Getting Started

### Prerequisites

-   Node.js and npm installed.
-   A Firebase project with **Authentication**, **Firestore**, and **Storage** enabled.

### Setup Instructions

1.  **Clone the Repository:**
    ```bash
    git clone <repository-url>
    cd <repository-name>
    ```

2.  **Install Dependencies:**
    ```bash
    npm install
    ```

3.  **Configure Firebase:**
    -   Open `src/firebase/config.ts`.
    -   Replace the placeholder `firebaseConfig` object with your own project's Firebase configuration keys.

4.  **Configure Environment Variables:**
    -   Create a `.env` file in the root of the project.
    -   Add your Google AI (Gemini) API key for Genkit to work:
        ```
        GEMINI_API_KEY=your_gemini_api_key_here
        ```

5.  **Run the Development Server:**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:9002`.

6.  **Start the Genkit Dev Server:**
    In a separate terminal, run the Genkit server to enable the AI flow.
    ```bash
    npm run genkit:watch
    ```

The application is now running and ready for use.
