# -*- coding: utf-8 -*-
"""«Что нового»: поиск, удобство новой идеи, файлы (03.12.2026).

Локальный сервер на копии сборки снимка (site-admin ← www/admin, вне git) с боевой политикой CSP
и заглушками /api/admin/v1/** с выдуманными данными. Что показать — из адреса страницы:
    ?v=b      — как сейчас, без наложения; ?v=a|bb|vv — варианты А, Б, В (cn.js читает сам);
    ?as=wl    — кабинет бренда apriori, иначе наш владелец;
    ?lang=en  — английский; ?film=1 — слой ролика (film.js / film.css) для film.py.
Наложение — cn.js / cn.css файлами (CSP: style-src 'self').

    python3 serve.py [порт]
"""
import datetime as dt, http.server, json, os, socket, socketserver, sys, threading, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "site-admin")
PORT = int(os.environ.get("PORT") or (sys.argv[1] if __name__ == "__main__" and len(sys.argv) > 1 else 9320))
CSP = ("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; "
       "connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'")
EXP = (dt.datetime.now(dt.timezone.utc) + dt.timedelta(minutes=29)).strftime("%Y-%m-%dT%H:%M:%SZ")
TODAY = "2026-12-03"

OWN_P = ["session", "search", "clients.list", "user.read", "dashboard", "dashboard.owner", "ops.list", "wl.admin",
         "changelog.read", "changelog.edit", "ideas.read", "ideas.answer", "bugs.read", "bugs.answer"]
WL_P = ["session", "search", "user.read", "clients.list", "ops.list", "wl.dashboard", "dashboard",
        "changelog.feed", "ideas.feed", "ideas.send", "bugs.feed", "bugs.send"]


def me(wl, lang):
    if wl:
        u = {"id": 9, "email": "owner@example.com", "name": "Мария", "role": "wl_owner", "wl": "apriori", "lang": lang}
        return {"user": u, "perms": WL_P, "csrf": "x", "expires_at": EXP, "partners_mode": "app", "lang": lang}
    u = {"id": 1, "email": "nick@example.com", "name": "Ник", "role": "owner", "wl": "", "lang": lang}
    return {"user": u, "perms": OWN_P, "csrf": "x", "expires_at": EXP, "lang": lang}


CAB = {"brand": "apriori", "name": "APRIORI", "accent": "#f26b3a", "ink": "#ffffff", "mark": False}

AREAS = [
    {"code": "esim", "label": "eSIM", "icon": "phone", "wl": "eSIM", "wl_icon": "phone"},
    {"code": "card", "label": "Карта", "icon": "card", "wl": "Карта", "wl_icon": "card"},
    {"code": "topup", "label": "Пополнение", "icon": "down", "wl": "Пополнение", "wl_icon": "down"},
    {"code": "wallet", "label": "Кошелёк", "icon": "hist", "wl": "Кошелёк", "wl_icon": "hist"},
    {"code": "cab", "label": "Кабинет", "icon": "grid", "wl": "Кабинет", "wl_icon": "grid"},
]
AREA = {a["code"]: a for a in AREAS}

