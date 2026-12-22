# 0093. The Android screen tests keep the Wi-Fi until the mobile network is up

- Status: accepted
- Date: 2026-12-22
- Supersedes: [0091](0091-the-android-screen-tests-switch-the-phones-wi-fi-off.md)

## Context

[Record 0091](0091-the-android-screen-tests-switch-the-phones-wi-fi-off.md) switches the test phone's Wi-Fi off as soon as the phone has started, because the emulator can start that Wi-Fi with no route, and leaves the phone its mobile network. The step passed on toolkit#336 twice and on #326 once.

On 2026-12-22 at 14:49 UTC it failed on #320, in run 51086192931. For the 2 minutes after the Wi-Fi went off, the phone had no network at all. Its log says "Active default network: none", lists no mobile network, and shows routes only on `dummy0`. A re-run of the job passed at 15:25 UTC.

The same day, the laptop's Android 15 emulator showed why:

- On 2 of 12 new phones the mobile network never came up: not in 3 minutes on one, and not in 2 on the other. The other 10 had it 2 to 13 seconds after they started.
- Both stuck phones ended their radio log with "Data disallowed reasons: DEFAULT_DATA_UNSELECTED NO_SUITABLE_DATA_PROFILE DATA_CONFIG_NOT_READY". Their data service never got the settings of the phone's carrier, had no access point to the internet, and never checked again.
- On both, the phone asked for those settings, asked again 1 and 2 milliseconds later as it unlocked, and dropped the first answer as "stale". A healthy phone unlocked 215 milliseconds after it asked, and logged no such line.
- The stuck phone that kept its Wi-Fi reached `10.0.2.2` through it 4 seconds after it started.
- The pipeline does not keep the phone's radio log, so the failure on #320 is not proven to be this one. It looks the same: no mobile network, and the Wi-Fi off.

The pipeline met such a phone again on 2026-12-22 at 15:58 UTC, in run 51101943609 of toolkit#347, which brings this record. The phone had no mobile network after 60 seconds, and its radio log gave "DATA_CONFIG_NOT_READY DEFAULT_DATA_UNSELECTED SIM_NOT_READY NO_SUITABLE_DATA_PROFILE". The new step kept its Wi-Fi, the phone reached `10.0.2.2` at the first ping, and both flows passed.

So neither network can be trusted alone: the Wi-Fi can start with no route, and the mobile network not at all.

## Decision

- Once the emulator has started, the step "Wait for the emulator" of Screens (Android) waits up to 60 seconds for the phone's mobile network. When it comes up, the step switches the Wi-Fi off, as before. When it does not, the step keeps the Wi-Fi and prints the reasons from the phone's radio log.
- The step then waits up to 30 seconds until the phone answers a ping to the host of `EXPO_PUBLIC_API_URL`, today `10.0.2.2`. When it does not, the step switches the Wi-Fi off and on again, which starts it anew, and waits up to 90 seconds more.
- When those pass as well, the step prints the phone's networks, its routes and the reasons it has no mobile data, and fails before the build.
- `packages/dev/src/pipeline.test.ts` holds the step and its order.

## Consequences

- **Failures:** a phone whose mobile network never comes up no longer fails, and neither does one whose Wi-Fi starts with no route. A phone fails only when neither network reaches the runner after its Wi-Fi restarts, and then within about 3 minutes, before the 10-minute build.
- **Evidence:** a phone that keeps its Wi-Fi prints why, so the pipeline's log shows whether it was this fault.
- **Time:** a healthy phone waits no longer than before. A phone with no mobile network waits 60 seconds more.
- **The flows:** they run on the mobile network when it comes up, and on the Wi-Fi when not. No flow of the template depends on which.
- **The laptop:** [the pipeline's handbook page](../handbook/the-pipeline.md) gives the commands for a local emulator in its table of failures.
- **Rollout:** the other repos get the change with the next release of toolkit's pipeline.

## Alternatives considered

- **Keep record 0091, and re-run each red job.**
  - For: nothing to change.
  - Against: 2 of 12 new phones lost their mobile network, and each re-run waits for the owner.
- **Keep the Wi-Fi on every phone, and restart it when the phone cannot reach the API.**
  - For: one network, and no wait for the mobile one.
  - Against: each phone whose Wi-Fi starts with no route would rest on that restart, which was seen giving the Wi-Fi its route once. The mobile network carried the 4 runs that passed with record 0091.
- **Make the phone ask for its carrier's settings again**, so that its mobile network comes up after all.
  - For: the phone would keep the network that record 0091 chose.
  - Against: the shell command that resets those settings, `cmd phone cc clear-values`, is refused to adb's shell on the emulator's image, tried on 2026-12-22. Other ways, such as airplane mode, are untried, and they switch the Wi-Fi off as well.
- **Pin the emulator and its system image.**
  - For: every run would start the same phone.
  - Against: the laptop's emulator 36.6.11 and its image lost the mobile network too, so a pin would not remove the fault.
