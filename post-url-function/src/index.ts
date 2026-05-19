import type {
  APIGatewayProxyHandlerV2,
  APIGatewayProxyEventV2,
  APIGatewayProxyResultV2,
} from "aws-lambda";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  PutCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import random from "random-string-generator";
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
    let requestBody: any;
    requestBody = event.body ? JSON.parse(event.body) : {};
    const { url } = requestBody;

    const existing = await docClient.send(
      new QueryCommand({
        TableName: table,
        IndexName: "url",
        KeyConditionExpression: "#u = :url",
        ExpressionAttributeNames: { "#u": "url" },
        ExpressionAttributeValues: { ":url": url },
      }),
    );

    if (existing.Items && existing.Items.length > 0) {
      return {
        statusCode: 200,
        body: JSON.stringify({
          message: "Already shortened",
          shortCode: existing.Items[0]!.short_code,
        }),
      };
    }

    const shortCode = random(5);

    await docClient.send(
      new PutCommand({
        TableName: table,
        Item: {
          short_code: shortCode,
          url: url,
        },
      }),
    );

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "SHort url generated",
        shortCode: shortCode,
      }),
    };
  } catch (error) {
    console.log("ERROR:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: (error as Error).message }),
    };
  }
};
