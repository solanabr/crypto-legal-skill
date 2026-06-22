---
title: Incident Response Workflow
description: Legal and operational response sequence for hacks, exploits, security incidents, data breaches, sanctions exposure, and regulatory disclosure obligations.
---

# Incident Response Workflow

This workflow applies when a protocol, company, DAO, exchange, wallet provider, infrastructure operator, or other crypto-related organization experiences a security incident.

Examples:

- Smart-contract exploit
- Private-key compromise
- Validator compromise
- Multisig compromise
- Bridge exploit
- Ransomware event
- Customer-data breach
- Insider theft
- Unauthorized token minting
- Infrastructure intrusion
- Sanctions-exposed theft proceeds

**Objective:** preserve evidence, reduce legal exposure, satisfy disclosure obligations, and maintain optionality for recovery.

**Confidence:** HIGH for response architecture; MEDIUM for jurisdiction-specific disclosure timing interpretation.
**Last statutory review:** 2026-06-15.

---

# Severity classification

## Critical

Any of:

- Customer funds stolen
- Protocol treasury compromised
- Validator or signing infrastructure compromised
- Active attacker access
- Material customer-data exposure
- Regulatory reporting likely
- Public disclosure unavoidable

Response begins immediately.

---

## High

Any of:

- Significant attempted compromise
- Partial service outage
- Limited customer-data exposure
- Third-party dependency compromise with downstream impact

Response begins immediately.

---

## Moderate

Any of:

- No confirmed theft
- No confirmed customer impact
- Incident contained
- Monitoring indicates elevated risk

Response begins within normal incident procedures.

---

# Hour 0-1

## 1. Preserve evidence

Do not:

- Delete logs
- Rebuild systems
- Rotate infrastructure prematurely
- Alter compromised environments unnecessarily

Preserve:

- System logs
- Cloud logs
- Access records
- Wallet activity
- On-chain transactions
- Communication records
- Security alerts

Legal defensibility depends heavily on evidence preservation.

---

## 2. Engage counsel

Contact:

- Internal legal team
- External incident-response counsel
- Privacy counsel (if personal data may be involved)
- Securities counsel (if disclosure obligations may arise)

Counsel should be engaged before public statements whenever practical.

### Why this matters

Counsel-directed investigations may preserve legal privilege in some jurisdictions.

Failure to engage counsel early can significantly complicate later litigation and regulatory response.

---

## 3. Notify cyber-insurance carrier

If cyber coverage exists:

- Review policy notice requirements
- Follow reporting procedures
- Preserve claim eligibility

Many policies require immediate notification.

Delay may jeopardize coverage.

---

## 4. Establish incident command

Assign:

| Role | Responsibility |
|--------|--------|
| Incident Lead | Overall coordination |
| Legal Lead | Regulatory and disclosure analysis |
| Security Lead | Technical investigation |
| Communications Lead | Internal and external messaging |
| Executive Sponsor | Business decisions |

Maintain a written decision log.

---

# Hour 0-24

## 5. Containment

Examples:

- Pause affected services
- Freeze compromised credentials
- Disable exposed infrastructure
- Restrict administrative access
- Suspend vulnerable integrations

### Important

Containment decisions can create legal consequences.

For example:

- Freezing assets may imply operational control
- Pausing a protocol may become evidence of centralized governance

Document the rationale for every action.

---

## 6. Forensics engagement

Retain qualified investigators.

Common providers:

- Chainalysis
- TRM Labs
- Mandiant
- Unit 42
- Kroll
- CrowdStrike

### Scope

Determine:

- Initial intrusion vector
- Assets affected
- Funds moved
- Data accessed
- Ongoing attacker access
- Attribution indicators

Do not assume theft amount until forensic confirmation.

---

## 7. Customer impact assessment

Determine:

| Question | Status |
|----------|---------|
| Funds affected? | Yes / No / Unknown |
| Personal data affected? | Yes / No / Unknown |
| Credentials exposed? | Yes / No / Unknown |
| Service interruption? | Yes / No / Unknown |

Unknown remains an acceptable answer early in the investigation.

Avoid speculation.

---

## 8. Regulatory triage

Determine whether the incident potentially triggers:

### Privacy

- GDPR
- UK GDPR
- LGPD
- State privacy laws

### Securities

- SEC disclosure rules
- Public-company reporting obligations

### AML

- Suspicious activity reporting
- Financial-crime reporting

### Sanctions

- OFAC exposure
- SDN exposure
- Mixer exposure

---

## 9. Public communications

Early statements should be:

- Fact-based
- Narrow
- Non-speculative

Avoid:

- Attribution claims
- Loss estimates without confirmation
- Assurances unsupported by evidence

Preferred language:

> Investigation ongoing. Facts may change as additional information becomes available.

---

# Hour 24-72

## 10. GDPR analysis

If EU personal data may be involved:

Evaluate Article 33 obligations.

### Trigger

Personal-data breach creating risk to rights and freedoms.

### Timing

Notification to the competent supervisory authority:

**Without undue delay and, where feasible, within 72 hours of becoming aware of the breach.**

If delayed:

- Reasons must be documented.

Reference:
- GDPR Art. 33

---

