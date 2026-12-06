"""NyayMitra API: FastAPI on Vercel, data in Supabase Postgres.

The browser never talks to Supabase directly. This API holds the Supabase secret key,
hashes passwords, checks Google sign-in tokens properly, and decides who may see what.
Settings come from environment variables (see .env.example).
"""
import hashlib
import hmac
import os
import re
import secrets
import time
from datetime import date, datetime, timezone
from typing import Literal, Optional

import jwt
from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from supabase import Client, create_client

SUPABASE_URL = os.environ.get("SUPABASE_URL", "")
SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_KEY", "")
JWT_SECRET = os.environ.get("JWT_SECRET", "")
GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "")
ADMIN_EMAILS = {e.strip().lower() for e in os.environ.get("ADMIN_EMAILS", "").split(",") if e.strip()}
ORIGINS = [o.strip() for o in os.environ.get("ALLOWED_ORIGINS", "http://localhost:5500,http://127.0.0.1:5500").split(",") if o.strip()]
SESSION_DAYS = 7

app = FastAPI(title="NyayMitra API", docs_url="/api/docs", openapi_url="/api/openapi.json", redoc_url=None)
app.add_middleware(CORSMiddleware, allow_origins=ORIGINS, allow_methods=["*"], allow_headers=["Authorization", "Content-Type"], max_age=600)

_sb: Optional[Client] = None


def db() -> Client:
    global _sb
    if _sb is None:
        if not SUPABASE_URL or not SUPABASE_KEY or not JWT_SECRET:
            raise HTTPException(503, "The server is not configured yet.")
        _sb = create_client(SUPABASE_URL, SUPABASE_KEY)
    return _sb


@app.exception_handler(Exception)
async def crash(_: Request, exc: Exception):
    return JSONResponse({"detail": "Something went wrong on the server. Please try again."}, status_code=500)


# ---------------------------------------------------------------- helpers
ROLES = ("citizen", "partner", "csc", "official")
ROLE_NAME = {"citizen": "Citizen", "partner": "Notary / Stamp vendor", "csc": "CSC operator", "official": "Official (admin)"}
STATUS = ("Submitted", "Under verification", "Approved", "Rejected", "Delivered")
PRIVATE = {"password_hash", "google_sub"}
MOBILE = re.compile(r"^[6-9]\d{9}$")
EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def now() -> str:
    return datetime.now(timezone.utc).isoformat()


def norm_mobile(s: str) -> str:
    return re.sub(r"\D", "", s or "")[-10:]


def hash_pw(pw: str) -> str:
    salt = secrets.token_bytes(16)
    h = hashlib.scrypt(pw.encode(), salt=salt, n=2**14, r=8, p=1, dklen=32)
    return f"scrypt${salt.hex()}${h.hex()}"


def check_pw(pw: str, stored: Optional[str]) -> bool:
    try:
        _, salt, h = (stored or "").split("$")
        got = hashlib.scrypt(pw.encode(), salt=bytes.fromhex(salt), n=2**14, r=8, p=1, dklen=32)
        return hmac.compare_digest(got.hex(), h)
    except Exception:
        hashlib.scrypt(b"x", salt=b"0" * 16, n=2**14, r=8, p=1, dklen=32)  # same work either way
        return False


def public(u: dict) -> dict:
    return {k: v for k, v in u.items() if k not in PRIVATE}


def token_for(u: dict) -> dict:
    t = jwt.encode({"sub": u["id"], "role": u["role"], "exp": int(time.time()) + SESSION_DAYS * 86400}, JWT_SECRET, algorithm="HS256")
    return {"token": t, "user": public(u)}


def one(table: str, **eq) -> Optional[dict]:
    q = db().table(table).select("*")
    for k, v in eq.items():
        q = q.eq(k, v)
    rows = q.limit(1).execute().data
    return rows[0] if rows else None


def me(authorization: str = Header(default="")) -> dict:
    if not authorization.startswith("Bearer "):
        raise HTTPException(401, "Please log in.")
    try:
        claims = jwt.decode(authorization[7:], JWT_SECRET, algorithms=["HS256"])
    except jwt.PyJWTError:
        raise HTTPException(401, "Your session has ended. Please log in again.")
    u = one("users", id=claims["sub"])
    if not u:
        raise HTTPException(401, "This account no longer exists.")
    return u


