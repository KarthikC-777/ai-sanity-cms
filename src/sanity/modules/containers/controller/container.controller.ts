import { NextResponse } from "next/server";
import { handleError } from "../../../util/error-handler";
import ContainerService from "../services/container.service";

export class ContainerController {
  private containerService: ContainerService;

  constructor() {
    this.containerService = new ContainerService();
  }

  getContainerById = async (id: string) => {
    try {
      const response = await this.containerService.getContainerById(id);
      if (response.length === 0) {
        return NextResponse.json(
          {
            statusCode: 404,
            message: "Container not found",
          },
          { status: 404 },
        );
      }
      return NextResponse.json(
        {
          statusCode: 200,
          data: response,
          message: "Container fetched successfully",
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  };

  getAllContainers = async (page: number = 1, limit: number = 10) => {
    try {
      const { containers, total } =
        await this.containerService.getAllContainers(page, limit);
      return NextResponse.json(
        {
          statusCode: 200,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
          },
          message: "Containers fetched successfully",
          data: containers,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  };
}
