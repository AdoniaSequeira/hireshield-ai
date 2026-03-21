# 🛡️ HireShield — Protecting Job Seekers in the AI Era  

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

- 💸 **$501M lost** to job scams in 2024 — up from $90M in 2020 *(FTC, 2024)*
- 👤 **1 in 3 U.S. adults** have encountered a job scam *(Norton, 2025)*
- 👻 **~27% of online job postings** are ghost listings with no real hiring intent *(ResumeUp.AI, 2025)*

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

### Trade-offs  

- **Accuracy vs Cost**  
  HireShield uses OpenAI to analyze real-world inputs like LinkedIn messages, job postings, and training offers. This significantly improves detection of nuanced scam patterns (e.g., domain spoofing, recruiter tone, hidden payment intent), but introduces API usage costs per analysis. I chose higher accuracy and real-world usefulness over minimizing cost.

- **Simplicity vs Explainability**  
  Instead of a single AI verdict, HireShield uses multiple analyzers (scam signals, recruiter trust, link safety, company credibility). This makes the system more complex internally, but allows users to see *why* something is risky rather than just being told it is. The goal was to build trust through transparency.

- **Speed vs Depth**  
  Each analysis involves preprocessing + structured AI evaluation across different signals. This adds a slight delay compared to basic keyword checks, but enables deeper insights such as identifying training scams, fake recruiter intent, or inconsistencies in job descriptions. I prioritized meaningful analysis over instant but shallow results.

- **Client-side AI vs Backend Security**  
  HireShield runs primarily on the client side using environment variables for simplicity and faster iteration. This improves accessibility and keeps the architecture lightweight, but exposes API usage at the frontend level. For this version, I prioritized ease of use and rapid development, with the understanding that a production version would move this logic to a secure backend.

- **Generalization vs Specialization**  
  HireShield is designed to handle multiple input types (job postings, LinkedIn messages, emails, links, training offers) in a single workflow. This makes it broadly useful, but requires balancing general detection logic with scenario-specific signals. I chose flexibility so users can analyze anything in one place rather than building separate tools for each case.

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

## 📚 Learning Journey  

### Challenges  

Building HireShield was very different from building a typical project because the inputs were messy and unpredictable. I wasn’t working with clean datasets — I was working with real-world job content.

Some of the biggest challenges were:

- **Making AI outputs consistent**  
  The same type of job message could sometimes produce slightly different results. I had to refine how inputs were structured and how responses were interpreted.

- **Handling real-world inputs**  
  Users could paste anything — a LinkedIn message, a job description, or even a vague training offer. Designing a system that adapts to all of these inputs was challenging.

- **Differentiating scams vs ghost jobs**  
  This was a key insight from my experience in career services. Not everything harmful is a scam — some opportunities just waste time and create false hope.

- **Designing results that feel helpful, not overwhelming**  
  I didn’t want users to just see “risky” or “safe.” I wanted them to understand *why* and know what to do next.

---

### What I Learned  

- **Real user problems matter more than perfect features**  
  This project was shaped by actual student experiences, not just technical ideas.

- **AI needs structure to be reliable**  
  Good prompts alone are not enough — preprocessing, clear outputs, and constraints matter a lot.

- **Explainability builds trust**  
  Users are more likely to trust the system when they understand the reasoning behind the results.

- **Iteration is everything**  
  The best improvements came from testing different inputs and refining the system step by step.

---

## 🔄 What I’d Do Differently  

If I continue building HireShield, I would:

- Integrate external APIs for **domain verification and company validation**  
- Improve **ghost job detection** using real job activity signals  
- Expand **LinkedIn and recruiter verification workflows**  
- Strengthen detection for **training and certification scams**  
- Add a system to help users **track and manage analyzed opportunities**  

---

## 🚀 Future Plans  

- 🌐 **Browser extension** to analyze job posts directly on LinkedIn and job platforms  
- 📱 **Mobile-friendly experience or app**  
- 🚨 **User reporting system** for suspicious opportunities  
- 🔗 **Integration with job boards and verification systems**  
- 🧠 **Smarter multi-modal analysis** (images, screenshots, offer letters)  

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
