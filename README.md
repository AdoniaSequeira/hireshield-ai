# 🛡️ HireShield: Protecting Job Seekers in the AI Era  

An AI-powered platform that helps you verify job opportunities, detect scams, and make safer career decisions before you invest your time, money, or trust.

---

## 🎥 Demo & Project Resources  

👉 **Demo Video:** [Watch HireShield in Action](https://www.youtube.com/watch?v=fjduEb7Ai-M)  
👉 **Presentation (Hackathon Deck):** [View HireShield Presentation](https://www.canva.com/design/DAHEg3KnkLc/wXJIABBpX45PbzVd2tEoUw/view?utm_content=DAHEg3KnkLc&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=h803fddf8d6)

---

## 📌 Project Overview

### 🚩 The Problem

Job scams today don't look like scams. With AI, fraudsters generate polished recruiter messages, mimic real companies, and create convincing LinkedIn outreach that bypasses every traditional red flag.

The result:

- 💸 **$501M lost** to job scams in 2024, a huge jump from $90M in 2020 (FTC, 2024).
- 👤 **1 in 3 U.S. adults** have encountered a job scam *(Norton, 2025)*

Yet there is still no simple tool that helps someone verify an opportunity *before* they engage with it.

---

## 👥 Target Users  

### Target Users

| User | Why They Need HireShield |
|---|---|
| 🎓 Students & recent graduates | High target rate, limited experience spotting scams |
| 💼 Early-career professionals | Actively applying, often trusting of recruiter outreach |
| 🔄 Career switchers | Unfamiliar with new industry norms, easier to deceive |
| 🌍 Anyone applying online | Job search has moved online & so have the scams |

---

## 💡  Solution Summary

HireShield is an AI-powered verification tool that analyzes job postings, recruiter messages, LinkedIn outreach, and suspicious links, returning a credibility score, specific risk signals, and clear next steps.

---

## 🔑 Key Features

| Feature | Description |
|---|---|
| 🔍 Job Posting Analysis | Detect suspicious patterns and inconsistencies in job descriptions |
| 💼 LinkedIn Message Analysis | Identify fake recruiters and impersonation attempts |
| 🎓 Certification Scam Detection | Flag "pay-to-get-hired" training schemes |
| 🔗 Link Safety Analysis | Detect phishing patterns and malicious redirect chains |
| 🏢 Company Credibility Signals | Evaluate legitimacy indicators including domain and online presence |
| 📊 Credibility Score (0–100) | A clear, readable trust signal with full reasoning |
| ✅ Actionable Next Steps | Guidance on what to do that is whether to proceed, research further, or report |
| 📋 Copy Analysis Button | Easily copy results for reference or sharing |
| 🔐 Privacy-First Design | No user data stored. All analysis runs in real time |


---

## 🏗️ Design Decisions  

### Architecture
```
User Input → Preprocessor → Analyzer Modules → Score Aggregator → Result UI
                                ├── Scam Detector
                                ├── Ghost Job Detector
                                ├── Recruiter Trust Analyzer
                                ├── Link Safety Checker
                                └── Company Credibility Evaluator
```

### Tech Stack

| Technology | Reason |
|---|---|
| React + TypeScript | Scalable, type-safe UI with strong component structure |
| Vite | Fast modern development experience |
| OpenAI GPT-4 | Contextual analysis of real-world job content |
| Kiro | Structured development via specs, hooks, and steering |

---

## 🔄 Alternatives Considered

| Decision | What I Considered | What I Chose | Why |
|---|---|---|---|
| AI Model | GPT-3.5 (cheaper, faster) | GPT-4 | Better at detecting nuanced scam patterns in real-world text |
| Architecture | Single monolithic analyzer | Modular analyzer system | Easier to test, improve, and explain results per category |
| Detection approach | Keyword-based flagging | AI-driven contextual analysis | Keywords miss AI-generated scams that are grammatically perfect |
| Deployment | Backend API server | Client-side (for now) | Faster iteration — backend migration planned for production |
| Input scope | Job postings only | Multi-input (posts, messages, links, training offers) | Users encounter scams across multiple touchpoints, not just job boards |

---

## ⚖️ Trade-offs

| Trade-off | Decision | Reasoning |
|---|---|---|
| Cost vs Performance | Chose performance | Used OpenAI GPT-4 over cheaper models — higher API cost per analysis but significantly better detection of nuanced scam patterns like domain spoofing and recruiter tone |
| Simplicity vs Features | Chose features | Multiple independent analyzers (scam, ghost job, recruiter, link, company) adds complexity but gives users specific, explainable results instead of a single vague verdict |

---

### Security

- **No Data Storage** — All analysis runs in real time. Nothing is persisted.
- **PII Protection** — The system detects sensitive identifiers and avoids processing them unnecessarily.
- **Secure API Usage** — API keys are stored in `.env` and never committed to the repository.
- **Input Sanitization** — User inputs are preprocessed before analysis to handle malformed or malicious content.
- **Safe Link Handling** — Suspicious links are flagged as risk signals. Users are never prompted to click them.

### Scalability

- Modular analyzer architecture allows independent expansion of each detection module
- Designed for future integration with external APIs (job boards, WHOIS, threat intelligence)
- Extendable to a backend service layer without restructuring the frontend

---

## 🤖 How I Used Kiro

<details>
<summary><strong>Vibe Coding</strong></summary>

I was introduced to Kiro at AWS re:Invent and explored it further during the AWS ReachBack cohort. HireShield was built heavily through vibe coding — starting from real problems I observed in university career services and rapidly turning them into working features.

**Best moments:**
- Prototyping the full input-to-result flow (job posts → analyzer → score display) in a single session
- Generating the result card UI components with score visualization and risk signal layout
- Quickly iterating on analyzer logic by feeding real-world job postings and LinkedIn messages as test inputs

This allowed me to move fast and continuously refine the experience based on how actual users would interact with it.

</details>

<details>
<summary><strong>Agent Hooks</strong></summary>

I used hooks to reduce repetitive steps and maintain consistency across iterations — particularly useful when updating multiple components simultaneously.

**Specific workflows automated:**
- Re-running the analysis preview automatically whenever the input type switched (e.g., job posting → recruiter message) — eliminating manual re-testing of every UI state
- Keeping scoring logic consistent across all analyzer modules during rapid iteration
- Triggering component updates across the result view when I refactored the score aggregation layer

Without hooks, these cross-cutting changes would have required manual coordination across multiple files every iteration.

</details>

<details>
<summary><strong>Spec-Driven Development</strong></summary>

Alongside vibe coding, I used Kiro's spec-driven workflow to structure HireShield more clearly.

**How I structured specs:**
```
Requirements → What problem I'm solving (job scams, ghost jobs, LinkedIn risks)
Design       → Modular analyzer system and scoring approach
Tasks        → Step-by-step implementation per analyzer module
```

**How it compared to vibe coding:**

Vibe coding was fast but occasionally produced features that didn't connect cleanly. Spec-driven development forced me to think through edge cases — like how to handle inputs that were *both* a ghost job *and* a scam — before writing code. The combination of both approaches gave me speed *and* structure.

</details>

<details>
<summary><strong>Steering Docs</strong></summary>

Steering played a critical role in shaping how HireShield communicates results to users.

**The core challenge:** AI naturally gives confident, binary answers. Job scam detection requires nuance — a 60/100 score means something very different from a 20/100.

**Strategy that worked best:** I steered the model away from absolute language ("this is a scam") toward trust-building, explanatory language ("this message contains three signals commonly associated with recruitment fraud — here's what to check next"). This made results feel informative rather than alarming, which is essential when users are already anxious about their job search.

</details>

<details>
<summary><strong>MCP</strong></summary>

MCP was not deeply integrated in this version. However, building HireShield surfaced two high-value integration points scoped for the next iteration:

1. **WHOIS / Domain Verification** — automating domain age and registration checks, currently the single most reliable signal in the analyzer
2. **VirusTotal Link API** — replacing the current heuristic-based link checker with real threat intelligence data

The modular architecture was designed specifically to support these as drop-in additions. These MCP connections would take HireShield from a smart analyzer to a fully connected verification system.

</details>

---

## 📚 Learning Journey & Forward Thinking

### 💥 Biggest Challenges & How I Overcame Them

| Challenge | How I Overcame It |
|---|---|
| Inconsistent AI outputs — same input, slightly different results across runs | Tightened input preprocessing and added structured output constraints to prompts |
| Handling messy real-world inputs — vague one-liners, 800-word job posts, forwarded LinkedIn threads | Built adaptive preprocessing layer and tested extensively on real job content, not synthetic examples |
| Differentiating scams vs ghost jobs — two different harms requiring different signals and advice | Separated them into independent detection modules with distinct scoring logic and next steps |
| Making results feel helpful, not overwhelming — a score of 42/100 means nothing alone | Shifted focus from detection to translation — every score comes with *why* and *what to do next* |

---

### 🧠 Skills Gained

- Structuring AI prompts for consistent, reliable outputs in production-like conditions
- Designing explainable AI systems where reasoning matters as much as the result
- Balancing rapid iteration (vibe coding) with structured thinking (spec-driven development)
- Building modular systems that are testable, expandable, and easy to reason about

---

### 📖 Resources That Helped

- **Kiro spec-driven workflow** — forced clarity before writing a single line of code
- **Real student cases from career services** — grounded every design decision in actual user behavior
- **OpenAI prompt engineering docs** — critical for getting consistent structured outputs
- **FTC & FBI IC3 reports** — shaped understanding of how job scams actually operate at scale

---

### 🔄 What I'd Do Differently

- Move API calls server-side from the start — retrofitting security is harder than building it right
- Integrate external APIs (WHOIS, VirusTotal) earlier — they would have improved detection from day one
- Define the scoring rubric precisely before building the aggregator — ambiguity here caused rework
- Add anonymized, opt-in input logging early — real usage data would have accelerated improvement

---

### 🚀 Future Enhancements & Scaling Plans

| Enhancement | Impact |
|---|---|
| 🌐 Browser extension | Analyze job posts directly on LinkedIn and job boards — in context, not after the fact |
| 📱 Mobile app | Reach job seekers applying on the go |
| 🚨 Community reporting system | Crowdsource suspicious job flags to improve detection for everyone |
| 🔗 Job board integrations | Direct API connections to LinkedIn, Indeed, Glassdoor |
| 🧠 Multi-modal analysis | Analyze screenshots, offer letter PDFs, and image-based job posts |
| 🔒 Secure backend | Move API logic server-side — essential for production scale |

---

### 💬 Feedback Received

> *"I didn't know there was a way to check if a job was real before applying — I just assumed everything on LinkedIn was legitimate."*
> — University student, career services session

> *"The explanation of why something is risky is more useful than just being told it's suspicious."*
> — Early tester feedback

This confirmed the core design decision: **guidance matters more than detection alone.** (images, screenshots, offer letters)  

---

## ⚙️ Setup Instructions

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/hireshield-ai.git
cd hireshield-ai
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root directory:
```env
VITE_OPENAI_API_KEY=your_key_here
```

### 4. Run the Application
```bash
npm run dev
```

---

## 📁 Notes

- `.env` is not included for security reasons
- `.env.example` is provided as a template
- `.kiro/` is included at the root to demonstrate specs, hooks, and steering usage

---

## 🌍 Final Thought

HireShield is not just a tool — it's something I built after seeing real people struggle with uncertainty during their job search.

If it helps even one person avoid a scam, save their time, or feel more confident about an opportunity, then it's already doing its job.
