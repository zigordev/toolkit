# Backups and recovery

## What it is

Backups and recovery copy each product's data off the host, the one server in AWS that runs every product. They test that the copies restore, and they bring back the data, or the whole host, when something breaks. The backups arrived with step 3.8 of the build plan, on 2026-11-25, and the rebuild with the host itself, in steps 3.4 and 3.9. All of it lives in `platform`: the bucket and the snapshots in the stack [`infra/backups`](https://github.com/zigordev/platform/tree/main/infra/backups), and the host's side under `host/root`.

| Part               | What it does                                                                                                 | When                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| The hourly dump    | Copies every product's database to S3, AWS's storage for files, where nobody can delete it for 30 days       | Every hour, at minute 17 UTC                                           |
| The daily snapshot | Copies the whole data disk                                                                                   | Every day at 01:00 UTC                                                 |
| The restore test   | Restores each product's newest dump into a throwaway database, and checks the rows of every table            | The 1st of each month at 04:00 UTC, and an hour after each boot        |
| The rebuild        | Replaces the host with a new server built from code, which keeps the data disk and brings every product back | When a change to the host's files is applied, after the owner approves |

Five terms come up throughout this page:

- **A dump** is a file that holds a database's tables and rows as they were at one moment. PostgreSQL writes it with its own tools, and can build the database again from it.
- **A snapshot** is AWS's copy of a whole disk at one moment. Each one stores only the blocks that changed since the one before.
- **The data disk** is the host's second disk, `platform-data`: 20 GB, encrypted, and mounted at `/srv/data`. Every product's database lives on it, and so does the data of the Kafka broker, which carries messages between services. It outlives the server, and the code refuses to delete it.
- **Compliance mode** is the strictest setting of S3 Object Lock, which locks each stored file for a set time. Until the lock ends, nobody can delete or overwrite the file, not even the account's root user, and nobody can lift the lock. [Record 0024](https://github.com/zigordev/platform/blob/main/docs/adr/0024-database-dumps-are-locked-for-30-days-and-nobody-can-lift-the-lock.md) says why the dumps use it.
- **A restore test** brings a dump back into a throwaway database, and checks that it holds what the dump held.

## Why we have it, and what we would lose without it

The worst case is losing the host. Toolkit's [record 0023](../adr/0023-hourly-backups-and-a-monthly-restore-test.md) set two targets for it: at most 1 hour of data lost, and everything running again within 1 hour.

- Without the dumps, losing the host would lose every product's data. With them, it loses at most the hour since the newest dump.
- Without the lock, one bad moment could delete every dump: a bug in the job, a hacked host, a mistake by a session or by the owner, or a thief with the owner's AWS sign-in.
- Without the snapshots, a lost data disk could only come back one database at a time. Losing them costs speed, not data.
- Without the restore test, nobody would know whether a dump restores until the day one has to.
- Without the rebuild from code, a broken host would need a repair by hand. Nothing on the host is made by hand, so a new one can take its place within the hour.
- Without a record of the version each product runs, kept outside the host, a new host would not know what to bring back.

## How it works here, on the laptop and in production

### On the laptop

Nothing is backed up on the laptop. The timers that dump and test come from `host/root`, whose files only the host receives. The owner starts a restore from the laptop, as the worked example shows, and two more things there serve the backups:

- A product's PostgreSQL carries the label `com.zigordev.backup: postgres` in its `compose.yaml`, because the backup finds a database by that label alone. `zigordev contract` checks it on every pull request, as [Delivery](delivery.md) says, and toolkit's [record 0035](../adr/0035-labels-tell-the-platform-what-a-service-is.md) holds the decision.
- `pnpm check` in `platform` runs the backup script's test, with stand-ins for Docker and the AWS CLI, and the tests of `infra/backups`, as plans against a stand-in for AWS. No test or trial writes to the real bucket, where a dump written by mistake would stay, and be billed, for its 30 days.

### In production

