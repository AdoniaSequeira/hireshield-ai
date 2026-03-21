# Requirements Document

## Introduction

HireShield is an AI-powered job opportunity credibility checker that helps job seekers — especially students and early-career applicants — identify scam job postings, ghost jobs, phishing links, and suspicious recruiter behavior. Users paste a job posting, recruiter email, or URL and receive an Opportunity Credibility Score backed by evidence-based explanations, a confidence level, and a "Before You Apply" checklist.

## Glossary

- **HireShield**: The application described in this document.
- **Job_Posting**: A block of text describing a job opportunity, pasted by the user.
- **Recruiter_Email**: An email message from a recruiter, pasted by the user.
- **URL**: A web link submitted by the user for safety analysis.
- **Scam_Analyzer**: The module that detects known scam patterns in job postings and recruiter emails.
- **Ghost_Job_Analyzer**: The module that detects signals indicating a job listing may not represent a real open position.
- **Recruiter_Trust_Analyzer**: The module that evaluates recruiter credibility signals.
- **Link_Safety_Analyzer**: The module that evaluates the safety of submitted URLs.
- **Company_Credibility_Analyzer**: The module that evaluates company legitimacy signals.
- **Scoring_Engine**: The module that aggregates module outputs into an Opportunity Credibility Score.
- **Opportunity_Credibility_Score**: A numeric score (0–100) representing the overall credibility of a job opportunity.
- **Confidence_Level**: A qualitative indicator (Low / Medium / High) of how certain HireShield is in its analysis.
- **Inconclusive_State**: A result state when insufficient signals exist to make a determination.
- **Checklist**: The "Before You Apply" checklist generated per analysis.
- **Feedback_Loop**: The mechanism by which users submit corrections or confirmations of analysis results.
- **PII**: Personally Identifiable Information.

---

## Requirements

### Requirement 1: Job Input Submission

**User Story:** As a job seeker, I want to paste a job posting, recruiter email, or URL into HireShield, so that I can get an analysis of its credibility.

#### Acceptance Criteria

1. THE HireShield SHALL accept plain-text input representing a job posting or recruiter email of up to 10,000 characters.
2. THE HireShield SHALL accept a URL as a standalone input for link safety analysis.
3. WHEN a user submits an empty input, THE HireShield SHALL display a validation error and prevent analysis from starting.
4. WHEN a user submits input containing fewer than 20 characters (excluding URLs), THE HireShield SHALL display a warning that the input may be too short for reliable analysis.
5. WHEN a user submits input exceeding 10,000 characters, THE HireShield SHALL truncate the input to 10,000 characters and notify the user.

---

### Requirement 2: Job Authenticity and Scam Pattern Analysis

**User Story:** As a job seeker, I want HireShield to detect known scam patterns in a job posting or recruiter email, so that I can avoid fraudulent opportunities.

#### Acceptance Criteria

1. WHEN a job posting or recruiter email is submitted, THE Scam_Analyzer SHALL evaluate the text for known scam signals including: requests for payment, requests for personal financial information, unrealistic salary promises, vague job descriptions, and urgency pressure tactics.
2. WHEN one or more scam signals are detected, THE Scam_Analyzer SHALL return a list of detected signals with a brief explanation for each.
3. WHEN no scam signals are detected, THE Scam_Analyzer SHALL return a clean result with a confidence level.
4. IF the Scam_Analyzer cannot determine a result due to insufficient input, THEN THE Scam_Analyzer SHALL return an Inconclusive_State result.

---

### Requirement 3: Ghost Job Detection

**User Story:** As a job seeker, I want HireShield to identify ghost job listings, so that I don't waste time applying to positions that aren't actively being filled.

#### Acceptance Criteria

