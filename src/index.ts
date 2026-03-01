import "dotenv/config";

import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUi from "@fastify/swagger-ui";
import Fastify from "fastify";
import { jsonSchemaTransform } from "fastify-type-provider-zod";
import {
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from "fastify-type-provider-zod";
import { z } from "zod";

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

await app.register(fastifySwaggerUi, {
  routePrefix: "/docs",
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
