"""End-to-end check of every API flow against the real database.

Run:  python test_api.py            (in-process, reads .env)
      python test_api.py https://... (against a deployed API)
Creates throwaway accounts with mobile numbers 69999000xx and deletes them at the end.
"""
import os
import sys
import uuid

HERE = os.path.dirname(os.path.abspath(__file__))
for line in open(os.path.join(HERE, ".env"), encoding="utf-8"):
    if "=" in line and not line.startswith("#"):
        k, v = line.strip().split("=", 1)
        os.environ.setdefault(k, v)

if len(sys.argv) > 1:
    import httpx
    c = httpx.Client(base_url=sys.argv[1].rstrip("/"), timeout=60)
else:
    sys.path.insert(0, HERE)
    from fastapi.testclient import TestClient
    import main
    c = TestClient(main.app)

ok = 0


def check(cond, what):
    global ok
    if not cond:
        raise SystemExit(f"FAIL: {what}")
    ok += 1
    print("ok  ", what)


def call(method, path, token=None, **kw):
    h = {"Authorization": f"Bearer {token}"} if token else {}
    return c.request(method, "/api" + path, headers=h, **kw)


tag = uuid.uuid4().hex[:4]
pw = "Test-" + uuid.uuid4().hex[:10]
made = []

r = call("GET", "/health")
check(r.status_code == 200 and r.json()["ok"], "health: server talks to the database")

# citizen sign-up with mobile only
r = call("POST", "/auth/register", json={"role": "citizen", "name": "Test Citizen", "mobile": "6999900001", "state": "Delhi", "password": pw})
check(r.status_code == 200, f"citizen signs up with mobile only ({r.status_code} {r.text[:120]})")
cit = r.json()
made.append(cit["user"]["id"])
check("password_hash" not in cit["user"], "password hash never sent to the browser")

r = call("POST", "/auth/register", json={"role": "citizen", "name": "Dup", "mobile": "6999900001", "password": pw})
check(r.status_code == 409, "same mobile cannot sign up twice")
r = call("POST", "/auth/register", json={"role": "citizen", "name": "X", "mobile": "12345", "password": pw})
check(r.status_code == 400, "bad mobile number is refused")

r = call("POST", "/auth/login", json={"id": "6999900001", "password": pw, "role": "citizen"})
check(r.status_code == 200, "citizen logs in with mobile")
r = call("POST", "/auth/login", json={"id": "6999900001", "password": "wrong-password"})
check(r.status_code == 401, "wrong password is refused")
r = call("POST", "/auth/login", json={"id": "6999900001", "password": pw, "role": "csc"})
check(r.status_code == 403, "wrong role is refused with a hint")
r = call("GET", "/me")
check(r.status_code == 401, "/me needs a session")

T = cit["token"]
r = call("PATCH", "/me", T, json={"name": "Test Citizen Two", "email": f"t{tag}@example.com"})
check(r.status_code == 200 and r.json()["name"] == "Test Citizen Two", "citizen updates profile")

r = call("POST", "/apps", T, json={"cert": "Income certificate", "app_no": "INC-1", "applied": "2026-12-01"})
check(r.status_code == 200, f"citizen adds an application ({r.text[:120]})")
a1 = r.json()["id"]
r = call("PATCH", f"/apps/{a1}", T, json={"status": "Under verification"})
check(r.status_code == 200 and r.json()["status"] == "Under verification", "citizen updates status")

# partner
r = call("POST", "/auth/register", json={"role": "partner", "name": "Test Notary", "mobile": "6999900002", "password": pw, "ptype": "Notary", "shop": f"Test Notary {tag}", "lic": "N-1", "city": "Delhi"})
check(r.status_code == 200 and r.json()["user"]["status"] == "pending", "partner signs up and waits for approval")
par = r.json(); made.append(par["user"]["id"]); P = par["token"]
r = call("GET", "/partners")
check(all(p["id"] != par["user"]["id"] for p in r.json()), "pending partner is not shown publicly")
r = call("PATCH", "/me/listing", P, json={"ptype": "Notary", "shop": f"Test Notary {tag}", "lic": "N-1", "city": "Delhi", "area": "CP", "timings": "10-6", "stamps": "", "show_phone": True, "open": True})
check(r.status_code == 200 and r.json()["timings"] == "10-6", "partner edits listing")
r = call("POST", "/apps", P, json={"cert": "x"})
check(r.status_code == 403, "partner cannot add applications")

