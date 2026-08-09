# SkillChain Connect

Build the foundation of a production-quality web application called **SkillChain — AI-Powered Blockchain Student Credential & Internship Verification Platform**.



## PROJECT PURPOSE



SkillChain is a student credential verification platform designed to help students maintain verified skills, internships, projects, and certificates while allowing authorized organizations to issue credentials and recruiters to verify them.



The platform will eventually use:



* Blockchain for tamper-evident credential verification

* SHA-256 hashing for document integrity

* QR codes for instant verification

* AI for job-description and verified-skill matching

* Role-based access for Students, Issuers, Recruiters, and Admins



IMPORTANT: In this first phase, build the complete application foundation and UI architecture. Do NOT create fake blockchain functionality or pretend that blockchain transactions are working. Blockchain integration will be added in a later phase.



---



# 1. TECHNOLOGY STACK



Use a modern, maintainable stack suitable for an MCA academic project:



* React

* TypeScript

* Vite

* Tailwind CSS

* shadcn/ui components

* Supabase for authentication and database

* Responsive design for desktop, tablet, and mobile



Use clean component-based architecture.



Keep the code modular so blockchain, AI, QR verification, and additional features can be integrated later without rewriting the application.



---



# 2. BRANDING



Application name:



**SkillChain**



Tagline:



**"Verify Skills. Trust Credentials. Build Careers."**



Create a professional technology/recruitment-oriented visual identity.



Design style:



* Modern

* Clean

* Professional

* Minimal

* Trustworthy

* Suitable for a university/MCA project

* Avoid excessive gradients, animations, or unnecessary decoration



Use cards, tables, badges, charts, clean typography, clear spacing, and accessible UI components.



The application should look like a real SaaS product rather than a basic student project.



---



# 3. USER ROLES



Create four roles:



### STUDENT



Students can:



* Create their professional profile

* Add education

* Add skills

* Add projects

* Add internships

* Add certificates

* View credential verification status

* View their SkillChain profile

* Eventually receive blockchain-backed credentials



### ISSUER



Issuers are authorized organizations such as:



* Colleges

* Universities

* Companies

* Training institutes

* Internship providers



Issuers can eventually:



* Verify students

* Issue credentials

* Verify internships

* Issue skill credentials

* Revoke credentials



For this foundation phase, create the UI and database structure but do not implement blockchain issuance yet.



### RECRUITER



Recruiters can eventually:



* Search students

* View public student profiles

* Verify credentials

* Verify internships

* Scan QR codes

* Compare verified skills with job requirements



Create the recruiter dashboard foundation now.



### ADMIN



Admins can:



* Manage students

* Manage issuers

* Manage recruiters

* Approve/reject organizations

* Monitor credentials

* View platform analytics

* Manage reported credentials



---



# 4. AUTHENTICATION



Implement Supabase authentication.



Create:



* Sign up

* Login

* Logout

* Forgot password

* Password reset

* Protected routes



During registration, allow the user to select:



* Student

* Issuer

* Recruiter



Admin accounts should NOT be publicly selectable. They will be assigned through the database/admin configuration.



After login, redirect users to the correct dashboard based on role.



Do not expose unauthorized pages to other roles.



---



# 5. DATABASE FOUNDATION



Create a clean Supabase database schema.



Create tables/models for:



### profiles



Fields:



* id

* user_id

* full_name

* email

* phone

* profile_photo

* bio

* location

* role

* created_at

* updated_at



### students



Fields:



* id

* profile_id

* student_id

* institution

* degree

* department

* graduation_year

* cgpa

* public_profile_enabled

* created_at

* updated_at



### issuers



Fields:



* id

* profile_id

* organization_name

* organization_type

* organization_description

* website

* organization_email

* verification_status

* created_at

* updated_at



### recruiters



Fields:



* id

* profile_id

* company_name

* designation

* company_email

* created_at

* updated_at



### skills



Fields:



* id

* student_id

* skill_name

* category

* proficiency_level

* verification_status

* source

* created_at

* updated_at



Skill verification status should support:



* Self Declared

* Pending

* Verified

* Rejected



Skill source should support:



* Student

* Certificate

* Internship

* Project

* Assessment

* Issuer



### education



Fields:



* id

* student_id

* institution

* degree

* field_of_study

* start_year

* end_year

* grade

* created_at



### internships



Fields:



* id

* student_id

* issuer_id

* company_name

* role

* description

* start_date

* end_date

* skills_used

* verification_status

* created_at

* updated_at



### projects



Fields:



* id

* student_id

* title

* description

