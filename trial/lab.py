import os
import re
import subprocess
import sys
import time

phone = sys.argv[1]


def run(*command, limit=240):
    try:
        done = subprocess.run(command, capture_output=True, text=True, errors="replace", timeout=limit)
        return (done.stdout + done.stderr).strip()
    except subprocess.TimeoutExpired:
        return f"no answer after {limit} s"


def say(text):
    print(time.strftime("%H:%M:%S", time.gmtime()), text, flush=True)


def seconds(text):
    total = 0.0
    for part in text.split("-")[-1].split(":"):
        total = total * 60 + float(part)
    return total


def look():
    held = {}
    for line in run("ps", "-Ao", "pid=,time=,rss=,comm=").split("\n"):
        found = re.match(r"\s*(\d+)\s+([\d:.-]+)\s+(\d+)\s+(.*)$", line)
        if found:
            path = found[4]
            inside = "RuntimeRoot" in path or "/CoreSimulator/Devices/" in path or path == "launchd_sim"
            name = os.path.basename(path) + ("@phone" if inside else "")
            held[found[1]] = (name, seconds(found[2]), int(found[3]), inside)
    return held


def memory():
    pages = {}
    for line in run("vm_stat").split("\n"):
        found = re.match(r"(.*?):\s+(\d+)\.?$", line)
        if found:
            pages[found[1].strip('"')] = int(found[2])
    size = 16384 / 1048576
    return (
        f"free {pages.get('Pages free', 0) * size:.0f} MB,"
        f" compressor {pages.get('Pages occupied by compressor', 0) * size:.0f} MB,"
        f" wired {pages.get('Pages wired down', 0) * size:.0f} MB,"
        f" file pages {pages.get('File-backed pages', 0) * size:.0f} MB"
    )


def measure(label, length):
    before = look()
    time.sleep(length)
    after = look()
    used = {}
    for pid, (name, spent, _, _) in after.items():
        old = before.get(pid)
        used[name] = used.get(name, 0.0) + spent - (old[1] if old and old[0] == name else 0.0)
    inside = sum(value for name, value in used.items() if name.endswith("@phone"))
    count = sum(1 for entry in after.values() if entry[3])
    top = sorted(used.items(), key=lambda item: -item[1])[:14]
    say(
        f"[{label}] all {100 * sum(used.values()) / length:.0f}% of one CPU, the phone {100 * inside / length:.0f}%"
        f" in {count} processes, load {run('sysctl', '-n', 'vm.loadavg')}, {memory()}"
    )
    print("    " + ", ".join(f"{name} {100 * value / length:.0f}" for name, value in top), flush=True)
    apsd = [pid for pid, entry in after.items() if entry[0] == "apsd@phone"]
    print(f"    apsd on the phone: {apsd}", flush=True)


def log(process, last="1m", lines=40):
    text = run(
        "xcrun", "simctl", "spawn", phone, "log", "show", "--last", last, "--style", "compact", "--info", "--debug",
        "--predicate", f'process == "{process}"',
    ).split("\n")
    print(f"--- {process}, {len(text)} lines in {last}, the last {lines}:", flush=True)
    print("\n".join(line[:260] for line in text[-lines:]), flush=True)


def launchd(lines=40):
    path = os.path.expanduser(f"~/Library/Logs/CoreSimulator/{phone}/system.log")
    try:
        with open(path, errors="replace") as file:
            text = file.read().split("\n")
    except OSError as error:
        print(f"--- no system.log: {error}", flush=True)
        return
    print(f"--- the phone's system.log, {len(text)} lines, the last {lines}:", flush=True)
    print("\n".join(line[:260] for line in text[-lines:]), flush=True)


def boot():
    started = time.time()
    run("xcrun", "simctl", "boot", phone)
    run("xcrun", "simctl", "bootstatus", phone, "-b", limit=600)
    say(f"booted after {time.time() - started:.0f} s")


say(run("sw_vers", "-productVersion"))
print(run("xcrun", "simctl", "list", "runtimes"), flush=True)
print(run("mdutil", "-a", "-s"), flush=True)
measure("before any phone", 20)
boot()
for minute in range(1, 6):
    measure(f"first boot, minute {minute}", 55)
log("apsd")
log("launchd_sim")
launchd()
say("the log daemon goes: " + run("xcrun", "simctl", "spawn", phone, "launchctl", "bootout", "system/com.apple.diagnosticd"))
measure("without diagnosticd", 55)
log("apsd", lines=30)
launchd(30)
say("the Mac's search index goes: " + run("sudo", "mdutil", "-a", "-i", "off"))
measure("without the search index", 55)
run("xcrun", "simctl", "shutdown", phone)
measure("the phone is off", 30)
boot()
measure("second boot, minute 1", 55)
measure("second boot, minute 2", 55)
say("the log daemon goes: " + run("xcrun", "simctl", "spawn", phone, "launchctl", "bootout", "system/com.apple.diagnosticd"))
measure("second boot, without diagnosticd", 55)
say("apsd goes: " + run("xcrun", "simctl", "spawn", phone, "launchctl", "bootout", "system/com.apple.apsd"))
measure("second boot, without apsd", 55)
measure("second boot, without apsd, minute 2", 55)
launchd(30)
