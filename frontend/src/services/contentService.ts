import path from "path";
import { marked } from "marked";
import { getAllMarkdownFiles } from "@/lib/markdown";
import {
  MeetingNote,
  MeetingNoteMeta,
  Post,
  PostMeta,
  ProjectItem,
  ResearchItem,
} from "@/types/content";

// gray-matter parses unquoted YAML dates into Date objects, which Next cannot serialize.
const toDateString = (value: unknown): string =>
  value instanceof Date
    ? value.toISOString().slice(0, 10)
    : String(value ?? "");

const byDateDesc = <T extends { date: string }>(a: T, b: T) =>
  b.date.localeCompare(a.date);

// Files starting with "_" are templates and never rendered.
function load<T>(directory: string, locale?: string) {
  return getAllMarkdownFiles<T>(directory, locale)
    .map((file) => ({ ...file, slug: path.basename(file.filePath, ".md") }))
    .filter((file) => !file.slug.startsWith("_"));
}

export function getResearch(): ResearchItem[] {
  return load<Omit<ResearchItem, "slug">>("research")
    .map(({ data, content, slug }) => ({
      ...data,
      slug,
      date: toDateString(data.date),
      authors: data.authors ?? [],
      summary: data.summary || content.trim() || undefined,
    }))
    .map(dropUndefined)
    .sort(byDateDesc);
}

// A project is one file for both languages. title_fr and summary_fr are optional
// and fall back to the English.
type ProjectFrontmatter = Omit<ProjectItem, "slug"> & {
  title_fr?: string;
  summary_fr?: string;
};

export function getProjects(locale?: string): ProjectItem[] {
  return load<ProjectFrontmatter>("projects")
    .map(({ data: { title_fr, summary_fr, ...data }, content, slug }) => ({
      ...data,
      slug,
      title: (locale === "fr" && title_fr) || data.title,
      members: data.members ?? [],
      tags: data.tags ?? [],
      summary:
        (locale === "fr" && summary_fr) ||
        data.summary ||
        content.trim() ||
        undefined,
    }))
    .map(dropUndefined)
    .sort((a, b) =>
      a.status === b.status
        ? (a.order ?? Infinity) - (b.order ?? Infinity) ||
          a.title.localeCompare(b.title)
        : a.status === "active"
          ? -1
          : 1,
    );
}

function loadPosts(locale?: string) {
  return load<Omit<PostMeta, "slug">>("blog", locale).map(
    ({ data, content, slug }) => ({
      meta: dropUndefined({ ...data, slug, date: toDateString(data.date) }),
      content,
    }),
  );
}

export function getPosts(locale?: string): PostMeta[] {
  return loadPosts(locale)
    .map(({ meta }) => meta)
    .sort(byDateDesc);
}

export function getPost(slug: string, locale?: string): Post | null {
  const post = loadPosts(locale).find(({ meta }) => meta.slug === slug);
  if (!post) return null;
  return { ...post.meta, html: marked.parse(post.content, { async: false }) };
}

function loadMeetingNotes() {
  return load<{ title: string; type: string; startDateTime: unknown }>(
    "activities",
  )
    .filter(({ data }) => data.type === "meeting-note")
    .map(({ data, content, slug }) => ({
      meta: { slug, title: data.title, date: toDateString(data.startDateTime) },
      content,
    }));
}

export function getMeetingNotes(): MeetingNoteMeta[] {
  return loadMeetingNotes()
    .map(({ meta }) => meta)
    .sort(byDateDesc);
}

export function getMeetingNote(slug: string): MeetingNote | null {
  const note = loadMeetingNotes().find(({ meta }) => meta.slug === slug);
  if (!note) return null;
  // The page already shows the title, so drop a leading "# Title" line.
  const body = note.content.replace(/^\s*# .*\n/, "");
  return { ...note.meta, html: marked.parse(body, { async: false }) };
}

// Next.js getStaticProps rejects `undefined` values.
function dropUndefined<T extends object>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined),
  ) as T;
}