| What is kept                                                | Where                                                                                                                               | For how long                       | How it is protected                                                                                                                                                                                                                   |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Each product's database, as a dump every hour               | The bucket `zigordev-platform-backups` in S3, encrypted with a key of its own, `alias/platform-backups`                             | 30 days, then it expires by itself | Compliance mode, for 30 days. The host may add, read and list dumps, never delete one, and the code never destroys the bucket or its key                                                                                              |
| The data disk, as a snapshot every day                      | Snapshots made by Data Lifecycle Manager, the free scheduler of EBS, AWS's disk service                                             | The 7 newest                       | None. An administrator could delete them, and the locked dumps would still be there. [Record 0025](https://github.com/zigordev/platform/blob/main/docs/adr/0025-data-lifecycle-manager-snapshots-the-data-disk-every-day.md) says why |
| The version that each product, and the shared services, run | AWS Parameter Store, which also holds the secrets, at `/platform/deploy/<target>`. The host writes it after each deploy that passes | The last 100 values                | It outlives both the host and its data disk. [Record 0020](https://github.com/zigordev/platform/blob/main/docs/adr/0020-the-host-records-each-deployed-version-in-parameter-store.md) says why                                        |

**The hourly dump.** `platform-backup.timer` runs [`platform-backup dump`](https://github.com/zigordev/platform/blob/main/host/root/usr/local/sbin/platform-backup) at 17 minutes past every hour. It finds every running container with the label, and works inside it as the user `postgres`, with no password. It dumps the roles, which are the database server's users with their password hashes, then every database but `postgres`, which holds no app's data. In the same read of each database, it counts every table's rows. It uploads the set to `s3://zigordev-platform-backups/<product>/<date>/<time>Z/`, with a file named `complete` last. A set without `complete` was cut short, and neither the restore test nor a restore uses it.

**The restore test.** `platform-restore-test.timer` runs `platform-backup restore-test` on the 1st of each month at 04:00 UTC, and an hour after each boot. For each product, it downloads the newest complete set and starts a throwaway container of the product's own PostgreSQL image, `zigordev-restore-<product>`, with no network and 256 MB of memory. It restores the roles and every database, and compares each table's row count with the counts taken with the dump. Any difference fails the test, and the container is removed whatever the result. [Record 0026](https://github.com/zigordev/platform/blob/main/docs/adr/0026-the-monthly-restore-test-runs-on-the-host.md) says why it runs on the host: it costs nothing, and no dump leaves AWS.

Both jobs keep the time of their last success on the data disk, so a rebuilt host remembers it, and hand it to the telemetry agent, which sends it to Grafana Cloud. Two alerts watch those times, and the row "Backups" of the dashboard Platform shows both ages for each product.

At AWS's prices for Ireland, read on 2026-11-25 and 2026-11-26, the bucket's key costs $1 a month, the snapshots under $0.50, and the dumps under 20 cents, even at 10 MB an hour. Data Lifecycle Manager, the lock and the restore test cost nothing more. The data disk is part of the host's own bill: $1.76 a month for its 20 GB. [What runs where](https://github.com/zigordev/platform/blob/main/docs/catalog.md) has the price of every part.

### The rebuild

Every file under `host/root` lands at the same path on a new host, at its first boot, when the server sets itself up. A change to any of those files replaces the host. To replace it on purpose, a pull request raises the whole number in `host/root/etc/platform/generation`, the generation number. Nothing reads that number: the change alone replaces the host. Platform's records [0009](https://github.com/zigordev/platform/blob/main/docs/adr/0009-the-host-is-built-at-its-first-boot-and-rebuilt-on-a-change.md) and [0023](https://github.com/zigordev/platform/blob/main/docs/adr/0023-the-host-is-rebuilt-on-purpose-by-raising-its-generation.md) say why. Like every change to AWS, it goes through OpenTofu, the tool that turns the code in `infra/` into real resources: the pull request shows its plan, and it is applied only after the owner approves.

```mermaid
flowchart TD
  pr["A pull request raises the generation number"] --> plan["The plan says the host must be replaced"]
  plan --> approve["The owner approves the apply in GitHub"]
  approve --> old["The old host stops, and every container with it"]
  old --> disk["The data disk moves to a new host"]
  disk --> boot["The first boot mounts the data disk, then starts Docker"]
  boot --> back["The shared services come back first, then every product at once"]
  back --> test["An hour after the boot, the restore test runs"]
```

- The data disk holds Docker's volumes, where the containers keep their data, so every database comes back with its rows. It also holds containerd's store, where Docker keeps its images, so the new host downloads no image it had, as [record 0031](https://github.com/zigordev/platform/blob/main/docs/adr/0031-a-rebuilt-host-keeps-its-images-and-brings-products-back-side-by-side.md) says.
- Docker's own folder stays on the system disk, which goes with the old server, so a new host starts with no container. `platform-redeploy.service` reads the records in Parameter Store, and brings back the shared services and each product at the recorded version.
- A first boot often misses its setup, because of a race in Canonical's Ubuntu image. A repair through AWS Systems Manager restarts it, at most 3 times, and such a rebuild takes about 15 minutes instead of 5. When an update of the first boot needs a restart, the host restarts before it brings anything back, so the products come back once, as [record 0036](https://github.com/zigordev/platform/blob/main/docs/adr/0036-a-first-boot-that-needs-a-restart-brings-the-deploys-back-after-it.md) says.

### What it does not cover yet

- Every copy lives in the one AWS account. Toolkit's record 0023 plans a nightly, encrypted copy in Cloudflare R2, from the day the data of gpool, a product with real users, returns.
- No runbook brings the data disk back from a snapshot yet. A restore from one makes a new disk, which `infra/host` then has to adopt, as record 0025 says. Until then, the way back from a lost data disk is the dumps: each product's deploy brings it back with an empty database, and a restore brings back the newest dump from before the loss.

## How to use it, with one worked example

The dumps, the snapshots and the restore test run by themselves. A restore in production, dropping a copy of a database and a rebuild of the host are done by hand, and each one waits for the owner's clear yes:

| Action                                              | How                                                                                                                                                                                                                                                                                       | What the owner does                                            |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Restore a product's database in production          | The script in [Restore from backup](https://github.com/zigordev/platform/blob/main/docs/runbooks/restore-from-backup.md), which AWS Systems Manager, the only way into the host, runs there. It lives in the runbook, because a change to a file under `host/root` would rebuild the host | Signs in on the laptop, and says yes before the script is sent |
| Drop the copy of the database from before a restore | One command in the same runbook, once the product works on the restored data                                                                                                                                                                                                              | Says yes, because it deletes data                              |
| Rebuild the host                                    | A pull request that raises the generation number, with the reason in its description                                                                                                                                                                                                      | Approves the apply in GitHub                                   |

The worked example is the drill of 2026-12-11, in step 7.1 of the build plan. A drill runs a repair once on purpose, so its steps are tried before they are needed. This one restored the database of the notifications service in production. Such a drill takes about 15 minutes, and needs the owner's sign-in and two yeses: one to send the script, and one to drop the copy. It ran without `RESTORE_DUMP`, so the script took a fresh dump first and lost nothing, while a probe on the laptop asked `https://notifications.zigordev.com/health` once a second. The script checked that no backup ran and that the minute was not 13 to 19 past the hour. It took the product's deploy lock, so that a deploy starting meanwhile would wait. Then:

| Time, UTC | What happened                                                                                       |
| --------- | --------------------------------------------------------------------------------------------------- |
| 14:10:10  | The script stopped the API. From then on the address answered `404`, because no container served it |
| 14:10:18  | The dump of notifications began, as the set `141018Z`, with 20 tables and 78 rows                   |
| 14:10:21  | Frankfurt's outside check ran, and failed                                                           |
| 14:10:36  | The API was healthy again on the restored database, 26 s after the stop                             |
| 14:11:41  | London's outside check passed                                                                       |
| 14:47:55  | With the owner's yes, the copy from before, `notifications_api_before_restore`, was dropped         |

Between the dump and the healthy API, the script renamed the live database `notifications_api` to `notifications_api_before_restore`, restored the dump under the live name, and compared the rows with the counts taken with the dump. What the drill showed:

- The fresh dump took 15 of the 26 s, because it dumps every product, and the restore of the 74 KB dump less than 2.
- The rows, owners and privileges of 79 objects matched the database from before, so no row was lost, and the logs held no warning or error.
- From outside, 18 of the probe's 756 answers failed, all between 14:10:11 and 14:10:36: 17 answered `404`, and one request hung for 5 s. No alert changed state: "An app cannot be reached from outside" fires only when the checks of every place have failed for 5 minutes, and London's passed.

A real restore after damage differs in one way. It names a dump from before the damage, as `RESTORE_DUMP=<date>/<time>Z`, such as `2026-12-11/131700Z`, because a fresh dump would keep whatever is wrong in the rows. It loses what was written since that dump. When a migration did the damage, merge its revert right after the restore, because every deploy runs the migrations that the database lacks.

A rebuild is timed from outside too. The rebuild of [platform#132](https://github.com/zigordev/platform/pull/132) on 2026-12-09 took 445 s: the products stopped answering at 17:35:54 UTC, the new host started at 17:36:40, and every product answered again at 17:43:19. The section "Host rebuild" of [Measure the nine targets](https://github.com/zigordev/platform/blob/main/docs/measures.md) has the probe for the next one.

## How to check that it works, and what to do when it does not

| Try this                                                                                                                   | What must happen                                                                    |
| -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| In Grafana, on the dashboard Measures, read "Worst data loss, 7 days"                                                      | Green: no product's newest dump grew older than 65 minutes in the last 7 days       |
| On the same dashboard, read "Restore test age"                                                                             | Green: every product's last good restore test is at most 35 days old                |
| On the dashboard Platform, open the row "Backups"                                                                          | The age of each product's newest dump and of its last good restore test, over time  |
| From the laptop, `aws s3 ls --profile platform-ops --region eu-west-1 --recursive s3://zigordev-platform-backups/ \| tail` | The newest dumps                                                                    |
| On the host, `systemctl list-timers 'platform-*'`                                                                          | When each of the host's jobs last ran, and runs next                                |
| On the host, `sudo journalctl -u platform-backup.service -u platform-restore-test.service --since today`                   | Each run ends with one line per product, such as `dump: notifications passed`       |
| After a rebuild, on the host, `cat /etc/platform/generation` and `sudo journalctl -u platform-redeploy.service`            | The new generation, and what the boot brought back, with one result for each target |

A shell on the host opens through AWS Systems Manager, as [How to open a shell](https://github.com/zigordev/platform/blob/main/docs/cloud-first-deploy.md#how-to-open-a-shell) says. A loud alert sounds on the owner's phone even when it is on silent, and a quiet one arrives as an ordinary push. Both also arrive by email, as [Operations](operations.md) says.

| What you see                                                                  | What it means                                                                                                            | What to do                                                                                                                                                                                                               |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The loud alert "A backup is too old"                                          | A product's newest dump has been older than 2 hours for 5 minutes: at least two runs in a row failed, or none ran        | Follow [its runbook](https://github.com/zigordev/platform/blob/main/docs/runbooks/backup-is-too-old.md). Never delete or rewrite a dump to make room: the lock refuses it for 30 days, on purpose                        |
| The quiet alert "A restore test is too old"                                   | No restore test of a product has passed for 35 days, or none ever has, which the panel shows as an age of about 57 years | Follow [its runbook](https://github.com/zigordev/platform/blob/main/docs/runbooks/restore-test-is-too-old.md). On the host, `sudo systemctl start platform-restore-test.service` runs the test at once                   |
| `the rows of <product>/<database> differ from the counts taken with its dump` | The restore did not bring back what the dump counted                                                                     | Run the test again. If it fails the same way, the dumps cannot be trusted: keep the snapshots, and fix the dump before anything else                                                                                     |
| A restore stops with a message                                                | It refused to start, or one of its steps failed                                                                          | The table "When it stops" in [Restore from backup](https://github.com/zigordev/platform/blob/main/docs/runbooks/restore-from-backup.md#when-it-stops) names each message and its fix                                     |
| Docker does not start on the host                                             | The data disk is missing, or `platform-data-disk.service` refused to touch it                                            | `systemctl status platform-data-disk.service` says which. A disk that holds unknown data is never formatted: find out what is on it first                                                                                |
| Docker does not start after a rebuild, and containerd's log names its store   | The store of images on the data disk cannot be opened                                                                    | The owner empties it, which loses only the copies of images, and the deploys download them again, as [Looking after it](https://github.com/zigordev/platform/blob/main/docs/cloud-first-deploy.md#looking-after-it) says |
| The host misbehaves, and a restart does not help                              | A fault outlives a restart                                                                                               | Rebuild it: a pull request that raises the generation number, then the owner's approval of its apply                                                                                                                     |

[Backups](https://github.com/zigordev/platform/blob/main/docs/cloud-first-deploy.md#backups), in platform's deploy guide, holds every command, and [the runbooks](https://github.com/zigordev/platform/blob/main/docs/runbooks/README.md) hold the full steps of each repair.
