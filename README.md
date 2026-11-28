# SkillChain — Student Credential & Internship Verification Platform

**Tagline:** Verify Skills. Trust Credentials. Build Careers.

SkillChain is a web-application project concept for managing student profiles, skills, internships, and digital credentials. It is designed to connect students, authorized credential issuers, and recruiters through a structured verification workflow.

> **Implementation status:** The repository documentation describes a staged application foundation. Blockchain issuance, on-chain verification, QR verification, and AI skill matching must not be treated as working features unless their integrations are implemented and tested. Never use fabricated transaction IDs or verification results.

## Problem statement

Students often maintain skills, certificates, internships, and project records across separate platforms. Recruiters and organizations may find it difficult to validate those records consistently.

SkillChain aims to organize this information and provide a foundation for trusted credential verification.

## Intended user roles

- **Students:** Maintain profiles, education, skills, projects, internships, and credentials.
- **Issuers:** Authorized colleges, universities, companies, and training providers that may issue or validate credentials.
- **Recruiters:** Review candidate profiles and check credential status.
- **Administrators:** Manage platform users, organizations, and verification workflows.

## Planned application capabilities

- Student profile and portfolio information
- Skills, education, projects, and internship records
- Credential metadata and status tracking
- Role-specific dashboards
- Public credential lookup interface
- Organization and issuer management
- Future QR-based verification
- Future blockchain-backed credential integrity
- Future AI-assisted skill and job-description matching

These are project goals and documented scope. Check the running application and integrations before describing individual capabilities as complete.

## Technology stack

Confirmed from the repository's package configuration:

- React 19
- TypeScript
- Vite
- TanStack Start and TanStack Router
- Supabase JavaScript client
- Tailwind CSS
- Radix UI components
- Lucide React
- Recharts
- Ethers.js
- QRCode library

The presence of a library in `package.json` confirms it is a project dependency; it does not by itself prove that the corresponding feature is fully integrated.

## Getting started

### Prerequisites

- Node.js
- npm

### Install and run

```bash
git clone https://github.com/aruthra03v30/skillchain-verify-hub.git
cd skillchain-verify-hub
npm install
npm run dev
```

Vite will display the local development URL in the terminal.

### Available scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run build:dev` | Create a development-mode build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
| `npm run format` | Format files with Prettier |

## Security and responsible implementation

- Keep Supabase credentials and other secrets in environment variables.
- Never put private keys or seed phrases in frontend code or Git.
- Apply and test database access policies before storing real student information.
- Restrict student, issuer, recruiter, and administrator actions according to authorization.
- Do not expose private student records through public profile or verification pages.
- Display a blockchain verification status only after checking a real transaction and the corresponding on-chain data.
- Label sample records clearly as demo data.

## Suggested development phases

1. Complete and test authentication and role-based access.
2. Implement and secure the student, issuer, recruiter, and administrator workflows.
3. Add credential hashing and document-integrity checks.
4. Implement smart-contract issuance and on-chain verification.
5. Add QR-code generation and verification.
6. Develop AI-assisted job-description and skill matching.
7. Add audit logs, credential expiry, revocation, and privacy controls.

## Author

**Aruthra V. S**  
MCA Student

## Project editor

This project is connected to Lovable: [Open SkillChain in Lovable](https://lovable.dev/projects/f09d7b65-ff6d-49d0-8998-d2ec0641dcdf).

---

*Documentation is based on the repository's existing project description and package configuration. Update the implementation-status section as features are completed and tested.*
