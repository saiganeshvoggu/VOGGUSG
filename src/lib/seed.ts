// Initial content. Source of truth for supabase/seed.sql (npm run seed:sql)
// and the fallback shown when Supabase is not configured.
import type { Content } from "./types.ts";

const REPO = "https://github.com/saiganeshvoggu/soc-analyst-portfolio";
const folder = (f: string) => `${REPO}/tree/main/${f}`;
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const row = (n: number, sort_order: number) => ({ id: id(n), visible: true, sort_order });

const soc = (n: number, title: string, description: string, dir: string, tags: string[], featured = false) => ({
  ...row(n, n),
  category: "soc" as const,
  title,
  description,
  highlights: [],
  tags,
  repo_url: folder(dir),
  docs_url: "",
  images: [],
  featured,
});

export const seed: Content = {
  settings: {
    name: "Sai Ganesh Voggu",
    headline: "SOC Analyst | Threat Detection & Incident Response | Microsoft Sentinel | CompTIA Security+",
    location: "Karimnagar, Telangana, India",
    email: "sgvoggu@gmail.com",
    phone: "+91 7207981236",
    github_url: "https://github.com/saiganeshvoggu/",
    portfolio_repo_url: REPO,
    hero_title: "I triage alerts, investigate incidents and write the runbook afterwards.",
    hero_intro:
      "SOC analyst with commercial experience in a HIPAA-regulated, 2,000+ user environment spanning India and the United States. CompTIA Security+ CE certified and pursuing CySA+.",
    availability: "Open to SOC Analyst, Security Analyst and Incident Response roles with MNCs, GCCs and global security teams.",
    summary: [
      "SOC Analyst with commercial experience triaging 25–55 security alerts daily across SentinelOne, Arctic Wolf, and Microsoft Purview within a HIPAA-regulated, 2,000+ user enterprise environment spanning India and the United States.",
      "Independently built a 19-module hands-on security lab (200+ artifacts, 65+ evidence screenshots) covering Microsoft Sentinel, KQL, Splunk, Sysmon, and MITRE ATT&CK technique mapping.",
      "Holds CompTIA Security+ CE (valid 2025–2028) and a Postgraduate Certificate in Data Science from the University of Essex, UK.",
      "Pursuing CompTIA CySA+.",
      "Targeting SOC Analyst, Security Analyst, and Incident Response roles with MNCs, GCCs, and global cybersecurity organisations.",
    ].join("\n\n"),
    learning: "Learning SAP CPI / SAP Integration Suite.",
    seo_title: "Sai Ganesh Voggu | SOC Analyst",
    seo_description:
      "SOC Analyst portfolio: threat detection, incident response, Microsoft Sentinel, KQL, Splunk, CompTIA Security+. Karimnagar, India.",
    resume_path: null,
  },
  skills: (
    [
      ["SIEM & Monitoring", "Microsoft Sentinel (KQL), Splunk (SPL), Arctic Wolf, SentinelOne, Zoho Service Desk (ITSM)"],
      ["Endpoint Security", "SentinelOne, Microsoft Defender for Endpoint, Absolute Software, Sysmon"],
      ["Email & Cloud Security", "Microsoft 365 Defender, Exchange Admin Centre, Microsoft Purview (DLP), SPF/DKIM/DMARC Analysis"],
      ["Identity & Access", "Azure Active Directory, Conditional Access, MFA, IAM"],
      ["Threat Intelligence", "VirusTotal, URLScan, IOC Extraction & Analysis, Malware Triage"],
      ["Frameworks", "MITRE ATT&CK (T1003, T1059, T1566), Cyber Kill Chain, NIST CSF (Awareness), ISO 27001 (Awareness)"],
      ["Networking", "TCP/IP, DNS, Firewall Concepts, Network Traffic Analysis"],
      ["Vulnerability Management", "CVE Research, Patch Remediation Tracking, Remediation Status Reporting"],
      ["Scripting", "KQL, SPL, Python (basic), PowerShell (basic)"],
      ["Cloud", "Microsoft Azure (Sentinel lab deployment), AWS (SAA — expired June 2025)"],
      ["Compliance", "HIPAA-regulated environment, DLP policy management, SOC runbook authorship, ITSM case management"],
    ] as const
  ).map(([name, items], i) => ({ ...row(100 + i, i), name, items })),
  experience: [
    {
      ...row(200, 0),
      role: "Associate SOC Analyst",
      company: "NB Healthcare Technologies (NationsBenefits India)",
      start_date: "2022-11-01",
      end_date: "2023-08-01",
      bullets: [
        "Triaged and investigated 25–55 security alerts daily across SentinelOne, Arctic Wolf, and Zoho Service Desk, protecting a 2,000+ user enterprise operating under HIPAA compliance across India and US offices.",
        "Escalated approximately 10 confirmed incidents per day to Tier-2 analysts and Information Security Engineers, maintaining SLA adherence with documented handoffs.",
        "Investigated failed login attempts, BitLocker recovery events, DLP incidents, email quarantine alerts, and endpoint security events.",
        "Applied MITRE ATT&CK classification to categorise and validate findings.",
        "Enforced DLP controls through Microsoft Purview.",
        "Administered Microsoft 365 security operations, Exchange Online access controls, mobile device policies, and email quarantine workflows.",
        "Monitored endpoint health and security events using Absolute Software and SentinelOne.",
        "Authored SOC runbooks and SOPs for failed authentication, BitLocker recovery, and SEV-C incident response.",
        "Tracked CVE remediation priorities for Microsoft 365 and ERP platforms.",
        "Performed Azure Active Directory provisioning, group membership management, and access policy reviews under senior oversight.",
      ],
    },
  ],
  projects: [
    soc(1, "Microsoft Sentinel", "End-to-end SIEM deployment on Azure: Log Analytics Workspace, data connectors, Windows Security Events ingestion and 15+ KQL detection queries.", "11_microsoft_sentinel", ["KQL", "Azure", "SIEM"], true),
    soc(2, "Splunk & Sysmon", "Endpoint telemetry configuration and SPL-based process creation and command-line analysis.", "07_splunk", ["SPL", "Sysmon"], true),
    soc(3, "MITRE ATT&CK Mapping", "Technique-level analysis of T1003, T1059 and T1566.", "09_mitre_attack", ["T1003", "T1059", "T1566"], true),
    soc(4, "Windows Event Log Analysis", "Analysis of Event IDs 4624, 4625, 4634 and 4672.", "10_windows_event_logs", ["Windows", "Event IDs"]),
    soc(5, "Threat Intelligence", "IOC extraction and domain reputation analysis using VirusTotal and URLScan.", "06_threat_intelligence", ["VirusTotal", "URLScan"]),
    soc(6, "Email Security", "SPF, DKIM and DMARC header analysis using MXToolbox.", "05_email_security", ["SPF", "DKIM", "DMARC"]),
    soc(7, "SOC Case Management", "Structured incident case files, severity classification and escalation workflows.", "15_soc_case_management", ["Cases", "Escalation"]),
    {
      ...row(8, 8),
      category: "personal",
      title: "SAI OS and the SAION assistant",
      description:
        "SAI OS (Sovereign Artificial Intelligence Operating System) is a self-directed, privacy-first personal AI operating system with SAION as its assistant, developed under the AI SG (Artificial Intelligence Sovereign Group) concept. A verified integration milestone connects SAION to a private, read-only Personal Second Brain knowledge source with controlled retrieval and fallback behavior. Claude Code accesses approved technical knowledge through a local MCP integration exposing two read-only tools.",
      highlights: [
        "The original idea and project vision are mine.",
        "I define the architecture and roadmap and make the project decisions.",
        "I work on implementation, testing, integration and version control, using AI development tools as technical assistance.",
        "Areas of interest: privacy-first AI, intelligent automation, orchestration and multi-agent systems.",
        "Personal Second Brain integration: private, read-only knowledge retrieval with controlled fallback behavior.",
        "Claude Code MCP integration exposes two read-only knowledge tools for approved technical context.",
        "Integration validation: 306 SAION tests and 23 connector tests passed.",
      ],
      tags: ["Privacy-first AI", "Automation", "Orchestration", "Multi-agent systems", "Personal Second Brain", "MCP", "Knowledge Retrieval"],
      repo_url: "",
      docs_url: "",
      images: [],
      featured: true,
    },
  ],
  certifications: (
    [
      ["CompTIA Security+ CE", "CompTIA", "active", "May 2025 to May 2028"],
      ["CompTIA CySA+", "CompTIA", "in_progress", "In progress"],
      ["Microsoft Student SOC Program – Foundations", "Microsoft", "completed", "September 2025"],
      ["AWS Solutions Architect – Associate", "Amazon Web Services", "expired", "Expired June 2025"],
      ["Mastercard Cybersecurity Job Simulation", "Forage", "completed", "September 2025"],
      ["Tata Cybersecurity Analyst Job Simulation", "Forage", "completed", "September 2025"],
      ["Fujitsu Cybersecurity Virtual Experience", "Springpod", "completed", "September 2025"],
    ] as const
  ).map(([title, issuer, status, date_label], i) => ({ ...row(300 + i, i), title, issuer, status, date_label })),
  education: [
    { ...row(400, 0), qualification: "Postgraduate Certificate (PGCert) in Data Science", institution: "University of Essex, United Kingdom", date_label: "December 2024" },
    { ...row(401, 1), qualification: "Bachelor of Technology (B.Tech), Computer Science Engineering", institution: "Jyothishmathi Institute of Technology and Science, Karimnagar", date_label: "January 2021" },
  ],
};
