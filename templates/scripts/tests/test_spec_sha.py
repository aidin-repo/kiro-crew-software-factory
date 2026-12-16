import hashlib
import importlib.util
import json
from pathlib import Path
from types import SimpleNamespace

import pytest

SPEC = importlib.util.spec_from_file_location("spec_sha", Path(__file__).parents[1] / "spec_sha.py")
spec_sha = importlib.util.module_from_spec(SPEC)
assert SPEC.loader is not None
SPEC.loader.exec_module(spec_sha)


def fake_run(body):
    def run(args, **kwargs):
        assert args == ["gh", "api", "repos/o/r/issues/comments/42"]
        return SimpleNamespace(returncode=0, stdout=json.dumps({"body": body}), stderr="")
    return run


def test_hash_is_the_exact_api_body(capsys):
    spec_sha.main(["o/r", "42"], run=fake_run("## Intent\nx"))
    assert capsys.readouterr().out.strip() == hashlib.sha256(b"## Intent\nx").hexdigest()


def test_rejects_bad_arguments():
    for args in (["o/r"], ["bad repo", "1"], ["o/r", "12a"]):
        with pytest.raises(SystemExit):
            spec_sha.main(args, run=fake_run(""))
