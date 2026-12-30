import React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";

const PHOTO = "h-[clamp(260px,34vw,520px)] w-0 min-w-0 object-cover";

const PhotoStrip: React.FC = () => {
  const t = useTranslations("photos");
  return (
    <div className="flex flex-wrap gap-2">
      <Image
        src="/images/home/audience.jpg"
        alt={t("audience")}
        width={1600}
        height={1067}
        className={`${PHOTO} flex-[3_1_340px] object-[50%_80%]`}
      />
      <Image
        src="/images/home/friends.jpg"
        alt={t("friends")}
        width={1600}
        height={1067}
        className={`${PHOTO} flex-[2_1_340px] object-[40%_30%]`}
      />
    </div>
  );
};

export default PhotoStrip;
