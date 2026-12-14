export type Settings = {
  name: string;
  headline: string;
  location: string;
  email: string;
  phone: string;
  github_url: string;
  portfolio_repo_url: string;
  hero_title: string;
  hero_intro: string;
  availability: string;
  summary: string;
  learning: string;
  seo_title: string;
  seo_description: string;
  resume_path: string | null;
};

type Row = { id: string; visible: boolean; sort_order: number };

export type SkillGroup = Row & { name: string; items: string };
export type Experience = Row & {
  role: string;
  company: string;
  start_date: string;
  end_date: string | null;
  bullets: string[];
};
export type Project = Row & {
  category: "soc" | "personal";
  title: string;
  description: string;
  highlights: string[];
  tags: string[];
  repo_url: string;
  docs_url: string;
  images: string[];
  featured: boolean;
};
export type Certification = Row & {
  title: string;
  issuer: string;
  status: "active" | "in_progress" | "expired" | "completed";
  date_label: string;
};
export type Education = Row & { qualification: string; institution: string; date_label: string };

export type Content = {
  settings: Settings;
  skills: SkillGroup[];
  experience: Experience[];
  projects: Project[];
  certifications: Certification[];
  education: Education[];
};
