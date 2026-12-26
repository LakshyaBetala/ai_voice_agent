# AI Voice Agent Platform

> Intelligent voice-based lead qualification at scale. Real conversations. Real leads. Real handoffs.

**On this page** · [What It Does](#what-it-does) · [Quick Demo](#quick-demo) · [Architecture](#architecture) · [Features](#features) · [Use Cases](#use-cases)

## What It Does

Automate your B2B outbound qualification with AI-powered voice agents that speak your customers' languages, qualify leads in minutes, and seamlessly hand off hot prospects to your team.

**Core Capabilities:**
- 🌍 **Multilingual conversations** — English, Hindi, Tamil, and more with intelligent mid-call language switching
- 🤖 **3-minute qualification calls** — Natural dialogue that sounds human, not robotic
- 📊 **AI-powered lead scoring** — Instant Hot/Warm/Cold classification with confidence scores
- 🎯 **Real-time dashboards** — Live call transcripts, analytics, and team collaboration
- 🤝 **One-click human takeover** — Seamless agent escalation on demand
- 📲 **Multi-channel notifications** — WhatsApp, email, and CRM sync for hot leads

---

## Quick Demo

```bash
pnpm install
pnpm db:start      # Local Supabase (requires Docker)
pnpm dev           # http://localhost:3000
```

Copy `.env.example` → `.env.local` with your API keys.

---

## Architecture

**Frontend:** Next.js 14 on Cloudflare Pages  
**Backend:** Cloudflare Workers + Hono microframework  
**Database:** Supabase (PostgreSQL, Auth, Realtime)  
**Voice AI Stack:** Sarvam (STT/TTS) + Gemini LLM + Exotel/Plivo telephony  
**Storage:** Cloudflare R2 (call recordings, zero egress cost)  
**Notifications:** Resend (email) + WhatsApp Business API  

---

## Features

### Intelligent Multilingual Agent
The agent automatically detects and switches between languages mid-conversation—not with naive detection, but with a deliberate state machine that requires context before switching. This prevents false-positives on a single "yes" flipping the entire call.

### Live Lead Qualification
Each call is scored post-conversation:
- **Lead tier** (Hot/Warm/Cold)
- **Confidence score** (0–100)
- **Summary & next actions** (always in English for your team)
- **Custom field extraction** (captured from natural conversation)

### Multi-Tenant SaaS Ready
Built for enterprise deployments. First tenant: Supreme Petrochemicals (SPC).

- Tenant-specific prompts and call flows
- Isolated data and audit logs
- Customizable scoring rules

### Real-Time Dashboards
- **Call timeline** with live transcripts
- **Lead pipeline** segmented by score
- **Team activity** and handoff history
- **Analytics** — conversion rates, talk time, call reasons

---

## Use Cases

- **B2B Lead Qualification** — Sales teams qualify 10x more leads per week
- **Customer Surveys** — Automated feedback collection via natural conversation
- **Appointment Setting** — Book meetings on behalf of your sales reps
- **Account Recovery** — Reach lapsed customers with personalized outreach
- **Market Research** — Scale surveys without hiring call centers

---

## Tech Stack

| Component | Technology | Why |
|-----------|-----------|-----|
| **Voice AI** | Sarvam Samvaad (Saaras STT + Bulbul TTS) | Indian language support, low latency |
| **LLM** | Google Gemini 2.5 Flash | Fast (sub-300ms first token), affordable |
| **Orchestrator** | Pipecat | Battle-tested voice pipeline framework |
| **Telephony** | Exotel / Plivo | India-optimized, reliable SIP |
| **Frontend** | Next.js 14 + App Router | Fast, server-side rendering, edge-ready |
| **Edge Compute** | Cloudflare Workers | Sub-100ms global response times |
| **Database** | Supabase + PostgreSQL | Real-time subscriptions, built-in auth |
| **Storage** | Cloudflare R2 | Zero egress — 90% cheaper than S3 |

---

## Documentation

- **[Design Specification](docs/specs/2026-05-21-spc-voice-agent-design.md)** — Requirements, call flows, and scoring logic
- **[Milestone 1: Foundation & CRM](docs/plans/2026-05-21-plan-1-foundation-and-crm.md)** — Schema, API, dashboard setup
- **[Milestone 2: Voice Agent](docs/plans/2026-05-21-plan-2-voice-agent.md)** — Live calling, language handling, first integration
- **[Milestone 3: Scoring & Handoff](docs/plans/2026-05-21-plan-3-scoring-handoff-demo.md)** — Lead scoring, agent takeover, analytics

---

## Development

### Local Setup
```bash
# Install dependencies
pnpm install

# Start Supabase container
pnpm db:start

# Run dev server
pnpm dev
```

### Voice Agent Tests
```bash
cd apps/pipecat-agent
pip install -e ".[dev]"
pytest -v
```

### Deploy
```bash
# Docker build & push
docker build -t voice-agent .
docker push <registry>/voice-agent:latest

# Run on Hetzner CX22
docker run -p 8080:8080 --env-file .env voice-agent
```

---

## Language Switching (The Smart Part)

Unlike naive STT auto-detection, our language state machine:
- Requires **2 consecutive full utterances** in a new language before switching
- Detects **explicit code-switch triggers** ("Can we talk in Hindi?")
- Bridges transitions smoothly with pre-cached phrases
- Prevents a stray "हाँ" from derailing the entire call

See `apps/pipecat-agent/src/voice_agent/language_state.py` for implementation.

---

## Environment Variables

```bash
# Voice & Telephony
SARVAM_API_KEY=...
GEMINI_API_KEY=...
EXOTEL_API_KEY=...
EXOTEL_SID=...

# Database
SUPABASE_URL=...
SUPABASE_KEY=...

# Storage & Notifications
CLOUDFLARE_R2_ACCOUNT_ID=...
CLOUDFLARE_R2_ACCESS_KEY=...
RESEND_API_KEY=...

# Webhooks
WEBHOOK_SECRET=<32-byte-hmac-key>
```

---

## Production Readiness

- [x] Multi-tenant isolation
- [x] Real-time call transcription
- [x] Secure handoff flow
- [x] Post-call analytics & scoring
- [x] WhatsApp & email notifications
- [ ] SMS fallback
- [ ] Calendar integration (Outlook, Google Calendar)
- [ ] Warm transfer (live agent bridge)

---

## License

MIT

---

**Questions?** Open an issue or check the docs directory.
