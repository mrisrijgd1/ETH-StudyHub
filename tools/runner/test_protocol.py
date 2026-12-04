"""Pure tests only; do NOT invoke containers or student programs."""
import importlib.util
from pathlib import Path
import unittest
from unittest.mock import patch
import json

spec = importlib.util.spec_from_file_location("runner", Path(__file__).with_name("runner.py"))
runner = importlib.util.module_from_spec(spec)
spec.loader.exec_module(runner)

class ProtocolTests(unittest.TestCase):
    def test_request(self):
        self.assertEqual(runner.request(b'{"source":"int main(){}","stdin":"hi"}'),
                         (b'int main(){}', b'hi'))
        for job in ({}, {"source": "x", "stdin": "", "args": "-x"},
                    {"source": "x" * (runner.MAX_SOURCE + 1), "stdin": ""},
                    {"source": "x", "stdin": 123},
                    {"source": "x\0", "stdin": ""}):
            with self.assertRaises(ValueError):
                runner.request(json.dumps(job).encode())

    @patch.object(runner.os, "getuid", return_value=1000)
    @patch.object(runner.os, "getgid", return_value=1000)
    def test_container_args(self, gid, uid):
        image = "registry.example/compiler@sha256:" + "a"*64
        build = runner.command(image, "sh-test", Path("/scratch/job"), "compile")
        run = runner.command(image, "sh-test", Path("/scratch/job"), "run")
        for args in (build, run):
            for flag in ("--network=none", "--read-only", "--cap-drop=ALL",
                         "--pids-limit=32", "--pull=never", "--security-opt=no-new-privileges"):
                self.assertIn(flag, args)
            self.assertNotIn("--privileged", args)
        self.assertIn("/scratch/job/source:/src:ro,Z", build)
        self.assertIn("/scratch/job/build:/work:ro,Z", run)
        self.assertNotIn("/scratch/job/source:/src:ro,Z", run)
        with self.assertRaises(ValueError):
            runner.command("compiler:latest", "sh-test", Path("/scratch/job"), "compile")

if __name__ == "__main__":
    unittest.main()
