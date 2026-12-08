# -*- coding: utf-8 -*-
"""«Транзакции» → плита покупки: возврат FX при клиринге в USD и доход после клиринга (03.12.2026).

Локальный сервер на копии сборки снимка (site-admin ← www/admin, вне git) с боевой политикой CSP
и заглушками /api/admin/v1/** с выдуманными данными. Один порт (PORT, по умолчанию 9312).
Что показать — из адреса страницы:
    ?v=b      — как сейчас, без наложения; без него — вариант А (fv.js / fv.css в index.html файлами);
    ?as=wl    — кабинет бренда apriori, иначе наш владелец;
    ?lang=en  — английский;
    ?first=…  — какая покупка первой в списке (fx, plain, old).

    python3 serve.py [порт]
"""
import datetime as dt, http.server, json, os, socket, socketserver, sys, threading, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "site-admin")
PORT = int(os.environ.get("PORT") or (sys.argv[1] if __name__ == "__main__" and len(sys.argv) > 1 else 9312))
CSP = ("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; "
       "connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'")
NOW = dt.datetime.now(dt.timezone.utc).replace(hour=11, minute=21, second=0, microsecond=0)
ISO = lambda d: d.strftime("%Y-%m-%dT%H:%M:%SZ")
T = lambda m: ISO(NOW - dt.timedelta(minutes=m))
EXP = ISO(dt.datetime.now(dt.timezone.utc) + dt.timedelta(minutes=29))

OWN_P = ["session", "search", "clients.list", "user.read", "user.edit", "fees", "dashboard", "dashboard.owner",
         "ops.list", "wl.admin", "wl.settings", "wl.balance", "wl.payout", "changelog.feed"]
WL_P = ["session", "search", "user.read", "note", "user.edit", "fees", "clients.list", "ops.list",
        "wl.balance", "wl.payout", "wl.settings", "wl.dashboard", "dashboard", "changelog.feed"]


def me(wl, lang):
    if wl:
        u = {"id": 9, "email": "owner@example.com", "name": "Мария", "role": "wl_owner", "wl": "apriori", "lang": lang}
        return {"user": u, "perms": WL_P, "csrf": "x", "expires_at": EXP, "partners_mode": "app", "lang": lang}
    u = {"id": 1, "email": "nick@example.com", "name": "Ник", "role": "owner", "wl": "", "lang": lang}
    return {"user": u, "perms": OWN_P, "csrf": "x", "expires_at": EXP, "lang": lang}


CAB = {"brand": "apriori", "name": "APRIORI", "accent": "#f26b3a", "ink": "#ffffff", "mark": False}
BRANDS = [{"code": "alt", "domain": "alt.vu", "color": "#cbf14a", "count": 3},
          {"code": "apriori", "domain": "aprioricard.com", "color": "#f26b3a", "count": 3}]

U1, U2, U3, U4 = ("5b0e2c1a-1111-4a7e-9c11-0a1b2c3d4e01", "5b0e2c1a-2222-4a7e-9c11-0a1b2c3d4e02",
                  "5b0e2c1a-3333-4a7e-9c11-0a1b2c3d4e03", "5b0e2c1a-4444-4a7e-9c11-0a1b2c3d4e04")


def card(id, m, user, name, brand, merchant, mcc, amount, earn, last4="4417", corr=False, orig=None, clear=None):
    o = {"id": id, "kind": "card", "status": "settled", "coin": "", "network": "", "amount_crypto": "",
         "amount_minor": amount, "fee_minor": 0, "address": None, "tx_hash": None, "created_at": T(m),
         "settled_at": T(clear if clear is not None else max(m - 30, 1)), "title": merchant, "merchant": merchant, "mcc": mcc,
         "card_type": "travel", "last4": last4, "user_id": user, "user_name": name, "brand": brand,
         "bucket": "ok", "earn": earn, "user_since": "2026-07-14T09:00:00Z",
         "bal": {"before_minor": -amount + 14614, "at": "op"}}
    if orig:
        o["orig_minor"], o["orig_currency"] = orig
    return o