def official(u: dict = Depends(me)) -> dict:
    if u["role"] != "official":
        raise HTTPException(403, "Only NyayMitra officials can do this.")
    return u


def google_claims(credential: str) -> dict:
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(400, "Google sign-in is not set up on the server.")
    from google.auth.transport import requests as greq
    from google.oauth2 import id_token
    try:
        c = id_token.verify_oauth2_token(credential, greq.Request(), GOOGLE_CLIENT_ID)
    except Exception:
        raise HTTPException(400, "Google sign-in could not be checked. Please try again.")
    if not c.get("email_verified"):
        raise HTTPException(400, "Google says this email is not verified yet.")
    return {"email": c["email"].lower(), "name": c.get("name") or "", "sub": c["sub"]}


def check_unique(mobile: str, email: str, skip_id: Optional[str] = None):
    if mobile:
        u = one("users", mobile=mobile)
        if u and u["id"] != skip_id:
            raise HTTPException(409, "An account with this mobile number already exists. Please log in.")
    if email:
        u = one("users", email=email)
        if u and u["id"] != skip_id:
            raise HTTPException(409, "An account with this email already exists.")


# ---------------------------------------------------------------- models
class Register(BaseModel):
    role: Literal["citizen", "partner", "csc"]
    name: str = Field(max_length=120)
    mobile: str = Field(max_length=20)
    email: str = Field(default="", max_length=200)
    state: str = Field(default="", max_length=60)
    password: str = Field(max_length=200)
    google_credential: Optional[str] = None
    ptype: str = Field(default="", max_length=60)
    shop: str = Field(default="", max_length=120)
    lic: str = Field(default="", max_length=80)
    area: str = Field(default="", max_length=120)
    city: str = Field(default="", max_length=80)
    csc_id: str = Field(default="", max_length=60)
    centre: str = Field(default="", max_length=120)


class Login(BaseModel):
    id: str = Field(max_length=200)
    password: str = Field(max_length=200)
    role: Optional[Literal["citizen", "partner", "csc", "official"]] = None


class Google(BaseModel):
    credential: str = Field(max_length=4000)
    role: Optional[Literal["citizen", "partner", "csc", "official"]] = None


class Profile(BaseModel):
    name: str = Field(max_length=120)
    email: str = Field(default="", max_length=200)


class Listing(BaseModel):
    ptype: str = Field(max_length=60)
    shop: str = Field(max_length=120)
    lic: str = Field(max_length=80)
    area: str = Field(default="", max_length=120)
    city: str = Field(max_length=80)
    timings: str = Field(default="", max_length=120)
    stamps: str = Field(default="", max_length=160)
    show_phone: bool = False
    open: bool = True


class NewApp(BaseModel):
    cert: str = Field(max_length=80)
    app_no: str = Field(default="", max_length=80)
    applied: Optional[date] = None
    citizen: str = Field(default="", max_length=120)
    mobile: str = Field(default="", max_length=20)
    fee: Optional[float] = Field(default=None, ge=0, le=1_000_000)
    status: Literal["Submitted", "Under verification", "Approved", "Rejected", "Delivered"] = "Submitted"


class AppStatus(BaseModel):
    status: Literal["Submitted", "Under verification", "Approved", "Rejected", "Delivered"]


class Review(BaseModel):
    status: Literal["approved", "rejected"]


class Slab(BaseModel):
    up_to_aar: float = Field(gt=0)
    by_months: list[tuple[int, float]] = Field(min_length=1, max_length=10)


class DutyRule(BaseModel):
    kind: Literal["percent", "slab"]
    rate: Optional[float] = Field(default=None, ge=0, le=20)
    base: Optional[Literal["annual", "total", "total_dep", "mh"]] = None
    min_duty: Optional[float] = Field(default=None, ge=0)
    max_duty: Optional[float] = Field(default=None, ge=0)
    max_months: Optional[int] = Field(default=None, ge=1, le=1200)
    slabs: Optional[list[Slab]] = Field(default=None, max_length=20)
    official_url: str = Field(default="", max_length=300)
    source_url: str = Field(default="", max_length=500)
    note: str = Field(default="", max_length=600)
    checked: date
    sort: int = Field(default=100, ge=0, le=1000)


