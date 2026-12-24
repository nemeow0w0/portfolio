# 🔒 headercheck

Enter a website's URL and get a grade from A to F for how well its security is set up {.lead}

[View the code on GitHub →](https://github.com/nemeow0w0/headercheck)

## Why I built it

Most websites work fine, but many forget the security headers that stop basic attacks, like putting the site inside an iframe or forcing it back to plain http. I built this for quick checks, and to check my own sites too.

## How it works

<!-- แผนภาพ: แก้ข้อความในกล่องได้เลย หน้าตาตั้งไว้ใน style.css หัวข้อ .flow -->
<div class="flow">
  <div class="node"><img src="/icons/browser.svg" alt=""><b>User</b><small>enters a URL</small></div>
  <div class="arrow down">HTTPS via Traefik</div>
  <div class="node"><img src="/icons/nginx.png" alt=""><b>web</b><small>nginx ×2</small></div>
  <div class="arrow down">/api/</div>
  <div class="node"><img src="/icons/python.svg" alt=""><b>api</b><small>Python ×2</small></div>
  <div class="branch">save</div>
  <div class="node side"><img src="/icons/postgresql.png" alt=""><b>Postgres</b><small>jobs and results</small></div>
  <div class="arrow up">get jobs / send results</div>
  <div class="node main"><img src="/icons/go.svg" alt=""><b>worker</b><small>Go · checks sites</small></div>
  <div class="branch">scan</div>
  <div class="node side"><img src="/icons/globe.svg" alt=""><b>Website</b><small>being scanned</small></div>
</div>

The user enters a URL on the web page. The api saves it as a job in Postgres. The worker picks up the job and checks that site: does it use https, is the cert valid, are all the security headers there. Then it sends the score back to show on the web page.

![Scan result for kernel.org with grade A](/images/headercheck-report.webp){.shot width=880 height=703 loading=lazy}

Scan of www.kernel.org: A (95). It lost points on one check only, because it has no Permissions-Policy {.caption}

## Security

- The worker won't open URLs that point to internal machines, like the db, so outsiders can't use this system as a way into our network (SSRF)
- nginx sets all the security headers and limits calls to `/api/`. Too many calls in a row get a 429
- Containers don't run as root, and their file systems are read-only
- In Kubernetes, NetworkPolicy blocks both incoming and outgoing traffic. Only the worker can reach the internet
- CI checks with Gitleaks and Trivy before pushing images

## What I tested

- Scanned my own site → B (85)
- Called `/api/` 20 times fast → 11 passed, the rest got 429
- Called `/internal/` from outside → 403
- Made web connect straight to the db → blocked
- Restored from a backup → the data came back up to the last backup

## Problems I ran into

### My own site only got a C

The first time I scanned my own site, it got only C (70) because it had no HSTS. After I added it in nginx, it went up to B (85). It isn't an A because it uses a self-signed cert. With a real domain and Let's Encrypt, it would get an A.

### Trivy found a vulnerability in something I didn't install

Trivy found a vulnerable version of setuptools in the api image, even though I never installed it. It came bundled with pip, and the app doesn't use pip when it runs anyway. So I removed pip from the image.

## Tools used

- ![](/icons/nginx.png) nginx
- ![](/icons/python.svg) Python
- ![](/icons/go.svg) Go
- ![](/icons/postgresql.png) PostgreSQL
- ![](/icons/docker.png) Docker
- ![](/icons/kubernetes.png) Kubernetes (k3s)
- ![](/icons/githubactions.svg) GitHub Actions
- ![](/icons/trivy.svg) Trivy
- ![](/icons/shield.svg) Gitleaks
{.skills}
