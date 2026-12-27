import glob
import json
import os
import re
import sys

folder = sys.argv[1]


def lines(name):
    try:
        with open(os.path.join(folder, name), errors="replace") as file:
            return file.read().split("\n")
    except OSError:
        return []


def seconds(text):
    days, _, rest = text.rpartition("-")
    total = 0.0
    for part in rest.split(":"):
        total = total * 60 + float(part)
    return total + (int(days) * 86400 if days else 0)


def clock(text):
    hour, minute, second = text.split(":")
    return int(hour) * 3600 + int(minute) * 60 + float(second)


samples = []
for line in lines("samples.log"):
    if line.startswith("=== "):
        samples.append({"t": line[4:], "p": {}, "vm": {}, "load": "?", "swap": "?"})
        continue
    if not samples:
        continue
    now = samples[-1]
    if line.startswith("load "):
        now["load"] = line[5:].strip("{} ").split(" ")[0]
    elif line.startswith("swap "):
        found = re.search(r"used = ([\d.]+)M", line)
        now["swap"] = found[1] if found else "?"
    elif line.startswith("vm "):
        _, key, value = line.split(" ")
        now["vm"][key] = int(value)
    else:
        found = re.match(r"\s*(\d+)\s+(-?\d+)\s+([\d:.-]+)\s+(\d+)\s+(.*)$", line)
        if found:
            phone = "CoreSimulator" in found[5] or "RuntimeRoot" in found[5]
            name = os.path.basename(found[5]) + ("@phone" if phone else "")
            now["p"][found[1]] = (seconds(found[3]), int(found[4]), name, int(found[2]))

print("## Each 10 seconds: time, load, free MB, compressor MB, swap MB, pages read, pages unpacked, all processes in % of one CPU, then the ten largest")
total = {}
span = 0.0
page = 16384 / 1048576
for before, after in zip(samples, samples[1:]):
    length = clock(after["t"]) - clock(before["t"])
    if length <= 0:
        continue
    span += length
    used = {}
    for pid, (time, rss, name, nice) in after["p"].items():
        old = before["p"].get(pid)
        spent = time - (old[0] if old and old[2] == name else 0.0)
        if spent > 0:
            used[name] = used.get(name, 0.0) + spent
    for name, spent in used.items():
        total[name] = total.get(name, 0.0) + spent
    vm, old = after["vm"], before["vm"]
    top = sorted(used.items(), key=lambda item: -item[1])[:10]
    print(
        after["t"],
        f"{length:.0f}s",
        after["load"],
        round(vm.get("free", 0) * page),
        round(vm.get("compressor", 0) * page),
        after["swap"],
        vm.get("pageins", 0) - old.get("pageins", 0),
        vm.get("decompressions", 0) - old.get("decompressions", 0),
        f"{100 * sum(used.values()) / length:.0f}%",
        " ".join(f"{name}:{100 * spent / length:.0f}" for name, spent in top),
    )

print("## The whole time: the mean of each process in % of one CPU")
if span:
    ranked = sorted(total.items(), key=lambda item: -item[1])
    print(", ".join(f"{name} {100 * spent / span:.1f}" for name, spent in ranked[:45]))
    print(f"all processes together: {100 * sum(total.values()) / span:.0f}%")
    phone = sum(spent for name, spent in total.items() if name.endswith("@phone"))
    print(f"of these, inside the simulated phone: {100 * phone / span:.0f}%")

if samples:
    for when, sample in (("start", samples[0]), ("end", samples[-1])):
        inside = [rss for _, rss, name, _ in sample["p"].values() if name.endswith("@phone")]
        outside = [rss for _, rss, name, _ in sample["p"].values() if not name.endswith("@phone")]
        print(f"processes at the {when}: {len(inside)} in the phone, {len(outside)} on the Mac")
    names = sorted((rss, name[: -len("@phone")]) for _, rss, name, _ in samples[-1]["p"].values() if name.endswith("@phone"))
    print("the phone's processes at the end: " + ", ".join(f"{name} {rss / 1024:.0f}" for rss, name in reversed(names)))
    print("## Memory at the end, in MB, the twenty largest")
    held = {}
    for _, rss, name, _ in samples[-1]["p"].values():
        held[name] = held.get(name, 0) + rss
    print(", ".join(f"{name} {rss // 1024}" for name, rss in sorted(held.items(), key=lambda item: -item[1])[:20]))

print("## The pulses: a gap is the time in ms a timer came late")
for line in lines("pulse.log"):
    if line:
        print(line)

print("## The API: every request, every scrypt, and each second that was slow")
for line in lines("probe.log"):
    if not line:
        continue
    entry = json.loads(line)
    if entry.get("k") != "tick" or max(entry["loop"], entry["pool"], entry["dns"]) >= 700:
        print(line)

print("## PostgreSQL's slow statements")
for line in lines("postgres.log"):
    if "duration:" in line or "still waiting" in line:
        print(line[:220])

print("## Maestro's steps of 3 seconds and more")
for path in sorted(glob.glob(os.path.expanduser("~/.maestro/tests/*/**/commands.json"), recursive=True)):
    with open(path) as file:
        steps = json.load(file)
    steps.sort(key=lambda step: step["metadata"]["sequenceNumber"])
    print("#", path.split("/")[-2])
    for step in steps:
        meta = step["metadata"]
        kind = next(iter(step["command"]))
        length = (meta.get("duration") or 0) / 1000
        if kind in ("runFlowCommand", "repeatCommand", "defineVariablesCommand", "applyConfigurationCommand"):
            continue
        if length >= 3 or meta["status"] != "COMPLETED":
            at = meta["timestamp"] / 1000 % 86400
            print(
                f"{int(at // 3600):02d}:{int(at % 3600 // 60):02d}:{at % 60:04.1f}",
                meta["sequenceNumber"] + 1,
                kind.replace("Command", ""),
                meta["status"],
                f"{length:.1f}s",
                json.dumps(step["command"][kind])[:150],
            )
