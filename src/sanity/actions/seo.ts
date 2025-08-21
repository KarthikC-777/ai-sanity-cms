import { useState, useEffect } from "react";
import { useDocumentOperation } from "sanity";
import { SanityDocument } from "next-sanity";
import { SEOData } from "@/sanity/interfaces/seo-data.interface";

const generateSEOData = (draft: SanityDocument): SEOData => ({
  // TODO: Pull keywords from taxonomy. Select image from content.
  metaTitle:
    draft?.seo?.metaTitle && draft?.seo?.metaTitle !== ""
      ? draft?.seo?.metaTitle
      : draft.title,
  metaDescription:
    draft?.seo?.metaDescription && draft?.seo?.metaDescription !== ""
      ? draft?.seo?.metaDescription
      : draft.description,
  seoKeywords: draft?.seo?.seoKeywords || undefined,
  openGraph: {
    title:
      draft?.seo?.openGraph?.metaTitle &&
      draft?.seo?.openGraph?.metaTitle !== ""
        ? draft?.seo?.openGraph?.metaTitle
        : draft.title,
    description:
      draft?.seo?.openGraph?.metaDescription &&
      draft?.seo?.openGraph?.metaDescription !== ""
        ? draft?.seo?.openGraph?.metaDescription
        : draft.description,
    photo: draft?.seo?.openGraph?.photo || undefined,
  },
});

function SEOAction(props: SanityDocument) {
  const { patch, publish } = useDocumentOperation(props.id, props.type);
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    if (isPublishing && !props.draft) {
      setIsPublishing(false);
    }
  }, [isPublishing, props.draft]);

  const handleSetSEO = () => {
    setIsPublishing(true);

    const seoData = generateSEOData(props.draft);

    patch.execute([
      {
        set: {
          seo: seoData,
        },
      },
    ]);

    props.onComplete();
  };

  return {
    disabled: publish.disabled,
    label: "Set SEO",
    onHandle: handleSetSEO,
  };
}

export { SEOAction, generateSEOData };
