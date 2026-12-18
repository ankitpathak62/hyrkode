# Hyrkode interview studio

Open [Interview Studio](http://localhost:3000/ai-interview) or use **Jobs → Preparation → Mock interview for this role**. The job title and employer are filled in automatically.

## Enable a provider

Guided practice works with no key. It uses local templates based on the role, résumé, and last reply. Its feedback describes answer length and use of numbers. It cannot judge technical correctness.

For AI questions and review, add the following values to the root `.env` used by the API. Keep the key private. Leave it blank until ready. If `apps/api/.env` defines the same variables, that file takes precedence.

```dotenv
INTERVIEW_API_KEY=""
INTERVIEW_MODEL="openrouter/free"
INTERVIEW_API_URL="https://openrouter.ai/api/v1/chat/completions"
```

Restart the API and open [Admin settings](http://localhost:3000/admin/settings). **AI key configured** checks presence only. Use a fictional example, check **Use AI follow-ups and feedback**, and complete a short session to verify access. [OpenRouter's free router](https://openrouter.ai/docs/guides/routing/routers/free-models-router) can choose different models. Availability and output quality vary. To pin a model, use the provider’s exact model ID. For another OpenAI-compatible service, set all three variables together. Use an HTTPS chat completions endpoint supporting Bearer authentication, system messages, max_tokens and JSON text in choices[0].message.content. Avoid reusing a key across providers.

The Nest API calls the provider directly. The optional Python health service is independent. Redis limits requests to 12 per IP per minute. A request has a 30-second provider timeout. A malformed, duplicate or unavailable reply leaves the previous answer in place. Retry or switch to guided mode.

## Voice and privacy

- Choose English or Hindi and a 3, 5 or 7 question session. Upload a text PDF or TXT up to 3 MB, or paste notes. The browser extracts up to 6 pages and 6,000 characters. Scans need manually pasted text.
- Remove personal details before sharing. Common email, URL and phone patterns are masked before model use. This cannot catch everything. AI mode sends the settings, résumé text and submitted conversation on every turn. Review the provider’s retention policy before use.
- For manual voice input, start the mic, speak, stop, review and submit. Hands-free mode listens after playback and submits a final transcript at the end of an utterance. Switch to manual to edit. Speech services can process audio or text remotely. Check [browser compatibility](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) and use localhost or HTTPS. If unavailable, use typed answers.
- The interview feature stores no recording or transcript in the Hyrkode database. Save notes before leaving. Reset clears the current form and answers.

## Publishing checks

Use **Admin → Settings & Security → Published question sources** to inspect existing imports. Select a source, open a question, verify permission, record evidence privately and put required public credit in the attribution field. Unpublish material awaiting review. Review visuals and third-party provider terms separately. Counts and file verification do not certify permission.

The web app displays local company logos by default. To restrict them to a reviewed list, set `NEXT_PUBLIC_APPROVED_LOGOS` in `apps/web/.env.local` to comma-separated base filenames without extensions, then restart or rebuild the web app. Keep unapproved assets out of any separately hosted static bucket. The Next.js middleware only covers requests served through Next.js. Keep password-free administration on the local development machine.