class NewOfficial(BaseModel):
    name: str = Field(max_length=120)
    mobile: str = Field(max_length=20)
    email: str = Field(default="", max_length=200)
    desig: str = Field(default="", max_length=80)
    password: str = Field(max_length=200)


# ---------------------------------------------------------------- routes
@app.get("/api/health")
def health():
    ok = bool(SUPABASE_URL and SUPABASE_KEY and JWT_SECRET)
    if ok:
        db().table("users").select("id").limit(1).execute()
    return {"ok": ok, "google": bool(GOOGLE_CLIENT_ID)}


@app.post("/api/auth/register")
def register(d: Register):
    name, mobile, email = d.name.strip(), norm_mobile(d.mobile), d.email.strip().lower()
    if len(name) < 2:
        raise HTTPException(400, "Please enter your full name.")
    if not MOBILE.match(mobile):
        raise HTTPException(400, "Enter a valid 10-digit Indian mobile number.")
    if len(d.password) < 8:
        raise HTTPException(400, "Password must be at least 8 characters.")
    g = google_claims(d.google_credential) if d.google_credential else None
    if g:
        email = g["email"]
    if email and not EMAIL.match(email):
        raise HTTPException(400, "That email address does not look right.")
    if d.role == "partner" and not (d.shop.strip() and d.lic.strip() and d.city.strip()):
        raise HTTPException(400, "Shop name, licence number and city are required.")
    if d.role == "csc" and not d.csc_id.strip():
        raise HTTPException(400, "Enter your CSC ID.")
    check_unique(mobile, email)
    row = {"role": d.role, "name": name, "mobile": mobile, "email": email or None, "state": d.state, "password_hash": hash_pw(d.password),
           "email_verified": bool(g), "google_sub": g["sub"] if g else None}
    if d.role == "partner":
        row.update(ptype=d.ptype, shop=d.shop.strip(), lic=d.lic.strip(), area=d.area.strip(), city=d.city.strip(), status="pending")
    if d.role == "csc":
        row.update(csc_id=d.csc_id.strip(), centre=d.centre.strip())
    u = db().table("users").insert(row).execute().data[0]
    return token_for(u)


@app.post("/api/auth/login")
def login(d: Login):
    ident = d.id.strip().lower()
    u = one("users", email=ident) if "@" in ident else one("users", mobile=norm_mobile(ident))
    if not u or not check_pw(d.password, u.get("password_hash")):
        raise HTTPException(401, "Wrong mobile/email or password.")
    if d.role and u["role"] != d.role:
        raise HTTPException(403, f"This is a {ROLE_NAME[u['role']]} account. Choose the “{ROLE_NAME[u['role']]}” option and try again.")
    return token_for(u)


@app.post("/api/auth/google/check")
def google_check(d: Google):
    """Verify a Google token and return the name and Gmail, to fill in the sign-up form."""
    g = google_claims(d.credential)
    return {"email": g["email"], "name": g["name"]}


@app.post("/api/auth/google")
def google_login(d: Google):
    g = google_claims(d.credential)
    u = one("users", email=g["email"])
    if d.role == "official":
        if u and u["role"] != "official":
            raise HTTPException(403, f"This Gmail belongs to a {ROLE_NAME[u['role']]} account, not an official.")
        if not u:
            if g["email"] not in ADMIN_EMAILS:
                raise HTTPException(403, "This Gmail is not on the NyayMitra admin list. Ask the project team to add it.")
            u = db().table("users").insert({"role": "official", "name": g["name"] or g["email"], "email": g["email"], "email_verified": True, "google_sub": g["sub"]}).execute().data[0]
    elif not u:
        return {"needs_signup": True, "email": g["email"], "name": g["name"]}
    elif d.role and u["role"] != d.role:
        raise HTTPException(403, f"This Gmail is linked to a {ROLE_NAME[u['role']]} account. Choose the “{ROLE_NAME[u['role']]}” option and try again.")
    if not u.get("email_verified"):
        u = db().table("users").update({"email_verified": True, "google_sub": g["sub"]}).eq("id", u["id"]).execute().data[0]
    return token_for(u)


