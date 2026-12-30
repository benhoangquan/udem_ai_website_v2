# UdeM AI Website

A modern web application built with Next.js for the frontend and Sanity.io for content management.

## Project Structure

- `/frontend`: Next.js application with Tailwind CSS and shadcn/ui components

## Technologies

### Frontend

- Next.js 15
- React 18
- Tailwind CSS
- shadcn UI components
- TypeScript

## Getting Started

### Prerequisites

- Node.js (v18+)
- npm or yarn

### Setup Instructions

1. Clone the repository

   ```
   git clone <repository-url>
   cd <repository-name>
   ```

2. Frontend Setup
   ```
   cd frontend
   npm install
   npm run dev
   ```
   The frontend will be available at http://localhost:3000

### Editing content in activities and team members

- Meeting notes: create a markdown file with `type: meeting-note` in `frontend/content/activities/<year>/`. The newest ones are listed on the homepage under "Missed a meeting?", each with its own page.
- Slides: put the PDF in `frontend/public/presentations/` and list it in `frontend/src/data/presentations.ts`.
- Paper of the week: `frontend/src/data/papers.ts`.
- Team, research group leads, active members and advisors: `frontend/src/data/team.ts`.
- All other text, including the meeting time and room: `frontend/src/messages/en.json` and `fr.json`.

### Research, projects and blog

Each folder has a `_template.md` to copy. Files starting with `_` are not published.

- `frontend/content/research/`: finished work only (accepted papers, final competition results). Shown on `/research`; the homepage links there once there is one.
- `frontend/content/projects/`: research group projects with lead and members. Shown on `/projects`; the homepage lists the active ones. `title_fr` and `summary_fr` give the French version.
- `frontend/content/blog/en/` and `frontend/content/blog/fr/`: blog posts in Markdown, same file name in both languages. Shown on `/blog`, which the menu does not link to while there are no posts.

### Design

Colors, fonts and title sizes are set in `frontend/tailwind.config.ts`. The pixel font (`font-pixel`, Jersey 10) is for page titles and section titles only.

### Additional Commands

#### Frontend

- `npm run build`: Build for production
- `npm run start`: Start production server
- `npm run lint`: Run ESLint
