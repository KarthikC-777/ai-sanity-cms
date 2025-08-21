/* eslint-disable no-console */
import axios from "axios";
import { STATUS_CODE_CONSTANTS } from "../constants";
import { aiMlBaseUrl, aiXApiKey } from "../env";

export class AiMlApi {
  private baseURL: string;
  private xApiKey: string;

  constructor() {
    this.baseURL = aiMlBaseUrl;
    this.xApiKey = aiXApiKey;
  }

  async embedContent(collectionId: string): Promise<boolean> {
    console.log("AI ML embedContent api called");
    const body = {
      collection_ids: [collectionId],
    };

    return axios
      .post(`${this.baseURL}/embed`, body, {
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.xApiKey,
        },
      })
      .then((response) => {
        console.log("AI ML embedContent api response", response.data);
        return response.status === STATUS_CODE_CONSTANTS.ACCEPTED ||
          STATUS_CODE_CONSTANTS.SUCCESS
          ? response.data.job_id
          : false;
      })
      .catch((error: unknown) => {
        console.error("AI ML embedContent api error", error);
        return false;
      });
  }

  async analyzeContent(
    collectionId: string,
    taxonomySuggestionLimit: number,
  ): Promise<boolean | string> {
    console.log("AI ML analyzeContent api called");
    const body = {
      collection_id: collectionId,
      top_k: taxonomySuggestionLimit,
    };

    return axios
      .post(`${this.baseURL}/analyze`, body, {
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.xApiKey,
        },
      })
      .then((response) => {
        console.log("AI ML analyzeContent api response", response.data);
        return response.status === STATUS_CODE_CONSTANTS.ACCEPTED ||
          STATUS_CODE_CONSTANTS.SUCCESS
          ? response.data.job_id
          : false;
      })
      .catch((error: unknown) => {
        console.error("AI ML analyzeContent api error", error);
        return false;
      });
  }

  async analyzeCollection(
    collectionId: string,
    taxonomySuggestionLimit: number,
  ): Promise<boolean | string> {
    console.log("AI ML Analyze Collection api called");
    const body = {
      collection_id: collectionId,
      top_k: taxonomySuggestionLimit,
    };

    return axios
      .post(`${this.baseURL}/analyze_collection`, body, {
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.xApiKey,
        },
      })
      .then((response) => {
        console.log("AI ML analyzeContent api response", response.data);
        return response.status === STATUS_CODE_CONSTANTS.ACCEPTED ||
          STATUS_CODE_CONSTANTS.SUCCESS
          ? response.data.job_id
          : false;
      })
      .catch((error: unknown) => {
        console.error("AI ML analyzeContent api error", error);
        return false;
      });
  }

  async applyTaxonomies(
    collectionId: string,
    taxonomySuggestionLimit: number,
  ): Promise<boolean | string> {
    console.log("AI ML Analyze Collection api called");
    const body = {
      collection_id: collectionId,
      top_k: taxonomySuggestionLimit,
    };

    return axios
      .post(`${this.baseURL}/apply_container_taxonomies`, body, {
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.xApiKey,
        },
      })
      .then((response) => {
        console.log("AI ML analyzeContent api response", response.data);
        return response.status === STATUS_CODE_CONSTANTS.ACCEPTED ||
          STATUS_CODE_CONSTANTS.SUCCESS
          ? response.data.job_id
          : false;
      })
      .catch((error: unknown) => {
        console.error("AI ML analyzeContent api error", error);
        return false;
      });
  }

  async deleteCollection(collectionId: string): Promise<boolean | string> {
    console.log("AI ML deleteCollection api called");
    const body = {
      collection_id: collectionId,
    };

    return axios
      .post(`${this.baseURL}/delete`, body, {
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.xApiKey,
        },
      })
      .then((response) => {
        console.log("AI ML deleteCollection api response", response.data);
        return response.status === STATUS_CODE_CONSTANTS.ACCEPTED ||
          STATUS_CODE_CONSTANTS.SUCCESS
          ? response.data.job_id
          : false;
      })
      .catch((error: unknown) => {
        console.error("AI ML deleteCollection api error", error);
        return false;
      });
  }

  async deleteOrphanContainer(containerId: string): Promise<boolean | string> {
    console.log("AI ML deleteOrphan api called for container Id", containerId);
    const body = {
      container_id: containerId,
    };

    return axios
      .post(`${this.baseURL}/delete-orphaned-container`, body, {
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.xApiKey,
        },
      })
      .then((response) => {
        console.log("AI ML deleteOrphan api response", response.data);
        return response.status === STATUS_CODE_CONSTANTS.ACCEPTED ||
          STATUS_CODE_CONSTANTS.SUCCESS
          ? response.data.job_id
          : false;
      })
      .catch((error: unknown) => {
        console.error("AI ML deleteOrphan api error", error);
        return false;
      });
  }

  async analyzeContainerPrompts(containerId: string): Promise<boolean> {
    console.log("AI ML analyze prompts api called", containerId);
    const body = {
      container_id: containerId,
    };
    return axios
      .post(`${this.baseURL}/analyze_container_prompts`, body, {
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.xApiKey,
        },
      })
      .then((response) => {
        console.log("AI ML analyze prompts api response", response.data);
        return response.status === STATUS_CODE_CONSTANTS.ACCEPTED ||
          STATUS_CODE_CONSTANTS.SUCCESS
          ? response.data.job_id
          : false;
      })
      .catch((error: unknown) => {
        console.error("AI ML analyze prompts api error", error);
        return false;
      });
  }

  async analyzeContainerVariants(containerId: string): Promise<boolean> {
    console.log("AI ML analyze variants api called", containerId);
    const body = {
      container_id: containerId,
    };
    return axios
      .post(`${this.baseURL}/analyze_container_variants`, body, {
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.xApiKey,
        },
      })
      .then((response) => {
        console.log("AI ML analyze variants api response", response.data);
        return response.status === STATUS_CODE_CONSTANTS.ACCEPTED ||
          STATUS_CODE_CONSTANTS.SUCCESS
          ? response.data.job_id
          : false;
      })
      .catch((error: unknown) => {
        console.error("AI ML analyze variants api error", error);
        return false;
      });
  }
}