# Покупки. fx — случай Ника 03.12: клиринг в USD вернул весь FX, доход 0. plain — клиринг в EUR
# меньше резерва: FX остаётся, комиссия вернулась долей. old — без уточнения: плита не меняется.
OPS = {
    "fx": card("7c1d0f6e-0a51-4d0b-8f3e-3b6f0c9a1201", 1442, U1, "Илья Морозов", "apriori",
               "BKG*Hotel at Booking.com", "7011", -104119, 0, corr=True, clear=2),
    "plain": card("7c1d0f6e-0a51-4d0b-8f3e-3b6f0c9a1202", 1530, U2, "Анна Ветрова", "apriori",
                  "LUFTHANSA 2201845517", "3008", -31575, 309, last4="2950", corr=True, orig=(28940, "EUR"), clear=47),
    "old": card("7c1d0f6e-0a51-4d0b-8f3e-3b6f0c9a1203", 95, U3, "Олег Сафин", "alt",
                "UBER *TRIP", "4121", -2652, 52, last4="8806", orig=(98200, "THB")),
}
OPS["dep"] = {"id": "7c1d0f6e-0a51-4d0b-8f3e-3b6f0c9a1204", "kind": "deposit", "status": "credited", "coin": "USDT",
              "network": "tron", "amount_crypto": "500", "amount_minor": 49500, "fee_minor": 500,
              "address": "TXexampleAddr0000000000000000000001", "tx_hash": "example0000000000000000000000000000000000000000000000000000000001",
              "created_at": T(130), "user_id": U4, "user_name": "Дарья Кольцова", "brand": "alt", "bucket": "ok", "earn": 500,
              "user_since": "2026-05-02T09:00:00Z"}

# Стопка комиссии (OpsFee). Новые поля задачи: corr_fx_back — FX, который вернул клиринг в USD
# (строки clear:<token>:fxback); earn_platform / earn_brand — доход нашего слоя и слоя бренда после
# уточнений, тем же правилом, что колонка «Доход» (allOpsEarn). У кабинета бренда наш слой сложен с
# суммой эмитента (feeAsBrand), earn_platform ему не отдаётся.
FEE = {
    "fx": {"issuer": 106201, "platform": 1062, "brand": 1062, "owner": 1062, "partner": 0,
           "fx_platform": 1062, "fx_brand": 1062, "total": 104119,
           "corr": -4206, "corr_issuer": -2082, "corr_fee": -2124, "corr_clear": True, "corr_fx_back": -2124,
           "earn_platform": 0, "earn_brand": 0},
    "plain": {"issuer": 31242, "platform": 312, "brand": 340, "owner": 290, "partner": 50,
              "fx_platform": 156, "fx_brand": 156, "total": 31575,
              "corr": -319, "corr_issuer": -312, "corr_fee": -7, "corr_clear": True,
              "earn_platform": 309, "earn_brand": 337},
    "old": {"issuer": 2600, "platform": 52, "brand": 0, "owner": 0, "partner": 0, "fx_platform": 26, "total": 2652},
    "dep": {"issuer": 49500, "platform": 500, "brand": 0, "owner": 0, "partner": 0, "total": 50000},
}
# Доход кабинета бренда — его слой после клиринга.
WL_EARN = {"fx": 0, "plain": 337}


def as_wl(key, o, f):
    o = dict(o); f = dict(f)
    o["earn"] = WL_EARN.get(key, o["earn"])
    f["issuer"] = f["issuer"] + f["platform"]; f["platform"] = 0; f.pop("fx_platform", None); f.pop("earn_platform", None)
    return o, f


def ops_for(wl):
    keys = ["fx", "plain"] if wl else ["fx", "plain", "old", "dep"]
    out = []
    for k in keys:
        o, f = (as_wl(k, OPS[k], FEE[k]) if wl else (OPS[k], FEE[k]))
        out.append((k, o, f))
    return out


