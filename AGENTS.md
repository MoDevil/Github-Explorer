# github explorer

## what is this
a next.js app that lets you search github profiles, compare users, get ai summaries, chat about repos, and save notes.

## tech stack
- next.js 14 app router
- typescript strict
- tailwind css
- localstorage for notes (no database needed)

## ai providers (try in this exact order, rotate on 429 or error)
1. groq — llama-3.3-70b-versatile
   keys: GROQ_API_KEY_1, GROQ_API_KEY_2
   sdk: groq-sdk

2. cerebras — llama3.1-70b
   keys: CEREBRAS_API_KEY_1
   base url: https://api.cerebras.ai/v1
   sdk: openai (with custom baseURL)

3. sambanova — Meta-Llama-3.1-70B-Instruct
   keys: SAMBANOVA_API_KEY_1
   base url: https://api.sambanova.ai/v1
   sdk: openai (with custom baseURL)

4. openrouter — meta-llama/llama-3.1-8b-instruct:free
   keys: OPENROUTER_API_KEY_1
   base url: https://openrouter.ai/api/v1
   sdk: openai (with custom baseURL)

5. gemini — gemini-2.0-flash (low quota, use as fallback)
   keys: GEMINI_API_KEY_1, GEMINI_API_KEY_2
   sdk: @google/generative-ai

6. huggingface — last resort only, slow and unreliable
   keys: HUGGINGFACE_API_KEY_1

## key rotation logic (file: src/lib/ai/provider.ts)
- try provider 1 key 1 → on 429/error try key 2 → then move to provider 2 → etc
- if all fail return { error: "all ai providers failed" }
- rotation happens before stream starts (can't switch mid-stream)
- streaming: groq/cerebras/sambanova/openrouter all use openai-compatible stream
- gemini uses streamGenerateContent from @google/generative-ai
- huggingface uses fetch with text/event-stream

## github api
- base: https://api.github.com
- all calls in: src/lib/github/client.ts
- optional token GITHUB_TOKEN for higher rate limit
- on 403 show "github rate limit hit, try again in a minute"

## all ai calls
- go through src/app/api/ai/route.ts only
- never call ai from client components
- never expose any api key to the browser

## features
- [x] scaffold
- [x] username search + profile page (avatar, name, bio, followers, following, public repos count)
- [x] repo listing per user (name, description, stars, language, forks, link)
- [x] compare two users side by side
- [x] ai profile summary (uses provider.ts)
- [ ] repo ai chat (streaming, grounded in readme + file tree + recent commits, history saved per repo in localstorage)
- [ ] notes (save notes per user or per repo, shown on next visit, localstorage)
- [ ] deploy to vercel

## env variables (.env.local.example)
GROQ_API_KEY_1=
GROQ_API_KEY_2=
CEREBRAS_API_KEY_1=
SAMBANOVA_API_KEY_1=
OPENROUTER_API_KEY_1=
GEMINI_API_KEY_1=
GEMINI_API_KEY_2=
HUGGINGFACE_API_KEY_1=
GITHUB_TOKEN=

## current state
phase: ai profile summary
status: complete
last completed: ai provider fallback chain and profile summary
next task: repo ai chat

## decisions log
- no database: localstorage is enough for this challenge
- no auth: github public api is enough for all required features
- openai sdk for cerebras/sambanova/openrouter: they're all openai-compatible so no extra sdk needed
- gemini and huggingface last: quota too low for primary use
- use placeholder modules until their corresponding feature phase begins
- github requests stay in server components and server-side client helpers
- compare requests use a server route to keep the optional github token private
- ai provider rotation is selected before streaming starts and stays server-side

## known issues
none yet
