import json,re,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[2]
def git(*args):return subprocess.check_output(['git',*args],cwd=root)
scopes=['lab6','.github/workflows','AGENTS.md','AI_FAILURE_AUDIT.md']
patterns={
 'github-token':re.compile(rb'gh[pousr]_[A-Za-z0-9]{30,}'),
 'aws-access-key':re.compile(rb'AKIA[A-Z0-9]{16}'),
 'google-api-key':re.compile(rb'AIza[A-Za-z0-9_-]{35}'),
 'private-key':re.compile(rb'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----'),
 'slack-token':re.compile(rb'xox[baprs]-[A-Za-z0-9-]{20,}'),
 'dead-heroku-url':re.compile(rb'https?://[^\s\x22\x27]+\.herokuapp\.com'),
 'gridfs-import':re.compile(rb'(?:from\s*|require\s*\()[\x22\x27]gridfs-stream[\x22\x27]'),
 'legacy-render':re.compile(rb'ReactDOM\s*\.\s*render\s*\('),
}
objects={}
for line in git('rev-list','--objects','--all','--',*scopes).decode().splitlines():
 parts=line.split(' ',1)
 if len(parts)==2:objects.setdefault(parts[0],parts[1])
current=git('ls-files','--',*scopes).decode().splitlines()
findings=[]; snapshots=0
def inspect(data,path,version):
 global snapshots
 if b'\0' in data or len(data)>2_000_000:return
 snapshots+=1
 for rule,pattern in patterns.items():
  for match in pattern.finditer(data):findings.append({'rule':rule,'path':path,'blob':version,'line':data[:match.start()].count(b'\n')+1})
for path in current:
 file=root/path
 if file.is_file():inspect(file.read_bytes(),path,'working-tree')
process=subprocess.Popen(['git','cat-file','--batch'],cwd=root,stdin=subprocess.PIPE,stdout=subprocess.PIPE)
for sha,path in objects.items():
 process.stdin.write((sha+'\n').encode());process.stdin.flush()
 header=process.stdout.readline().split();size=int(header[2]);data=process.stdout.read(size);process.stdout.read(1)
 if header[1]==b'blob':inspect(data,path,sha)
process.stdin.close();process.wait()
private_paths=[p for p in current if Path(p).name.startswith('.env') and Path(p).name!='.env.example']
artifacts=[p for p in current if re.search(r'/(node_modules|dist|test-results|playwright-report)/',p) and p.startswith('lab6/')]
report={'scope':scopes,'textSnapshots':snapshots,'rules':list(patterns),'findings':findings,'trackedPrivateEnv':private_paths,'trackedLab6BuildArtifacts':artifacts,'limitation':'Heuristic pattern scan of tracked text and reachable scoped history. Not a proof of absence of secrets.'}
print(json.dumps(report,indent=2))
raise SystemExit(bool(findings or private_paths or artifacts))
