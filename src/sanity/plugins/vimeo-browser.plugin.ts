import VimeoBrowser from "@/sanity/components/vimeo-browser";
import { definePlugin } from "sanity";

export default definePlugin(() => ({
  name: "vimeo-browser",
  tools: [
    {
      name: "vimeo-browser",
      title: "Vimeo Browser",
      component: VimeoBrowser,
    },
  ],
}));
