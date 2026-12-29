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

1. Create a new markdown file in the `content/activities` or `content/members` directory.

### Research, projects and blog

Each folder has a `_template.md` to copy. Files starting with `_` are not published.

- `frontend/content/research/`: finished work only (accepted papers, final competition results). Shown on `/research` and the homepage.
- `frontend/content/projects/`: research group projects with lead and members. Shown on `/projects` and the homepage.
- `frontend/content/blog/en/` and `frontend/content/blog/fr/`: blog posts in Markdown, same file name in both languages. Shown on `/blog`.


### Additional Commands

#### Frontend
- `npm run build`: Build for production
- `npm run start`: Start production server
- `npm run lint`: Run ESLint

