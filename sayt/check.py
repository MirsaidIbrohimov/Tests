"""Masala tekshiruvchisi: o'quvchi kodini ishga tushiradi va natijani tekshiradi.
Brauzerda Brython (runner.js), testlarda oddiy Python'da ham ishlaydi."""

HELP = {
    "SyntaxError": "yozilishida xato: qavs, qo'shtirnoq yoki : belgisini tekshiring",
    "IndentationError": "qator boshidagi bo'sh joylar (4 ta probel) noto'g'ri",
    "NameError": "bunday nom yaratilmagan yoki xato yozilgan",
    "TypeError": "qiymat turi mos emas (masalan, matn bilan sonni qo'shish)",
    "ValueError": "qiymat noto'g'ri, masalan int('abc')",
    "IndexError": "ro'yxatda bunday indeks yo'q",
    "KeyError": "lug'atda bunday kalit yo'q",
    "ZeroDivisionError": "nolga bo'lib bo'lmaydi",
    "AttributeError": "obyektda bunday metod yoki atribut yo'q",
}


def _describe(e):
    name, line, tb = type(e).__name__, None, e.__traceback__
    if isinstance(e, SyntaxError):
        line = e.lineno
    while tb:
        if tb.tb_frame.f_code.co_filename == "main.py":
            line = tb.tb_lineno
        tb = tb.tb_next
    msg = (f"{line}-qator: " if line else "") + name + ": " + str(getattr(e, "msg", None) or e)
    return msg + ("\n(" + HELP[name] + ")" if name in HELP else "")


def _raises(exc, fn, *args):
    try:
        fn(*args)
    except exc:
        return True
    return False


def run_task(code, test, stdin="20"):
    chunks, size, lines = [], [0], stdin.split("\n")

    def write(s):
        size[0] += len(s)
        if size[0] > 20000:
            raise RuntimeError("Juda ko'p matn chiqarildi (cheksiz sikl emasmi?)")
        chunks.append(s)

    def fake_print(*args, sep=" ", end="\n", file=None, flush=False):
        write((" " if sep is None else sep).join([str(a) for a in args]) + ("\n" if end is None else end))

    def fake_input(prompt=""):
        write(str(prompt))
        if not lines:
            raise EOFError("input() uchun qiymat qolmadi")
        value = lines.pop(0)
        write(value + "\n")
        return value

    def fake_exit(code=None):
        raise SystemExit(code)

    ns = {"__name__": "__main__", "print": fake_print, "input": fake_input, "exit": fake_exit, "quit": fake_exit}
    error, ok = "", False
    try:
        exec(compile(code, "main.py", "exec"), ns)
    except SystemExit:  # exit() - dasturning oddiy tugashi
        pass
    except BaseException as e:
        error = _describe(e)
    out = "".join(chunks)
    if not error and test:
        try:
            env = dict(ns)
            env.update({"out": out, "src": code, "raises": _raises})
            ok = bool(eval(test, env))
        except BaseException:
            ok = False
    return out, error, ok
