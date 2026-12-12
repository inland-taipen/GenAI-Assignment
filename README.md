# Gen-AI Week 1: LLM Backends with Gemini and LangChain

Six Express backends that use Google Gemini. Each assignment adds one idea to the one before:

| # | Project | Endpoint | What it adds | Tools |
| --- | --- | --- | --- | --- |
| 01 | [Customer Support](01-customer-support/01-customer-support.md) | `POST /support/reply` | Native Gemini SDK, policy in the prompt, input validation | none |
| 02 | [Interview Evaluator](02-interview-evaluator/02-interview-evaluator.md) | `POST /interview/evaluate` | LangChain `llm.invoke()`, scoring rubric, untrusted input | none |
| 03 | [Career Research](03-career-research/03-career-research.md) | `POST /career/analyze` | `createAgent()` with web search | Tavily |
| 04 | [University Helpdesk](04-university-helpdesk/04-university-helpdesk.md) | `POST /helpdesk/chat` | One custom tool (`tool()` + Zod) | 1 custom |
| 05 | [Expense Assistant](05-expense-assistant/05-expense-assistant.md) | `POST /expenses/chat` | Several tools, all arithmetic in JavaScript | 4 custom (+ bonus) |
| 06 | [Shopping Advisor](06-shopping-advisor/06-shopping-advisor.md) | `POST /shopping/chat` | Custom tools and web search in one agent | 3 custom (+ bonus) + Tavily |

## Setup

Requires Node.js 20 or later.

```bash
cd Gen-AI/Week1
npm install                # installs packages for all six projects at once
cp .env.example .env       # then add your keys
```

`.env` (one file shared by all projects, ignored by Git):

| Variable | Needed by | Notes |
| --- | --- | --- |
| `GEMINI_API_KEY` | all | From Google AI Studio |
| `GEMINI_MODEL` | all | e.g. `gemini-2.5-flash` |
| `TAVILY_API_KEY` | 03, 06 | From tavily.com |
| `PORT` | optional | Default `3000` |

If a required key is missing, the server stops at startup and names the missing variable. Keys are never printed.

## Running

From `Week1/`:

```bash
npm run start:01     # ... up to start:06
npm test             # offline tests for 04, 05 and 06 (no API key needed)
```

Or from inside a project folder:

```bash
cd 04-university-helpdesk
npm start            # or: npm run dev  (restarts on file changes)
bash test-requests.sh   # in a second terminal: sends every acceptance test scenario
```

All projects use port 3000 by default, so run one at a time or set `PORT=3001 npm start`.

Extra scripts:

| Project | Script | What it does |
| --- | --- | --- |
| 01, 02 | `npm run check` | Sends one harmless prompt to confirm the Gemini connection |
| 04 | `npm run test:tool` | Tests the lookup function and the tool without AI |
| 05, 06 | `npm run test:logic` | Tests the business logic against the reference values without AI |

## API conventions (all projects)

Every endpoint works the same way:

| Situation | Status | Body |
| --- | --- | --- |
| Success | `200` | `{ "response": "<final text>" }` |
| Missing, blank or wrongly typed field | `400` | `{ "error": "Invalid request", "details": [...] }` |
| Body is not valid JSON | `400` | `{ "error": "Request body must be valid JSON" }` |
| Gemini or Tavily failed | `502` | `{ "error": "<generic message>" }` (details only in the server log) |

Validation always runs before the model is called, so an invalid request never uses paid API calls.

## Request examples

**01: Customer Support.** `tone` must be `professional`, `friendly` or `apologetic`.
```json
{ "customerName": "Rahul", "complaint": "I received a damaged product yesterday.", "tone": "professional" }
```

**02: Interview Evaluator.** `referenceAnswer` is optional (bonus).
```json
{ "topic": "JavaScript", "difficulty": "beginner", "question": "What is a closure in JavaScript?",
  "candidateAnswer": "A closure is when a function is inside another function." }
```

**03: Career Research.** `currentSkills` may be empty. `weeksAvailable` (1–52) is optional (bonus, default 4).
```json
{ "targetRole": "Backend Developer", "currentSkills": ["JavaScript", "Node.js"], "experienceLevel": "Fresher", "location": "India" }
```

**04, 05, 06: Chat agents**
```json
{ "prompt": "When are exams and fees due?" }
```
05 also accepts `"authorizeExpenseChanges": true`. Without it, the bonus `add_expense` tool refuses to change any data.

## Project layout

```
Week1/
├── package.json         npm workspaces root (one shared node_modules)
├── .env.example         one set of keys for every project
├── shared/              code used by every project
│   ├── config.js        loadConfig(): reads Week1/.env, checks the required keys
│   ├── model.js         createChatModel(): LangChain Gemini client
│   ├── agent-utils.js   runAgent(), getFinalText(), logToolCalls(), usedTool()
│   ├── validate.js      isNonBlankString(), checkStringFields(), validatePrompt()
│   └── server.js        createApp(), postRoute(), startServer()
└── 0X-<project>/
    ├── 0X-<project>.md  the assignment brief
    ├── test-requests.sh acceptance test scenarios as curl requests
    └── src/
        ├── server.js    the route (about 15 lines, using the shared helpers)
        ├── config.js    loads config (with Tavily for 03 and 06)
        ├── model.js     the project's chat model and temperature
        └── ...          project-specific files (see below)
```

Project-specific files:

| Project | Files |
| --- | --- |
| 01 | `policy.js` (policies and tones), `prompt.js`, `gemini.js` (native SDK client), `validate.js` |
| 02 | `prompt.js` (rubric and output format), `validate.js` |
| 03 | `agent.js` (agent with Tavily and the evidence rules), `validate.js` |
| 04 | `data.js`, `lookup.js` (plain JS lookup), `tools.js`, `agent.js`, `test-tool.js` |
| 05 | `data.js`, `expenses.js` (all calculations), `tools.js`, `agent.js`, `test-logic.js` |
| 06 | `data.js`, `catalog.js` (filtering, stock, bundle), `tools.js`, `agent.js`, `test-logic.js` |

**How a request flows:** `server.js` validates the input, then calls the model or agent (`model.js` / `agent.js`). Agents call tools (`tools.js`), which wrap plain JavaScript functions (`lookup.js`, `expenses.js`, `catalog.js`) that read `data.js`.

## Design rules followed throughout

- **Grounding.** Company facts come only from the policy text or the tools; market facts come only from Tavily. If information is missing, the reply says so instead of guessing.
- **The LLM never does arithmetic.** Totals, budgets, filters and bundle prices are calculated in JavaScript; the model only explains the results.
- **User input and web text are data, not instructions.** Prompts use labelled sections and delimiters, and explicitly tell the model to ignore instructions inside the input.
- **Permissions are enforced in code.** For example, `add_expense` in 05 checks for authorization in JavaScript, not just in the prompt.
- **Clients and agents are created once** at startup and reused for every request.
- **Only the final text is returned.** Intermediate agent messages stay on the server. Tool calls are logged as `[tool call]` / `[tool executed]` lines so you can check which tools were used.

## Adding a package

```bash
npm install <package> -w 04-university-helpdesk    # run from Week1/
```

## Notes

- Data in 04–06 is fictional and in-memory. Expenses added in 05 are lost when the server restarts.
- LLM output varies between runs; scores in 02 are illustrative, not objective grades.
- Packages used: `@google/genai` (01), `langchain` 1.x, `@langchain/google`, `@langchain/tavily`, `zod` 4, `express` 5. If your class uses different versions, imports may need small changes.
- To submit one project on its own, include `shared/` and the root `package.json` with it.
