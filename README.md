# Talent Pathway Atlas

MASTER PROMPT: BUILD SKILLVERSE – AI-POWERED WORKFORCE INTELLIGENCE & SKILLS MANAGEMENT PLATFORM

1. Product Vision

Build a modern, enterprise-grade web application called SKILLVERSE.

Tagline: Discover Your Skills. Unlock Your Potential. Shape Your Future.

SKILLVERSE is an AI-enabled, employee-driven workforce intelligence and skills management ecosystem. Its purpose is to automate and integrate the following HR processes:

Skill Inventory Management

Competency Inventory Management

Capability Inventory Management

Competency and Skill Mapping

Digital Employee Skills Passport

Career Pathway Mapping

Skill Gap Analysis

Gamified Learning and Development

Automated Employee Nudges

Strategic Workforce Planning Analytics

The platform should replace fragmented spreadsheets, manual employee skill surveys and disconnected HR records with one continuously updated, interconnected system.

The platform must serve two primary user groups:

Employees: Discover, update, develop and showcase their skills while exploring career opportunities.

HR Administrators: Monitor workforce capabilities, identify skill gaps, manage competency frameworks and make data-driven workforce planning decisions.

Build a fully navigable, interactive prototype with realistic sample data. Do not create a static landing page or a collection of disconnected dashboard mockups.

2. Design Language and UI/UX

Create a premium enterprise SaaS product with the visual quality of modern platforms such as Linear, Notion, Workday and modern talent intelligence applications.

Visual identity

Product name: SKILLVERSE.

Use a sophisticated navy, indigo and electric blue colour palette.

Use teal and green for completed milestones and positive development progress.

Use amber for pending actions and skill gaps.

Use red sparingly for critical workforce risks.

Use a clean white/light background with subtle gradients.

Use rounded cards, elegant charts, subtle shadows and generous spacing.

Use modern typography such as Inter.

Use Lucide icons.

Add smooth but restrained transitions and hover effects.

Make the interface responsive for desktop, tablet and mobile.

Avoid excessive colours, cartoonish gamification, cluttered layouts and generic HR dashboard aesthetics.

The product should feel like a sophisticated technology platform, not an ordinary HRMS.

3. APPLICATION STRUCTURE

Create two distinct experiences with role-based navigation:

A. EMPLOYEE PORTAL
B. HR ADMINISTRATION PORTAL

Include a demo login screen with options to enter as an Employee or HR Administrator.

Use realistic sample employee data and make all navigation functional.

4. EMPLOYEE PORTAL

Module 1: Employee Home Dashboard

Create a personalised dashboard displaying:

Welcome message with employee name.

Current designation and department.

Overall skill development progress.

Total XP points.

Current gamification level.

Learning streak.

Number of verified skills.

Skills currently being developed.

Pending skill updates.

Recommended learning activities.

Career development progress.

Recent achievements and badges.

Personalised notifications.

Include a prominent "Update My Skills" action.

Create a section called "Your Next Move" showing the next recommended skill the employee should develop.

Module 2: Smart Skill Update Form

This is one of the most important features.

Create an intuitive, multi-step form that allows employees to update their skills without completing lengthy HR questionnaires.

The form should collect:

Skill name.

Skill category.

Proficiency level.

Years/months of experience.

How the skill was acquired.

Where the skill was applied.

Relevant project or work experience.

Supporting evidence or certification.

Employee interest in developing this skill further.

Proficiency levels:

Level 1: Beginner – Basic awareness.

Level 2: Developing – Can perform tasks with guidance.

Level 3: Intermediate – Can work independently.

Level 4: Advanced – Can handle complex work and guide others.

Level 5: Expert – Can lead, mentor and establish best practices.

Allow employees to:

Add multiple skills.

Edit existing skills.

Upload certificates and supporting documents.

Submit evidence.

Update proficiency levels.

Add skills not already available in the predefined taxonomy.

Include AI-assisted skill suggestions based on the employee's written descriptions.

For example:

If an employee enters:
"I developed an automated Excel dashboard to analyse attendance and absenteeism trends."

Suggest:

Excel Automation

Data Analysis

Dashboard Development

HR Analytics

Workforce Reporting

Let the employee confirm suggested skills before adding them.

After submission, show a confirmation screen indicating that the skill passport has been updated or the record is awaiting validation.

Module 3: Digital Skills Passport

Create a visually appealing, comprehensive digital profile for each employee.

Display:

Employee information.

Current role.

Skills inventory.

Competency profile.

Verified certifications.

Project experience.

Skill proficiency levels.

Skills acquired over time.

Development history.

Manager endorsements.

Last updated date.

Include filtering by:

Technical skills.

Functional skills.

Behavioural skills.

Leadership skills.

Digital skills.

Emerging skills.

Every skill should display its proficiency level and validation status.

Validation statuses:

Self-declared.

Evidence submitted.

Manager verified.

Independently assessed.

Due for reassessment.

Allow employees to download their Skills Passport as a PDF.

Module 4: Interactive Career Skill Tree

This should be one of the most visually impressive parts of the application.

Create an interactive, game-inspired skill tree.

Employees should be able to see:

Skills they already possess.

Skills they are developing.

Skills they need to acquire.

Skills required for their target role.

Dependencies between skills.

Alternative career pathways.

Represent skill progression through interconnected nodes.

Use different visual states:

Green: Skill acquired and verified.

Blue: Skill currently being developed.

Amber: Skill gap.

Grey: Not yet unlocked.

Allow employees to click individual nodes to view:

Skill description.

Current proficiency.

Target proficiency.

Why the skill matters.

Recommended courses.

Estimated learning time.

Practical challenges.

Prerequisite skills.

Example career pathway:

HR Analyst → Senior

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://talent-pathway-atlas.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a423bbe7-9229-5daa-a4ce-7c79a25cbc80).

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