1. WHEN a job posting is submitted, THE Ghost_Job_Analyzer SHALL evaluate signals including: posting age indicators, generic or recycled job description language, absence of specific role details, and lack of identifiable hiring manager or team context.
2. WHEN ghost job signals are detected, THE Ghost_Job_Analyzer SHALL return the detected signals with explanations.
3. WHEN no ghost job signals are detected, THE Ghost_Job_Analyzer SHALL return a clean result with a confidence level.
4. IF the Ghost_Job_Analyzer cannot determine a result due to insufficient input, THEN THE Ghost_Job_Analyzer SHALL return an Inconclusive_State result.

---

### Requirement 4: Recruiter Trust Analysis

**User Story:** As a job seeker, I want HireShield to evaluate recruiter credibility, so that I can distinguish legitimate recruiters from bad actors.

#### Acceptance Criteria

1. WHEN a recruiter email is submitted, THE Recruiter_Trust_Analyzer SHALL evaluate signals including: use of free email domains (e.g., gmail.com, yahoo.com) for corporate outreach, mismatched sender name and email domain, generic greeting without personalization, and requests for sensitive information upfront.
2. WHEN suspicious recruiter signals are detected, THE Recruiter_Trust_Analyzer SHALL return the detected signals with explanations.
3. WHEN no suspicious signals are detected, THE Recruiter_Trust_Analyzer SHALL return a clean result with a confidence level.
4. IF the Recruiter_Trust_Analyzer cannot determine a result due to insufficient input, THEN THE Recruiter_Trust_Analyzer SHALL return an Inconclusive_State result.

---

### Requirement 5: Link Safety Analysis

**User Story:** As a job seeker, I want HireShield to check links in job postings and recruiter emails for phishing or malicious content, so that I don't accidentally visit dangerous websites.

#### Acceptance Criteria

1. WHEN a URL is submitted or extracted from submitted text, THE Link_Safety_Analyzer SHALL evaluate the URL for signals including: use of URL shorteners, domain age indicators, lookalike domain names (typosquatting), and mismatched display text vs. actual URL.
2. WHEN a suspicious link is detected, THE Link_Safety_Analyzer SHALL return the flagged URL with the specific signal detected and an explanation.
3. WHEN a link appears safe, THE Link_Safety_Analyzer SHALL return a clean result with a confidence level.
4. IF the Link_Safety_Analyzer cannot determine a result due to an unresolvable or malformed URL, THEN THE Link_Safety_Analyzer SHALL return an Inconclusive_State result.
5. WHEN text input is submitted, THE Link_Safety_Analyzer SHALL extract all URLs present in the text and analyze each one.

---

### Requirement 6: Company Credibility Signals

**User Story:** As a job seeker, I want HireShield to evaluate the credibility of the hiring company, so that I can verify the company is legitimate before applying.

#### Acceptance Criteria

1. WHEN a job posting or recruiter email is submitted, THE Company_Credibility_Analyzer SHALL evaluate signals including: presence of a verifiable company name, consistency between company name and email domain, and presence of a physical address or verifiable online presence.
2. WHEN low-credibility company signals are detected, THE Company_Credibility_Analyzer SHALL return the detected signals with explanations.
3. WHEN company signals appear credible, THE Company_Credibility_Analyzer SHALL return a clean result with a confidence level.
4. IF the Company_Credibility_Analyzer cannot identify a company name in the input, THEN THE Company_Credibility_Analyzer SHALL return an Inconclusive_State result.

---

### Requirement 7: Opportunity Credibility Score

**User Story:** As a job seeker, I want to see a single credibility score for a job opportunity, so that I can quickly understand the overall risk level.

#### Acceptance Criteria

1. WHEN all applicable module analyses are complete, THE Scoring_Engine SHALL compute an Opportunity_Credibility_Score as a numeric value between 0 and 100 inclusive.
2. THE Scoring_Engine SHALL assign a risk label to the score: "High Risk" (0–39), "Moderate Risk" (40–69), or "Low Risk" (70–100).
3. THE Scoring_Engine SHALL compute a Confidence_Level of "Low", "Medium", or "High" based on the quantity and quality of signals available.
4. WHEN one or more modules return an Inconclusive_State, THE Scoring_Engine SHALL factor the inconclusive modules into the Confidence_Level rather than the score.
5. THE Scoring_Engine SHALL produce an evidence summary listing the top contributing signals to the score.

