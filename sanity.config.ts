import Logo from "@/components/logo";
import { apiVersion, dataset, projectId } from "@/sanity/env";
import { schemaTypes } from "@/sanity/schema";
import structure from "@/sanity/struct";
import { dashboardTool, projectInfoWidget } from "@sanity/dashboard";
import { table } from "@sanity/table";
import { visionTool } from "@sanity/vision";
import {
  defineConfig,
  DocumentActionComponent,
  DocumentActionsContext,
} from "sanity";
import { documentListWidget } from "sanity-plugin-dashboard-widget-document-list";
import ContainerPublishAction from "./src/sanity/actions/container-publish.action";
import { OrphanContainerDeleteWidget } from "./src/sanity/actions/orphan-container-delete-widget";
import OpenPublishToReviewAction from "./src/sanity/actions/workflow-panel-action";
import DeleteCollectionAction from "./src/sanity/components/delete-action-component";

export default defineConfig({
  name: "default",
  title: "Code and Theory",
  basePath: "/studio",
  projectId: projectId,
  dataset: dataset,
  icon: Logo,

  plugins: [
    structure,
    dashboardTool({
      widgets: [
        projectInfoWidget({ layout: { width: "small" } }),

        documentListWidget({
          title: "Last edited",
          order: "_updatedAt desc",
          showCreateButton: false,
          limit: 5,
          types: ["collection"],
          layout: { height: "small", width: "small" },
        }),
        documentListWidget({
          showCreateButton: false,
          title: "Pending Taxonomy Review",
          limit: 5,
          types: ["collection"],
          apiVersion: apiVersion,
          query:
            '*[_type == "collection" && review==true && analyzed==true && !(analysis==undefined)]',
          order: "_updatedAt desc",
          layout: { height: "small", width: "small" },
        }),
        documentListWidget({
          showCreateButton: false,
          title: "Collections Pending Approval",
          limit: 5,
          types: ["collection"],
          apiVersion: apiVersion,
          query:
            '*[_type == "collection" && review==true && analysis==undefined && analyzed==true && embeddings==true && defined(approved) && approved==false]',
          order: "_updatedAt desc",
          layout: { height: "small", width: "small" },
        }),
        documentListWidget({
          showCreateButton: false,
          title: "Embedding Failed for Collections",
          limit: 5,
          types: ["collection"],
          apiVersion: apiVersion,
          query: '*[_type == "collection" && embedFailure==true ]',
          order: "_updatedAt desc",
          layout: { height: "small", width: "small" },
        }),
        documentListWidget({
          showCreateButton: false,
          title: "Analysis Failed for Collections",
          limit: 5,
          types: ["collection"],
          apiVersion: apiVersion,
          query: '*[_type == "collection" && analysisFailure==true ]',
          order: "_updatedAt desc",
          layout: { height: "small", width: "small" },
        }),
        {
          name: "orphan-container-cleanup",
          layout: { width: "small", height: "auto" },
          component: OrphanContainerDeleteWidget,
        },
      ],
    }),
    visionTool({ title: "Data" }),
    table(),
  ],
  document: {
    actions: (
      prev: DocumentActionComponent[],
      context: DocumentActionsContext,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ): any => {
      if (context.schemaType === "container") {
        return prev.map((action) =>
          action.action === "publish" ? ContainerPublishAction : action,
        );
      }

      const result = prev.map((originalAction) => {
        return context.schemaType === "collection" &&
          originalAction.action === "publish"
          ? OpenPublishToReviewAction
          : originalAction.action === "delete"
            ? DeleteCollectionAction
            : originalAction;
      });
      if (context.schemaType !== "collection") {
        result.pop();
        result.pop();
      }

      return result;
    },
  },

  schema: {
    types: schemaTypes,
  },
});