# Выпуски бренда: день → [(раздел, вид, заголовок, текст, пометки)]. Тексты выдуманы.
FEED = [
    ("2026-12-02", [
        ("esim", "new", "eSIM для Турции и ОАЭ", "Клиент покупает пакет интернета на 7, 15 или 30 дней прямо в приложении и ставит eSIM за минуту — без салона связи.", {"idea": True}),
        ("card", "imp", "Заморозка карты — одним касанием", "Кнопка «Заморозить» теперь на главном экране карты, а не в настройках.", {}),
        ("cab", "fix", "Отчёт по дням открывается быстрее", "Месяц с сотнями операций открывается за пару секунд.", {}),
    ]),
    ("2026-11-28", [
        ("esim", "imp", "Остаток трафика eSIM — на главном", "Сколько гигабайт осталось и до какого числа действует пакет — видно без перехода в раздел.", {}),
        ("topup", "new", "Пополнение USDC в сети Base", "Ещё одна сеть с низкой комиссией сети.", {}),
    ]),
    ("2026-11-24", [
        ("esim", "fix", "Повторная установка eSIM после смены телефона", "QR-код для установки можно получить снова в карточке пакета.", {"bug": True}),
        ("wallet", "imp", "История операций: поиск по сумме", "В поиске истории можно набрать сумму — найдутся операции на неё.", {}),
    ]),
    ("2026-11-18", [
        ("esim", "new", "Раздел eSIM в приложении", "Пакеты интернета для поездок: страны, срок, объём и цена в долларах.", {}),
        ("card", "imp", "Лимиты карты понятнее", "На экране лимитов видно, сколько уже потрачено за сутки и за месяц.", {}),
        ("cab", "imp", "Клиенты: фильтр по уровню проверки", "", {}),
    ]),
    ("2026-11-11", [
        ("topup", "fix", "Пополнение TRC-20 без задержки", "Зачисление больше не ждёт лишнее подтверждение сети.", {}),
    ]),
]


def feed():
    days = []
    for d, items in FEED:
        by = {}
        order = []
        for a, k, t, b, m in items:
            if a not in by:
                by[a] = []; order.append(a)
            it = {"title": t, "kind": k, "body": b}
            it.update(m)
            by[a].append(it)
        days.append({"day": d, "count": len(items), "unread": [], "areas": [
            {"code": a, "label": AREA[a]["wl"], "icon": AREA[a]["wl_icon"], "items": by[a]} for a in order]})
    return {"days": days}


def iso(day, hm="10:00"):
    return "%sT%s:00Z" % (day, hm)


WL_IDEAS = [
    {"id": 41, "title": "Продление пакета eSIM без новой покупки", "state": "sent", "state_at": iso("2026-12-01"), "sent_at": iso("2026-12-01"),
     "answer_due": iso("2026-12-04"), "unread": False, "action": False,
     "body": "Клиенты в поездке заканчивают трафик eSIM и покупают новый пакет — ставят вторую eSIM, путаются.\nХотим кнопку «Продлить» в карточке пакета: тот же номер, плюс гигабайты и дни.",
     "files": []},
    {"id": 37, "title": "Повторить перевод одной кнопкой", "state": "taken", "state_at": iso("2026-11-20"), "sent_at": iso("2026-11-16"), "unread": False, "action": False,
     "body": "Каждый месяц переводят одним и тем же людям — вводят адрес заново.", "files": []},
    {"id": 30, "title": "Чек покупки в PDF", "state": "accepted", "state_at": iso("2026-11-10"), "sent_at": iso("2026-11-02"), "closed_at": iso("2026-11-10"),
     "unread": False, "action": False, "body": "Клиенты просят чек для бухгалтерии.", "files": []},
]
WL_BUGS = [
    {"id": 12, "title": "Не приходит QR для eSIM", "state": "fixed", "state_at": iso("2026-11-24"), "sent_at": iso("2026-11-22"), "unread": False,
     "body": "После оплаты пакета eSIM клиент не видит QR-код для установки, экран пустой.", "files": []},
    {"id": 15, "title": "Двойное уведомление о пополнении", "state": "wait", "state_at": iso("2026-12-02"), "sent_at": iso("2026-12-02"),
     "answer_due": iso("2026-12-04"), "unread": False, "body": "Пуш о пополнении приходит дважды.", "files": []},
]


def wl_ideas(q):
    draft = None
    if q.get("draft") == "1":
        draft = {"id": 50, "title": "", "body": "Клиенты не понимают, хватит ли им пакета eSIM на поездку. Пишут в поддержку «сколько гигабайт нужно на 10 дней в Дубае».\n\nХотим подсказку при выборе пакета: сколько обычно тратят за день — карты, мессенджеры, видео.",
                 "files": [], "saved_at": iso(TODAY, "07:32")}
    return {"ready": True, "ideas": [dict((k, v) for k, v in x.items() if k not in ("body", "files")) for x in WL_IDEAS],
            "draft": draft, "open": None}