---

### Requirement 8: Before You Apply Checklist

**User Story:** As a job seeker, I want a personalized checklist of verification steps after analysis, so that I know what to do before submitting my application.

#### Acceptance Criteria

1. WHEN an analysis is complete, THE Checklist SHALL be generated based on the detected signals and risk level.
2. THE Checklist SHALL include at least one actionable item for each detected signal category.
3. WHEN the analysis returns a Low Risk result, THE Checklist SHALL include general best-practice verification steps.
4. THE Checklist SHALL present each item as a user-checkable action.

---

### Requirement 9: User Feedback Loop

**User Story:** As a job seeker, I want to submit feedback on HireShield's analysis, so that the system can improve over time and I can flag incorrect results.

#### Acceptance Criteria

1. WHEN an analysis result is displayed, THE HireShield SHALL present an option for the user to submit feedback indicating whether the result was accurate.
2. WHEN a user submits feedback, THE HireShield SHALL accept a rating (correct / incorrect / unsure) and an optional free-text comment of up to 500 characters.
3. WHEN feedback is submitted, THE HireShield SHALL confirm receipt with a success message.
4. THE HireShield SHALL store feedback submissions for future model improvement without linking feedback to any PII.

---

### Requirement 10: Privacy-First Design

**User Story:** As a job seeker, I want HireShield to handle my submitted content privately, so that my job search activity and personal data are not exposed or stored unnecessarily.

#### Acceptance Criteria

1. THE HireShield SHALL NOT persist submitted job posting text, recruiter email text, or URLs beyond the duration of a single analysis session.
2. THE HireShield SHALL NOT transmit submitted input to third-party services except as required for URL safety lookups, and SHALL disclose this in the UI.
3. WHEN a user's session ends or the page is closed, THE HireShield SHALL clear all submitted input and analysis results from client-side storage.
4. THE HireShield SHALL NOT require user account creation or login to perform an analysis.
5. IF any URL safety lookup service is used, THEN THE HireShield SHALL only transmit the URL itself and no surrounding context.

---

### Requirement 11: Inconclusive State Handling

**User Story:** As a job seeker, I want HireShield to clearly communicate when it cannot make a determination, so that I understand the limits of the analysis.

#### Acceptance Criteria

1. WHEN a module returns an Inconclusive_State, THE HireShield SHALL display a clear "Inconclusive" indicator for that module in the results UI.
2. WHEN all modules return an Inconclusive_State, THE HireShield SHALL display an overall "Inconclusive" result instead of an Opportunity_Credibility_Score.
3. WHEN an Inconclusive_State is displayed, THE HireShield SHALL provide a brief explanation of why the determination could not be made.
4. WHEN an Inconclusive_State is displayed, THE HireShield SHALL suggest what additional information the user could provide to improve the analysis.

---

### Requirement 12: Demo Success Criteria

**User Story:** As a hackathon judge, I want to see HireShield successfully analyze a set of representative job scenarios, so that I can evaluate the product's core value.

#### Acceptance Criteria

1. WHEN a known scam job posting is submitted, THE HireShield SHALL return a "High Risk" score with at least two detected scam signals.
2. WHEN a legitimate job posting from a known company is submitted, THE HireShield SHALL return a "Low Risk" score with a "High" or "Medium" Confidence_Level.
3. WHEN a recruiter email using a free email domain is submitted, THE Recruiter_Trust_Analyzer SHALL flag the free email domain as a suspicious signal.
4. WHEN a URL containing a lookalike domain is submitted, THE Link_Safety_Analyzer SHALL flag the domain as suspicious.
5. WHEN a ghost job posting with generic language and no specific role details is submitted, THE Ghost_Job_Analyzer SHALL detect at least one ghost job signal.
