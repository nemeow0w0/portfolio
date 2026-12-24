# 🔑 repo-leak-scanner

สแกน repo บน GitHub หารหัสลับหรือ key ที่เผลอหลุด วันละครั้ง เจอเมื่อไหร่แจ้งเข้า Discord {.lead}

[ดูโค้ดบน GitHub →](https://github.com/nemeow0w0/repo-leak-scanner)

## ที่มา

เวลาเผลอ commit API key หรือ password ขึ้น git ต่อให้ลบไฟล์ทิ้งทีหลัง รหัสก็ยังอยู่ในประวัติ git อยู่ดี ผมเลยทำตัวนี้ไว้คอยสแกนให้ทุกวัน จะได้รู้ตัวเร็วและเปลี่ยนรหัสได้ทัน

## ทำงานยังไง

<!-- แผนภาพ: แก้ข้อความในกล่องได้เลย หน้าตาตั้งไว้ใน style.css หัวข้อ .flow -->
<div class="flow">
  <div class="node"><img src="/icons/github.png" alt=""><b>GitHub</b><small>repo ที่ตั้งไว้</small></div>
  <div class="arrow down">clone ทุกวัน 10:00</div>
  <div class="node main"><img src="/icons/kubernetes.png" alt=""><b>scanner</b><small>CronJob + gitleaks</small></div>
  <div class="branch">เจอใหม่</div>
  <div class="node side"><img src="/icons/discord.svg" alt=""><b>Discord</b></div>
  <div class="arrow down">บันทึกผล</div>
  <div class="node"><img src="/icons/postgresql.png" alt=""><b>Postgres</b><small>ไม่เก็บตัวรหัส</small></div>
  <div class="arrow up">อ่านผล</div>
  <div class="node"><img src="/icons/kubernetes.png" alt=""><b>web ×2</b><small>หน้าเว็บแสดงผล</small></div>
  <div class="arrow up">HTTPS ผ่าน Traefik</div>
  <div class="node"><img src="/icons/browser.svg" alt=""><b>ผู้ใช้</b><small>เบราว์เซอร์</small></div>
</div>

ทุกวันตอน 10 โมง Kubernetes จะรัน scanner ขึ้นมา clone repo แล้วใช้ gitleaks ค้นทั้งประวัติ git ผลที่เจอเก็บลง Postgres และเปิดดูได้บนหน้าเว็บ ถ้ามีจุดใหม่ก็ส่งแจ้งเข้า Discord

ใน db เก็บแค่ว่าเจอที่ไฟล์ไหน บรรทัดไหน ไม่เก็บตัวรหัส ถ้า db หลุด รหัสก็ไม่หลุดตาม

![หน้าเว็บแสดงผลสแกน](/images/leakscan-web.webp){.shot width=880 height=420 loading=lazy}

หน้าเว็บของระบบ ตัวอย่างนี้สแกน repo ทดสอบ gitleaks/fake-leaks ที่ใส่รหัสปลอมไว้ {.caption}

## ความปลอดภัยที่ใส่

- ทุก PR ต้องผ่าน Gitleaks, Semgrep และ Trivy ก่อนถึงจะ merge เข้า main ได้
- container ไม่รันด้วย root
- ใน Kubernetes ใช้ NetworkPolicy ปิดทุกทางไว้ก่อน แล้วเปิดเฉพาะที่ใช้
- บน AWS เปิด SSH ให้แค่ IP ตัวเอง และไม่เก็บรหัสไว้ใน Git

## ลองทดสอบดู

- เปิด PR ที่มีโค้ดช่องโหว่ SQL injection → CI แดง merge ไม่ได้
- ให้ web กับ db ลองออกอินเทอร์เน็ต → โดนบล็อก
- restore จาก backup → ข้อมูลกลับมาครบ
- `terraform apply` ครั้งเดียว → ได้เว็บ HTTPS บน AWS ในราว 5 นาที 

## ปัญหาที่เจอระหว่างทำ

### CI ผ่าน แต่ db พัง

ผมตั้งให้ไฟล์ระบบของ db อ่านได้อย่างเดียว CI ผ่านหมด แต่พอรันจริง Postgres crash เพราะมันต้องเขียนไฟล์ที่ `/run/postgresql` เลยเปิดให้เขียนได้แค่โฟลเดอร์นั้นโฟลเดอร์เดียว

### ช่องโหว่ใหม่

ช่วงเช้า Trivy ยังสแกนได้ 0 พอบ่ายกลายเป็น 5 HIGH ทั้งที่ไม่ได้แก้โค้ด สาเหตุคือมีคนเพิ่งเจอช่องโหว่ใหม่ใน Go รุ่นที่ใช้อยู่ เลยอัปเดต Go และตั้งให้สแกน image ซ้ำทุกคืน

### HTTPS ไม่ออก

cert จาก Let's Encrypt ค้าง pending อยู่นาน สาเหตุคือ NetworkPolicy ที่ผมตั้งไว้เองไปบล็อกทางที่ Let's Encrypt ใช้เช็คโดเมน เลยเพิ่ม policy เปิดให้แค่ทางนั้น แทนที่จะปิด policy ทิ้ง

## เครื่องมือที่ใช้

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
