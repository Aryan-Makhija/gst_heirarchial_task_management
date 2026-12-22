# GST-Enabled Hierarchical Task Management System

A full-stack, multi-user company task management application built with **Next.js, PostgreSQL, and Drizzle ORM**. The application uses GSTIN verification during company onboarding and provides company-based employee management with role-based access.

## Features

### 1. User Authentication
- User registration and login.
- Secure session-based authentication.
- HTTP-only cookies for session management.
- Password-protected user accounts.
- Logout functionality.
- Persistent login sessions.
- Returning users can access their existing company dashboard.

### 2. GSTIN Verification
- GSTIN check before submission: the number is validated for correct length, format, and check digit, so typing mistakes and random text are rejected.
- Live CAPTCHA from the public GST portal, shown in the form and filled in by the user.
- Taxpayer lookup: the user's GSTIN and CAPTCHA are sent to the GST portal through the application's backend.
- Full taxpayer details and goods and services details shown on screen for review.
- A short verification record saved in the database (see [GST Verification](#gst-verification-how-it-works)).
- Verification-based company onboarding.

### 3. Company Management
- Register a company using verified GST information.
- Associate users with companies through company memberships.
- Maintain company-specific user access.
- Support multiple company memberships.
- Company dashboard and onboarding flow.

### 4. Employee Management
- Generate employee invitation links.
- Secure invitation tokens using hashing.
- Set invitation expiration periods.
- Verify invitation links.
- Allow employees to accept invitations.
- Associate employees with the respective company.
- Cancel pending invitations.
- Manage employee membership and roles.

### 5. Role-Based Access Control
- Company-based membership management.
- Role assignment through company memberships.
- Protected company operations.
- Authorization checks for administrative operations.

### 6. Responsive User Interface
- Responsive landing page.
- Login and registration pages.
- GST verification interface.
- Company dashboard.
- Employee and invitation management interfaces.
- Mobile-friendly navigation.

---

## GST Verification: How It Works

The application looks up taxpayer details from the **public GST search page**. It does not need a paid API key. The user's browser never talks to the GST portal directly; the application's backend does it on the user's behalf.

1. **Start.** The user opens the GST verification page while signed in. A fresh CAPTCHA image appears in the form. A **Refresh** button gives a new one.
2. **Enter details.** The user types the GSTIN and the characters shown in the CAPTCHA. The CAPTCHA is always solved by the person; the application never reads or solves it.
3. **Check the GSTIN.** The GSTIN is checked in the browser first, and again on the server. Anything that is not a correctly formed GSTIN is rejected before any lookup happens.
4. **Look up.** The backend sends the GSTIN and CAPTCHA to the GST portal and receives the taxpayer details and the goods and services details.
5. **Review.** The user sees **all** the returned details on screen.
6. **Save a summary.** Only a small set of basic details is saved to the database:
   - GSTIN
   - Legal name and trade name
   - Registration date
   - GST registration status
   - Constitution of business
   - Principal place of business (address, state, pincode)
7. **Continue.** The user moves on to company registration using the verified information.

### What is and isn't stored

| Item | Where it goes |
|---|---|
| Full taxpayer and goods and services details | Shown on the page only. Not saved. Gone when the page is reloaded or closed. |
| Basic verification summary | Saved in the `gst_verifications` table, linked to the user who verified it. |
| CAPTCHA image | Shown in the form only. Never saved as a file. |
| Temporary GST portal session | Kept on the server only while the user is verifying, then discarded. |

### Notes

- This feature uses the public GST portal and is **not an official GST API**. If the portal changes its pages or rules, this feature may need updating.
- It is built for personal and learning use at low volume. Check the GST portal's terms of use before using it in production.
- For large-scale or commercial use, an official GST Suvidha Provider (GSP) API is the recommended route.
- Requests are rate-limited per user to avoid overloading the portal.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack application framework |
| React | Frontend UI |
| JavaScript | Application programming language |
| Tailwind CSS | UI styling |
| PostgreSQL | Relational database |
| Neon | Serverless PostgreSQL hosting |
| Drizzle ORM | Database queries and schema management |
| Zod | Data validation |
| Axios, tough-cookie, axios-cookiejar-support | Server-side requests to the GST portal |
| Node.js | JavaScript runtime |

---

## Project Structure

The application uses the Next.js App Router with a `src` directory.

```text
project/
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   ├── companies/
│   │   │   ├── gst/
│   │   │   └── ...
│   │   │
│   │   ├── (protected)/
│   │   │   └── dashboard/
│   │   │
│   │   ├── employees/
│   │   │   └── invitation/
│   │   │
│   │   ├── gst-verification/
│   │   ├── login/
│   │   ├── signup/
│   │   ├── page.js
│   │   └── layout.js
│   │
│   ├── components/
│   │   └── company/
│   │
│   ├── db/
│   │   └── schema.js
│   │
│   └── lib/
│       ├── auth.js
│       └── gst/
│
├── drizzle.config.js
├── package.json
└── .env.local
```

*The structure above is representative; additional files and routes may exist in the project.*

---

## Application Workflow

### Company Owner Registration

1. A new user visits the application.
2. The user creates an account.
3. The application establishes an authenticated session.
4. The user proceeds to GSTIN verification.
5. The application shows a CAPTCHA from the GST portal.
6. The user enters the GSTIN and types the CAPTCHA.
7. The backend checks the GSTIN and retrieves the taxpayer information.
8. The user reviews the taxpayer details, and a short verification record is saved.
9. The company is registered using the verified information.
10. A company membership is created for the owner.
11. The user is redirected to the company dashboard.

### Returning User Login

1. The user logs in using their credentials.
2. The backend validates the credentials.
3. An authenticated session is established.
4. The application checks the user's company membership.
5. Existing company members are redirected to their dashboard.
6. Users without a company membership continue through company onboarding.

### Employee Invitation

1. A company administrator generates an employee invitation.
2. The application creates a secure invitation token.
3. The invitation link is shared with the employee.
4. The employee opens the invitation link.
5. The application verifies the invitation.
6. The employee signs up or logs in.
7. The invitation is accepted after authentication and email verification.
8. A company membership is created for the employee.
9. The invitation status is updated to accepted.

---

## Getting Started

### Prerequisites

Install the following before running the application:

- Node.js
- npm
- A Neon PostgreSQL account

No GST API key is needed, because GST verification uses the public GST portal.

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
```

Navigate to the project directory:

```bash
cd <PROJECT_DIRECTORY>
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root.

Add the required environment variables:

```env
# Database
DATABASE_URL=your_neon_postgresql_connection_string

# Authentication
# Add any authentication-related configuration
# required by your implementation.

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Important:** Use the exact environment variable names expected by your implementation. Do not commit `.env.local` or expose private credentials.

### 4. Configure the Database

Generate and apply database migrations using Drizzle Kit:

```bash
npx drizzle-kit generate
npx drizzle-kit migrate
```

Ensure your Neon database is configured correctly and the required tables and PostgreSQL enums have been created.

### 5. Run the Development Server

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

---

## Database

The application uses PostgreSQL hosted on Neon and Drizzle ORM for database operations.

The database schema includes entities for:

- Users
- Sessions
- Companies
- Company memberships
- GST verifications
- Employee invitations

The schema is maintained using Drizzle ORM.

---

## Security Considerations

- Passwords should be stored as secure hashes, never as plain text.
- Session tokens are stored as hashes in the database.
- Authentication uses HTTP-only cookies.
- Invitation tokens are stored securely using hashing.
- Invitation links have an expiration period.
- Company operations require appropriate membership authorization.
- Sensitive credentials are maintained in environment variables.
- User access is scoped to the relevant company membership.
- GST verification requires a signed-in user, and the GSTIN is validated on both the browser and the server.
- The CAPTCHA is always entered by the user and is never solved automatically.
- Only a short summary of the GST details is stored; the full portal response is never saved.
- GST lookup requests are rate-limited per user.

---

## Future Enhancements

Potential improvements include:

- Complete hierarchical task assignment and delegation.
- Task priority, deadlines, and progress tracking.
- Notifications for assignments and status changes.
- Employee activity and performance reports.
- Advanced company administration.
- Email-based invitation delivery.
- Audit logs and detailed activity history.
- Switching GST lookup to an official GSP API for production-scale use.

---

## Deployment

The application can be deployed using a Next.js-compatible hosting platform.

Recommended deployment components:

- **Application:** A platform that runs a long-lived Node.js server (for example a VPS, Docker, or similar). 
- **Database:** Neon PostgreSQL.
- **Environment variables:** Configure production credentials through the hosting platform's environment settings.

**Note on serverless hosting:** the GST verification step keeps a short-lived session in the server's memory while the user completes the CAPTCHA. On serverless platforms such as Vercel, requests may be handled by different instances, which can break this step. If you deploy there, the temporary session storage needs to be moved to a shared store.

Before deployment, ensure that database migrations have been applied and that GST verification has been tested in the intended environment.

---

## License

This project was developed as an individual full-stack application assignment.
