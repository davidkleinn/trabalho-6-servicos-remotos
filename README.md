# Trabalho 6 - Comparação de Tecnologias de Invocação de Serviços Remotos

Implementação do mesmo serviço de streaming em SOAP, REST, GraphQL e gRPC. O domínio possui Usuário (`id`, `name`, `age`), Música (`id`, `name`, `artist`) e Playlist (`id`, `name`, `userId`, `songIds`).

## Execução rápida

```powershell
npm install
npm run rest
npm run graphql
npm run grpc
npm run soap
```

Abra quatro terminais, um para cada servidor. Endereços: REST `http://localhost:3000`, GraphQL `http://localhost:3001/graphql`, SOAP `http://localhost:3002/wsdl?wsdl` e gRPC `localhost:50051`.

## Operações comparáveis

Todos expõem CRUD de usuários, músicas e playlists, além das consultas exigidas: todos os usuários, todas as músicas, playlists de um usuário, músicas de uma playlist e playlists que contêm uma música. REST usa recursos e verbos HTTP. GraphQL expõe um único endpoint, consultas tipadas e mutations. SOAP oferece operações descritas no WSDL. gRPC descreve as operações no arquivo `proto/music.proto` e usa HTTP/2/Protocol Buffers.

Exemplo REST: `GET /users/u1/playlists`.

Exemplo GraphQL:

```graphql
{ playlistsByUser(userId: "u1") { id name songs { name artist } } }
```

## Teste de carga

Com os quatro servidores em execução, rode `npm run benchmark`. O script mede a consulta equivalente de listagem de usuários em REST, GraphQL, SOAP e gRPC com 10, 50 e 100 clientes por 10 segundos. Ele grava resultados reais em `results/results.json`.

Para um teste rápido de fumaça, execute ` $env:BENCHMARK_LOADS='1'; $env:BENCHMARK_DURATION='1'; npm run benchmark ` no PowerShell. Remova essas variáveis ou abra outro terminal antes da medição final.

Para uma comparação válida, execute no mesmo computador, use os mesmos dados e operação equivalente, faça aquecimento, repita pelo menos três vezes e reporte média/variação de latência, requisições por segundo, erros e consumo de CPU/memória. Não preencha gráficos com valores estimados.

## Referências

- W3C. SOAP 1.2 Part 1: Messaging Framework. https://www.w3.org/TR/soap12/
- Fielding, R. Architectural Styles and the Design of Network-based Software Architectures. 2000. https://ics.uci.edu/~fielding/pubs/dissertation/
- GraphQL Foundation. Introduction to GraphQL. https://graphql.org/learn/introduction/
- gRPC Authors. Introduction to gRPC. https://grpc.io/docs/what-is-grpc/introduction/
