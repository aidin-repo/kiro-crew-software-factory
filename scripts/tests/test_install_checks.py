"""Isolated installer checks: no gateway, network, or real config writes."""
import os
from pathlib import Path
import subprocess
import tempfile
import unittest


SCRIPTS = Path(__file__).resolve().parents[1]


class InstallChecks(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.bin = self.root / "bin"
        self.bin.mkdir()
        self.exec_path = self.root / "git-core"
        self.exec_path.mkdir()
        self.env = dict(os.environ, PATH=f"{self.bin}:/usr/bin:/bin")
        self.program("git", f'printf "%s\\n" "{self.exec_path}"\n')

    def program(self, name, body, directory=None):
        path = (directory or self.bin) / name
        path.write_text("#!/bin/bash\n" + body)
        path.chmod(0o755)
        return path

    def helper(self, value):
        return subprocess.run(
            ["/bin/bash", "-c", 'source "$1"; credential_helper_exists "$2"',
             "test", str(SCRIPTS / "install-common.sh"), value],
            env=self.env, capture_output=True, text=True,
        )

    def test_named_helper_in_git_exec_path_is_not_executed(self):
        marker = self.root / "credential-helper-ran"
        self.program("git-credential-osxkeychain", f'touch "{marker}"\n', self.exec_path)
        self.assertEqual(self.helper("osxkeychain").returncode, 0)
        self.assertFalse(marker.exists())

    def test_named_helper_on_path_with_arguments(self):
        self.program("git-credential-cache", "exit 99\n")
        self.assertEqual(self.helper("cache --timeout=3600").returncode, 0)

    def test_missing_helper_fails(self):
        self.assertNotEqual(self.helper("missing-factory-test-helper").returncode, 0)
        self.assertNotEqual(self.helper("/missing/factory/helper").returncode, 0)
        self.assertNotEqual(self.helper("!/missing/factory/gh auth git-credential").returncode, 0)

    def test_absolute_and_shell_helpers(self):
        helper = self.program("helper", "exit 99\n")
        for value in (str(helper), f"{helper} --option", f"!{helper} auth git-credential"):
            with self.subTest(value=value):
                self.assertEqual(self.helper(value).returncode, 0)

    def test_old_cli_stops_both_installers_before_side_effects(self):
        marker = self.root / "setup-ran"
        self.program("kirocrew", 'if [[ "$*" == "config set --help" ]]; then\n'
                     '  echo "usage: kirocrew config set key value"\n'
                     f'else touch "{marker}"; fi\n')
        self.program("npm", f'touch "{marker}"\n')
        for name in ("setup-gateway.sh", "install-app.sh"):
            with self.subTest(script=name):
                result = subprocess.run(["/bin/bash", str(SCRIPTS / name)],
                                        env=self.env, capture_output=True, text=True)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn("does not support config set --value-base64", result.stderr)
                self.assertIn(str(self.bin / "kirocrew"), result.stderr)
                self.assertNotIn("agent sandbox", result.stderr)
                self.assertFalse(marker.exists())

    def test_capable_cli_passes_read_only_check(self):
        self.program("kirocrew", 'echo "usage: config set --value-base64 TOKEN"\n')
        result = subprocess.run(
            ["/bin/bash", "-c", 'source "$1"; require_config_base64',
             "test", str(SCRIPTS / "install-common.sh")],
            env=self.env, capture_output=True, text=True,
        )
        self.assertEqual(result.returncode, 0, result.stderr)


if __name__ == "__main__":
    unittest.main()