* technologies

* project_url

* github_url

* created_at

* updated_at



### credentials



Create the foundation for future blockchain credentials.



Fields:



* id

* student_id

* issuer_id

* credential_type

* title

* description

* issue_date

* expiry_date

* status

* document_url

* document_hash

* blockchain_transaction_id

* blockchain_network

* wallet_address

* verification_url

* created_at

* updated_at



Credential status:



* Pending

* Valid

* Expired

* Revoked

* Rejected



IMPORTANT:

The blockchain-related fields are placeholders for the next development phase. Do not generate fake blockchain transaction IDs.



### verification_logs



Fields:



* id

* credential_id

* verifier_id

* verification_result

* verification_method

* verified_at



### organizations



If useful, create a separate organization structure or use the issuer table appropriately. Avoid unnecessary duplication.



---



# 6. DATABASE SECURITY



Implement Supabase Row Level Security.



Students should only be able to edit their own:



* Profile

* Education

* Skills

* Projects

* Internships

* Credentials metadata where appropriate



Issuers should only manage credentials they are authorized to issue.



Recruiters should only access:



* Public student profiles

* Public credentials

* Verification results



Admins can manage all appropriate records.



Never expose private student information publicly.



---



# 7. APPLICATION ROUTING



Create routes such as:



Public:



* /

* /about

* /how-it-works

* /verify

* /login

* /register

* /forgot-password



Student:



* /student/dashboard

* /student/profile

* /student/skills

* /student/education

* /student/projects

* /student/internships

* /student/credentials

* /student/verification

* /student/settings



Issuer:



* /issuer/dashboard

* /issuer/profile

* /issuer/students

* /issuer/credentials

* /issuer/internships

* /issuer/verification

* /issuer/settings



Recruiter:



* /recruiter/dashboard

* /recruiter/search

* /recruiter/students

* /recruiter/verify

* /recruiter/job-matching

* /recruiter/settings



Admin:



* /admin/dashboard

* /admin/users

* /admin/students

* /admin/issuers

* /admin/recruiters

* /admin/credentials

* /admin/verification

* /admin/analytics

* /admin/settings



Create protected route handling based on user roles.



---



# 8. LANDING PAGE



Create a polished landing page.



Hero section:



**Verify Skills. Trust Credentials. Build Careers.**



Supporting text:



"SkillChain connects students, verified organizations, and recruiters through trusted digital credentials, internship verification, and evidence-based skill profiles."



Primary CTA:

**Get Started**



Secondary CTA:

**Verify a Credential**



Add sections:



### Why SkillChain?



* Tamper-Evident Credentials

* Verified Skills

* Internship Verification

* Recruiter-Friendly Profiles

* QR-Based Verification

* AI-Powered Skill Matching



### How It Works



Show:



Student → Issuer → Credential → Verification → Recruiter



Clearly explain that blockchain verification will be implemented as part of the credential infrastructure.



### For Students



Explain the benefits.



### For Issuers



Explain how organizations can issue trusted credentials.



### For Recruiters



Explain how recruiters can verify candidate credentials.



### Footer



Include:



* About

* Contact

* Privacy

* Terms

* Verify Credential

* Login



---



# 9. STUDENT DASHBOARD FOUNDATION



Create a professional student dashboard.



Display:



* Student name

* Profile completion percentage

* Total skills

* Verified skills

* Total internships

* Verified internships

* Total credentials

* Valid credentials

* SkillChain verification score placeholder



Use charts/cards where appropriate.



Create sections:



### My Skills



Show skills with badges:



* Verified

* Pending

* Self Declared



### My Internships



Show:



* Company

* Role

* Duration

* Verification status



### My Credentials



Show:



* Credential name

* Issuer

* Issue date

* Status



### Profile Completion



Show missing profile information.



IMPORTANT:

The SkillChain Verification Score should currently be displayed as a placeholder or calculated only from available non-blockchain data. Do not falsely claim blockchain verification.



---



# 10. ISSUER DASHBOARD FOUNDATION



Create:



* Organization verification status

* Total students

* Total credentials issued

* Pending requests

* Valid credentials

* Revoked credentials



Include buttons:



* Verify Student

* Create Credential

* View Credentials

* Manage Internships



The blockchain issuance action should be marked as "Coming in next phase" rather than being simulated.



---



# 11. RECRUITER DASHBOARD FOUNDATION



Create:



* Search Candidate

* Verify Credential

* Verify Internship

* Skill Match

* Recent Verifications



Dashboard cards:



* Candidates Viewed

* Credentials Verified

