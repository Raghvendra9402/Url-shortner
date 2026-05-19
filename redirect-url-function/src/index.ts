import type {
  APIGatewayProxyHandlerV2,
  APIGatewayProxyEventV2,
  APIGatewayProxyResultV2,
} from "aws-lambda";

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";
import dotenv from "dotenv";

dotenv.config();

const dbClient = new DynamoDBClient({
  region: "ap-south-1",
});

const docClient = DynamoDBDocumentClient.from(dbClient);

const table = process.env.TABLE_NAME;

export const handler: APIGatewayProxyHandlerV2 = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  try {
    const shortCode = event.pathParameters?.short_code;

    if (!shortCode) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: "code is required" }),
      };
    }

    const originalUrl = await docClient.send(
      new GetCommand({
        TableName: table,
        Key: { short_code: shortCode },
      }),
    );

    if (!originalUrl.Item) {
      return {
        statusCode: 404,
        body: JSON.stringify({ message: "invalid code" }),
      };
    }

    const destination = originalUrl.Item?.url;

    return {
      statusCode: 301,
      headers: {
        Location: destination,
        "Cache-Control": "no-cache",
      },
      body: JSON.stringify({ message: `Redirecting to ${destination}...` }),
    };
  } catch (error) {
    console.log(error);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: (error as Error).message }),
    };
  }
};
