import { GetStaticProps, GetStaticPaths } from "next";
import { useTranslations } from "next-intl";
import { locales } from "@/i18n/config";
import { getMeetingNote, getMeetingNotes } from "@/services/contentService";
import { MeetingNote } from "@/types/content";
import { formatDate } from "@/lib/format";
import Article from "@/components/common/Article";
import Seo from "@/components/ui/Seo";

export default function MeetingNotePage({
  note,
  locale,
}: {
  note: MeetingNote;
  locale: string;
}) {
  const t = useTranslations("meetings");

  return (
    <>
      <Seo title={note.title} />
      <Article
        back={{ href: `/${locale}#meetings`, label: t("back") }}
        title={note.title}
        byline={`${t("notes")}, ${formatDate(note.date, locale)}`}
        html={note.html}
      />
    </>
  );
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: locales.flatMap((locale) =>
    getMeetingNotes().map(({ slug }) => ({ params: { locale, slug } })),
  ),
  fallback: false,
});

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const locale = params?.locale as string;
  const note = getMeetingNote(params?.slug as string);
  if (!note) return { notFound: true };
  const messages = (await import(`../../../messages/${locale}.json`)).default;
  return { props: { messages, locale, note } };
};
