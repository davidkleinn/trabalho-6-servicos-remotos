import autocannon from "autocannon";
import { mkdirSync, writeFileSync } from "node:fs";
import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";
import { fileURLToPath } from "node:url";

const duration = Number(process.env.BENCHMARK_DURATION ?? 10);
const loads = (process.env.BENCHMARK_LOADS ?? "10,50,100").split(",").map(Number);
const run = (options) => new Promise((resolve, reject) => autocannon(options, (error, result) => error ? reject(error) : resolve(result)));
const soapBody = `<?xml version="1.0"?><soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tns="http://example.org/music"><soapenv:Body><tns:List><entity>user</entity></tns:List></soapenv:Body></soapenv:Envelope>`;
const definition = protoLoader.loadSync(fileURLToPath(new URL("../proto/music.proto", import.meta.url)), { keepCase: true, defaults: true });
const proto = grpc.loadPackageDefinition(definition).music;

async function grpcLoad(connections, durationSeconds) {
  const started = performance.now();
  const deadline = started + durationSeconds * 1000;
  let completed = 0;
  let errors = 0;
  let totalLatency = 0;
  const worker = () => new Promise((resolve) => {
    const client = new proto.MusicService("localhost:50051", grpc.credentials.createInsecure());
    const next = () => {
      if (performance.now() >= deadline) { client.close(); resolve(); return; }
      const sent = performance.now();
      client.List({ entity: "user" }, (error) => {
        totalLatency += performance.now() - sent;
        if (error) errors += 1; else completed += 1;
        next();
      });
    };
    next();
  });
  await Promise.all(Array.from({ length: connections }, worker));
  return { technology: "gRPC", connections, requestsPerSecond: completed / durationSeconds, latencyMs: completed ? totalLatency / completed : 0, errors, timeouts: 0 };
}

const summarize = (technology, connections, result) => ({ technology, connections, requestsPerSecond: result.requests.average, latencyMs: result.latency.average, errors: result.errors, timeouts: result.timeouts });
const results = [];
for (const connections of loads) {
  const [rest, graphql, soap] = await Promise.all([
    run({ url: "http://localhost:3000/users", connections, duration }),
    run({ url: "http://localhost:3001/graphql", method: "POST", connections, duration, headers: { "content-type": "application/json" }, body: JSON.stringify({ query: "{ users { id name age } }" }) }),
    run({ url: "http://localhost:3002/wsdl", method: "POST", connections, duration, headers: { "content-type": "text/xml; charset=utf-8", SOAPAction: "List" }, body: soapBody })
  ]);
  results.push(summarize("REST", connections, rest), summarize("GraphQL", connections, graphql), summarize("SOAP", connections, soap), await grpcLoad(connections, duration));
}
mkdirSync("results", { recursive: true });
writeFileSync("results/results.json", JSON.stringify(results, null, 2));
console.table(results);
