# -*- coding: utf-8 -*-
"""«Воронка» → скидка за выпуск карты, эскизы вариантов (04.12.2026).

Локальный сервер на копии сборки снимка (site-admin ← www/admin из 0da70dac9, вне git) с боевой CSP
и заглушками /api/admin/v1/** с выдуманными данными. Что показать — из адреса страницы:
    ?v=b   — как сейчас, без наложения;
    ?v=g   — решение 06.12 упрощённое (действует): одна скидка, группы, личная скидка (sv7.js); &err=1, &st=nobrand;
             &scr=k — карточка клиента, &m=1 — окно выдачи, &st=act — у клиента уже действует;
    ?v=t   — решение 06.12: вариант А, уровни по типу карты (sv6.js); &err=1 — больше наценки; &as=alt — у alt.vu;
    ?v=a   — вариант А 04.12 (лестница на шаге), ?v=b2 — вариант Б (раздел «Оферы»), ?v=c — вариант В (у сообщения).

    python3 serve.py [порт]
"""
import datetime as dt, http.server, json, os, socket, socketserver, sys, threading, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "site-admin")
PORT = int(os.environ.get("PORT") or (sys.argv[1] if __name__ == "__main__" and len(sys.argv) > 1 else 9412))
CSP = ("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; "
       "connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'")
EXP = (dt.datetime.now(dt.timezone.utc) + dt.timedelta(minutes=29)).strftime("%Y-%m-%dT%H:%M:%SZ")
NB = " "

OWN_P = ["session", "search", "clients.list", "user.read", "user.edit", "fees", "dashboard", "dashboard.owner",
         "ops.list", "wl.admin", "wl.settings", "funnel", "funnel.edit", "changelog.feed", "wl.groups"]


def me(lang):
    u = {"id": 1, "email": "owner@example.com", "name": "Ник", "role": "owner", "wl": "", "lang": lang}
    return {"user": u, "perms": OWN_P, "csrf": "x", "expires_at": EXP, "lang": lang}


BRANDS = [{"code": "alt", "domain": "alt.vu", "color": "#cbf14a", "count": 1240},
          {"code": "apriori", "domain": "aprioricard.com", "color": "#f26b3a", "count": 318}]
BRAND = {"code": "apriori", "name": "APRIORI", "domain": "aprioricard.com", "accent": "#f26b3a", "ink": "#ffffff"}

L6 = ["ru", "en", "es", "pt", "fr", "th"]


def per(ru, en):
    return {l: (ru if l == "ru" else en) for l in L6}


MSGS = [
    {"slot": "m1", "delay": 60, "text": per("{имя}, карта ждёт вас: на счету уже хватает на выпуск. Выпустите её за минуту — "
                                          "и платите в магазинах и онлайн.", "{имя}, your card is waiting."),
     "sent": 412, "tap": 31},
    {"slot": "m2", "delay": 1440, "text": per("Только для вас — скидка {скидка} на выпуск карты {бренд}. Карта обойдётся в "
                                            "{цена_со_скидкой} вместо {цена}. Предложение действует {срок}.",
                                            "Just for you — {скидка} off."), "sent": 377, "tap": 44},
    {"slot": "m3", "delay": 4320, "text": per("{имя}, напоминаем: скидка {скидка} на карту заканчивается {срок}.",
                                            "Reminder."), "sent": 301, "tap": 22},
    {"slot": "m4", "delay": 7200, "text": per("Последнее предложение: карта {бренд} со скидкой {скидка} — {цена_со_скидкой}. "
                                            "Действует {срок}.", "Last offer."), "sent": 0, "tap": 0},
]


def step(stepname):
    return {
        "step": stepname, "ver": 7, "brand": BRAND, "banner_on": True, "msgs_on": True,
        "title": per("Выпустите карту", "Issue your card"), "sub": per("на счету хватает — 40" + NB + "$", "you have enough"),
        "title_def": per("Выпустите карту", "Issue your card"), "sub_def": per("на счету хватает — 40" + NB + "$", "you have enough"),
        "msgs": [dict(m, def_=None) for m in MSGS],
        "nums": {"stuck": 286, "to": 512, "from": 798, "with": 68, "without": 51},
        "settings": {"back_days": 30, "chain_on": True, "holdout_pct": 10},
        "history": [{"at": "2026-12-03T10:12:00Z", "what": "Сообщения 2–4, скидка на выпуск", "actor": "Ник", "ver": 7},
                    {"at": "2026-11-28T16:40:00Z", "what": "Текст сообщения 1", "actor": "Ник", "ver": 6}],
        "langs": {"ru": 241, "en": 52, "es": 11, "pt": 6, "fr": 4, "th": 4},
        "btn": per("Выпустить карту", "Issue card"),
        "price": "40" + NB + "$",
        "kprice": {"{цена_онлайн}": "10" + NB + "$", "{цена_путешествия}": "40" + NB + "$", "{цена_пластик}": "120" + NB + "$"},
        "addr": {"{сайт}": "x", "{бот}": "x", "{оферта}": "x", "{политика}": "x", "{тарифы_ссылка}": "x", "{FAQ}": "x",
                 "{поддержка}": "x", "{канал}": ""},
        "tester": {"email": "owner@example.com", "tg": ""},
        "auto_set": 0,
    }


