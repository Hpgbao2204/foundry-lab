def run(code, tests):
    """Run learner code, then every test_* function. Returns a JSON-friendly dict."""
    import io, traceback
    from contextlib import redirect_stdout

    out, results, env = io.StringIO(), [], {"__name__": "kata"}
    with redirect_stdout(out):
        try:
            exec(compile(code, "your_code.py", "exec"), env)
            exec(compile(tests, "tests.py", "exec"), env)
        except Exception:
            lines = traceback.format_exc().splitlines()
            return {"ok": False, "tests": [], "output": out.getvalue(), "error": "\n".join(lines[-4:])}
        for name, fn in list(env.items()):
            if name.startswith("test_") and callable(fn):
                try:
                    fn()
                    results.append({"name": name, "ok": True})
                except Exception as e:
                    results.append({"name": name, "ok": False, "detail": f"{type(e).__name__}: {e}"})
    return {"ok": bool(results) and all(r["ok"] for r in results), "tests": results, "output": out.getvalue()}
