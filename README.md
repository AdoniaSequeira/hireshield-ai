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

### Alternatives Considered  

- **Rule-based or keyword-only detection**  
  Rejected because it cannot detect nuanced patterns like recruiter tone or domain spoofing  

- **Single monolithic AI analyzer**  
  Rejected in favor of modular analyzers to improve explainability and maintainability  

- **Backend-only architecture**  
  Considered for better security, but deferred to prioritize rapid prototyping and accessibility  

- **UI libraries (e.g., Material UI)**  
  Avoided to maintain design control and keep the bundle lightweight

---

## ⚖️ Trade-offs

| Trade-off | What I Chose | Why |
|---|---|---|
| Accuracy vs Cost | Higher accuracy | OpenAI catches nuanced patterns (domain spoofing, recruiter tone) that keyword checks miss — worth the API cost |
| Simplicity vs Explainability | Explainability | Multiple analyzers let users see *why* something is risky, not just *that* it is — trust through transparency |
| Speed vs Depth | Deeper analysis | A slight delay is worth catching training scams, ghost jobs, and fake recruiter intent that fast checks would miss |
| Client-Side vs Backend Security | Client-side (for now) | Prioritized rapid development — production version moves API logic to a secure backend |
| Generalization vs Specialization | Generalization | One tool for job posts, LinkedIn messages, links, and training offers — flexibility over fragmentation |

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

<details>
<summary><strong>Biggest Challenges</strong></summary>

**Making AI outputs consistent**
The same type of job message could produce slightly different results across runs. I resolved this by tightening input preprocessing and adding structured output constraints to the prompts.

**Handling real-world inputs**
Users paste anything — vague one-liners, 800-word job descriptions, forwarded LinkedIn threads. Designing a system that adapts gracefully to all of these took far more iteration than expected.

**Differentiating scams vs ghost jobs**
Not everything harmful is a scam. Ghost jobs waste time and create false hope — but they're a different problem requiring different signals and different advice. Conflating them produces worse guidance for both.

**Designing results that feel helpful, not overwhelming**
A score of 42/100 means nothing without context. The work wasn't just detection — it was translation. Users needed to understand *why* and know *what to do next*, not just see a number.

</details>

<details>
<summary><strong>What I Learned</strong></summary>

- Real user problems produce better products than abstract technical ideas
- AI needs structure to be reliable — preprocessing, output constraints, and clear prompts matter as much as the model itself
- Explainability builds user trust more than accuracy alone
- Iteration on real inputs beats hypothetical test cases every time

</details>

<details>
<summary><strong>What I'd Do Differently</strong></summary>

- Move API calls server-side from the start — retrofitting this is harder than building it right
- Integrate external verification APIs (WHOIS, VirusTotal) earlier in the process
- Define the scoring rubric more precisely before building the aggregator
- Add user input logging (anonymized, opt-in) to improve detection over time

</details>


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
