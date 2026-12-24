# 🔑 repo-leak-scanner

Scans GitHub repos once a day for leaked passwords and keys, and sends a Discord alert when it finds one {.lead}

[View the code on GitHub →](https://github.com/nemeow0w0/repo-leak-scanner)

## Why I built it

If you commit an API key or password to git by mistake, deleting the file later doesn't help. The secret is still in the git history. So I built this to scan every day, so I find out fast and can change the secret in time.

## How it works

<!-- แผนภาพ: แก้ข้อความในกล่องได้เลย หน้าตาตั้งไว้ใน style.css หัวข้อ .flow -->
<div class="flow">
  <div class="node"><img src="/icons/github.png" alt=""><b>GitHub</b><small>chosen repos</small></div>
  <div class="arrow down">clone daily at 10:00</div>
  <div class="node main"><img src="/icons/kubernetes.png" alt=""><b>scanner</b><small>CronJob + gitleaks</small></div>
  <div class="branch">new leak</div>
  <div class="node side"><img src="/icons/discord.svg" alt=""><b>Discord</b></div>
  <div class="arrow down">save results</div>
  <div class="node"><img src="/icons/postgresql.png" alt=""><b>Postgres</b><small>no secrets stored</small></div>
  <div class="arrow up">read results</div>
  <div class="node"><img src="/icons/kubernetes.png" alt=""><b>web ×2</b><small>results page</small></div>
  <div class="arrow up">HTTPS via Traefik</div>
  <div class="node"><img src="/icons/browser.svg" alt=""><b>User</b><small>browser</small></div>
</div>

Every day at 10 AM, Kubernetes starts the scanner. It clones the repos and uses gitleaks to search the whole git history. The results go into Postgres and show on the web page. If there is a new finding, it sends an alert to Discord.

The db only stores which file and which line, never the secret itself. If the db leaks, the secrets don't leak with it.

![Web page showing scan results](/images/leakscan-web.webp){.shot width=880 height=420 loading=lazy}

The results page. This example scans gitleaks/fake-leaks, a test repo full of fake secrets {.caption}

## Security

- Every PR must pass Gitleaks, Semgrep and Trivy before it can be merged into main
- Containers don't run as root
- In Kubernetes, NetworkPolicy blocks all traffic first, then opens only what is needed
- On AWS, SSH is open only to my own IP, and no secrets are kept in Git

## What I tested

- Opened a PR with SQL injection code → CI failed, merge blocked
- Made web and db try to reach the internet → blocked
- Restored from a backup → all the data came back
- Ran `terraform apply` once → an HTTPS site on AWS in about 5 minutes

## Problems I ran into

### CI passed, but the db broke

I made the db's file system read-only. CI passed, but when it ran for real, Postgres crashed because it needs to write files in `/run/postgresql`. So I made only that one folder writable.

### A new vulnerability

In the morning Trivy found 0 issues. By the afternoon it found 5 HIGH, and I hadn't changed any code. Someone had just found a new vulnerability in the Go version I was using. I updated Go and set up a nightly re-scan of the image.

### HTTPS wouldn't work

The Let's Encrypt cert was stuck on pending for a long time. My own NetworkPolicy was blocking the path Let's Encrypt uses to check the domain. I added a policy that opens only that path, instead of turning the policy off.

## Tools used

- ![](/icons/go.svg) Go
- ![](/icons/postgresql.png) PostgreSQL
- ![](/icons/docker.png) Docker
- ![](/icons/kubernetes.png) Kubernetes (k3s)
- ![](/icons/githubactions.svg) GitHub Actions
- ![](/icons/trivy.svg) Trivy
- ![](/icons/shield.svg) Semgrep
- ![](/icons/shield.svg) Gitleaks
- ![](/icons/shield.svg) cosign
- ![](/icons/terraform.png) Terraform
- ![](/icons/cloud.svg) AWS
- ![](/icons/cloudflare.svg) Cloudflare
{.skills}
