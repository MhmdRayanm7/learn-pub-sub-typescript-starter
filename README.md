
# learn-pub-sub-typescript-starter (Peril)

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-FF6600?style=flat-square&logo=rabbitmq&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)
![MessagePack](https://img.shields.io/badge/MessagePack-Serialization-555555?style=flat-square)
![Bash](https://img.shields.io/badge/Bash-4EAA25?style=flat-square&logo=gnubash&logoColor=white)

## Overview

Peril is a multiplayer strategy game simulation built with TypeScript and RabbitMQ, demonstrating asynchronous messaging, publish/subscribe patterns, event-driven architecture, and scalable message processing.

The project explores practical backend engineering concepts, including message reliability, centralized logging, and consumer scalability.

## Key Features

- Publish/Subscribe messaging with RabbitMQ
- Direct, topic, and dead-letter exchanges
- Durable and transient queues
- Dynamic queue declaration and routing
- Publisher confirmations
- Consumer acknowledgments and message rejection
- Message requeuing and dead-letter handling
- JSON and MessagePack serialization
- Centralized game logging with file persistence
- Backpressure testing and prefetch management
- Horizontal scaling with competing consumers
- Interactive and non-interactive server execution

## Architecture

```mermaid
flowchart TD
    C1[Game Client 1] <--> R[RabbitMQ]
    C2[Game Client 2] <--> R
    C3[Game Client N] <--> R

    R --> Q1[Game Logs Queue]
    R --> Q2[Dead Letter Queue]

    Q1 --> S1[Server / Consumer 1]
    Q1 --> S2[Server / Consumer N]

    S1 --> L[game.log]
    S2 --> L
```

## Tech Stack

| Technology | Purpose |
|------------|---------|
| TypeScript | Application development |
| Node.js | Runtime environment |
| RabbitMQ | Message broker |
| AMQP / amqplib | Message publishing and consumption |
| MessagePack | Binary serialization |
| Docker | Local RabbitMQ environment |
| Bash | Infrastructure and process automation |

## Getting Started

### Prerequisites

- Node.js and npm
- Docker
- Bash or WSL

### Installation

```bash
git clone https://github.com/MhmdRayanm7/learn-pub-sub-typescript-starter.git
cd learn-pub-sub-typescript-starter
npm ci
```

### Start RabbitMQ

```bash
npm run rabbit:start
```

RabbitMQ Management UI:

http://localhost:15672

Default local development credentials: `guest` / `guest`.

Configure the following exchanges before starting the application:

| Exchange | Type |
|----------|------|
| peril_direct | direct |
| peril_topic | topic |
| peril_dlx | fanout |

Create a durable `peril_dlq` queue and bind it to `peril_dlx`.

### Run the Application

Start the server:

```bash
npm run server
```

Start a client in a separate terminal:

```bash
npm run client
```

### Example Client Commands

```text
spawn americas infantry
move europe 1
status
spam 25
help
quit
```

### Consumer Scaling

Run multiple server instances to distribute message processing:

```bash
./src/scripts/multiserver.sh 10
```

Adjust the number of instances according to available system resources.

### TypeScript Validation

```bash
npx tsc --noEmit
```

## Project Structure

```text
.
├── src/
│   ├── client/          # Game client and event handlers
│   ├── server/          # Server and log consumers
│   ├── internal/
│   │   ├── gamelogic/   # Game state and business logic
│   │   ├── pubsub/      # Publishers and consumers
│   │   └── routing/     # Exchanges and routing keys
│   └── scripts/        # RabbitMQ and server automation
├── Dockerfile
├── package.json
├── tsconfig.json
└── README.md
```

## Concepts Covered

- Event-Driven Architecture
- Distributed Systems
- Asynchronous Communication
- Message Delivery Guarantees
- Serialization and Schema Evolution
- Error Handling and Fault Tolerance
- Backpressure and Flow Control
- Consumer Scalability
- Classic and Quorum Queue Concepts

## Acknowledgments

Developed as part of Boot.dev's [Learn Pub/Sub with RabbitMQ and TypeScript](https://www.boot.dev/courses/learn-pub-sub-rabbitmq-typescript) course.

This repository contains the original course starter code and my implementation of the course assignments.
