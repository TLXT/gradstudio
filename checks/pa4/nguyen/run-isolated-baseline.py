"""Run the existing foundation tests on a new, disposable local PG cluster.

No existing database, service, .env or server source is changed. Cluster files
remain in ignored repo tmp/ for inspection; the server is stopped in finally.
Requires installed PostgreSQL binaries, Python and Node, no Python packages.
"""
import argparse
import json
import os
from pathlib import Path
import secrets
import socket
import subprocess
import tempfile
import time


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--bin-dir', default=r'C:\Program Files\PostgreSQL\18\bin')
    args = parser.parse_args()
    binaries = Path(args.bin_dir).resolve()
    root = Path(__file__).resolve().parents[3]
    evidence = Path(__file__).resolve().parent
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
    summary = {'scope': 'Existing 34 foundation tests; no PA4-N business-rule implementation',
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
        tests = sorted(str(p.relative_to(root / 'server'))
                       for p in (root / 'server' / 'test').glob('*.test.js'))
        with (evidence / 'n0-foundation-isolated.tap').open('w', encoding='utf-8') as log:
            result = subprocess.run(['node', '--test', '--test-concurrency=1', *tests],
                                    cwd=root / 'server', env=env, stdout=log,
                                    stderr=subprocess.STDOUT, creationflags=flags, timeout=180)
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
        (evidence / 'n0-foundation-isolated.json').write_text(
            json.dumps(summary, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(json.dumps(summary, ensure_ascii=False))
    raise SystemExit(summary.get('test_exit_code', 1))


if __name__ == '__main__':
    main()