def wl_idea(i):
    for x in WL_IDEAS:
        if x["id"] == i:
            return dict(x, answers=[], reports=[], replies=[])
    return {}


def wl_bugs():
    return {"ready": True, "bugs": [dict((k, v) for k, v in x.items() if k not in ("body", "files")) for x in WL_BUGS], "draft": None, "open": None}


# ── у нас ──
OUR_DAY = {
    "day": "2026-12-02",
    "items": [
        {"id": 901, "kind": "new", "title": "eSIM: пакеты для Турции и ОАЭ", "text": "Покупка пакета интернета в приложении, установка за минуту.", "area": "esim", "at": iso("2026-12-02", "08:40"), "commits": [], "wl": {"published": True}},
        {"id": 902, "kind": "imp", "title": "Карта: заморозка с главного экрана", "text": "", "area": "card", "at": iso("2026-12-02", "08:40"), "commits": [], "wl": {"published": True}},
        {"id": 903, "kind": "fix", "title": "Отчёт по дням: месяц открывается быстрее", "text": "", "area": "cab", "at": iso("2026-12-02", "11:05"), "commits": [], "wl": {"published": True}},
        {"id": 904, "kind": "imp", "title": "eSIM: закупочная цена пакетов из прайса поставщика раз в сутки", "text": "", "area": "esim", "at": iso("2026-12-02", "11:05"), "commits": [], "alt_only": True},
    ],
    "tags": [{"tag": "prod-2026-12-02a", "at": iso("2026-12-02", "08:40")}, {"tag": "prod-2026-12-02b", "at": iso("2026-12-02", "11:05")}],
    "deploys": {"n": 2, "first": iso("2026-12-02", "08:40"), "last": iso("2026-12-02", "11:05")},
    "marked": 3,
}


def cal(month):
    days = {}
    for d, items in FEED:
        if d.startswith(month):
            days[d] = {"items": len(items) + 1}
    return {"month": month, "days": days, "start": "2026-10-01"}


OURS_Q = {
    "ready": True, "n": 2,
    "waiting": [
        {"id": 41, "title": "Продление пакета eSIM без новой покупки", "state": "sent", "state_at": iso("2026-12-01"), "brand": {"code": "apriori", "name": "APRIORI", "accent": "#f26b3a"}, "answer_due": iso("2026-12-04"), "ai_use": "all"},
        {"id": 44, "title": "Выгрузка клиентов в Excel", "state": "sent", "state_at": iso("2026-12-02"), "brand": {"code": "alt", "name": "alt.vu", "accent": "#cbf14a"}, "answer_due": iso("2026-12-05"), "ai_use": "some"},
    ],
    "work": [
        {"id": 37, "title": "Повторить перевод одной кнопкой", "state": "taken", "state_at": iso("2026-11-20"), "brand": {"code": "apriori", "name": "APRIORI", "accent": "#f26b3a"}},
    ],
    "closed": [], "closed_n": 0,
}


