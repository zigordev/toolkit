# 0104. A lost copy keeps its place in its Kafka group for 15 seconds

- Status: accepted
- Date: 2026-12-29
- Supersedes: none

## Context

Kafka gives the messages of a topic to one copy of an app at a time, and each copy sends it a heartbeat, a sign of life, every 3 seconds. A copy that stops leaves its group, and another copy reads on. A copy that crashes never leaves. Kafka keeps its place until it has heard nothing from it for the session timeout, and nobody reads until then. The client, `@platformatic/kafka`, asks for 60 seconds, and `@zigordev/events` had left it at that.

Measured on Kafka 4.4.0 on 2026-12-29, with copies of the template's API:

- After a crash, the next copy handled an event 60.0 seconds later.
- After an outage of Kafka, an event waited 59.4 seconds, because Kafka still kept the place from before.
- A copy that was stopped beside a crashed one ran into the 25 seconds that an app gives itself, and ended with `service.stop_timed_out` and code 1.

The owner was asked that day, with three ways and their measurements. They chose, in their words: "Wait 15 seconds".

## Decision

- `runConsumer` in `packages/events` asks Kafka for a session timeout of 15 seconds. It is the same for every consumer of every app.
- The number stays between two limits. It is at least three heartbeats, 9 seconds, as [Kafka's documentation](https://kafka.apache.org/44/configuration/consumer-configs/) advises. It is shorter than the 25 seconds that an app gives itself to stop.

## Consequences

- **Easier:** the same trials gave 15.0 seconds after a crash and 13.9 seconds after an outage. The stop beside a crashed copy ended with code 0 after 13.2 seconds.
- **Harder:** a copy that is alive but stands still for more than 15 seconds loses its place. In a trial with a steady stream of events, one of two copies stood still for 20 seconds. The other one read on after 17.0 seconds, each of the 305 events was handled once, and the first copy started its consumer again.
- **The number fits one host.** The broker and the apps share a machine and its Docker network. When they no longer do, look at it again. Kafka's own client went from 10 to 45 seconds in version 3.0 for two reasons: in shared clouds short faults are more common than crashes, and a connection that breaks without closing is only noticed after 30 seconds ([KIP-735](https://cwiki.apache.org/confluence/spaces/KAFKA/pages/177051635/KIP-735+Increase+default+consumer+session+timeout)).
- **Rollout:** every app gets it with its next version of `@zigordev/events`. It works for the groups that exist already, and nothing changes in `platform`.

## Alternatives considered

None of them costs money.

- **Leave it at 60 seconds.** There is nothing to do, but every crash and every outage of Kafka costs a minute without messages.
- **A shorter wait for the goodbye,** the client's `leaveGroupTimeout`. With 5 seconds, a stop beside a crashed copy ended after 5.0 seconds. But the other copies still waited for 60, and a copy that gives up its goodbye becomes a lost copy itself.
- **Kafka's newer [group protocol](https://kafka.apache.org/44/operations/consumer-rebalance-protocol/).** With it, a stop held up nobody. But after a crash the next copy read after 45.1 seconds, and only a setting of the broker makes that shorter. Kafka's own client switches to this protocol with version 5.0, so it is the way to look at then. The session timeout of this record has no effect in it.
- **A fixed name for each copy,** which Kafka calls static membership. A crashed copy that came back under its name read after 1.1 seconds. But only one copy may use a name, and a named copy does not leave its group when it stops. A deploy runs the old and the new copy side by side, and with a wait of 15 seconds nobody read for 17.1 seconds when the old one had held the messages. Deploys are far more common than crashes. The name can still come on top of this decision, with a goodbye of our own at every stop.
