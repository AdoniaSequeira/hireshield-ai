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

- **No Data Storage**  
  All analysis happens in real-time. HireShield does not store or persist any user input.

- **PII (Personally Identifiable Information) Protection**  
  The system detects sensitive data such as phone numbers, emails, or identifiers and avoids processing or exposing them unnecessarily during analysis.

- **Secure API Usage**  
  `.env` is used locally for API keys and is not committed to the repository.

- **Input Handling & Sanitization**  
  User inputs are preprocessed before analysis to reduce risk from malformed or malicious content.

- **Safe Link Handling**  
  Suspicious links are analyzed and flagged as risk signals, users are never encouraged to click or interact with them directly.

---

### Scalability  

- Modular architecture allows easy expansion  
- Future integration with APIs (job boards, verification systems)  
- Extendable to backend services for scaling  

---

## 🤖 How I Used Kiro  

### Vibe Coding  
I was first introduced to Kiro during AWS re:Invent and explored it further during the AWS ReachBack cohort. HireShield was built heavily through vibe coding — starting with ideas from real student problems I saw in career services and quickly turning them into working features.  

I used Kiro to:
- Prototype the input flow (job posts, LinkedIn messages, links, training offers)  
- Build UI components like the analysis view, score display, and result cards  
- Iterate on analyzer logic quickly by testing real-world examples  

This allowed me to move fast and continuously refine the experience based on how real users would interact with it.

---

### Agent Hooks  
I used hooks to reduce repetitive steps and maintain consistency while building. As I kept iterating on different analyzers and UI states, hooks helped keep the workflow smoother and more structured.  

This was especially useful when:
- Updating multiple components during UI refinements  
- Keeping logic consistent across analysis modules  
- Iterating quickly without losing track of changes  

---

### Spec-Driven Development  
Alongside vibe coding, I used Kiro’s spec-driven workflow to structure HireShield more clearly.  

I defined:
- **Requirements** → What problem I’m solving (job scams, ghost jobs, LinkedIn risks)  
- **Design** → Modular analyzer system and scoring approach  
- **Tasks** → Step-by-step implementation  

This helped me:
- Break down a complex idea into manageable pieces  
- Avoid rework when adding new features  
- Keep the system scalable as I added more analysis types  

Compared to pure vibe coding, this gave the project much more clarity and direction.

---

### Steering Docs  
Steering played a key role in shaping how HireShield communicates with users.  

Instead of giving absolute answers like “this is a scam,” I guided the system to:
- Use cautious, trust-building language  
- Explain *why* something is risky  
- Provide actionable next steps  

This was important because the goal of HireShield is not just detection, but helping users feel informed and confident in their decisions.

---

### MCP  
I did not deeply integrate MCP in this version, but through working on HireShield, I identified strong opportunities for it.  

In future iterations, MCP could enable:
- Domain verification (WHOIS, domain age, spoof detection)  
- Integration with threat intelligence APIs  
- Real-time company and recruiter validation  

This would take HireShield from a smart analyzer to a more fully connected verification system.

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