def ours_card(i):
    if i == 41:
        y = WL_IDEAS[0]
        x = dict(y, sent_by="Мария", sent_role="wl_owner", answers=[], reports=[], replies=[])
        return {"idea": x, "brand": {"code": "apriori", "name": "APRIORI", "domain": "aprioricard.com", "accent": "#f26b3a"},
                "ai": None, "ai_on": False, "can_answer": True, "draft_answer": None, "draft_report": None}
    x = {"id": 37, "title": "Повторить перевод одной кнопкой", "state": "taken", "state_at": iso("2026-11-20"), "sent_at": iso("2026-11-16"),
         "sent_by": "Мария", "sent_role": "wl_owner",
         "body": "Каждый месяц клиенты переводят одним и тем же людям — родителям, за аренду. Каждый раз вводят адрес и сумму заново и ошибаются.\nХотим «Повторить» у перевода в истории.",
         "files": [],
         "answers": [{"kind": "take", "round": 1, "at": iso("2026-11-20"), "body": "Берём для всех брендов: «Повторить» в карточке перевода и в истории.",
                      "in": ["Кнопка «Повторить» в карточке перевода", "Адрес и сумма — из прошлого перевода, их можно поправить"], "out": ["Перевод по расписанию"]}],
         "reports": [], "replies": []}
    return {"idea": x, "brand": {"code": "apriori", "name": "APRIORI", "domain": "aprioricard.com", "accent": "#f26b3a"},
            "ai": None, "ai_on": False, "can_answer": True, "draft_answer": None, "draft_report": None}


# ── поиск «Что нового» (предложение задачи: GET /changelog/search) ──
# Синонимы — словарь на сервере (как changelog_stopwords: Ник пополняет). Совпадение — по любому
# из слов группы, без регистра; у длинных слов — по основе (окончание не мешает).
SYN = [["есим", "eSIM", "esim", "e-sim", "е-сим"], ["пополнение", "пополнить", "депозит", "top-up"],
       ["карта", "карты", "card"], ["вывод", "вывести", "withdrawal"]]


def terms(q):
    q = q.strip()
    out = [q]
    for g in SYN:
        if any(q.lower() == w.lower() or (len(q) > 4 and w.lower().startswith(q.lower()[:-1])) for w in g):
            out += [w for w in g if w.lower() != q.lower()]
    return out


def hit(text, ts):
    t = (text or "").lower()
    for w in ts:
        w = w.lower()
        if w in t or (len(w) > 5 and w[:-2] in t):
            return True
    return False


def search(q, wl):
    ts = terms(q)
    rel = []
    for d, items in FEED:
        for a, k, t, b, m in items:
            if hit(t, ts) or hit(b, ts) or hit(AREA[a]["wl"], ts):
                r = {"day": d, "area": AREA[a]["wl"], "icon": AREA[a]["wl_icon"], "kind": k, "title": t, "body": b}
                r.update(m)
                if not wl:
                    r["wl"] = "published"
                rel.append(r)
    if not wl:
        for it in OUR_DAY["items"]:
            if it.get("alt_only") and hit(it["title"], ts):
                rel.insert(0, {"day": OUR_DAY["day"], "area": "eSIM", "icon": "phone", "kind": it["kind"], "title": it["title"], "body": it["text"], "wl": "alt_only"})
    ideas = [dict((k, v) for k, v in x.items() if k not in ("files",)) for x in WL_IDEAS if hit(x["title"], ts) or hit(x["body"], ts)]
    bugs = [dict((k, v) for k, v in x.items() if k not in ("files",)) for x in WL_BUGS if hit(x["title"], ts) or hit(x["body"], ts)]
    if not wl:
        br = {"code": "apriori", "name": "APRIORI", "accent": "#f26b3a"}
        for x in ideas + bugs:
            x["brand"] = br
        ideas.append({"id": 22, "title": "Подсказка, сколько трафика eSIM нужно на поездку", "state": "refused", "state_at": iso("2026-11-19"),
                      "body": "Клиенты не знают, какой пакет eSIM взять на 10 дней.", "brand": {"code": "alt", "name": "alt.vu", "accent": "#cbf14a"}})
    return {"q": q, "terms": ts, "rel": rel, "ideas": ideas, "bugs": bugs}


