import type { ConfirmChannel } from "amqplib";
import type {
  ArmyMove,
  RecognitionOfWar,
} from "../internal/gamelogic/gamedata.js";

import type {
  GameState,
  PlayingState,
} from "../internal/gamelogic/gamestate.js";

import { handleMove, MoveOutcome } from "../internal/gamelogic/move.js";

import { handlePause } from "../internal/gamelogic/pause.js";
import { AckType } from "../internal/pubsub/consume.js";
import { publishJSON } from "../internal/pubsub/publish.js";
import {
  ExchangePerilTopic,
  WarRecognitionsPrefix,
} from "../internal/routing/routing.js";
import { handleWar, WarOutcome } from "../internal/gamelogic/war.js";

export function handlerPause(gs: GameState): (ps: PlayingState) => AckType {
  return (ps: PlayingState) => {
    handlePause(gs, ps);
    process.stdout.write("> ");

    return AckType.Ack;
  };
}

export function handlerMove(
  gs: GameState,
  publishCh: ConfirmChannel,
): (move: ArmyMove) => Promise<AckType> {
  return async (move: ArmyMove) => {
    const outcome = handleMove(gs, move);
    process.stdout.write("> ");

    if (outcome === MoveOutcome.Safe) {
      return AckType.Ack;
    }

    if (outcome === MoveOutcome.MakeWar) {
      const rw: RecognitionOfWar = {
        attacker: move.player,
        defender: gs.getPlayerSnap(),
      };

      try {
        await publishJSON(
          publishCh,
          ExchangePerilTopic,
          `${WarRecognitionsPrefix}.${gs.getUsername()}`,
          rw,
        );

        return AckType.Ack;
      } catch (err) {
        console.error("Failed to publish war:", err);

        return AckType.NackRequeue;
      }
    }

    return AckType.NackDiscard;
  };
}

export function handlerWar(
  gs: GameState,
  publishLog: (username: string, message: string) => Promise<void>,
): (rw: RecognitionOfWar) => Promise<AckType> {
  return async (rw: RecognitionOfWar) => {
    const outcome = handleWar(gs, rw);

    try {
      switch (outcome.result) {
        case WarOutcome.NotInvolved:
          return AckType.NackRequeue;

        case WarOutcome.NoUnits:
          return AckType.NackDiscard;

        case WarOutcome.OpponentWon:
        case WarOutcome.YouWon:
          await publishLog(
            rw.attacker.username,
            `${outcome.winner} won a war against ${outcome.loser}`,
          );

          return AckType.Ack;

        case WarOutcome.Draw:
          await publishLog(
            rw.attacker.username,
            `A war between ${outcome.attacker} and ${outcome.defender} resulted in a draw`,
          );

          return AckType.Ack;

        default:
          console.error("Unknown war outcome:", outcome);
          return AckType.NackDiscard;
      }
    } catch (err) {
      console.error("Failed to publish game log:", err);
      return AckType.NackRequeue;
    } finally {
      process.stdout.write("> ");
    }
  };
}
