# 🔗 shortlink

Turns long links into short ones and counts how many times each one is clicked {.lead}

[View the code on GitHub →](https://github.com/nemeow0w0/shortlink)

## Why I built it

I wanted to practice a system with several parts talking to each other (web page, api, database) and serve it over HTTPS on Kubernetes. I picked a simple app so I could focus fully on the DevOps side.

## How it works

<!-- แผนภาพ: แก้ข้อความในกล่องได้เลย หน้าตาตั้งไว้ใน style.css หัวข้อ .flow -->
<div class="flow">
  <div class="node"><img src="/icons/browser.svg" alt=""><b>User</b><small>browser</small></div>
  <div class="arrow down">HTTPS via Traefik</div>
  <div class="node"><img src="/icons/nginx.png" alt=""><b>web</b><small>nginx ×2</small></div>
  <div class="arrow down">/api/ and /s/</div>
  <div class="node main"><img src="/icons/nodejs.png" alt=""><b>api</b><small>Node.js ×2</small></div>
  <div class="branch">store links</div>
  <div class="node side"><img src="/icons/redis.svg" alt=""><b>Redis</b><small>links and clicks</small></div>
</div>

Paste a long link and get a short one back. When someone opens the short link, the api counts one more click and sends them to the real page. All the data is kept in Redis.

![shortlink web page after shortening a link](/images/shortlink-web.webp){.shot width=720 height=373 loading=lazy}

I shortened a link and opened the short link 3 times. It counted 3 clicks {.caption}

## Security

- Containers don't run as root
- NetworkPolicy allows only web → api → Redis. Everything else is blocked
- Redis has a password, and the password isn't in Git
- CI checks with Gitleaks and Trivy before pushing images

## What I tested

- Stopped Redis for a while → the api said "not ready" but didn't restart, and came back on its own when Redis did
- Other pods connected straight to the api or Redis → blocked
- Opened the site over http → sent to https automatically

## Problems I ran into

### Visited over https, but the api saw http

The nginx in the middle was overwriting the value where Traefik says the user came in over https. I changed nginx to pass on Traefik's original value instead.

### Trivy found 27 vulnerabilities in the web image

The nginx image I was using was no longer maintained, so nobody was fixing its vulnerabilities. I switched to an image that is still maintained, and the count dropped to 0.

## Tools used

- ![](/icons/nginx.png) nginx
- ![](/icons/nodejs.png) Node.js
- ![](/icons/express.png) Express
- ![](/icons/redis.svg) Redis
- ![](/icons/docker.png) Docker
- ![](/icons/kubernetes.png) Kubernetes (k3s)
- ![](/icons/githubactions.svg) GitHub Actions
- ![](/icons/trivy.svg) Trivy
- ![](/icons/shield.svg) Gitleaks
{.skills}