* Verified Skills

* Verification Requests



Create a candidate profile interface showing:



* Education

* Skills

* Verified skills

* Projects

* Internships

* Credentials

* Verification status



Clearly distinguish:



🟢 Verified

🟡 Self Declared

🔵 Pending

🔴 Rejected



---



# 12. ADMIN DASHBOARD FOUNDATION



Create an admin dashboard containing:



* Total Users

* Students

* Issuers

* Recruiters

* Credentials

* Verified Credentials

* Pending Organizations

* Revoked Credentials



Add tables for:



* Recent users

* Pending issuer approvals

* Recent credentials

* Recent verification activity



Use charts where appropriate.



---



# 13. PUBLIC CREDENTIAL VERIFICATION PAGE



Create:



/verify



Allow users to enter:



**Credential ID**



Later this page will also support:



* QR scanning

* Blockchain verification

* Hash comparison



For now create the complete UI and database lookup structure.



Verification result should clearly show:



Credential

Student

Issuer

Issue Date

Expiry Date

Status

Verification Result



Do NOT display "Blockchain Verified" unless a real blockchain transaction has been integrated.



---



# 14. QR CODE FOUNDATION



Prepare the architecture for QR verification.



Each credential should eventually have:



* Credential ID

* Verification URL

* QR Code



For this phase, create the UI placeholder and data structure.



Do not generate fake blockchain verification data.



---



# 15. DESIGN SYSTEM



Create reusable components:



* Navbar

* Sidebar

* Dashboard cards

* Data tables

* Status badges

* Modal dialogs

* Forms

* Empty states

* Loading states

* Error states

* Toast notifications

* Confirmation dialogs



Use consistent colors and typography.



Suggested semantic status colors:



* Green = Verified / Valid

* Yellow = Pending / Self Declared

* Red = Rejected / Revoked / Tampered

* Blue = Informational



Make the application fully responsive.



---



# 16. USER EXPERIENCE



Add:



* Loading indicators

* Form validation

* Error handling

* Success notifications

* Empty states

* Confirmation before destructive actions

* Search and filtering

* Pagination where appropriate



Do not use fake data as if it were real production data.



If demo data is needed, clearly label it as sample/demo data.



---



# 17. FUTURE-READY ARCHITECTURE



Structure the application so these can be added later without major rewriting:



### Phase 2



Solidity smart contract



### Phase 3



MetaMask wallet connection



### Phase 4



SHA-256 document hashing



### Phase 5



Blockchain credential issuance



### Phase 6



Blockchain credential verification



### Phase 7



QR code generation/scanning



### Phase 8



AI job-description skill extraction



### Phase 9



AI verified-skill matching



### Phase 10



SkillChain Verification Score



### Phase 11



Credential expiry and revocation



### Phase 12



Privacy controls and audit logs



---



# 18. IMPORTANT DEVELOPMENT RULES



1. Do not create fake blockchain transactions.

2. Do not hardcode fake verification results.

3. Do not claim a credential is blockchain verified until an actual smart contract is connected.

4. Keep blockchain logic separate from UI components.

5. Use environment variables for API keys and secrets.

6. Never expose private keys in frontend code.

7. Follow role-based access control.

8. Follow Supabase security best practices.

9. Keep components reusable.

10. Keep TypeScript types organized.

11. Write clean, readable code.

12. Do not unnecessarily overcomplicate the first phase.

13. Make the application easy to extend in later prompts.

14. Do not remove existing working functionality when adding future features.

15. Before making major architectural changes, inspect the existing project structure and reuse existing components.



---



# 19. FINAL EXPECTATION FOR THIS PROMPT



After completing this prompt, I should have:



✅ A working SkillChain web application foundation

✅ Professional landing page

✅ Authentication

✅ Role-based access

✅ Student dashboard

✅ Issuer dashboard

✅ Recruiter dashboard

✅ Admin dashboard

✅ Supabase database structure

✅ Row Level Security

✅ Student profile

✅ Skills module

✅ Education module

✅ Projects module

✅ Internship module

✅ Credential module

✅ Public verification page

✅ Responsive UI

✅ Future-ready blockchain architecture



DO NOT implement fake blockchain functionality in this phase.



After completing the implementation, provide a concise summary of:



1. What was created

2. Database tables created

3. Routes created

4. Authentication and security implemented

5. Any configuration/environment variables required

6. Any remaining items that must be implemented in the next phase



Do not rewrite or remove existing functionality unnecessarily.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f09d7b65-ff6d-49d0-8998-d2ec0641dcdf).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
