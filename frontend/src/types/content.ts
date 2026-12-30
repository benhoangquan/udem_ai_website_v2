// Finished research outputs only: published papers and competition results.
export interface ResearchItem {
  slug: string;
  title: string;
  kind: "paper" | "competition";
  date: string;
  authors: string[];
  venue?: string; // conference, journal, workshop or competition name
  result?: string; // e.g. "Accepted", "3rd place / 1,200 teams"
  link?: string;
  summary?: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  status: "active" | "completed";
  order?: number; // position in its status group; projects without one come last
  lead: string;
  members: string[];
  tags: string[];
  link?: string;
  summary?: string;
}

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  author: string;
  summary?: string;
}

export interface Post extends PostMeta {
  html: string;
}

export interface MeetingNoteMeta {
  slug: string;
  title: string;
  date: string;
}

export interface MeetingNote extends MeetingNoteMeta {
  html: string;
}
