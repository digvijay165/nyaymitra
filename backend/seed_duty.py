"""Load the starting stamp duty rules from ../duty-rules.json into Supabase (existing states are left alone)."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
for line in open(os.path.join(HERE, ".env"), encoding="utf-8"):
    if "=" in line:
        k, v = line.strip().split("=", 1); os.environ.setdefault(k, v)
import sys; sys.path.insert(0, HERE)
import main
rows = json.load(open(os.path.join(HERE, "..", "duty-rules.json"), encoding="utf-8"))
main.db().table("duty_rules").upsert(rows, on_conflict="state", ignore_duplicates=True).execute()
print(len(main.db().table("duty_rules").select("state").execute().data), "states in the database")
