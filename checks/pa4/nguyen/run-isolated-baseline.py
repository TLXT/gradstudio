"""Run the existing foundation tests on a new, disposable local PG cluster.

No existing database, service, .env or server source is changed. Cluster files
remain in ignored repo tmp/ for inspection; the server is stopped in finally.
Requires installed PostgreSQL binaries, Python and Node, no Python packages.
"""
import argparse
import json
import os
from pathlib import Path
import re
import secrets
import socket
import subprocess
import tempfile
import time


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--bin-dir', default=r'C:\Program Files\PostgreSQL\18\bin')
    parser.add_argument('--test-file', action='append', default=[],
                        help='Path relative to server/test; repeat for a targeted suite')
    parser.add_argument('--check-file', action='append', default=[],
                        help='Additional verification file relative to checks/pa4/nguyen')
    parser.add_argument('--evidence-prefix', default='n0-foundation-isolated',
                        help='New report name; old evidence is never overwritten')
    parser.add_argument('--no-evidence', action='store_true',
                        help='Print test results without writing TAP/JSON reports')
    parser.add_argument('--test-timeout-seconds', type=int, default=180,
                        help='Subprocess timeout, 1..1800 seconds (manual preview needs longer)')
    args = parser.parse_args()
    if not 1 <= args.test_timeout_seconds <= 1800:
        raise SystemExit('Test timeout must be between 1 and 1800 seconds')
    binaries = Path(args.bin_dir).resolve()
    root = Path(__file__).resolve().parents[3]
    evidence = Path(__file__).resolve().parent
    if not args.evidence_prefix or any(c not in 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_'
                                       for c in args.evidence_prefix):
        raise SystemExit('Evidence prefix must contain only letters, numbers, dash or underscore')
    report = evidence / args.evidence_prefix
    if not args.no_evidence and (report.with_suffix('.tap').exists() or report.with_suffix('.json').exists()):
        raise SystemExit('Evidence already exists; choose a new --evidence-prefix')
    names = args.test_file if args.test_file or args.check_file else [
        'auth.test.js', 'boot.test.js', 'errors.test.js', 'helpers.test.js', 'seed.test.js']
    tests = []
    for name in names:
        path = (root / 'server' / 'test' / name).resolve()
        if not path.is_relative_to((root / 'server' / 'test').resolve()) or not path.is_file():
            raise SystemExit(f'Invalid or missing test file: {name}')
        tests.append(str(path.relative_to(root / 'server')))
    for name in args.check_file:
        path = (evidence / name).resolve()
        if not path.is_relative_to(evidence) or not path.is_file():
            raise SystemExit(f'Invalid or missing verification file: {name}')
        tests.append(os.path.relpath(path, root / 'server'))
    for name in ('initdb', 'postgres', 'pg_isready', 'createdb', 'pg_ctl'):
        if not (binaries / (name + '.exe')).is_file():
            raise SystemExit(f'Missing PostgreSQL binary: {name}')
    scratch = root / 'tmp'
    scratch.mkdir(exist_ok=True)
    cluster = Path(tempfile.mkdtemp(prefix='pa4-nguyen-pg-', dir=scratch)).resolve()
    if not cluster.is_relative_to(scratch.resolve()):
        raise SystemExit('Temporary cluster is outside the intended scratch directory')
    with socket.socket() as reservation:
        reservation.bind(('127.0.0.1', 0))
        port = reservation.getsockname()[1]
    flags = subprocess.CREATE_NO_WINDOW if os.name == 'nt' else 0
    def pg(name, *params, **kwargs):
        return subprocess.run([str(binaries / (name + '.exe')), *map(str, params)],
                              creationflags=flags, **kwargs)
    with (cluster / 'initdb.log').open('w', encoding='utf-8') as log:
        init = pg('initdb', '-D', cluster / 'data', '-U', 'pa4_nguyen_test',
                  '-A', 'trust', '--encoding=UTF8', '--locale=C', '--no-sync',
                  stdout=log, stderr=subprocess.STDOUT, timeout=60)
    if init.returncode:
        raise SystemExit(f'initdb failed; inspect {cluster / "initdb.log"}')
    server_log = (cluster / 'postgres.log').open('w', encoding='utf-8')
    server = subprocess.Popen([str(binaries / 'postgres.exe'), '-D', str(cluster / 'data'),
                               '-h', '127.0.0.1', '-p', str(port)],
                              stdout=server_log, stderr=subprocess.STDOUT, creationflags=flags)
    summary = {'scope': 'Targeted tests and verification on a newly initialized PostgreSQL cluster' if args.test_file or args.check_file
                       else 'Existing 34 foundation tests; no PA4-N business-rule implementation',
               'postgres': str(binaries), 'database': 'gradstudio_nguyen_test',
               'host': '127.0.0.1', 'port': port, 'cluster': str(cluster),
               'existing_database_touched': False}
    try:
        for _ in range(100):
            if server.poll() is not None:
                raise RuntimeError('Temporary PostgreSQL exited before readiness')
            ready = pg('pg_isready', '-h', '127.0.0.1', '-p', port,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=5)
            if ready.returncode == 0:
                break
            time.sleep(0.1)
        else:
            raise RuntimeError('Temporary PostgreSQL did not become ready')
        pg('createdb', '-h', '127.0.0.1', '-p', port, '-U', 'pa4_nguyen_test',
           'gradstudio_nguyen_test', check=True, capture_output=True, timeout=20)
        env = {**os.environ, 'JWT_SECRET': secrets.token_hex(32),
               'DATABASE_URL': f'postgres://pa4_nguyen_test@127.0.0.1:{port}/gradstudio_nguyen_test',
               'APP_NOW': '2026-10-23T14:00:00+07:00'}
        if args.no_evidence:
            result = subprocess.run(['node', '--test', '--test-concurrency=1', *tests],
                                    cwd=root / 'server', env=env, capture_output=True,
                                    text=True, encoding='utf-8', errors='replace',
                                    creationflags=flags, timeout=args.test_timeout_seconds)
            # Console only: show test names/results and diagnostic summaries.
            # Full TAP/JSON is intentionally not written in this mode.
            for line in (result.stdout + result.stderr).splitlines():
                if re.match(r'^(?:ok |not ok |# (?:tests |pass |fail |skipped |duration_ms ))', line) or line.lstrip().startswith(('error:', 'message:', 'expected:', 'actual:')):
                    print(line, flush=True)
        else:
            with report.with_suffix('.tap').open('w', encoding='utf-8') as log:
                result = subprocess.run(['node', '--test', '--test-concurrency=1', *tests],
                                        cwd=root / 'server', env=env, stdout=log,
                                        stderr=subprocess.STDOUT, creationflags=flags, timeout=args.test_timeout_seconds)
        summary['test_exit_code'] = result.returncode
        summary['test_files'] = tests
    finally:
        stop = pg('pg_ctl', '-D', cluster / 'data', '-m', 'fast', '-w', 'stop',
                  capture_output=True, timeout=30)
        try:
            server.wait(timeout=10)
        except subprocess.TimeoutExpired:
            server.terminate()
            server.wait(timeout=10)
        server_log.close()
        summary['stop_exit_code'] = stop.returncode
        summary['temporary_server_stopped'] = server.poll() is not None
        if not args.no_evidence:
            report.with_suffix('.json').write_text(
                json.dumps(summary, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(json.dumps(summary, ensure_ascii=False))
    raise SystemExit(summary.get('test_exit_code', 1))


if __name__ == '__main__':
    main()
