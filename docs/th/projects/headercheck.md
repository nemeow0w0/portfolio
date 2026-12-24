# 🔒 headercheck

ใส่ URL ของเว็บ แล้วได้เกรด A ถึง F ว่าตั้งค่าความปลอดภัยไว้ดีแค่ไหน {.lead}

[ดูโค้ดบน GitHub →](https://github.com/nemeow0w0/headercheck)

## ที่มา

เว็บส่วนใหญ่ใช้งานได้ปกติ แต่มักลืมตั้ง security header ที่ช่วยกันการโจมตีพื้นฐาน เช่น โดนเอาเว็บไปซ้อนใน iframe หรือโดนบังคับให้กลับไปใช้ http ผมเลยทำตัวนี้ไว้เช็คแบบเร็วๆ และเอาไว้ตรวจเว็บของตัวเองด้วย

## ทำงานยังไง

<!-- แผนภาพ: แก้ข้อความในกล่องได้เลย หน้าตาตั้งไว้ใน style.css หัวข้อ .flow -->
<div class="flow">
  <div class="node"><img src="/icons/browser.svg" alt=""><b>ผู้ใช้</b><small>ใส่ URL ที่หน้าเว็บ</small></div>
  <div class="arrow down">HTTPS ผ่าน Traefik</div>
  <div class="node"><img src="/icons/nginx.png" alt=""><b>web</b><small>nginx ×2</small></div>
  <div class="arrow down">/api/</div>
  <div class="node"><img src="/icons/python.svg" alt=""><b>api</b><small>Python ×2</small></div>
  <div class="branch">บันทึก</div>
  <div class="node side"><img src="/icons/postgresql.png" alt=""><b>Postgres</b><small>งานและผล</small></div>
  <div class="arrow up">ดึงงาน / ส่งผล</div>
  <div class="node main"><img src="/icons/go.svg" alt=""><b>worker</b><small>Go · ตรวจเว็บ</small></div>
  <div class="branch">สแกน</div>
  <div class="node side"><img src="/icons/globe.svg" alt=""><b>เว็บ</b><small>ที่ถูกสแกน</small></div>
</div>

ผู้ใช้ใส่ URL ที่หน้าเว็บ api รับไว้เป็นงานใน Postgres แล้ว worker มาดึงงานไปเช็คเว็บนั้น ดูว่าใช้ https ไหม cert ถูกต้องไหม มี security header ครบไหม แล้วส่งคะแนนกลับไปแสดงบนหน้าเว็บ

![ผลสแกนเว็บ kernel.org ได้เกรด A](/images/headercheck-report.webp){.shot width=880 height=703 loading=lazy}

ผลสแกน www.kernel.org ได้ A (95) เสียคะแนนข้อเดียวเพราะไม่มี Permissions-Policy {.caption}

## ความปลอดภัยที่ใส่

- worker จะไม่ยอมไปเปิด URL ที่ชี้เข้าเครื่องภายใน เช่น db กันคนนอกใช้ระบบนี้เป็นทางผ่านเข้าเครือข่ายเรา (SSRF)
- nginx ใส่ security header ครบ และจำกัดการเรียก `/api/` ถ้ายิงรัวเกินจะโดนตอบ 429
- container ไม่รันด้วย root และไฟล์ระบบอ่านได้อย่างเดียว
- ใน Kubernetes ใช้ NetworkPolicy ปิดทั้งขาเข้าและขาออก มีแค่ worker ที่ออกอินเทอร์เน็ตได้
- CI ตรวจด้วย Gitleaks และ Trivy ก่อน push image

## ลองทดสอบดู

- สแกนเว็บตัวเอง → ได้ B (85)
- เรียก `/api/` รัว 20 ครั้ง → ผ่าน 11 ครั้ง ที่เหลือโดน 429
- เรียก `/internal/` จากข้างนอก → 403
- ให้ web ต่อไปหา db ตรงๆ → โดนบล็อก
- restore จาก backup → ข้อมูลกลับมาครบถึงรอบที่ backup ไว้

## ปัญหาที่เจอระหว่างทำ

### สแกนเว็บตัวเองได้แค่ C

ครั้งแรกที่ลองให้ระบบตรวจเว็บตัวเองได้แค่ C (70) เพราะยังไม่มี HSTS พอเพิ่มใน nginx ก็ขึ้นเป็น B (85) ที่ไม่ถึง A เพราะใช้ cert เซ็นเอง ถ้าใช้โดเมนจริงกับ Let's Encrypt จะได้ A

### Trivy เจอช่องโหว่ในของที่ไม่ได้ติดตั้ง

Trivy เจอ setuptools รุ่นที่มีช่องโหว่ใน image ของ api ทั้งที่ผมไม่ได้ติดตั้งเอง สาเหตุคือ pip แถมมาในตัว และแอปไม่ได้ใช้ pip ตอนรันอยู่แล้ว เลยลบ pip ออกจาก image ไปเลย

## เครื่องมือที่ใช้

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