def reply(path, q):
    wl = q.get("as") == "wl"
    p = path[len("/api/admin/v1"):]
    lang = q.get("lang", "ru")
    if p == "/me":
        return me(wl, lang)
    if p == "/cabinet":
        return CAB if wl else {}
    if p.startswith("/operations/"):
        oid = urllib.parse.unquote(p.split("/")[2])
        for k, o, f in ops_for(wl):
            if o["id"] == oid:
                return {"op": o, "fee": f}
        return {"op": None}
    if p == "/operations":
        rows = ops_for(wl)
        want = q.get("first")
        if want:
            rows.sort(key=lambda r: r[0] != want)
        s = {"count": len(rows), "in": sum(o["amount_minor"] for _, o, _ in rows if o["amount_minor"] > 0),
             "out": -sum(o["amount_minor"] for _, o, _ in rows if o["amount_minor"] < 0),
             "earn": sum(o["earn"] for _, o, _ in rows), "bad": 0}
        return {"rows": [o for _, o, _ in rows], "total": len(rows), "summary": s, "brands": BRANDS,
                "first_fee": rows[0][2], "cursor": ""}
    return {}


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("Content-Security-Policy", CSP)
        self.send_header("Cache-Control", "no-store")
        if getattr(self, "fvq", None) is not None:
            self.send_header("Set-Cookie", "fvq=%s; Path=/; SameSite=Strict" % urllib.parse.quote(self.fvq))
        super().end_headers()

    def _json(self, obj):
        b = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(200); self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)

    def do_POST(self):
        self._json({})

    def do_GET(self):
        u = urllib.parse.urlsplit(self.path)
        # Кто смотрит и язык — из адреса страницы: страница запоминает его в куке fvq (Referer админка
        # не шлёт), заглушки отвечают тому же сеансу.
        page = u.path in ("/", "/index.html")
        ck = {}
        for part in self.headers.get("Cookie", "").split(";"):
            k, _, v = part.strip().partition("=")
            ck[k] = urllib.parse.unquote(v)
        q = {} if page else dict(urllib.parse.parse_qsl(ck.get("fvq", "")))
        q.update(urllib.parse.parse_qsl(u.query))
        self.fvq = u.query if page else None
        if u.path.startswith("/api/admin/v1/cabinet.css"):
            b = b""; self.send_response(200); self.send_header("Content-Type", "text/css")
            self.send_header("Content-Length", "0"); self.end_headers(); return
        if u.path.startswith("/api/admin/v1/cabinet/"):
            self.send_response(204); self.end_headers(); return
        if u.path.startswith("/api/"):
            return self._json(reply(u.path, q))
        overlay = q.get("v") != "b"
        if u.path in ("/fv.js", "/fv.css"):
            f = os.path.join(HERE, u.path[1:])
            b = open(f, "rb").read() if overlay else b""
            self.send_response(200)
            self.send_header("Content-Type", "text/javascript" if f.endswith(".js") else "text/css")
            self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b); return
        if u.path in ("/", "/index.html"):
            h = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
            if overlay:
                h = h.replace('<link rel="stylesheet" href="/app.css">',
                              '<link rel="stylesheet" href="/app.css"><link rel="stylesheet" href="/fv.css">')
                h = h.replace('<script src="/app.js" defer></script>',
                              '<script src="/app.js" defer></script><script src="/fv.js" defer></script>')
            b = h.encode()
            self.send_response(200); self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b); return
        return super().do_GET()


class S(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


class S6(S):
    address_family = socket.AF_INET6


def start(port=PORT):
    # localhost у браузера — то ::1, то 127.0.0.1: слушаем оба, только на этой машине.
    out = []
    for cls, host in ((S, "127.0.0.1"), (S6, "::1")):
        s = cls((host, port), H); out.append(s)
        threading.Thread(target=s.serve_forever, daemon=True).start()
    return out


if __name__ == "__main__":
    start()
    print("http://127.0.0.1:%d/ — вариант А; ?v=b — как сейчас. Ctrl+C — стоп." % PORT)
    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        sys.exit(0)