def main():
    rows = [("start", 798, 702, 96), ("kyc", 702, 640, 62), ("topup", 640, 512, 128), ("issue", 512, 226, 286),
            ("first", 226, 171, 55)]
    return {"brand": BRAND, "mode": "own", "can_chain": True,
            "settings": {"back_days": 30, "chain_on": True, "holdout_pct": 10},
            "steps": [{"key": k, "from": a, "to": b, "stuck": c, "with": 64, "without": 49,
                       "banner_on": True, "msgs_on": True, "msgs": 4 if k == "issue" else 2} for k, a, b, c in rows],
            "banners": [], "reg": 798, "contact": 0, "card_with": 31, "card_without": 24}


UID = "5d1e0c4a-7b2f-4e61-9a3c-0f8e2b6d4c11"


def user():
    # Клиент бренда APRIORI для карточки (?v=g&scr=k) — выдуманный: имя, почта example, номер-заглушка.
    return {"user": {
        "id": UID, "name": "Мария Соколова", "first_name": "Maria", "last_name": "Sokolova", "has_name": True,
        "state": "active", "balance_minor": 6200, "created_at": "2026-11-28T09:14:00Z",
        "kyc": "approved", "kyc_source": "provider", "country": "RUS", "dob": "12.03.1994", "doc_number": "4510 000000",
        "has_document": True, "email": "maria@example.com", "has_email": True, "phone": "+7 900 000-00-00", "has_phone": True,
        "telegram": True, "telegram_username": "@maria_example", "wl": "apriori", "brand_domain": "aprioricard.com",
        "brand_color": "#f26b3a", "cards": [],
        "fees": [{"type": "card_issue_minor", "layer": "platform", "value": 2500},
                 {"type": "card_issue_minor", "layer": "brand", "value": 1500}]}}


def reply(path, q):
    p = path[len("/api/admin/v1"):]
    lang = q.get("lang", "ru")
    if p == "/me":
        return me(lang)
    if p == "/wl/brands":
        return {"brands": BRANDS}
    if p == "/funnel":
        return main()
    if p == "/users/" + UID:
        return user()
    if p == "/funnel/step":
        return step(q.get("step", "issue"))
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
        page = u.path in ("/", "/index.html")
        ck = {}
        for part in self.headers.get("Cookie", "").split(";"):
            k, _, v = part.strip().partition("=")
            ck[k] = urllib.parse.unquote(v)
        q = {} if page else dict(urllib.parse.parse_qsl(ck.get("fvq", "")))
        q.update(urllib.parse.parse_qsl(u.query))
        self.fvq = u.query if page else None
        if u.path.startswith("/api/admin/v1/cabinet.css"):
            self.send_response(200); self.send_header("Content-Type", "text/css")
            self.send_header("Content-Length", "0"); self.end_headers(); return
        if u.path.startswith("/api/"):
            return self._json(reply(u.path, q))
        if u.path in ("/sv.js", "/sv.css", "/sv6.js", "/sv7.js"):
            f = os.path.join(HERE, u.path[1:])
            b = open(f, "rb").read()
            self.send_response(200)
            self.send_header("Content-Type", "text/javascript" if f.endswith(".js") else "text/css")
            self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b); return
        if page:
            h = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
            h = h.replace('<link rel="stylesheet" href="/app.css">',
                          '<link rel="stylesheet" href="/app.css"><link rel="stylesheet" href="/sv.css">')
            h = h.replace('<script src="/app.js" defer></script>',
                          '<script src="/app.js" defer></script><script src="/sv.js" defer></script><script src="/sv6.js" defer></script><script src="/sv7.js" defer></script>')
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
    out = []
    for cls, host in ((S, "127.0.0.1"), (S6, "::1")):
        s = cls((host, port), H); out.append(s)
        threading.Thread(target=s.serve_forever, daemon=True).start()
    return out


if __name__ == "__main__":
    start()
    print("http://127.0.0.1:%d/?v=a — вариант А. Ctrl+C — стоп." % PORT)
    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        sys.exit(0)
