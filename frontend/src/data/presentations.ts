export interface Presentation {
  week: number;
  title: string;
  link: string;
}

export interface Semester {
  term: "winter" | "summer" | "fall"; // translated under "terms" in src/messages
  year: number;
  items: Presentation[];
}

// Newest semester first, weeks in order.
export const semesters: Semester[] = [
  {
    term: "winter",
    year: 2026,
    items: [
      {
        week: 1,
        title: "Introduction to artificial intelligence",
        link: "/presentations/w26/lecture1.pdf",
      },
      {
        week: 2,
        title: "Introduction to machine learning",
        link: "/presentations/w26/lecture2.pdf",
      },
    ],
  },
];
