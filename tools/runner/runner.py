#!/usr/bin/env python3
"""OFFLINE PROTOTYPE. Run only on a dedicated, disposable runner VM.
One JSON job on stdin; one Compiler Explorer-compatible JSON reply.
No HTTP listener, no site credentials, no production integration.
"""
import json
import os
from pathlib import Path
import re
import selectors
import subprocess
import sys
import tempfile
import time
import uuid

MAX_SOURCE = 64 * 1024
MAX_INPUT = 16 * 1024
MAX_REQUEST = 512 * 1024
MAX_OUTPUT = 64 * 1024
IMAGE_PATTERN = re.compile(r"[a-z0-9][a-z0-9./:_-]*@sha256:[a-f0-9]{64}\Z")

def request(raw):
    if len(raw) > MAX_REQUEST:
        raise ValueError("Request too large")
    obj = json.loads(raw)
    if not isinstance(obj, dict):
        raise ValueError("Expected object")
    if set(obj) != {"source", "stdin"}:
        raise ValueError("Only source and stdin are accepted")
    result = []
    for key, maximum in (("source", MAX_SOURCE), ("stdin", MAX_INPUT)):
        value = obj[key]
        if not isinstance(value, str):
            raise ValueError("Expected text")
        value = value.encode("utf-8")
        if len(value) > maximum or (key == "source" and b"\0" in value):
            raise ValueError("Invalid or oversized input")
        result.append(value)
    return tuple(result)

def command(image, name, job, phase):
    if not IMAGE_PATTERN.fullmatch(image):
        raise ValueError("Require a preinstalled digest-pinned image")
    if phase not in ("compile", "run"):
        raise ValueError("Unknown phase")
    args = ["podman", "run", "--rm", "--name", name, "--pull=never",
            "--network=none", "--ipc=private", "--pid=private", "--uts=private",
            "--cap-drop=ALL", "--security-opt=no-new-privileges", "--read-only",
            "--userns=keep-id", "--user", f"{os.getuid()}:{os.getgid()}",
            "--memory=256m", "--memory-swap=256m", "--cpus=1",
            "--pids-limit=32", "--ulimit=nofile=64:64",
            "--ulimit=fsize=16777216:16777216", "--ulimit=core=0:0",
            "--tmpfs=/tmp:rw,noexec,nosuid,nodev,size=32m",
            "--workdir=/work"]
    # A new private scratch directory per job, never the repository or web root.
    if phase == "compile":
        args += ["--volume", f"{job}/source:/src:ro,Z",
                 "--volume", f"{job}/build:/work:rw,Z",
                 "--entrypoint=/usr/bin/g++", image,
                 "-std=c++20", "-O1", "-Wall", "/src/main.cpp", "-o", "/work/program"]
    else:
        args += ["--volume", f"{job}/build:/work:ro,Z",
                 "--interactive", "--entrypoint=/work/program", image]
    return args

def capture(args, name, stdin, seconds):
    buffers = [bytearray(), bytearray()]
    stopped = False
    deadline = time.monotonic() + seconds
    with selectors.DefaultSelector() as sel:
        proc = subprocess.Popen(args, stdin=stdin, stdout=subprocess.PIPE,
                                stderr=subprocess.PIPE, start_new_session=True)
        try:
            for i, pipe in enumerate((proc.stdout, proc.stderr)):
                sel.register(pipe, selectors.EVENT_READ, i)
            while sel.get_map():
                remaining = deadline - time.monotonic()
                if remaining <= 0:
                    stopped = True
                    break
                events = sel.select(remaining)
                for key, _ in events:
                    data = os.read(key.fileobj.fileno(), 4096)
                    if not data:
                        sel.unregister(key.fileobj)
                        continue
                    target = buffers[key.data]
                    target.extend(data[:max(0, MAX_OUTPUT - sum(map(len, buffers)))])
                    if sum(map(len, buffers)) >= MAX_OUTPUT:
                        stopped = True
                        break
                if stopped:
                    break
            if not stopped:
                try:
                    proc.wait(timeout=max(0.01, deadline - time.monotonic()))
                except subprocess.TimeoutExpired:
                    stopped = True
        finally:
            if proc.poll() is None:
                proc.kill()
            proc.wait(timeout=5)
            proc.stdout.close()
            proc.stderr.close()
            # The container may survive a killed client. Verify cleanup explicitly.
            subprocess.run(["podman", "rm", "-f", "--ignore", name], check=True,
                           stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                           stderr=subprocess.DEVNULL, timeout=10)
    if not stopped and proc.returncode in (125, 126, 127):
        raise RuntimeError("Runner infrastructure or entrypoint failure")
    return {"code": 137 if stopped else proc.returncode,
            "stdout": [{"text": x} for x in buffers[0].decode("utf-8", "replace").splitlines()],
            "stderr": [{"text": x} for x in buffers[1].decode("utf-8", "replace").splitlines()],
            "timedOut": stopped}

def execute(source, stdin, image):
    if os.getuid() == 0:
        raise RuntimeError("Refusing root runner")
    # Operator must establish a separate VM with bounded disk and rootless Podman.
    with tempfile.TemporaryDirectory(prefix="sh-job-") as tmp:
        job = Path(tmp)
        (job / "source").mkdir(mode=0o700)
        (job / "build").mkdir(mode=0o700)
        (job / "source/main.cpp").write_bytes(source)
        name = "sh-build-" + uuid.uuid4().hex
        build = capture(command(image, name, job, "compile"), name,
                        subprocess.DEVNULL, 8)
        if build["code"] != 0 or build["timedOut"]:
            return {"buildResult": build, "didExecute": False,
                    "code": build["code"], "stdout": [], "stderr": [],
                    "timedOut": build["timedOut"]}
        binary = job / "build/program"
        if not binary.is_file() or binary.is_symlink():
            raise RuntimeError("Compiler produced no regular executable")
        name = "sh-run-" + uuid.uuid4().hex
        with tempfile.TemporaryFile() as input_file:
            input_file.write(stdin)
            input_file.seek(0)
            result = capture(command(image, name, job, "run"), name, input_file, 2)
        return {"buildResult": build, "didExecute": True, **result}

def main():
    # Intentionally requires explicit operator enablement, even on a test machine.
    if os.environ.get("STUDYHUB_ISOLATED_RUNNER") != "1":
        raise RuntimeError("Runner is disabled")
    source, stdin = request(sys.stdin.buffer.read(MAX_REQUEST + 1))
    result = execute(source, stdin, os.environ.get("STUDYHUB_RUNNER_IMAGE", ""))
    print(json.dumps(result, ensure_ascii=True))

if __name__ == "__main__":
    try:
        main()
    except Exception:
        # Never log student source/input or local filesystem details.
        print("Runner unavailable or invalid request", file=sys.stderr)
        sys.exit(1)
