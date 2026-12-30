"""Create or rotate a track's 6-digit access code (authoring-time helper).

Needs Python 3.10+.
usage: python new_access_code.py <repo_root> <track_id> [6-digit code]
Writes tracks/<id>/access.js with a salted PBKDF2-SHA256 hash (same format as tools/set-code.html)
and prints the code. The code cannot be recovered from the file, so tell the user once.
"""
import sys, json, secrets, hashlib, datetime, pathlib, re

repo, tid = pathlib.Path(sys.argv[1]), sys.argv[2]
code = sys.argv[3] if len(sys.argv) > 3 else "%06d" % secrets.randbelow(1000000)
if not re.fullmatch(r"\d{6}", code):
    sys.exit("code must be exactly 6 digits")
d = repo / "tracks" / tid
if not d.is_dir():
    sys.exit("no such track folder: %s" % d)
salt, it = secrets.token_bytes(16), 250000
data = {"algorithm": "PBKDF2-SHA256", "iterations": it, "salt": salt.hex(),
        "hash": hashlib.pbkdf2_hmac("sha256", code.encode(), salt, it, 32).hex(),
        "updated": str(datetime.date.today())}
(d / "access.js").write_text(
    "/* Access code for this skill: salted PBKDF2-SHA256 hash, never the plain code.\n"
    "   Generate or rotate it with tools/set-code.html (open it in a browser) and paste the result here. */\n"
    "window.ACADEMY_ACCESS = window.ACADEMY_ACCESS || {};\n"
    'window.ACADEMY_ACCESS["%s"] = %s;\n' % (tid, json.dumps(data, indent=2)), encoding="utf-8", newline="\n")
print("Access code for %s: %s" % (tid, code))
