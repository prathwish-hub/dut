# **App Name**: Davangere University Thesis Tracker (DU-TTES)

## Core Features:

- Role-Based Dashboards: Provide tailored dashboards for scholars, guides, registrars (RE), and vice-chancellors (VC), with Firebase Auth (RBAC) to restrict role access.
- Thesis Submission & Management: Allow scholars to upload thesis PDF, title, abstract, and department, saving data in Firestore (`theses` collection) and files in Firebase Storage, with status auto-updated.
- Plagiarism Detection (Drillbit Integration): Trigger a Cloud Function upon thesis upload to send the file to Drillbit API, retrieve the similarity score and report link, and save them in Firestore for display in relevant dashboards.
- Approval Workflow: Implement a sequential approval process (Guide → Registrar → VC) with inline actions (Approve, Reject with reason, Email Scholar) that update `activityLogs` in Firestore, and automatically send rejections back to the previous role.
- Examiner Assignment: Enable the Registrar and VC to assign internal and external examiners, storing examiner info inside each thesis document and displaying the examiner list, assignment date, and consent status.
- Analytics & Reporting: Use Recharts.js to display department-wise thesis counts, approval funnel, milestone completion %, plagiarism average by department, and examiner workload in interactive bar charts, with footer stats including NAAC grade highlights, research progress index, and department ranking.
- Milestones & Activity Logs: Track progress stages (Proposal submitted, Synopsis approved, Final submission, Viva scheduled) and transitions in `activity_logs` with timestamp and user info.
- Email Notifications: Send automated emails for thesis submission, approval/rejection, examiner assignment, and VC final approval using Firebase Cloud Functions, including editable templates with dynamic placeholders.
- AI Assistance: Use Gemini AI / Genkit for automated feedback summaries for guides, polite rejection/approval message generation, and weekly research insights for Registrar & VC dashboards.

## Style Guidelines:

- Sidebar (role-based nav) + Main content area; responsive grid cards; footer with interactive analytics
- Font: “Inter” for modern academic readability
- DU Blue `#0D3B66`, Gold `#FFD700`, Soft White `#F9FAFB`
- Material Icons + Lucide React
- Framer Motion fade-in, hover elevation
- Next.js + TypeScript + Tailwind CSS
- Recharts.js (interactive bar, pie, and funnel)