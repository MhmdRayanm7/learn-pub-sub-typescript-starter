import amqp, { type Channel } from "amqplib";
import { ExchangePerilDLX } from "../routing/routing.js";

export enum SimpleQueueType {
  Durable,
  Transient,
}

export enum AckType {
  Ack,
  NackRequeue,
  NackDiscard,
}

export async function declareAndBind(
  conn: amqp.ChannelModel,
  exchange: string,
  queueName: string,
  key: string,
  queueType: SimpleQueueType,
): Promise<[Channel, amqp.Replies.AssertQueue]> {
  const ch = await conn.createChannel();

  const queue = await ch.assertQueue(queueName, {
    durable: queueType === SimpleQueueType.Durable,
    exclusive: queueType !== SimpleQueueType.Durable,
    autoDelete: queueType !== SimpleQueueType.Durable,
    arguments: {
      "x-dead-letter-exchange": ExchangePerilDLX,
    },
  });

  await ch.bindQueue(queue.queue, exchange, key);

  return [ch, queue];
}

export async function subscribeJSON<T>(
  conn: amqp.ChannelModel,
  exchange: string,
  queueName: string,
  key: string,
  queueType: SimpleQueueType,
  handler: (data: T) => Promise<AckType> | AckType,
): Promise<void> {
  const [ch, queue] = await declareAndBind(
    conn,
    exchange,
    queueName,
    key,
    queueType,
  );

  await ch.consume(queue.queue, async (message: amqp.ConsumeMessage | null) => {
    if (message === null) {
      return;
    }

    const data = JSON.parse(message.content.toString()) as T;
    const ackType = await handler(data);

    switch (ackType) {
      case AckType.Ack:
        ch.ack(message);
        console.log("Ack");
        break;

      case AckType.NackRequeue:
        ch.nack(message, false, true);
        console.log("NackRequeue");
        break;

      case AckType.NackDiscard:
        ch.nack(message, false, false);
        console.log("NackDiscard");
        break;
    }
  });
}
