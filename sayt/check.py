"""Masala tekshiruvchisi: o'quvchi kodini ishga tushiradi va natijani tekshiradi.
Brauzerda Pyodide ichida (runner.js), testlarda esa oddiy Python'da ishlaydi."""
import builtins, contextlib, io, json, traceback


class _Out(io.StringIO):
    LIMIT = 20000

    def write(self, s):
        if self.tell() + len(s) > self.LIMIT:
            raise RuntimeError("Juda ko'p matn chiqarildi (cheksiz sikl emasmi?)")
        return super().write(s)


def run_task(code, test, stdin="20"):
    out, lines = _Out(), iter(stdin.split("\n"))

    def fake_input(prompt=""):
        print(prompt, end="")
        try:
            value = next(lines)
        except StopIteration:
            raise EOFError("input() uchun qiymat qolmadi") from None
        print(value)
        return value

    ns, error, ok = {"__name__": "__main__"}, "", False
    real_input, builtins.input = builtins.input, fake_input
    try:
        with contextlib.redirect_stdout(out):
            exec(compile(code, "main.py", "exec"), ns)
    except BaseException as e:
        tb = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "main.py"]
        line = e.lineno if isinstance(e, SyntaxError) else (tb[-1].lineno if tb else None)
        error = (f"{line}-qator: " if line else "") + f"{type(e).__name__}: {getattr(e, 'msg', None) or e}"
    finally:
        builtins.input = real_input
    text = out.getvalue()
    if not error and test:
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                ok = bool(eval(test, {**ns, "out": text, "src": code, "raises": _raises}))
        except BaseException:
            ok = False
    return json.dumps({"out": text, "error": error, "ok": ok})


def _raises(exc, fn, *args):
    try:
        fn(*args)
    except exc:
        return True
    return False
