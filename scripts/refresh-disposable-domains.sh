#!/usr/bin/env bash
# Refresh the baked disposable-domain blocklist from the maintained community list (free, CC0).
set -e
curl -sL "https://raw.githubusercontent.com/disposable-email-domains/disposable-email-domains/master/disposable_email_blocklist.conf" -o /tmp/disposable-domains.txt
python3 - "$(date +%Y-%m-%d)" <<'PY'
import sys
domains = [l.strip() for l in open('/tmp/disposable-domains.txt') if l.strip()]
with open('lib/disposable-domains.ts','w') as f:
    f.write("/** Disposable/temp-mail domains. Source: github.com/disposable-email-domains/disposable-email-domains (baked %s; refresh with scripts/refresh-disposable-domains.sh). */\n" % sys.argv[1])
    f.write("export const DISPOSABLE_DOMAINS: ReadonlySet<string> = new Set([\n")
    for d in domains:
        f.write('  "%s",\n' % d)
    f.write("]);\n")
print(len(domains), "domains")
PY
