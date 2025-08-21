import { Container } from "../../../../../sanity.types";
import { client } from "../../../lib/client";
import {
  GET_ALL_CONTAINER_DETAIL_QUERY,
  GET_CONTAINER_DETAIL_BY_ID_QUERY,
} from "../../../lib/queries";

export class ContainerService {
  async getContainerById(id: string): Promise<Container[]> {
    try {
      const container = await client.fetch(GET_CONTAINER_DETAIL_BY_ID_QUERY, {
        _id: id,
      });
      return container;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error fetching container:", error);
      throw new Error("Failed to fetch container");
    }
  }

  async getAllContainers(
    page: number = 1,
    limit: number = 10,
  ): Promise<{ containers: Container[]; total: number }> {
    try {
      const offset = (page - 1) * limit;

      const result = await client.fetch(GET_ALL_CONTAINER_DETAIL_QUERY, {
        offset: offset,
        end: offset + limit,
      });
      return {
        containers: result.containers,
        total: result.total,
      };
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error fetching containers:", error);
      throw new Error("Failed to fetch containers");
    }
  }
}

export default ContainerService;