# csc
r = call("POST", "/auth/register", json={"role": "csc", "name": "Test CSC", "mobile": "6999900003", "password": pw, "csc_id": "CSC-1", "centre": "Test Centre"})
check(r.status_code == 200, "CSC operator signs up")
csc = r.json(); made.append(csc["user"]["id"]); C = csc["token"]
r = call("POST", "/apps", C, json={"cert": "Caste certificate", "citizen": "Test Citizen", "mobile": "6999900001", "fee": 30, "status": "Submitted"})
check(r.status_code == 200 and r.json()["csc_name"] == "Test Centre", "CSC files an application for a citizen")
a2 = r.json()["id"]
r = call("GET", "/apps", T)
check({a1, a2} <= {a["id"] for a in r.json()}, "citizen sees own + CSC-filed application (by mobile)")
r = call("GET", "/apps", C)
check([a["id"] for a in r.json()] == [a2], "CSC sees only its own applications")
r = call("DELETE", f"/apps/{a2}", T)
check(r.status_code == 404, "citizen cannot delete the CSC's record")
r = call("GET", "/admin/users", C)
check(r.status_code == 403, "non-official cannot open admin")

# official: create directly in DB (Google path needs a real Google token), then use API
import main as m  # noqa: E402  (works for both modes because .env is loaded)
off = m.db().table("users").insert({"role": "official", "name": "Test Official", "mobile": "6999900004", "password_hash": m.hash_pw(pw)}).execute().data[0]
made.append(off["id"])
r = call("POST", "/auth/login", json={"id": "6999900004", "password": pw, "role": "official"})
check(r.status_code == 200, "official logs in")
O = r.json()["token"]
r = call("GET", "/admin/users", O)
check(r.status_code == 200 and all("password_hash" not in u for u in r.json()), "official lists users (no hashes)")
r = call("POST", f"/admin/partners/{par['user']['id']}/review", O, json={"status": "approved"})
check(r.status_code == 200 and r.json()["status"] == "approved" and r.json()["reviewed_by"] == "Test Official", "official approves the partner")
r = call("GET", "/partners")
mine = [p for p in r.json() if p["id"] == par["user"]["id"]]
check(mine and mine[0]["mobile"] == "6999900002", "approved partner now listed publicly, phone shown")
r = call("PATCH", "/me/listing", P, json={"ptype": "Notary", "shop": f"Test Notary {tag}", "lic": "N-2", "city": "Delhi", "show_phone": False})
check(r.json()["status"] == "pending", "changing licence sends partner back for review")
r = call("GET", "/duty-rules")
check(r.status_code == 200 and any(x["state"] == "Delhi" for x in r.json()), "anyone can read stamp duty rules")
rule = {"kind": "percent", "rate": 1, "base": "total", "max_months": 12, "checked": "2026-12-06", "note": "test"}
r = call("PUT", "/admin/duty-rules/Zz Test", T, json=rule)
check(r.status_code == 403, "a citizen cannot change stamp duty rules")
r = call("PUT", "/admin/duty-rules/Zz Test", O, json={**rule, "rate": None})
check(r.status_code == 400, "a percentage rule without a rate is refused")
r = call("PUT", "/admin/duty-rules/Zz Test", O, json=rule)
check(r.status_code == 200 and r.json()["updated_by"] == "Test Official", "official saves a stamp duty rule")
r = call("DELETE", "/admin/duty-rules/Zz Test", O)
check(r.status_code == 200 and all(x["state"] != "Zz Test" for x in call("GET", "/duty-rules").json()), "official removes a stamp duty rule")
r = call("GET", "/domain-age", params={"d": "incometax.gov.in"})
check(r.status_code == 200 and (r.json().get("registered", "").startswith("2003") or r.json().get("unavailable")), "domain age: shows when a website address was registered")
r = call("GET", "/domain-age", params={"d": "not a domain"})
check(r.status_code == 400, "domain age: a bad address is refused")
r = call("POST", "/admin/officials", O, json={"name": "Second Official", "mobile": "6999900005", "desig": "Clerk", "password": pw})
check(r.status_code == 200 and r.json()["role"] == "official", "official adds another official")
made.append(r.json()["id"])
r = call("POST", "/auth/register", json={"role": "official", "name": "Sneaky", "mobile": "6999900006", "password": pw})
check(r.status_code == 422, "nobody can sign up as official")
r = call("DELETE", f"/admin/users/{off['id']}", O)
check(r.status_code == 400, "official cannot remove self")
r = call("DELETE", f"/admin/users/{csc['user']['id']}", O)
check(r.status_code == 200, "official removes a user")
r = call("GET", "/apps", T)
check(a2 not in {a["id"] for a in r.json()}, "removing CSC also removes its records")
r = call("DELETE", f"/apps/{a1}", T)
check(r.status_code == 200, "citizen deletes own application")

for uid in made:
    m.db().table("users").delete().eq("id", uid).execute()
left = m.db().table("users").select("id").like("mobile", "69999000%").execute().data
check(not left, "test accounts cleaned up")
print(f"\nALL {ok} CHECKS PASSED")