## 11. LGPD analysis

If Brazilian personal data may be involved:

Evaluate notification obligations to:

- ANPD
- Affected individuals (where required)

### Timing

LGPD and ANPD guidance generally require notification:

**Sem atraso injustificado** ("without unjustified delay").

Current ANPD guidance (as of 2026-06) interprets this as **notification within 48 hours of becoming aware of the breach** when feasible; consult counsel for jurisdiction-specific interpretation and any updates post-calendar-version.

If delay is unavoidable:
- Document reasons in writing.

Reference:
- Lei nº 13.709/2018, LGPD Art. 48
- ANPD incident-reporting guidance (Resolução CD/ANPD 4/2023 and current communications)

---

## 12. SEC cybersecurity disclosure

For SEC-reporting issuers:

Evaluate:

### Form 8-K Item 1.05

Material cybersecurity incidents may require disclosure.

### Core question

Would a reasonable investor consider the incident material?

Materiality assessment should involve:

- Counsel
- Security leadership
- Executive leadership

Reference:
- SEC 2023 Cybersecurity Disclosure Rules

---

## 13. Theft-tracing analysis

For stolen assets:

Identify:

- Destination wallets
- Exchange deposits
- Mixer interaction
- Bridge activity
- Cross-chain transfers

Track:

- Direct flows
- Indirect flows
- Associated entities

Document findings continuously.

---

# Sanctions Escalation Layer

## OFAC exposure

Immediately escalate if stolen assets touch:

- SDN-associated wallets
- Sanctioned entities
- DPRK-associated infrastructure
- Lazarus-linked wallets
- Known sanctioned services

---

## Mixer exposure

Immediately escalate if stolen assets move through:

- Tornado Cash
- Other mixer infrastructure
- Sanctioned privacy services

Sanctions counsel should be consulted before recovery actions.

---

## Required actions

Potential actions may include:

- OFAC consultation
- Voluntary self-disclosure analysis
- Enhanced tracing
- Counterparty notifications

Do not independently pursue recovery strategies that may create sanctions exposure.

---

# Recovery Evaluation

Evaluate:

- Technical recovery options
- White-hat negotiations
- Settlement proposals
- Law-enforcement coordination
- Civil litigation

Each option should be reviewed separately by counsel.

Recovery efforts may create additional legal obligations.

---

# Law Enforcement Coordination

Potential agencies include:

| Jurisdiction | Agency |
|-------------|---------|
| US | FBI, Secret Service, DOJ |
| EU | National authorities, Europol |
| Brazil | Polícia Federal |
| Other | Local competent authorities |

Counsel should generally coordinate initial engagement.

---

# Documentation Requirements

Maintain:

- Timeline of events
- Decisions taken
- Communications issued
- Regulatory notifications
- Forensic findings
- Recovery efforts

Assume every document may later be reviewed by:

- Regulators
- Courts
- Auditors
- Insurers
- Opposing counsel

---

# Escalation Triggers

Immediate counsel escalation required:

- Personal-data breach
- Material theft
- OFAC exposure
- Sanctioned-wallet exposure
- Mixer exposure
- Regulator contact
- Customer-fund loss
- Public-company disclosure questions
- Any trigger listed in CLAUDE.md § Escalation Triggers (Hard Stops) #1-6:
  - Sanctions / OFAC exposure
  - Criminal exposure (money laundering, fraud, unauthorized practice of finance)
  - Formal regulator contact (subpoena, Wells notice, ofício CVM, BaFin inquiry, ANPD investigation)
  - Pending litigation

**See CLAUDE.md § Escalation Triggers for mandatory counsel engagement before continuing analysis.**

---

# Output Checklist

Before closing the first response cycle, confirm:

- [ ] Evidence preserved
- [ ] Counsel engaged
- [ ] Insurance notified
- [ ] Forensics retained
- [ ] Customer impact assessed
- [ ] Regulatory review completed
- [ ] Sanctions review completed
- [ ] Disclosure obligations reviewed
- [ ] Decision log maintained

---

# Notification Templates

Pre-written templates for common jurisdictional notifications are available in:

- `templates/incident-notification-gdpr.md` — GDPR Art. 33 supervisory authority notice
- `templates/incident-notification-lgpd.md` — LGPD Art. 48 + ANPD notification
- `templates/incident-notification-sec.md` — SEC Form 8-K Item 1.05 cybersecurity incident disclosure

Each template includes:
- Regulatory language
- Evidence requirements
- Key dates and submission procedures
- Cross-jurisdictional considerations

Customize per incident facts with counsel review before submission.

---

# 30-Day Post-Incident Review

After the acute phase (72 hours) has passed:

- Review all decisions and communications for accuracy
- Conduct lessons-learned meeting (security, legal, operations, executive)
- Update incident-response playbook based on findings
- Assess insurance claim status and coverage adequacy
- Determine whether regulatory follow-ups or additional disclosures are required
- Archive decision log and forensic findings (maintain for minimum 3 years or as statute requires)

---

*Current as of 2026-06. Confidence: HIGH for incident-response architecture; MEDIUM for jurisdiction-specific disclosure interpretation and evolving sanctions guidance. Informational only — not legal advice.*