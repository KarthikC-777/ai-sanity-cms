import { SanityDocument } from "next-sanity";

// TODO: Deprecate?
export const validateSEOFields = (draft: SanityDocument) => {
  const errors: string[] = [];
  const seo = draft?.seo;

  if (!seo?.metaTitle || seo?.metaTitle?.trim() === "")
    errors.push("metaTitle");
  if (!seo?.metaDescription || seo?.metaDescription?.trim() === "")
    errors.push("metaDescription");
  if (!seo?.openGraph?.title || seo?.openGraph?.title?.trim() === "")
    errors.push("openGraph.title");
  if (
    !seo?.openGraph?.description ||
    seo?.openGraph?.description?.trim() === ""
  )
    errors.push("openGraph.description");
  if (!seo?.openGraph?.photo) errors.push("openGraph.photo");
  if (!seo?.seoKeywords) errors.push("seoKeywords");

  return errors;
};
