import "dotenv/config";

import fastifyCors from "@fastify/cors";
import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUi from "@fastify/swagger-ui";
import scalarApiReference from "@scalar/fastify-api-reference";
import Fastify from "fastify";
import { jsonSchemaTransform } from "fastify-type-provider-zod";
import {
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from "fastify-type-provider-zod";
import { z } from "zod";

import { auth } from "./lib/auth.js";

const app = Fastify({
  logger: true,
});

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

await app.register(fastifySwagger, {
  openapi: {
    info: {
      title: "Academia Backend",
      description: "Projeto de API para Academia",
      version: "1.0.0",
    },
  },
  transform: jsonSchemaTransform,
});

await app.register(scalarApiReference, {
  routePrefix: "/docs",
  configuration: {
    sources: [
      {
        type: "Bootcamp-treino API",
        slug: "bootcamp-treino-api",
        url: "/swagger.json",
      },
      {
        type: "Auth API",
        slug: "auth-api",
        url: "/api/auth/open-api/generate-schema",
      }
    ]
  }
});

app.withTypeProvider<ZodTypeProvider>().route( {
  method: "GET",
  url: "/swagger.json",
  schema: {
    hide: true
  },
  handler: async () => {
    return app.swagger();
  },
});

await app.register(fastifyCors, {
  origin: ["http://localhost:3000"],
  credentials: true,
});

app.withTypeProvider<ZodTypeProvider>().route({
  method: "GET",
  url: "/",
  schema: {
    tags: ["hello"],
    description: "Hello World",
    response: {
      200: z.object({
        hello: z.string(),
      }),
    },
  },
  handler: async () => {
    return { hello: "world" };
  },
});

app.route({
  method: ["GET", "POST"],
  url: "/api/auth/*",
  async handler(request, reply) {
    try {
      // Construct request URL
      const url = new URL(request.url, `http://${request.headers.host}`);

      // Convert Fastify headers to standard Headers object
      const headers = new Headers();
      Object.entries(request.headers).forEach(([key, value]) => {
        if (value && typeof value === "string") {
          headers.append(key, value);
        } else if (Array.isArray(value)) {
          value.forEach((v) => headers.append(key, v));
        }
      });

      // Create Fetch API-compatible request
      let body: string | undefined;
      if (request.body) {
        body =
          typeof request.body === "string"
            ? request.body
            : JSON.stringify(request.body);
      }

      const req = new Request(url.toString(), {
        method: request.method,
        headers,
        ...(body ? { body } : {}),
      });

      // Process authentication request
      const response = await auth.handler(req);

      // Forward response to client
      reply.status(response.status);
      response.headers.forEach((value, key) => reply.header(key, value));
      reply.send(response.body ? await response.text() : null);
    } catch (error) {
      app.log.error("Authentication Error:", error);
      reply.status(500).send({
        error: "Internal authentication error",
        code: "AUTH_FAILURE",
      });
    }
  },
});

const start = async () => {
  try {
    await app.listen({
      port: Number(process.env.PORT) || 3000,
    });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
