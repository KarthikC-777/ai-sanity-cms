import ListCollections from "@/sanity/struct/collections";
import { getDefaultDocumentNode } from "@/sanity/struct/default-document-node";
import Singleton from "@/sanity/struct/singleton";
import TaxonomyStructure from "@/sanity/struct/taxonomy";
import { CogIcon, DashboardIcon, FolderIcon, HomeIcon } from "@sanity/icons";
import { StructureBuilder, structureTool } from "sanity/structure";
import PresentationStructure from "@/sanity/struct/presentation";
import AudienceStructure from "@/sanity/struct/audience";

export default structureTool({
  title: "Content",
  structure: (S: StructureBuilder) => {
    return S.list()
      .title("Content Operating System")
      .items([
        Singleton(S, "Home", "collection", "homepage-landing", HomeIcon),
        S.listItem()
          .title("About")
          .icon(FolderIcon)
          .child(
            S.list()
              .title("About Content")
              .items([
                Singleton(
                  S,
                  "About Us",
                  "collection",
                  "about-us-landing",
                  DashboardIcon,
                ),
                Singleton(
                  S,
                  "Our Network",
                  "collection",
                  "network-landing",
                  DashboardIcon,
                ),
                Singleton(
                  S,
                  "Our Partners",
                  "collection",
                  "partner-landing",
                  DashboardIcon,
                ),
                Singleton(
                  S,
                  "Our Services",
                  "collection",
                  "services-landing",
                  DashboardIcon,
                ),
                Singleton(
                  S,
                  "Our Locations",
                  "collection",
                  "locations-landing",
                  DashboardIcon,
                ),
                Singleton(
                  S,
                  "Careers",
                  "collection",
                  "careers-landing",
                  DashboardIcon,
                ),
              ]),
          ),
        S.listItem()
          .title("Work")
          .icon(FolderIcon)
          .child(
            S.list()
              .title("Work Content")
              .items([
                Singleton(
                  S,
                  "Our Work",
                  "collection",
                  "work-landing",
                  DashboardIcon,
                ),
                ListCollections(
                  S,
                  "Case Studies",
                  "collection",
                  "Work",
                  FolderIcon,
                  false,
                ),
                ListCollections(
                  S,
                  "RFP",
                  "collection",
                  "RFP",
                  FolderIcon,
                  false,
                ),
              ]),
          ),
        S.listItem()
          .title("News")
          .icon(FolderIcon)
          .child(
            S.list()
              .title("News Content")
              .items([
                Singleton(
                  S,
                  "Latest News",
                  "collection",
                  "news-landing",
                  DashboardIcon,
                ),
                ListCollections(
                  S,
                  "Stories",
                  "collection",
                  "News",
                  FolderIcon,
                  false,
                ),
                ListCollections(
                  S,
                  "Events",
                  "collection",
                  "Events",
                  FolderIcon,
                  false,
                ),
                ListCollections(
                  S,
                  "Press",
                  "collection",
                  "Press",
                  FolderIcon,
                  false,
                ),
                ListCollections(
                  S,
                  "Media Mentions",
                  "collection",
                  "Media",
                  FolderIcon,
                  false,
                ),
              ]),
          ),
        ListCollections(
          S,
          "Marketing",
          "collection",
          "Marketing",
          FolderIcon,
          false,
        ),
        S.listItem()
          .title("Utility")
          .icon(FolderIcon)
          .child(
            S.list()
              .title("Utility Content")
              .items([
                S.listItem()
                  .title("Legal")
                  .icon(FolderIcon)
                  .child(
                    S.list()
                      .title("Legal Content")
                      .items([
                        // TODO: Deprecate `legal-landing`
                        Singleton(
                          S,
                          "Legal",
                          "collection",
                          "legal-landing",
                          DashboardIcon,
                        ),
                        Singleton(
                          S,
                          "Terms of Use",
                          "collection",
                          "terms-of-use",
                          DashboardIcon,
                        ),
                        Singleton(
                          S,
                          "Privacy Policy",
                          "collection",
                          "privacy-policy",
                          DashboardIcon,
                        ),
                        Singleton(
                          S,
                          "Supply Chain",
                          "collection",
                          "supply-chain-statement",
                          DashboardIcon,
                        ),
                      ]),
                  ),
                Singleton(
                  S,
                  "Contact",
                  "collection",
                  "contact-landing",
                  DashboardIcon,
                ),
                Singleton(
                  S,
                  "Thank You",
                  "collection",
                  "thank-you-landing",
                  DashboardIcon,
                ),
                Singleton(S, "404", "collection", "404-landing", DashboardIcon),
                Singleton(S, "500", "collection", "500-landing", DashboardIcon),
              ]),
          ),
        S.divider(),
        TaxonomyStructure(S),
        AudienceStructure(S),
        PresentationStructure(S),
        S.listItem()
          .title("Settings")
          .icon(CogIcon)
          .child(
            S.editor()
              .id("settings")
              .schemaType("settings")
              .documentId("settings"),
          ),
      ]);
  },
  defaultDocumentNode: getDefaultDocumentNode,
});
