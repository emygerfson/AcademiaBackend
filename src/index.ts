// Require the framework and instantiate it

// ESM
import "dotenv/config";

import Fastify from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
} from "fastify-type-provider-zod";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";

const app = Fastify({
  logger: true,
});
// CommonJs
// const fastify = require('fastify')({
//   logger: true
// })
app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

app.withTypeProvider<ZodTypeProvider>().route({
  method: "GET",
  url: "/",
  schema: {
    response: {
      200: z.object({
        hello: z.string(),
      }),
    },
  },
  handler: function (request, reply) {
    reply.send({ hello: "world" });
  },
});

// Declare a route
// app.get("/", function (request, reply) {
//   reply.send({ hello: "world" });
// });

// Run the server!
app.listen(
  { port: Number(process.env.PORT) || 3000 },
  (err, address: string) => {
    if (err) app.log.error(err);
    app.log.info(`server is running on ${address}`);
  },
);
