# 🔗 shortlink

เว็บย่อลิงก์ยาวให้สั้น พร้อมนับว่ามีคนคลิกกี่ครั้ง {.lead}

[ดูโค้ดบน GitHub →](https://github.com/nemeow0w0/shortlink)

## ที่มา

อยากฝึกทำระบบที่มีหลายส่วนคุยกัน (หน้าเว็บ, api, ฐานข้อมูล) แล้วเปิดใช้ผ่าน HTTPS บน Kubernetes เลยเลือกแอปที่ง่าย จะได้โฟกัสที่ฝั่ง DevOps เต็มที่

## ทำงานยังไง

<!-- แผนภาพ: แก้ข้อความในกล่องได้เลย หน้าตาตั้งไว้ใน style.css หัวข้อ .flow -->
<div class="flow">
  <div class="node"><img src="/icons/browser.svg" alt=""><b>ผู้ใช้</b><small>เบราว์เซอร์</small></div>
  <div class="arrow down">HTTPS ผ่าน Traefik</div>
  <div class="node"><img src="/icons/nginx.png" alt=""><b>web</b><small>nginx ×2</small></div>
  <div class="arrow down">/api/ และ /s/</div>
  <div class="node main"><img src="/icons/nodejs.png" alt=""><b>api</b><small>Node.js ×2</small></div>
  <div class="branch">เก็บลิงก์</div>
  <div class="node side"><img src="/icons/redis.svg" alt=""><b>Redis</b><small>ลิงก์และคลิก</small></div>
</div>

ใส่ลิงก์ยาวแล้วได้ลิงก์สั้นกลับมา เวลามีคนเปิดลิงก์สั้น api จะนับคลิกเพิ่ม แล้วพาไปหน้าจริง ข้อมูลทั้งหมดเก็บใน Redis

![หน้าเว็บ shortlink ตอนย่อลิงก์](/images/shortlink-web.webp){.shot width=720 height=373 loading=lazy}

ย่อลิงก์แล้วลองเปิดลิงก์สั้น 3 ครั้ง ระบบนับได้ 3 คลิก {.caption}

## ความปลอดภัยที่ใส่

- container ไม่รันด้วย root
- NetworkPolicy ให้คุยกันได้แค่ web → api → Redis ทางอื่นปิดหมด
- Redis มีรหัสผ่าน และรหัสไม่อยู่ใน Git
- CI ตรวจด้วย Gitleaks และ Trivy ก่อน push image

## ลองทดสอบดู

- ปิด Redis ชั่วคราว → api ขึ้นว่ายังไม่พร้อม แต่ไม่ restart และกลับมาเองเมื่อ Redis กลับมา
- pod อื่นต่อตรงไปหา api หรือ Redis → โดนบล็อก
- เปิดผ่าน http → เด้งไป https เอง

## ปัญหาที่เจอระหว่างทำ

### เข้าผ่าน https แต่ api เห็นเป็น http

สาเหตุคือ nginx ที่อยู่ตรงกลางไปเขียนทับค่าที่ Traefik บอกว่าคนใช้เข้ามาทาง https เลยแก้ให้ nginx ส่งต่อค่าเดิมจาก Traefik แทน

### Trivy เจอช่องโหว่ 27 ตัวใน image ของ web

สาเหตุคือ image nginx ที่ใช้อยู่เลิกพัฒนาไปแล้ว เลยไม่มีใครแก้ช่องโหว่ให้ เปลี่ยนไปใช้ image ตัวที่ยังมีคนดูแลอยู่ แล้วเหลือ 0

## เครื่องมือที่ใช้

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
