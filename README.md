# github explorer

a next.js app to explore github profiles, compare users, get ai-powered summaries, chat about repos, and save personal notes.

## features

- search any github username and view their profile + repos
- compare two github users side by side
- ai-powered profile summary
- ai chat about any repo (grounded in readme, file tree, and recent commits)
- save notes per user or per repo (persisted in localStorage)

## tech stack

- next.js 14 (app router)
- typescript
- tailwind css
- github rest api
- groq / cerebras / sambanova / openrouter / gemini (with fallback chain)

## getting started

1. clone the repo
2. `cp .env.local.example .env.local`
3. add your api keys to `.env.local`
4. `npm install`
5. `npm run dev`

open [http://localhost:3000](http://localhost:3000) in your browser.

## env variables

see `.env.local.example` for all required keys.
at least one ai provider key is needed for ai features.
`GITHUB_TOKEN` is optional but recommended to avoid rate limits.

## live demo

[github-explorer-six-wheat.vercel.app](https://github-explorer-six-wheat.vercel.app)
