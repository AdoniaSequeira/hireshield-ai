# 🛡️ HireShield — Protecting Job Seekers in the AI Era  

An AI-powered platform that helps you verify job opportunities, detect scams, and make safer career decisions before you invest your time, money, or trust.

---

## 🎥 Demo & Project Resources  

👉 **Demo Video:** [Watch HireShield in Action](https://www.youtube.com/watch?v=fjduEb7Ai-M)  
👉 **Presentation (Hackathon Deck):** [View HireShield Presentation](https://www.canva.com/design/DAHEg3KnkLc/wXJIABBpX45PbzVd2tEoUw/view?utm_content=DAHEg3KnkLc&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=h803fddf8d6)

---

## 💭 Why I Built HireShield  

## 💭 Why I Built HireShield  

HireShield was inspired by patterns I consistently observed while working in university career services for nearly two years, where students frequently encountered unclear or potentially risky job opportunities.

From a systems perspective, the problem was not just the presence of scams, but the **lack of reliable signals to evaluate opportunity credibility** in modern hiring workflows.

Common scenarios included:
- “Training” or certification programs requiring upfront payment before employment  
- LinkedIn outreach from recruiters with unverifiable identities  
- Job postings that appeared legitimate but lacked real hiring intent (ghost jobs)  

What made these cases challenging was that they **passed traditional validation heuristics**:
- Well-written communication (often AI-generated)  
- Real company names or impersonation   

As a result, users were left without a clear way to:
- Assess whether an opportunity was trustworthy  
- Decide whether to continue engagement  
- Understand the potential risk (financial, data, or time)  

This highlighted a gap:  
> There is no standardized, accessible system for evaluating the credibility of job-related content in real time.

HireShield was built to address this gap by introducing a structured, AI-driven analysis layer that helps users make informed decisions based on risk signals rather than intuition alone.

---

## 🚨 The Problem  

Job scams today are no longer obvious.  

With AI, scammers can:
- Write perfectly polished recruiter messages  
- Mimic real companies and job descriptions  
- Create convincing LinkedIn outreach  
- Design fake training or certification programs tied to job offers  

This leads to:
- 💸 Financial loss (training fees, fake onboarding costs)  
- 🔐 Identity/data risks  
- ⏳ Time wasted on ghost jobs  
- 😞 Emotional stress and uncertainty  

Traditional advice like “watch for bad grammar” simply doesn work anymore.

---

## 👥 Target Users  

HireShield is designed for anyone navigating the job market, including:

- 🎓 Students and recent graduates  
- 💼 Early-career professionals  
- 🔄 Career switchers  
- 🌍 Anyone actively applying to jobs online  

Especially those who:
- Receive outreach via LinkedIn or email  
- Are exploring training/certification opportunities  
- Want to verify opportunities before applying

---

## 💡 The Solution  

HireShield is an AI-powered tool that helps job seekers quickly evaluate whether an opportunity is trustworthy.

Users can analyze:
- Job postings  
- Recruiter emails  
- LinkedIn messages  
- Suspicious links  
- Training / certification offers  

HireShield provides:
- 📊 **Credibility score (0–100)**  
- 🚩 **Risk signals**  
- ✅ **Clear next steps**

It also distinguishes between:
- **Scams → financial or data risk**  

---

## 🔑 Key Features  

- 🔍 **Job Posting Analysis** — detect suspicious patterns and inconsistencies  
- 💼 **LinkedIn Message Analysis** — identify fake recruiters and impersonation  
- 🎓 **Training / Certification Scam Detection** — flag “pay-to-get-hired” offers  
- 🔗 **Link Safety Analysis** — detect phishing or malicious links  
- 🏢 **Company Credibility Signals** — evaluate legitimacy indicators  
- 📋 **Copy Analysis Button** — easily copy results for reference or sharing  
- 🔐 **Privacy-first Design** — no user data stored  

---

## 🏗️ Design Decisions  

### Tech Stack  

- **React + TypeScript** → scalable and type-safe UI  
- **Vite** → fast, modern development experience  
- **OpenAI GPT-4** → contextual analysis of job-related content  
- **Kiro** → structured development using specs, hooks, and steering  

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
  Suspicious links are analyzed and flagged as risk signals — users are never encouraged to click or interact with them directly.

---

### Scalability  

- Modular architecture allows easy expansion  
- Future integration with APIs (job boards, verification systems)  
- Extendable to backend services for scaling  

---

## 🤖 How I Used Kiro  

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

```bash
git clone https://github.com/yourusername/hireshield-ai.git
cd hireshield-ai
npm install

Create .env:

VITE_OPENAI_API_KEY=your_key_here

Run locally:

npm run dev
📁 Notes
.env is not included for security
.env.example is provided
.kiro/ is included at the root to demonstrate specs, hooks, and steering usage
🌍 Final Thought

HireShield is not just a tool — it’s something I built after seeing real people struggle with uncertainty during their job search.

If it helps even one person avoid a scam, save their time, or feel more confident about an opportunity, then it’s already doing its job.