@app.get("/api/me")
def get_me(u: dict = Depends(me)):
    return public(u)


@app.patch("/api/me")
def update_me(d: Profile, u: dict = Depends(me)):
    name = d.name.strip()
    if len(name) < 2:
        raise HTTPException(400, "Enter your name.")
    email = u.get("email") if u.get("email_verified") else (d.email.strip().lower() or None)
    if email and not EMAIL.match(email):
        raise HTTPException(400, "That email address does not look right.")
    check_unique("", email or "", skip_id=u["id"])
    return public(db().table("users").update({"name": name, "email": email}).eq("id", u["id"]).execute().data[0])


@app.patch("/api/me/listing")
def update_listing(d: Listing, u: dict = Depends(me)):
    if u["role"] != "partner":
        raise HTTPException(403, "Only notaries and stamp vendors have a listing.")
    if not (d.shop.strip() and d.lic.strip() and d.city.strip()):
        raise HTTPException(400, "Shop name, licence number and city are required.")
    p = {k: (v.strip() if isinstance(v, str) else v) for k, v in d.model_dump().items()}
    if p["lic"] != u.get("lic") or p["ptype"] != u.get("ptype") or u.get("status") == "rejected":
        p["status"] = "pending"
    return public(db().table("users").update(p).eq("id", u["id"]).execute().data[0])


@app.get("/api/partners")
def partners():
    rows = db().table("users").select("id,name,mobile,ptype,shop,lic,area,city,timings,stamps,show_phone,open").eq("role", "partner").eq("status", "approved").order("shop").execute().data
    for r in rows:
        if not r.pop("show_phone"):
            r["mobile"] = None
        else:
            r["show_phone"] = True
    return rows


# ---------------- applications
def visible_apps(u: dict):
    q = db().table("apps").select("*").order("updated_at", desc=True)
    if u["role"] == "citizen":
        q = q.or_(f"owner.eq.{u['id']},mobile.eq.{u['mobile'] or '0'}")
    elif u["role"] == "csc":
        q = q.eq("csc_owner", u["id"])
    elif u["role"] != "official":
        return []
    return q.execute().data


@app.get("/api/apps")
def list_apps(u: dict = Depends(me)):
    return visible_apps(u)


@app.post("/api/apps")
def create_app(d: NewApp, u: dict = Depends(me)):
    row = {"cert": d.cert, "app_no": d.app_no.strip(), "applied": d.applied.isoformat() if d.applied else None, "status": d.status}
    if u["role"] == "citizen":
        row.update(owner=u["id"], mobile=u["mobile"], citizen=u["name"])
    elif u["role"] == "csc":
        m = norm_mobile(d.mobile)
        if not d.citizen.strip():
            raise HTTPException(400, "Enter the citizen name.")
        if not MOBILE.match(m):
            raise HTTPException(400, "Enter a valid 10-digit mobile number.")
        row.update(csc_owner=u["id"], csc_name=u.get("centre") or u["name"], citizen=d.citizen.strip(), mobile=m, fee=d.fee)
    else:
        raise HTTPException(403, "Only citizens and CSC operators add applications.")
    return db().table("apps").insert(row).execute().data[0]


def own_app(app_id: str, u: dict) -> dict:
    a = one("apps", id=app_id)
    if not a or u["id"] not in (a.get("owner"), a.get("csc_owner")):
        raise HTTPException(404, "Application not found.")
    return a


@app.patch("/api/apps/{app_id}")
def set_status(app_id: str, d: AppStatus, u: dict = Depends(me)):
    own_app(app_id, u)
    return db().table("apps").update({"status": d.status, "updated_at": now()}).eq("id", app_id).execute().data[0]


@app.delete("/api/apps/{app_id}")
def delete_app(app_id: str, u: dict = Depends(me)):
    own_app(app_id, u)
    db().table("apps").delete().eq("id", app_id).execute()
    return {"ok": True}


# ---------------- officials
@app.get("/api/admin/users")
def all_users(_: dict = Depends(official)):
    return [public(u) for u in db().table("users").select("*").order("created_at").execute().data]


