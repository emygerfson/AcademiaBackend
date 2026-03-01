// Require the framework and instantiate it

// ESM
import "dotenv/config";

import Fastify from "fastify";

const fastify = Fastify({
  logger: true,
});
// CommonJs
// const fastify = require('fastify')({
//   logger: true
// })

// Declare a route
fastify.get("/", function (request, reply) {
  reply.send({ hello: "world" });
});

// Run the server!
fastify.listen(
  { port: Number(process.env.PORT) || 3000 },
  (err, address: string) => {
    if (err) fastify.log.error(err);
    fastify.log.info(`server is running on ${address}`);
  },
);
