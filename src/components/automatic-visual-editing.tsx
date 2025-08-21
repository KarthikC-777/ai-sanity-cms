"use client";

import { VisualEditing } from "next-sanity";
import { useEffect } from "react";

export function AutomaticVisualEditing() {
  useEffect(() => {
    //eslint-disable-next-line unicorn/prefer-global-this
    if (process.env.NEXT_PUBLIC_VERCEL_ENV !== "preview" && window === parent) {
      location.href = "/api/disable-draft";
    }
  }, []);

  return <VisualEditing />;
}