@app.post("/api/admin/partners/{user_id}/review")
def review(user_id: str, d: Review, o: dict = Depends(official)):
    p = one("users", id=user_id)
    if not p or p["role"] != "partner":
        raise HTTPException(404, "Partner not found.")
    return public(db().table("users").update({"status": d.status, "reviewed_by": o["name"], "reviewed_at": now()}).eq("id", user_id).execute().data[0])


@app.delete("/api/admin/users/{user_id}")
def remove_user(user_id: str, o: dict = Depends(official)):
    if user_id == o["id"]:
        raise HTTPException(400, "You cannot remove your own account.")
    db().table("users").delete().eq("id", user_id).execute()
    return {"ok": True}


@app.post("/api/admin/officials")
def add_official(d: NewOfficial, o: dict = Depends(official)):
    name, mobile, email = d.name.strip(), norm_mobile(d.mobile), d.email.strip().lower()
    if len(name) < 2:
        raise HTTPException(400, "Please enter the full name.")
    if not MOBILE.match(mobile):
        raise HTTPException(400, "Enter a valid 10-digit Indian mobile number.")
    if email and not EMAIL.match(email):
        raise HTTPException(400, "That email address does not look right.")
    if len(d.password) < 8:
        raise HTTPException(400, "Password must be at least 8 characters.")
    check_unique(mobile, email)
    u = db().table("users").insert({"role": "official", "name": name, "mobile": mobile, "email": email or None, "desig": d.desig.strip(),
                                    "state": o.get("state") or "", "password_hash": hash_pw(d.password)}).execute().data[0]
    return public(u)


# ---------------- stamp duty rules (rent / lease agreements)
@app.get("/api/duty-rules")
def duty_rules():
    return db().table("duty_rules").select("*").order("sort").order("state").execute().data


@app.put("/api/admin/duty-rules/{state}")
def save_duty_rule(state: str, d: DutyRule, o: dict = Depends(official)):
    state = state.strip()
    if not 2 <= len(state) <= 60:
        raise HTTPException(400, "Enter the state name.")
    if d.kind == "percent" and (d.rate is None or not d.base):
        raise HTTPException(400, "A percentage rule needs a rate and what it is charged on.")
    if d.kind == "slab" and not d.slabs:
        raise HTTPException(400, "A fixed-amount rule needs at least one slab.")
    for u in (d.official_url, d.source_url):
        if u and not u.startswith("https://"):
            raise HTTPException(400, "Links must start with https://")
    row = d.model_dump(mode="json")
    row.update(state=state, updated_by=o["name"], updated_at=now())
    return db().table("duty_rules").upsert(row, on_conflict="state").execute().data[0]


@app.delete("/api/admin/duty-rules/{state}")
def delete_duty_rule(state: str, _: dict = Depends(official)):
    db().table("duty_rules").delete().eq("state", state).execute()
    return {"ok": True}


# ---------------- website check: when was this address registered?
DOMAIN = re.compile(r"^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$")
_age_cache: dict = {}


@app.get("/api/domain-age")
def domain_age(d: str):
    """Registration date of a domain from the public RDAP registry (rdap.org). Only the domain name is sent."""
    import requests
    d = d.strip().lower().rstrip(".")
    if not DOMAIN.match(d):
        raise HTTPException(400, "That is not a web address.")
    hit = _age_cache.get(d)
    if hit and hit[0] > time.time():
        return hit[1]
    out = {"domain": d, "registered": None}
    try:
        r = requests.get(f"https://rdap.org/domain/{d}", timeout=6, headers={"Accept": "application/rdap+json"})
        if r.status_code == 404:
            out["not_found"] = True
        elif r.ok:
            ev = next((e for e in r.json().get("events", []) if e.get("eventAction") == "registration"), None)
            if ev and ev.get("eventDate"):
                reg = datetime.fromisoformat(ev["eventDate"].replace("Z", "+00:00"))
                out.update(registered=reg.date().isoformat(), age_days=(datetime.now(timezone.utc) - reg).days)
    except Exception:
        out["unavailable"] = True
    if not out.get("unavailable"):
        _age_cache[d] = (time.time() + 6 * 3600, out)
    return out