def reply(path, q):
    wl = q.get("as") == "wl"
    p = path[len("/api/admin/v1"):]
    lang = q.get("lang", "ru")
    if p == "/me":
        return me(wl, lang)
    if p == "/cabinet":
        return CAB if wl else {}
    if p == "/changelog/search":
        return search(q.get("q", ""), wl)
    if p == "/changelog/feed":
        return feed()
    if p == "/changelog/feed/unread":
        return {"n": 0, "ideas": 0, "bugs": 0}
    if p == "/wl/ideas":
        return wl_ideas(q)
    if p.startswith("/wl/ideas/") and p.split("/")[3].isdigit():
        return wl_idea(int(p.split("/")[3]))
    if p == "/wl/bugs":
        return wl_bugs()
    if p.startswith("/wl/bugs/") and p.split("/")[3].isdigit():
        i = int(p.split("/")[3])
        return next((dict(x, answers=[], reports=[], replies=[]) for x in WL_BUGS if x["id"] == i), {})
    if p == "/wl/notify":
        return {"tg": {"linked": True, "name": "Мария"}, "owners_only": True}
    if p == "/wl/admin-bot":
        return {"bot": "", "linked": None}
    if p == "/changelog":
        return {"ready": True, "today": TODAY, "areas": AREAS, "draft": None, "start": "2026-10-01"}
    if p.startswith("/changelog/cal"):
        return cal(q.get("month", TODAY[:7]))
    if p.startswith("/changelog/day"):
        return OUR_DAY
    if p == "/ideas":
        return OURS_Q
    if p.startswith("/ideas/") and p.split("/")[2].isdigit():
        return ours_card(int(p.split("/")[2]))
    if p == "/bugs":
        return {"ready": True, "n": 0, "waiting": [], "work": [], "closed": [], "closed_n": 0}
    return {}


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("Content-Security-Policy", CSP)
        self.send_header("Cache-Control", "no-store")
        if getattr(self, "cnq", None) is not None:
            self.send_header("Set-Cookie", "cnq=%s; Path=/; SameSite=Strict" % urllib.parse.quote(self.cnq))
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
        q = {} if page else dict(urllib.parse.parse_qsl(ck.get("cnq", "")))
        q.update(urllib.parse.parse_qsl(u.query))
        self.cnq = u.query if page else None
        if u.path.startswith("/api/admin/v1/cabinet.css"):
            self.send_response(200); self.send_header("Content-Type", "text/css")
            self.send_header("Content-Length", "0"); self.end_headers(); return
        if u.path.startswith("/api/admin/v1/cabinet/"):
            self.send_response(204); self.end_headers(); return
        if "/files/" in u.path and u.path.startswith("/api/"):
            f = os.path.join(HERE, "shot.png")
            b = open(f, "rb").read() if os.path.exists(f) else b""
            self.send_response(200); self.send_header("Content-Type", "image/png")
            self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b); return
        if u.path.startswith("/api/"):
            return self._json(reply(u.path, q))
        overlay = q.get("v", "a") != "b"
        if u.path in ("/cn.js", "/cn.css", "/film.js", "/film.css"):
            f = os.path.join(HERE, u.path[1:])
            b = open(f, "rb").read() if overlay else b""
            self.send_response(200)
            self.send_header("Content-Type", "text/javascript" if f.endswith(".js") else "text/css")
            self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b); return
        if page:
            h = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
            if overlay:
                h = h.replace('<link rel="stylesheet" href="/app.css">',
                              '<link rel="stylesheet" href="/app.css"><link rel="stylesheet" href="/cn.css">')
                h = h.replace('<script src="/app.js" defer></script>',
                              '<script src="/app.js" defer></script><script src="/cn.js" defer></script>')
            if q.get("film") == "1":
                # слой ролика: курсор, подписи, заставки — только для film.py
                h = h.replace('</head>', '<link rel="stylesheet" href="/film.css"><script src="/film.js" defer></script></head>')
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
    print("http://127.0.0.1:%d/?as=wl — вариант А; &v=b — как сейчас. Ctrl+C — стоп." % PORT)
    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        sys.exit(0)
