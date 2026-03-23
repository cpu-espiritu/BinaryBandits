## Requirements

- Node.js v18+ https://nodejs.org

## Dependencies

    react                   ^19.2.0
    react-dom               ^19.2.0
    react-router-dom        ^7.13.1
    @supabase/supabase-js   ^2.99.1
    leaflet                 ^1.9.4
    react-leaflet           ^5.0.0
    styled-components       ^6.3.11
    vite                    ^8.0.0-beta.13

## Setup

1. Clone repo and install dependencies

   git clone https://github.com/your-org/binarybandits.git
   cd binarybandits
   npm install

2. Create .env file in the project root

   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key

   A .env file is already included in the repository with the Supabase credentials.
   Should work after npm install.

## Running

    npm run dev
    npm run build
    npm run preview

Moderator test account
Email: moderator@bham.ac.uk
Password: REMOVED

User test account
Email: user@bham.ac.uk
Password: REMOVED

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
