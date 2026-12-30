// Who runs the club. The team page and the research groups both read this file,
// so changing a lead here updates every page.

// Each key is translated under "groups" in src/messages. The tag is the one
// used in content/projects/*.md, and drives the filter on the projects page.
export const researchGroups = [
  { key: "safety", tag: "AI Safety" },
  { key: "agents", tag: "AI Agents" },
  { key: "physicalAI", tag: "Physical AI" },
  { key: "science", tag: "AI for Science" },
  { key: "lifeSciences", tag: "Life Sciences" },
] as const;

export type GroupKey = (typeof researchGroups)[number]["key"];

// Each duty is translated under "duties" in src/messages.
export type DutyKey = "academicRelations" | "funding" | "marketing";

export interface TeamMember {
  name: string;
  coPresident?: boolean;
  leads: GroupKey[];
  duties: DutyKey[];
  linkedin: string;
  github: string;
}

export const teamMembers: TeamMember[] = [
  {
    name: "Anas Elghoudane",
    coPresident: true,
    leads: ["physicalAI"],
    duties: ["academicRelations"],
    linkedin: "https://www.linkedin.com/in/anas-elghoudane-a1240b2b6/",
    github: "https://github.com/Nas01010101",
  },
  {
    name: "Pierre Duhoux",
    coPresident: true,
    leads: ["safety"],
    duties: ["academicRelations"],
    linkedin: "https://www.linkedin.com/in/pierre-duhoux/",
    github: "https://github.com/pierreduh",
  },
  {
    name: "Alexandre Tancrède",
    coPresident: true,
    leads: ["science"],
    duties: [],
    linkedin: "https://www.linkedin.com/in/alexandre-tancr%C3%A8de/",
    github: "https://github.com/Alex64-1149",
  },
  {
    name: "William Caron-Bastarache",
    leads: ["agents"],
    duties: ["funding"],
    linkedin: "https://www.linkedin.com/in/william-caron-bastarache/",
    github: "https://github.com/will13cb",
  },
  {
    name: "Maryam Bani-Otero",
    leads: ["lifeSciences"],
    duties: [],
    linkedin: "https://www.linkedin.com/in/maryam-bani-otero/",
    github: "https://github.com/maryambani",
  },
  {
    name: "Quan Tran",
    leads: ["physicalAI"],
    duties: ["marketing"],
    linkedin: "https://www.linkedin.com/in/benhoangquan/",
    github: "https://github.com/benhoangquan",
  },
];

export function leadsOf(group: GroupKey): string[] {
  return teamMembers
    .filter((member) => member.leads.includes(group))
    .map((member) => member.name);
}

// Active members verified from LinkedIn
export const activeMembers = [
  {
    name: "Michael Diop",
    linkedin: "https://www.linkedin.com/in/michael-diop-1aa688270/",
  },
  {
    name: "Reem Habib",
    linkedin: "https://www.linkedin.com/in/reem-habib-2b121320a/",
  },
  {
    name: "Soumba Camara",
    linkedin: "https://www.linkedin.com/in/soumba-camara-31707b1a4/",
  },
  {
    name: "Amine Kobeissi",
    linkedin: "https://www.linkedin.com/in/amine-kobeissi/",
  },
];

export const advisors = [
  {
    name: "Arnaud Denis-Remillard",
    linkedin: "https://www.linkedin.com/in/arnaud-denis-remillard-25b3a8296/",
  },
  {
    name: "Jaydan Aladro Hawe",
    linkedin: "https://www.linkedin.com/in/jaydanaladro/",
  },
];
