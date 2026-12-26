import collections
import re
import subprocess
import sys

phone = sys.argv[1]
text = subprocess.run(
    ["xcrun", "simctl", "spawn", phone, "log", "show", "--last", "20s", "--style", "compact", "--info", "--debug",
     "--predicate", 'process == "apsd"'],
    capture_output=True, text=True, errors="replace", timeout=240,
).stdout.split("\n")
tries = [line for line in text if "Connecting to courier" in line]
print(f"apsd wrote {len(text)} lines in 20 s, with {len(tries)} connections to Apple's push server", flush=True)
found = collections.Counter(match[1] for line in text for match in [re.search(r"\[(C\d+)[ .]", line)] if match)
whole = [name for name, count in found.items() if count > 20]
if len(whole) > 2:
    name = whole[len(whole) // 2]
    print(f"--- one attempt, {name}, from its handshake to its end:")
    lines = [line for line in text if re.search(rf"\[{name}[ .\]]", line)]
    print("\n".join(line[:330] for line in lines[-45:]), flush=True)
