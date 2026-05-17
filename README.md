# AI Prompt Generator v5 — Prompt Library + Agent Mode

Static HTML/CSS/JS สำหรับ Generate Prompt ใช้กับ AI ได้ทั้งคอมและมือถือ  
พร้อม Built-in Prompt Library, Agent Prompt Mode และ GitHub Pages-ready

## v5 เพิ่มอะไรใหม่

### Prompt Library สำเร็จรูป

มี Built-in Templates 55 ชุด แยกหมวด:

1. Coding
2. Game Dev
3. Image Prompt
4. Hotel IT
5. Business Document
6. Learning
7. Debug / Troubleshooting
8. GitHub / Deployment
9. AI Agent

ฟีเจอร์ Library:

- Filter ตามหมวด
- Search Template
- Favorite Template
- Use Template เพื่อเติมฟอร์มทันที
- Copy Prompt Only โดยไม่ต้องโหลดเข้า form
- Built-in Template แยกจาก Template ที่ผู้ใช้สร้างเอง

### Agent Prompt Mode

เพิ่มส่วน Agent Prompt Mode สำหรับทำ Prompt ให้ AI ทำงานแบบ Agent:

- Agent Level
  - Off
  - Assistant Agent
  - Planner Agent
  - Executor Agent
  - Autonomous Agent
- Allowed Tools
- Memory
- Workflow
- Max Iterations
- Stop Rules

Agent Templates ที่มี:

- General Task Agent
- Coding Agent
- Research Agent
- Hotel IT Troubleshooting Agent

### GitHub Pages-ready

ยังคงไฟล์สำหรับ deploy:

- `.nojekyll`
- `manifest.json`
- `sw.js`
- icons สำหรับ PWA
- Dark / Light Mode
- Download `.txt`
- Download `.md`
- Share URL
- Export / Import JSON

## โครงสร้างไฟล์

```txt
ai-prompt-generator-v5-agent-mode/
├─ index.html
├─ styles.css
├─ app.js
├─ manifest.json
├─ sw.js
├─ .nojekyll
├─ icons/
│  ├─ icon-192.png
│  └─ icon-512.png
└─ README.md
```

## วิธีรันในเครื่อง

เปิด `index.html` ด้วย Browser ได้ทันที

หรือใช้ VS Code Live Server

## วิธีอัปขึ้น GitHub Pages

1. สร้าง Repository ใหม่ เช่น `ai-prompt-generator`
2. อัปโหลดไฟล์ทั้งหมดในโฟลเดอร์นี้ขึ้น Repository
3. เข้า `Settings`
4. เข้า `Pages`
5. ที่ `Build and deployment`
6. เลือก `Deploy from a branch`
7. เลือก branch เป็น `main`
8. เลือก folder เป็น `/root`
9. กด `Save`
10. เปิด URL ที่ GitHub Pages สร้างให้

URL จะประมาณนี้:

```txt
https://USERNAME.github.io/ai-prompt-generator/
```

## วิธีใช้บนมือถือแบบคล้ายแอป

หลังเปิดผ่าน GitHub Pages:

- Android Chrome: กดเมนู ⋮ > Add to Home screen
- iPhone Safari: กด Share > Add to Home Screen

## หมายเหตุเรื่องข้อมูล

แอปนี้ไม่มี backend และไม่ส่งข้อมูลออกนอกเครื่อง  
Template, Favorite และ Draft จะถูกเก็บใน LocalStorage ของ Browser
