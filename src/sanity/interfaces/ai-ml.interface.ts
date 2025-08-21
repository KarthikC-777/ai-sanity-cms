interface Classification {
  name?: string;
  _id: string;
}

interface CollectionTypes {
  deliverable?: Classification[];
  company?: Classification[];
  industry?: Classification[];
  location?: Classification[];
  capability?: Classification[];
  service?: Classification[];
  award?: Classification[];
  tag?: Classification[];
}

interface ContainerClassification {
  capability?: Classification[];
  service?: Classification[];
  deliverable?: Classification[];
  company?: Classification[];
  industry?: Classification[];
  location?: Classification[];
  award?: Classification[];
  tag?: Classification[];
}

interface Classifications {
  collection: CollectionTypes;
  containers: {
    [key: string]: ContainerClassification;
  };
}

interface AnalysisDataInterface {
  type: "collection" | "container";
  classifications: { [key: string]: CollectionTypes };
  prompts: {
    [key: string]: PromptInterface[];
  };
  variants: {
    [key: string]: VariantInterface[];
  };
}

export interface PromptJsonInterface {
  prompts: PromptInterface[];
}
export interface VariantsJsonInterface {
  variants: VariantInterface[];
}
interface PromptInterface {
  id: string;
  intent: string;
  tone: string;
  prompt_short_text: string;
  prompt_long_text: string;
  prompt_query: string;
}

interface VariantInterface {
  id: string;
  intent: string;
  tone: string;
  text: string;
}

export type {
  AnalysisDataInterface,
  Classification,
  Classifications,
  CollectionTypes,
  ContainerClassification,
  PromptInterface,
  VariantInterface,
};
