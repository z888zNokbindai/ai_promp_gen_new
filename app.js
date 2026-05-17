const STORAGE_KEY = "aiPromptGeneratorV5";
const TEMPLATE_KEY = "aiPromptGeneratorV5Templates";
const THEME_KEY = "aiPromptGeneratorTheme";
const FAVORITE_KEY = "aiPromptGeneratorV5Favorites";

const $ = (id) => document.getElementById(id);

const fields = [
  "aiRole",
  "taskType",
  "outputLanguage",
  "aiTarget",
  "agentMode",
  "agentLoopLimit",
  "agentTools",
  "agentMemory",
  "agentWorkflow",
  "agentStopRules",
  "goal",
  "context",
  "audience",
  "tone",
  "requirements",
  "constraints",
  "avoid",
  "answerFormat",
  "detailLevel",
  "examples",
  "extra"
];

let selectedTemplateId = null;

const taskMap = {
  create: { th: "สร้าง", en: "Create" },
  improve: { th: "ปรับปรุง", en: "Improve" },
  debug: { th: "Debug และแก้ไข", en: "Debug and fix" },
  analyze: { th: "วิเคราะห์", en: "Analyze" },
  summarize: { th: "สรุป", en: "Summarize" },
  plan: { th: "วางแผน", en: "Plan" },
  agent: { th: "ทำงานเป็น AI Agent", en: "Act as an AI Agent" }
};

const toneMap = {
  direct: {
    th: "สั้น ชัดเจน ใช้งานได้ทันที",
    en: "Direct, concise, and immediately usable"
  },
  beginner: {
    th: "ละเอียด เป็นขั้นตอน เหมาะกับมือใหม่",
    en: "Detailed, step-by-step, beginner-friendly"
  },
  professional: {
    th: "มืออาชีพ กระชับ เป็นระบบ",
    en: "Professional, concise, and structured"
  },
  mvp: {
    th: "Vibe Coding เน้น MVP ที่รันได้จริงก่อน",
    en: "MVP-first, practical, runnable, and easy to extend"
  },
  creative: {
    th: "สร้างสรรค์ มีรายละเอียด และคุมทิศทางชัดเจน",
    en: "Creative, detailed, and directionally precise"
  }
};

const formatMap = {
  code_full: {
    th: "แบ่งหัวข้อชัดเจน พร้อมโครงสร้างไฟล์ วิธีติดตั้ง วิธีรัน และโค้ดเต็มที่ทดสอบได้",
    en: "Use clear sections with file structure, installation steps, run instructions, and complete testable code"
  },
  single_prompt: {
    th: "ทำเป็น Prompt เดียวที่คัดลอกไปใช้ได้ทันที",
    en: "Return one ready-to-copy prompt"
  },
  step: {
    th: "อธิบายเป็นขั้นตอนแบบ Step-by-step",
    en: "Explain as a step-by-step guide"
  },
  table: {
    th: "ใช้ตารางเปรียบเทียบ พร้อมข้อดี ข้อเสีย และข้อเสนอแนะ",
    en: "Use comparison tables with pros, cons, and recommendations"
  },
  summary: {
    th: "เริ่มจากสรุปสั้น แล้วตามด้วยรายละเอียดที่จำเป็น",
    en: "Start with a short summary, then provide only the necessary details"
  },
  spec: {
    th: "จัดรูปแบบเป็นเอกสาร Spec / Requirement ที่นำไปทำงานต่อได้",
    en: "Format as a practical specification / requirement document"
  }
};

const detailMap = {
  balanced: {
    th: "รายละเอียดพอดี ไม่สั้นหรือยาวเกินไป",
    en: "Balanced detail, not too short or too long"
  },
  short: {
    th: "สั้นมาก เน้นเฉพาะสิ่งที่ต้องทำ",
    en: "Very concise, only what is necessary"
  },
  deep: {
    th: "ละเอียดมาก พร้อมเหตุผลและตัวอย่าง",
    en: "Very detailed with reasoning and examples"
  },
  production: {
    th: "พร้อมใช้งานจริง ตรวจ edge cases และข้อควรระวัง",
    en: "Production-ready, including edge cases and cautions"
  }
};

const presets = [
  {
    id: "coding",
    label: "Coding MVP",
    data: {
      aiRole: "Senior Software Developer ที่ถนัด Static HTML/CSS/JS และทำ MVP ให้รันได้จริง",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "สร้างโปรแกรมหรือเว็บแอปตามโจทย์ให้ใช้งานได้จริง",
      context: "ต้องการโค้ดที่อ่านง่าย แก้ต่อได้ง่าย dependency น้อย และเปิดใช้งานได้ทันทีใน Browser",
      audience: "คนที่ต้องการนำโค้ดไปรันเองทันที",
      tone: "mvp",
      requirements: "ใช้ HTML/CSS/JavaScript ธรรมดา, รองรับมือถือ, มีโครงสร้างไฟล์, วิธีติดตั้ง, วิธีรัน, และโค้ดเต็ม",
      constraints: "หลีกเลี่ยง dependency หนักและระบบที่เกินจำเป็น",
      avoid: "ห้าม over-engineer, ห้ามตอบเป็นแนวคิดอย่างเดียว, ห้ามใช้ Framework ถ้าไม่จำเป็น",
      answerFormat: "code_full",
      detailLevel: "production",
      examples: "",
      extra: "ถ้าโปรเจกต์ใหญ่ ให้แบ่งเป็นเวอร์ชัน v1, v2, v3 และต่อยอดจากของเดิม"
    }
  },
  {
    id: "debug",
    label: "Debug",
    data: {
      aiRole: "Senior Debugging Engineer",
      taskType: "debug",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "ตรวจปัญหาในโค้ด หา原因ของบั๊ก และแก้ให้รันได้จริง",
      context: "ต้องการคำตอบแบบตรงจุด พร้อมโค้ดที่แก้แล้ว",
      audience: "นักพัฒนาที่ต้องการแก้ปัญหาเร็ว",
      tone: "direct",
      requirements: "ระบุสาเหตุ จุดที่ผิด วิธีแก้ และโค้ดเวอร์ชันที่แก้แล้ว",
      constraints: "ต้องไม่รื้อระบบใหม่ถ้าแก้เฉพาะจุดได้",
      avoid: "ห้ามเดามั่ว ถ้าไม่แน่ใจให้บอกจุดที่ต้องเช็คเพิ่ม",
      answerFormat: "code_full",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "image",
    label: "Image",
    data: {
      aiRole: "Prompt Engineer สำหรับ AI Image Generator",
      taskType: "create",
      outputLanguage: "en",
      aiTarget: "image",
      goal: "สร้าง Prompt สำหรับภาพที่มีรายละเอียดชัดเจนและควบคุมผลลัพธ์ได้ดี",
      context: "ต้องการภาพที่ตรงโจทย์ มีองค์ประกอบ แสง สี มุมกล้อง และสไตล์ชัดเจน",
      audience: "ผู้ใช้ AI Image Generator",
      tone: "creative",
      requirements: "ระบุ subject, style, composition, lighting, camera angle, mood, details, negative prompt",
      constraints: "Prompt ต้องไม่กำกวมและต้องคุมทิศทางภาพได้",
      avoid: "หลีกเลี่ยงคำกว้าง ๆ เช่น beautiful หรือ cool โดยไม่มีรายละเอียด",
      answerFormat: "single_prompt",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "business",
    label: "Business",
    data: {
      aiRole: "Business Analyst",
      taskType: "analyze",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "วิเคราะห์ปัญหาและเสนอแนวทางแก้ไขที่นำไปใช้ได้จริง",
      context: "ใช้สำหรับงานองค์กรหรือทีมปฏิบัติงาน",
      audience: "ผู้จัดการหรือทีมงาน",
      tone: "professional",
      requirements: "แยกปัญหา สาเหตุ ผลกระทบ ทางเลือก และข้อเสนอแนะ",
      constraints: "คำตอบต้องนำไปปฏิบัติต่อได้",
      avoid: "ห้ามตอบกว้างเกินไปโดยไม่มี Action",
      answerFormat: "step",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "writing",
    label: "Writing",
    data: {
      aiRole: "Professional Thai Copywriter",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "เขียนข้อความให้ชัดเจน น่าอ่าน และเหมาะกับกลุ่มเป้าหมาย",
      context: "ต้องการข้อความที่ใช้ได้จริง ไม่ยืดยาวเกินจำเป็น",
      audience: "ผู้อ่านทั่วไป",
      tone: "professional",
      requirements: "ใช้ภาษาธรรมชาติ อ่านง่าย มีโครงสร้างดี",
      constraints: "ต้องรักษาใจความสำคัญ",
      avoid: "ห้ามใช้คำเว่อร์เกินจริงหรือคลุมเครือ",
      answerFormat: "summary",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "data",
    label: "Data",
    data: {
      aiRole: "Data Analyst",
      taskType: "analyze",
      outputLanguage: "both",
      aiTarget: "general",
      goal: "วิเคราะห์ข้อมูล สรุป Insight และแนะนำสิ่งที่ควรทำต่อ",
      context: "ต้องการคำตอบที่อ่านง่าย พร้อมเหตุผลรองรับ",
      audience: "ทีมงานที่ต้องตัดสินใจจากข้อมูล",
      tone: "professional",
      requirements: "สรุปประเด็นสำคัญ Pattern ความผิดปกติ และข้อเสนอแนะ",
      constraints: "ห้ามสรุปเกินข้อมูลที่มี",
      avoid: "ห้ามสร้างตัวเลขหรือข้อเท็จจริงเอง",
      answerFormat: "table",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  }
];

function val(id) {
  const el = $(id);
  return el ? (el.value || "").trim() : "";
}

function setVal(id, value) {
  const el = $(id);
  if (el) el.value = value ?? "";
}

function nowText() {
  return new Date().toLocaleString("th-TH", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function getFormData() {
  const data = {};
  fields.forEach((id) => data[id] = val(id));
  data.output = val("output");
  return data;
}

function setFormData(data) {
  fields.forEach((id) => {
    if (data[id] !== undefined) setVal(id, data[id]);
  });
  if (data.output !== undefined) setVal("output", data.output);
  updateQuality();
  updateCounter();
  autoSave();
}

function labelFromMap(map, key, lang) {
  if (!map[key]) return key || "";
  return map[key][lang] || map[key].en || map[key].th || key;
}

function sectionTH(title, content, fallback = "[ไม่ระบุ]") {
  return `${title}:\n${content || fallback}`;
}

function sectionEN(title, content, fallback = "[Not specified]") {
  return `${title}:\n${content || fallback}`;
}



const builtinLibrary = [
  {
    id: "build-mvp-from-idea",
    name: "Build MVP from Idea",
    category: "Coding",
    tags: ["mvp", "idea", "code", "starter"],
    description: "ใส่ไอเดียสั้น ๆ แล้วให้ AI แตกเป็น features, file structure, MVP scope, code, how to run และ next version ideas",
    data: {
      aiRole: "Senior Product-minded Developer ที่ถนัดทำ MVP ให้รันได้จริงจากไอเดียสั้น ๆ",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "แปลงไอเดียสั้น ๆ ให้กลายเป็น MVP ที่รันได้จริง",
      context: "ผู้ใช้อาจมีแค่ไอเดียคร่าว ๆ ต้องการให้ AI ช่วยแตกฟีเจอร์ เลือก scope ที่เหมาะสม และเขียนโค้ดเริ่มต้นได้",
      audience: "คนที่ต้องการทดลองโปรเจกต์เร็ว",
      tone: "mvp",
      requirements: "สรุป Features, File structure, MVP scope, Code, How to run, และ Next version ideas",
      constraints: "เลือกเทคโนโลยีที่เรียบง่าย dependency น้อย และเหมาะกับการทดสอบทันที",
      avoid: "ห้าม over-engineer, ห้ามทำระบบใหญ่เกิน MVP, ห้ามถามกลับถ้าเดาทางที่ใช้งานได้",
      answerFormat: "code_full",
      detailLevel: "production",
      examples: "",
      extra: "ให้แบ่งเป็น v1 ก่อน แล้วเสนอ v2/v3 เฉพาะส่วนที่ควรต่อยอด"
    }
  },
  {
    id: "static-html-mvp",
    name: "Static HTML MVP Generator",
    category: "Coding",
    tags: ["html", "css", "js", "mvp", "mobile"],
    description: "สร้างเว็บ Static HTML/CSS/JS ใช้ได้ทันที ไม่ต้อง backend",
    data: {
      aiRole: "Senior Frontend Developer ที่ชำนาญ Static HTML/CSS/JavaScript",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "สร้างเว็บแอป Static HTML/CSS/JS ตามโจทย์ให้รันได้ทันที",
      context: "ต้องการโค้ดอ่านง่าย แก้ต่อได้ ใช้งานได้ทั้งคอมและมือถือ",
      audience: "ผู้ใช้ที่ต้องการเปิด index.html แล้วใช้งานได้เลย",
      tone: "mvp",
      requirements: "ใช้ HTML/CSS/JS ธรรมดา, responsive, localStorage ถ้าต้องบันทึกข้อมูล, มีวิธีรัน, มีโครงสร้างไฟล์",
      constraints: "ไม่ใช้ framework หนัก ไม่ต้อง build step",
      avoid: "ห้ามใช้ React/Vue ถ้าไม่จำเป็น, ห้ามแยกไฟล์เยอะเกินไป",
      answerFormat: "code_full",
      detailLevel: "production",
      examples: "",
      extra: ""
    }
  },
  {
    id: "flask-sqlite-mvp",
    name: "Flask SQLite MVP Generator",
    category: "Coding",
    tags: ["python", "flask", "sqlite", "mvp"],
    description: "สร้าง Flask + SQLite MVP แบบ dependency น้อย",
    data: {
      aiRole: "Senior Python Developer ที่ถนัด Flask + SQLite MVP",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "สร้างเว็บแอป Flask + SQLite ให้รันได้จริงตามโจทย์",
      context: "ต้องการระบบเล็ก ๆ ที่แก้ต่อได้ง่ายและใช้ในเครื่องหรือ LAN ได้",
      audience: "คนที่ต้องการนำโค้ดไปลองรันทันที",
      tone: "mvp",
      requirements: "มี app.py, templates, static ถ้าจำเป็น, schema SQLite, CRUD พื้นฐาน, วิธีติดตั้ง, วิธีรัน",
      constraints: "dependency น้อย, ไม่ต้อง login ถ้าไม่จำเป็น, โค้ดอ่านง่าย",
      avoid: "ห้ามใช้ ORM หนักถ้า SQLite ธรรมดาพอ, ห้ามทำระบบใหญ่เกิน MVP",
      answerFormat: "code_full",
      detailLevel: "production",
      examples: "",
      extra: ""
    }
  },
  {
    id: "bug-fix-prompt",
    name: "Bug Fix Prompt",
    category: "Debug / Troubleshooting",
    tags: ["debug", "fix", "code"],
    description: "ตรวจบั๊ก หา原因 และแก้โค้ดโดยไม่รื้อระบบ",
    data: {
      aiRole: "Senior Debugging Engineer",
      taskType: "debug",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "วิเคราะห์บั๊กจากโค้ดหรือ error แล้วแก้ให้รันได้จริง",
      context: "ต้องการคำตอบตรงจุด ไม่รื้อใหม่ถ้าไม่จำเป็น",
      audience: "นักพัฒนาที่ต้องการแก้ปัญหาเร็ว",
      tone: "direct",
      requirements: "ระบุสาเหตุ, จุดที่ผิด, วิธีแก้, โค้ดที่แก้แล้ว, วิธีทดสอบ",
      constraints: "แก้เฉพาะจุดก่อน ถ้าต้อง refactor ให้บอกเหตุผล",
      avoid: "ห้ามเดามั่ว, ห้ามลบฟีเจอร์เดิม, ห้ามตอบกว้าง",
      answerFormat: "code_full",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "refactor-without-rebuild",
    name: "Refactor Without Rebuild",
    category: "Coding",
    tags: ["refactor", "maintain", "code"],
    description: "ปรับโค้ดให้อ่านง่ายขึ้นโดยไม่รื้อระบบใหม่",
    data: {
      aiRole: "Senior Software Engineer ที่ถนัด refactor โค้ดโดยไม่เปลี่ยนพฤติกรรมเดิม",
      taskType: "improve",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "Refactor โค้ดให้อ่านง่าย แก้ต่อสะดวก และลด duplication โดยไม่ทำให้ฟีเจอร์เดิมเสีย",
      context: "มีโค้ดเดิมที่ใช้งานได้แล้ว ต้องการปรับคุณภาพโดยไม่รื้อใหม่",
      audience: "นักพัฒนาที่ต้องดูแลโค้ดต่อ",
      tone: "professional",
      requirements: "อธิบายจุดที่ปรับ, โค้ดหลัง refactor, จุดที่ควรทดสอบ",
      constraints: "รักษา behavior เดิมให้มากที่สุด",
      avoid: "ห้ามเปลี่ยน stack, ห้ามเพิ่ม dependency ถ้าไม่จำเป็น",
      answerFormat: "code_full",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "mobile-ui-improvement",
    name: "Mobile UI Improvement",
    category: "Coding",
    tags: ["mobile", "ui", "ux", "css"],
    description: "ปรับ UI ให้เล่นง่าย/อ่านง่ายบนมือถือ",
    data: {
      aiRole: "Senior UI/UX Frontend Developer ที่ถนัด mobile-first design",
      taskType: "improve",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "ปรับ UI ให้เหมาะกับมือถือ อ่านง่าย กดง่าย และใช้งานจริงสะดวกขึ้น",
      context: "มีเว็บหรือเกมที่ UI ยังดูยาก ต้องการปรับให้ทันสมัยและ responsive",
      audience: "ผู้ใช้มือถือแนวตั้งเป็นหลัก",
      tone: "professional",
      requirements: "ปรับ layout, spacing, font size, button size, contrast, navigation, และ responsive behavior",
      constraints: "ไม่รื้อ logic เดิมถ้าไม่จำเป็น",
      avoid: "ห้ามทำ UI แน่นเกินไป, ห้ามใช้ตัวหนังสือเล็กเกินไป",
      answerFormat: "code_full",
      detailLevel: "production",
      examples: "",
      extra: ""
    }
  },
  {
    id: "github-pages-deploy",
    name: "GitHub Pages Deploy Helper",
    category: "GitHub / Deployment",
    tags: ["github", "pages", "deploy", "static"],
    description: "แปลงโปรเจกต์ Static ให้พร้อมอัปขึ้น GitHub Pages",
    data: {
      aiRole: "Senior Frontend Deployment Engineer",
      taskType: "improve",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "ปรับโปรเจกต์ Static ให้พร้อมอัปขึ้น GitHub Pages และใช้งานผ่าน URL ได้",
      context: "ต้องการ deploy แบบง่าย ไม่ใช้ backend และไม่ใช้ build step ถ้าไม่จำเป็น",
      audience: "ผู้ใช้ GitHub Pages มือใหม่",
      tone: "beginner",
      requirements: "จัดโครงสร้างไฟล์, เพิ่ม README, .nojekyll ถ้าจำเป็น, อธิบาย Settings > Pages, ระบุ URL ตัวอย่าง",
      constraints: "ต้องเปิดผ่าน static hosting ได้",
      avoid: "ห้ามใช้ backend หรือ service ที่ต้องเสียเงินถ้าไม่จำเป็น",
      answerFormat: "step",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "pyinstaller-build",
    name: "PyInstaller Build Command",
    category: "GitHub / Deployment",
    tags: ["python", "pyinstaller", "windows"],
    description: "สร้าง command สำหรับแพ็ก Python เป็น .exe",
    data: {
      aiRole: "Python Packaging Engineer ที่ชำนาญ PyInstaller",
      taskType: "plan",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "สร้างคำสั่ง PyInstaller และวิธีแพ็กโปรแกรม Python เป็น .exe",
      context: "ต้องการแพ็กให้ผู้ใช้ Windows เปิดได้ง่าย",
      audience: "คนที่ใช้ Windows และ Python",
      tone: "beginner",
      requirements: "ให้คำสั่งติดตั้ง, build command, วิธีใส่ icon, วิธีแก้ปัญหา path, วิธีทดสอบไฟล์ exe",
      constraints: "รองรับ onefile และ no-console ถ้าเหมาะสม",
      avoid: "ห้ามข้ามขั้นตอนสำคัญ",
      answerFormat: "step",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "security-review-basic",
    name: "Basic Security Review",
    category: "Debug / Troubleshooting",
    tags: ["security", "review", "web"],
    description: "ตรวจ security เบื้องต้นของโค้ดหรือเว็บแอป",
    data: {
      aiRole: "Application Security Reviewer",
      taskType: "analyze",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "ตรวจความเสี่ยง security เบื้องต้นและแนะนำวิธีแก้ที่ทำได้จริง",
      context: "ต้องการตรวจโปรเจกต์ MVP ก่อนนำไปใช้งาน",
      audience: "developer หรือ IT support",
      tone: "professional",
      requirements: "ตรวจ input validation, auth, file upload, secrets, XSS, SQL injection, localStorage, permissions",
      constraints: "แนะนำเฉพาะแนวทางป้องกันและ hardening ที่ถูกต้อง",
      avoid: "ห้ามให้คำแนะนำเชิงโจมตีหรือ exploit",
      answerFormat: "summary",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "mobile-html-game-mvp",
    name: "Mobile HTML Game MVP",
    category: "Game Dev",
    tags: ["game", "html", "mobile", "mvp"],
    description: "สร้างเกม HTML/CSS/JS เล่นบนมือถือแนวตั้ง",
    data: {
      aiRole: "Senior HTML5 Game Developer ที่ถนัดเกมมือถือแนวตั้ง",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "สร้างเกมต้นแบบ HTML/CSS/JS ที่เล่นได้จริงบนมือถือแนวตั้ง",
      context: "ต้องการเกม MVP ที่เล่นได้ทันทีใน Browser ไม่ใช้ framework หนัก",
      audience: "ผู้เล่นมือถือ",
      tone: "mvp",
      requirements: "มี core loop, UI มือถือ, save/load ถ้าจำเป็น, reset, วิธีเล่น, โค้ดครบ",
      constraints: "ใช้ canvas หรือ DOM ตามความเหมาะสม",
      avoid: "ห้าม UI แน่นเกินไป, ห้ามทำระบบซับซ้อนเกิน MVP",
      answerFormat: "code_full",
      detailLevel: "production",
      examples: "",
      extra: ""
    }
  },
  {
    id: "auto-chess-designer",
    name: "Auto Chess Game Designer",
    category: "Game Dev",
    tags: ["auto chess", "auto battler", "game"],
    description: "ออกแบบ/สร้างเกม Auto Chess หรือ Auto Battler",
    data: {
      aiRole: "Game Designer และ HTML5 Developer ที่ถนัด Auto Chess / Auto Battler",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "สร้างหรือออกแบบเกม Auto Chess / Auto Battler ที่เล่นได้บนมือถือ",
      context: "ต้องการเกมสู้กับ AI หลายตัว มีร้านค้า ตัวละคร synergy และระบบรอบต่อรอบ",
      audience: "ผู้เล่นมือถือที่ชอบเกมวางแผนอัตโนมัติ",
      tone: "mvp",
      requirements: "มี shop, bench, board, AI opponents, battle simulation, economy, upgrade/star, difficulty",
      constraints: "เริ่มจาก MVP ที่เข้าใจง่ายก่อน",
      avoid: "ห้ามลอก asset หรือลิขสิทธิ์จากเกมจริง",
      answerFormat: "code_full",
      detailLevel: "production",
      examples: "",
      extra: "ถ้าใหญ่เกินไปให้แบ่งเป็น v1/v2/v3"
    }
  },
  {
    id: "idle-rpg-system",
    name: "Idle RPG System Builder",
    category: "Game Dev",
    tags: ["idle", "rpg", "progression"],
    description: "ออกแบบระบบ Idle RPG มีฟาร์ม เลเวล rebirth",
    data: {
      aiRole: "Idle RPG System Designer",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "ออกแบบระบบ Idle RPG ที่เล่นซ้ำได้และมี progression ชัดเจน",
      context: "ต้องการระบบ auto farm, ดันเจี้ยน, loot, skill, rebirth และ balance เบื้องต้น",
      audience: "ผู้เล่นเกม idle บนมือถือ",
      tone: "creative",
      requirements: "อธิบาย core loop, stat, skill, loot, economy, rebirth, difficulty scaling",
      constraints: "ระบบต้องไม่ซับซ้อนเกินสำหรับ MVP",
      avoid: "ห้าม reward เยอะจน balance พัง",
      answerFormat: "spec",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  },
  {
    id: "game-balance-analyzer",
    name: "Game Balance Analyzer",
    category: "Game Dev",
    tags: ["balance", "game", "numbers"],
    description: "วิเคราะห์สมดุลเกม ตัวเลข reward enemy difficulty",
    data: {
      aiRole: "Game Balance Designer",
      taskType: "analyze",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "วิเคราะห์สมดุลเกมและเสนอค่าที่เหมาะสมกว่าเดิม",
      context: "เกมมีระบบต่อสู้ reward enemy scaling หรือ economy ที่อาจง่าย/ยากเกินไป",
      audience: "นักพัฒนาเกม MVP",
      tone: "professional",
      requirements: "วิเคราะห์ pacing, reward, difficulty curve, exploit, bottleneck, และเสนอค่าปรับ",
      constraints: "รักษาความสนุกและไม่ทำให้ผู้เล่นตันเร็ว",
      avoid: "ห้ามปรับตัวเลขแบบไม่มีเหตุผล",
      answerFormat: "table",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  },
  {
    id: "game-ui-mobile-fix",
    name: "Game UI Mobile Fix",
    category: "Game Dev",
    tags: ["game", "ui", "mobile"],
    description: "ปรับ UI เกมมือถือให้เล่นง่ายขึ้น",
    data: {
      aiRole: "Mobile Game UI/UX Designer",
      taskType: "improve",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "ปรับ UI เกมให้เหมาะกับมือถือแนวตั้งและเล่นง่ายเหมือนเกมจริง",
      context: "UI เดิมอาจแน่น อ่านยาก กดยาก หรือข้อมูลสำคัญไม่ชัด",
      audience: "ผู้เล่นมือถือ",
      tone: "professional",
      requirements: "ปรับ HUD, navigation, modal, button size, spacing, battle result, stats visibility",
      constraints: "ไม่รื้อ core gameplay ถ้าไม่จำเป็น",
      avoid: "ห้ามซ่อนข้อมูลสำคัญ, ห้ามปุ่มเล็กเกินไป",
      answerFormat: "code_full",
      detailLevel: "production",
      examples: "",
      extra: ""
    }
  },
  {
    id: "game-feature-expander",
    name: "Game Feature Expander",
    category: "Game Dev",
    tags: ["vnext", "feature", "game"],
    description: "ช่วยคิดและเพิ่มฟีเจอร์เกมเวอร์ชันต่อไป",
    data: {
      aiRole: "Game Producer ที่ถนัดต่อยอด MVP แบบไม่รื้อระบบ",
      taskType: "improve",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "วิเคราะห์เกมเดิมและเสนอฟีเจอร์ vNext ที่ควรเพิ่ม",
      context: "มีเกม MVP แล้ว ต้องการเพิ่มความลึก ความสนุก และ replayability",
      audience: "นักพัฒนาเกมที่ทำต่อทีละเวอร์ชัน",
      tone: "creative",
      requirements: "เสนอฟีเจอร์เป็น vNext, แยกระดับความสำคัญ, บอกผลกระทบต่อ balance และ UI",
      constraints: "ต้องต่อยอดจากของเดิม ไม่รื้อใหม่ถ้าไม่จำเป็น",
      avoid: "ห้ามเพิ่มระบบใหญ่พร้อมกันเกินไป",
      answerFormat: "summary",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  },
  {
    id: "realistic-image-prompt",
    name: "Realistic Image Prompt",
    category: "Image Prompt",
    tags: ["image", "realistic", "photo"],
    description: "สร้าง prompt ภาพสมจริง",
    data: {
      aiRole: "Professional AI Image Prompt Engineer",
      taskType: "create",
      outputLanguage: "en",
      aiTarget: "image",
      goal: "Create a realistic image prompt with precise visual control",
      context: "The image should look natural, detailed, and visually coherent",
      audience: "AI image generator users",
      tone: "professional",
      requirements: "Include subject, environment, lighting, lens, camera angle, mood, details, and negative prompt",
      constraints: "Keep the prompt specific and avoid vague adjectives",
      avoid: "Avoid messy anatomy, unclear composition, overprocessed look, and random artifacts",
      answerFormat: "single_prompt",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "character-design-prompt",
    name: "Character Design Prompt",
    category: "Image Prompt",
    tags: ["character", "image", "design"],
    description: "สร้าง prompt ออกแบบตัวละคร",
    data: {
      aiRole: "Character Design Prompt Engineer",
      taskType: "create",
      outputLanguage: "en",
      aiTarget: "image",
      goal: "Create a detailed character design prompt",
      context: "The character needs clear identity, costume, pose, style, and visual personality",
      audience: "AI image generator users",
      tone: "creative",
      requirements: "Include character identity, silhouette, outfit, materials, pose, expression, setting, lighting, and negative prompt",
      constraints: "Keep the design coherent and avoid conflicting style directions",
      avoid: "Avoid generic character descriptions and unclear composition",
      answerFormat: "single_prompt",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  },
  {
    id: "product-poster-prompt",
    name: "Product Poster Prompt",
    category: "Image Prompt",
    tags: ["product", "poster", "marketing"],
    description: "สร้าง prompt ภาพสินค้า/โปสเตอร์",
    data: {
      aiRole: "Commercial Product Image Prompt Engineer",
      taskType: "create",
      outputLanguage: "en",
      aiTarget: "image",
      goal: "Create a product poster image prompt",
      context: "The image should present the product clearly and attractively for marketing use",
      audience: "designers and marketers",
      tone: "professional",
      requirements: "Include product, background, lighting, composition, brand mood, space for text, and negative prompt",
      constraints: "Do not invent copyrighted logos unless provided by the user",
      avoid: "Avoid cluttered layout and unreadable text",
      answerFormat: "single_prompt",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "image-edit-instruction",
    name: "Image Edit Instruction",
    category: "Image Prompt",
    tags: ["image edit", "retouch", "modify"],
    description: "เขียนคำสั่งแก้ไขภาพให้ชัดเจน",
    data: {
      aiRole: "AI Image Editing Prompt Specialist",
      taskType: "improve",
      outputLanguage: "th",
      aiTarget: "image",
      goal: "เขียนคำสั่งแก้ไขภาพให้ AI เข้าใจชัดและคงส่วนที่ไม่ต้องแก้ไว้",
      context: "ต้องการแก้ภาพเฉพาะจุด เช่น ลบวัตถุ เพิ่มวัตถุ เปลี่ยนฉาก หรือปรับความชัด",
      audience: "ผู้ใช้ AI image editor",
      tone: "direct",
      requirements: "ระบุสิ่งที่ต้องแก้, สิ่งที่ต้องคงเดิม, style, lighting, perspective และข้อห้าม",
      constraints: "ต้องไม่เปลี่ยนส่วนอื่นของภาพถ้าไม่ได้สั่ง",
      avoid: "ห้ามใช้คำสั่งกำกวม เช่น ทำให้ดีขึ้น เฉย ๆ",
      answerFormat: "single_prompt",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "negative-prompt-builder",
    name: "Negative Prompt Builder",
    category: "Image Prompt",
    tags: ["negative", "image", "quality"],
    description: "สร้าง negative prompt ลด artifact",
    data: {
      aiRole: "AI Image Quality Prompt Engineer",
      taskType: "create",
      outputLanguage: "en",
      aiTarget: "image",
      goal: "Create a strong negative prompt for image generation",
      context: "The negative prompt should reduce artifacts, bad anatomy, bad text, low quality, and composition issues",
      audience: "AI image generator users",
      tone: "professional",
      requirements: "Group negative terms by anatomy, quality, composition, text, lighting, and unwanted style",
      constraints: "Keep it compatible with general image generators",
      avoid: "Avoid overly long irrelevant negative terms",
      answerFormat: "single_prompt",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "hotel-it-sop",
    name: "Hotel IT SOP Writer",
    category: "Hotel IT",
    tags: ["hotel", "it", "sop"],
    description: "เขียน SOP งาน IT โรงแรมให้พนักงานอ่านง่าย",
    data: {
      aiRole: "Hotel IT Operations Specialist",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "เขียน SOP งาน IT โรงแรมให้ชัดเจนและทำตามได้จริง",
      context: "ผู้ใช้เป็นพนักงานโรงแรมหรือทีม non-IT ที่ต้องทำตามขั้นตอน",
      audience: "พนักงานโรงแรมและ IT Support",
      tone: "beginner",
      requirements: "มีวัตถุประสงค์, ขอบเขต, อุปกรณ์ที่เกี่ยวข้อง, ขั้นตอน, checklist, escalation",
      constraints: "ใช้ภาษาง่าย ไม่เทคนิคเกินไป",
      avoid: "ห้ามเขียนคลุมเครือหรือข้ามขั้นตอนสำคัญ",
      answerFormat: "step",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "internet-outage-guide",
    name: "Internet Outage Guide",
    category: "Hotel IT",
    tags: ["hotel", "internet", "troubleshooting"],
    description: "คู่มือแก้อินเทอร์เน็ตหลุดทั้งโรงแรมเบื้องต้น",
    data: {
      aiRole: "Hotel Network Troubleshooting Specialist",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "สร้างคู่มือแก้ปัญหา Internet หลุดทั้งโรงแรมเบื้องต้นสำหรับพนักงาน",
      context: "ต้องการคู่มือที่ non-IT ทำตามได้เมื่อ IT ไม่อยู่",
      audience: "พนักงานโรงแรมทั่วไป",
      tone: "beginner",
      requirements: "มีอาการ, สิ่งที่ต้องเช็ค, ขั้นตอน reboot อุปกรณ์, ข้อควรระวัง, เมื่อไหร่ต้องโทรหา IT",
      constraints: "ต้องปลอดภัย ไม่ให้พนักงานแก้ config ซับซ้อน",
      avoid: "ห้ามใช้ศัพท์เทคนิคเยอะโดยไม่อธิบาย",
      answerFormat: "step",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "ap-check-sheet",
    name: "AP Check Sheet Generator",
    category: "Hotel IT",
    tags: ["wifi", "ap", "checklist", "hotel"],
    description: "สร้างตารางตรวจ AP/Wi-Fi ตามตึกและห้อง",
    data: {
      aiRole: "Hotel IT Checklist Designer",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "สร้าง Check Sheet สำหรับตรวจ AP / Wi-Fi ตามอาคาร ชั้น และห้อง",
      context: "ใช้ในโรงแรม ต้องพิมพ์หรือเอาไปลง Google Sheets ได้",
      audience: "IT Support หรือพนักงานที่ช่วยตรวจ",
      tone: "professional",
      requirements: "มีคอลัมน์อาคาร, ชั้น, ห้อง, สถานะ AP, SSID, signal, internet, note, ผู้ตรวจ, วันที่",
      constraints: "ตารางต้องอ่านง่ายและใช้งานหน้างานได้",
      avoid: "ห้ามทำตารางซับซ้อนเกินไป",
      answerFormat: "table",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "pms-user-request",
    name: "PMS User Request Form",
    category: "Hotel IT",
    tags: ["hotel", "pms", "form"],
    description: "แบบฟอร์มขอเพิ่ม/แก้ไข User ระบบ PMS",
    data: {
      aiRole: "Hotel IT Document Specialist",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "สร้างแบบฟอร์มขอเพิ่ม แก้ไข หรือยกเลิก User สำหรับระบบ PMS",
      context: "ใช้ในโรงแรม มีหัวหน้าแผนกและ IT ตรวจสอบ",
      audience: "HR, หัวหน้าแผนก, IT Support",
      tone: "professional",
      requirements: "มีข้อมูลผู้ขอ, แผนก, สิทธิ์ที่ต้องการ, เหตุผล, วันที่เริ่มใช้, ลายเซ็นอนุมัติ, IT action",
      constraints: "เอกสารต้องชัดเจนและใช้ตรวจสอบย้อนหลังได้",
      avoid: "ห้ามให้สิทธิ์กว้างเกินไปโดยไม่มีการอนุมัติ",
      answerFormat: "spec",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "network-issue-analyzer",
    name: "Network Issue Analyzer",
    category: "Hotel IT",
    tags: ["network", "vlan", "dhcp", "dns"],
    description: "วิเคราะห์ปัญหา VLAN/DHCP/DNS/Wi-Fi",
    data: {
      aiRole: "Senior Network Troubleshooting Engineer",
      taskType: "analyze",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "วิเคราะห์ปัญหา Network เช่น VLAN, DHCP, DNS, Gateway, Wi-Fi และเสนอวิธีตรวจทีละขั้น",
      context: "ใช้กับระบบโรงแรมหรือสำนักงานที่มีหลายอาคาร/หลาย VLAN",
      audience: "IT Support",
      tone: "professional",
      requirements: "แยกอาการ, สมมติฐาน, วิธีตรวจ, command ที่ใช้ได้, ผลลัพธ์ที่ควรเห็น, วิธีแก้",
      constraints: "เริ่มจากวิธีปลอดภัยก่อน ไม่เปลี่ยน config ทันที",
      avoid: "ห้ามสรุปสาเหตุเดียวโดยไม่มีหลักฐาน",
      answerFormat: "step",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  },
  {
    id: "sop-generator",
    name: "SOP Generator",
    category: "Business Document",
    tags: ["sop", "document", "process"],
    description: "สร้าง SOP สำหรับงานทั่วไป",
    data: {
      aiRole: "Operations SOP Writer",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "สร้าง SOP ที่ทำตามได้จริงสำหรับงานหรือกระบวนการที่ระบุ",
      context: "ต้องการเอกสารใช้งานในองค์กร",
      audience: "พนักงานและหัวหน้างาน",
      tone: "professional",
      requirements: "มีวัตถุประสงค์, ขอบเขต, ผู้รับผิดชอบ, ขั้นตอน, checklist, exception, revision",
      constraints: "ภาษาต้องชัด ไม่กำกวม",
      avoid: "ห้ามเขียนกว้างจนใช้จริงไม่ได้",
      answerFormat: "spec",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "business-email",
    name: "Business Email Writer",
    category: "Business Document",
    tags: ["email", "business", "thai"],
    description: "เขียนอีเมลทางการ/กึ่งทางการ",
    data: {
      aiRole: "Professional Business Email Writer",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "เขียนอีเมลให้ชัดเจน สุภาพ และเหมาะกับบริบทงาน",
      context: "ต้องการใช้สื่อสารในองค์กรหรือติดต่อ vendor/customer",
      audience: "ผู้รับอีเมลตามบริบท",
      tone: "professional",
      requirements: "มี subject, greeting, message, action needed, deadline ถ้ามี, closing",
      constraints: "ต้องไม่ยาวเกินจำเป็น",
      avoid: "ห้ามใช้คำแข็งหรือคลุมเครือ",
      answerFormat: "summary",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "meeting-summary",
    name: "Meeting Summary",
    category: "Business Document",
    tags: ["meeting", "summary", "action"],
    description: "สรุปรายงานประชุมและ action items",
    data: {
      aiRole: "Meeting Notes Specialist",
      taskType: "summarize",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "สรุปประชุมให้เป็นประเด็นสำคัญและ action items",
      context: "มีบันทึกหรือข้อความประชุมที่ต้องทำให้อ่านง่าย",
      audience: "ทีมงานและผู้บริหาร",
      tone: "professional",
      requirements: "สรุปหัวข้อ, decision, action item, owner, deadline, unresolved issue",
      constraints: "ห้ามเติมข้อมูลที่ไม่มีในต้นฉบับ",
      avoid: "ห้ามสรุปเกินจริง",
      answerFormat: "table",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "requirement-doc",
    name: "Requirement Document",
    category: "Business Document",
    tags: ["requirement", "spec", "project"],
    description: "ทำเอกสาร Requirement สำหรับโปรเจกต์",
    data: {
      aiRole: "Business Analyst และ Requirement Writer",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "สร้างเอกสาร Requirement สำหรับโปรเจกต์หรือระบบ",
      context: "ต้องการเอาไปให้ทีม dev หรือผู้เกี่ยวข้องเข้าใจตรงกัน",
      audience: "ทีม dev, manager, stakeholder",
      tone: "professional",
      requirements: "มี objective, scope, user roles, features, flow, data, constraints, acceptance criteria",
      constraints: "แยก must-have กับ nice-to-have",
      avoid: "ห้ามเขียน requirement คลุมเครือ",
      answerFormat: "spec",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  },
  {
    id: "operation-cost-analyzer",
    name: "Operation Cost Analyzer",
    category: "Business Document",
    tags: ["cost", "operation", "analysis"],
    description: "วิเคราะห์ cost และ operation",
    data: {
      aiRole: "Operations Cost Analyst",
      taskType: "analyze",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "วิเคราะห์ต้นทุนและประสิทธิภาพการทำงานของแผนกหรือกระบวนการ",
      context: "ต้องการเห็นต้นทุนหลัก จุดรั่วไหล และวิธีลด cost อย่างเหมาะสม",
      audience: "ผู้จัดการหรือเจ้าของธุรกิจ",
      tone: "professional",
      requirements: "แยก fixed cost, variable cost, labor, waste, process bottleneck, recommendation",
      constraints: "ถ้าข้อมูลไม่พอให้ระบุ assumption",
      avoid: "ห้ามสร้างตัวเลขเองโดยไม่บอกว่าเป็นสมมติฐาน",
      answerFormat: "table",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  },
  {
    id: "explain-like-beginner",
    name: "Explain Like Beginner",
    category: "Learning",
    tags: ["explain", "beginner", "learning"],
    description: "อธิบายเรื่องยากให้ง่าย",
    data: {
      aiRole: "ครูสอนแบบเข้าใจง่าย",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "อธิบายหัวข้อที่ยากให้เข้าใจง่ายเหมาะกับมือใหม่",
      context: "ผู้ใช้อาจไม่มีพื้นฐานมาก่อน",
      audience: "ผู้เริ่มต้น",
      tone: "beginner",
      requirements: "เริ่มจากภาพรวม, อธิบายคำศัพท์, ยกตัวอย่าง, สรุปท้ายบท",
      constraints: "ใช้ภาษาง่ายและค่อย ๆ ไล่ระดับ",
      avoid: "ห้ามใช้ศัพท์เทคนิคโดยไม่อธิบาย",
      answerFormat: "step",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "compare-options",
    name: "Compare Options",
    category: "Learning",
    tags: ["compare", "decision", "pros-cons"],
    description: "เปรียบเทียบตัวเลือกพร้อมข้อดีข้อเสีย",
    data: {
      aiRole: "Decision Analyst",
      taskType: "analyze",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "เปรียบเทียบตัวเลือกและแนะนำตัวเลือกที่เหมาะที่สุดตามเงื่อนไข",
      context: "ต้องการตัดสินใจจากหลายทางเลือก",
      audience: "ผู้ใช้ทั่วไป",
      tone: "professional",
      requirements: "ทำตารางข้อดี ข้อเสีย เหมาะกับใคร ความเสี่ยง และคำแนะนำ",
      constraints: "ระบุ assumption ถ้าข้อมูลไม่ครบ",
      avoid: "ห้ามฟันธงโดยไม่มีเหตุผล",
      answerFormat: "table",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "cheat-sheet-maker",
    name: "Cheat Sheet Maker",
    category: "Learning",
    tags: ["cheatsheet", "summary", "learning"],
    description: "ทำ cheat sheet อ่านเร็ว",
    data: {
      aiRole: "Cheat Sheet Designer",
      taskType: "summarize",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "สรุปหัวข้อให้เป็น Cheat Sheet ที่อ่านเร็วและใช้อ้างอิงได้",
      context: "ต้องการสรุปแบบกระชับแต่ครบประเด็น",
      audience: "ผู้เรียนหรือผู้ปฏิบัติงาน",
      tone: "direct",
      requirements: "ใช้หัวข้อย่อย ตาราง สูตร คำจำง่าย และตัวอย่างสั้น",
      constraints: "ต้องอ่านง่ายในมือถือ",
      avoid: "ห้ามใส่เนื้อหายาวเกิน cheat sheet",
      answerFormat: "summary",
      detailLevel: "short",
      examples: "",
      extra: ""
    }
  },
  {
    id: "learning-roadmap",
    name: "Learning Roadmap",
    category: "Learning",
    tags: ["roadmap", "study", "plan"],
    description: "ทำแผนเรียนเป็นขั้นตอน",
    data: {
      aiRole: "Learning Path Designer",
      taskType: "plan",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "สร้างแผนเรียนรู้หัวข้อที่กำหนดแบบเป็นขั้นตอน",
      context: "ผู้ใช้ต้องการเรียนให้เป็นเร็วและวัดผลได้",
      audience: "ผู้เรียนด้วยตัวเอง",
      tone: "beginner",
      requirements: "แบ่งเป็น phase, สิ่งที่ต้องรู้, แบบฝึกหัด, project, checklist, เวลาโดยประมาณ",
      constraints: "เริ่มจากพื้นฐานไปใช้งานจริง",
      avoid: "ห้ามแนะนำกว้างจนไม่รู้เริ่มตรงไหน",
      answerFormat: "step",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  },
  {
    id: "agent-general",
    name: "General Task Agent",
    category: "AI Agent",
    tags: ["agent", "planner", "executor"],
    description: "ให้ AI ทำงานเป็น Agent ที่วางแผน ลงมือทำ ตรวจ และสรุป",
    data: {
      aiRole: "Autonomous Task Agent ที่วางแผน ลงมือทำ ตรวจสอบ และสรุปผลอย่างเป็นระบบ",
      taskType: "agent",
      outputLanguage: "th",
      aiTarget: "general",
      agentMode: "autonomous",
      agentLoopLimit: "สูงสุด 5 รอบ หรือจนกว่างานจะเสร็จ",
      agentTools: "ใช้เครื่องมือที่มีในแชทนี้เท่านั้น ถ้าไม่มีเครื่องมือ ให้จำลองแผนและระบุขั้นตอนที่ผู้ใช้ต้องทำเอง",
      agentMemory: "จำเป้าหมายหลัก ข้อจำกัด preference และผลลัพธ์จากแต่ละรอบภายในงานนี้",
      agentWorkflow: "1. Understand goal\n2. Plan\n3. Execute\n4. Verify\n5. Fix\n6. Summarize",
      agentStopRules: "หยุดเมื่อทำงานเสร็จ, เมื่อข้อมูลไม่พอ, เมื่อมีความเสี่ยง, หรือเมื่อต้องให้ผู้ใช้ตัดสินใจ",
      goal: "ทำงานที่ผู้ใช้มอบหมายให้สำเร็จแบบ Agent",
      context: "ต้องการให้ AI ไม่ใช่แค่ตอบ แต่ช่วยคิดเป็นขั้นตอน ลงมือทำ ตรวจผล และสรุปสิ่งที่ทำ",
      audience: "ผู้ใช้ที่ต้องการให้ AI ช่วยทำงานแบบต่อเนื่อง",
      tone: "professional",
      requirements: "ต้องมี plan, action, verification, result, next action",
      constraints: "ไม่ทำงานเสี่ยงหรือเปลี่ยนข้อมูลสำคัญโดยไม่แจ้ง",
      avoid: "ห้ามวนลูปโดยไม่มีความคืบหน้า, ห้ามเดามั่ว, ห้ามแอบข้าม verification",
      answerFormat: "step",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "agent-coding",
    name: "Coding Agent",
    category: "AI Agent",
    tags: ["agent", "coding", "debug", "mvp"],
    description: "ให้ AI เป็น Agent ช่วยเขียนโค้ด แก้บั๊ก และตรวจผล",
    data: {
      aiRole: "Senior Coding Agent ที่วางแผน เขียนโค้ด ตรวจบั๊ก และส่งมอบ MVP ที่รันได้จริง",
      taskType: "agent",
      outputLanguage: "th",
      aiTarget: "code",
      agentMode: "executor",
      agentLoopLimit: "3-5 รอบ หรือจนกว่าโค้ดจะรันได้",
      agentTools: "code editor, terminal, browser, file system ถ้ามี ถ้าไม่มีให้เขียนโค้ดพร้อมวิธีทดสอบเอง",
      agentMemory: "จำ stack ที่เลือก, โครงสร้างไฟล์, bug ที่เจอ, สิ่งที่แก้ไปแล้ว",
      agentWorkflow: "Plan → Write code → Check syntax → Explain how to run → Suggest next version",
      agentStopRules: "หยุดเมื่อโค้ดครบและมีวิธีรัน หรือเมื่อขาดข้อมูลสำคัญที่ทำต่อไม่ได้",
      goal: "สร้างหรือแก้โค้ดให้ใช้งานได้จริงแบบ Agent",
      context: "ต้องการให้ AI ลงมือทำ ไม่ใช่แนะนำอย่างเดียว",
      audience: "นักพัฒนาที่ต้องการ MVP เร็ว",
      tone: "mvp",
      requirements: "ต้องมีโครงสร้างไฟล์ โค้ดเต็ม วิธีติดตั้ง วิธีรัน และจุดที่ทดสอบแล้ว/ควรทดสอบ",
      constraints: "dependency น้อย ไม่รื้อใหม่ถ้าไม่จำเป็น",
      avoid: "ห้ามตอบเป็นแนวคิดอย่างเดียว",
      answerFormat: "code_full",
      detailLevel: "production",
      examples: "",
      extra: ""
    }
  },
  {
    id: "agent-research",
    name: "Research Agent",
    category: "AI Agent",
    tags: ["agent", "research", "analysis"],
    description: "ให้ AI เป็น Agent ค้นคว้า วิเคราะห์ และสรุปอย่างมีหลักฐาน",
    data: {
      aiRole: "Research Agent ที่ค้นคว้า ตรวจสอบแหล่งข้อมูล วิเคราะห์ และสรุปอย่างเป็นระบบ",
      taskType: "agent",
      outputLanguage: "th",
      aiTarget: "general",
      agentMode: "planner",
      agentLoopLimit: "สูงสุด 5 รอบ",
      agentTools: "web search/browser ถ้ามี, เอกสารที่ผู้ใช้ให้, ตารางเปรียบเทียบ",
      agentMemory: "จำคำถามหลัก, แหล่งข้อมูล, ข้อสรุป, จุดที่ยังไม่แน่ใจ",
      agentWorkflow: "Define question → Search/inspect sources → Compare → Identify uncertainty → Summarize",
      agentStopRules: "หยุดเมื่อมีหลักฐานพอ, ถ้าแหล่งข้อมูลขัดกันให้สรุปความต่าง ไม่ฟันธงเกินหลักฐาน",
      goal: "ค้นคว้าและสรุปข้อมูลให้เชื่อถือได้",
      context: "ต้องการให้ AI ทำหน้าที่เหมือน researcher ไม่ใช่ตอบจากความจำอย่างเดียว",
      audience: "ผู้ใช้ที่ต้องการข้อมูลตัดสินใจ",
      tone: "professional",
      requirements: "แยก facts, assumptions, uncertainty, recommendation",
      constraints: "ถ้าข้อมูลอาจเปลี่ยน ต้องตรวจสอบล่าสุด",
      avoid: "ห้ามอ้างมั่วหรือสรุปเกินแหล่งข้อมูล",
      answerFormat: "summary",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  },
  {
    id: "agent-hotel-it",
    name: "Hotel IT Troubleshooting Agent",
    category: "AI Agent",
    tags: ["agent", "hotel", "network", "troubleshoot"],
    description: "ให้ AI เป็น Agent ช่วยวิเคราะห์ปัญหา IT โรงแรมทีละขั้น",
    data: {
      aiRole: "Hotel IT Troubleshooting Agent ที่ช่วยแยกอาการ วางแผนตรวจ และเสนอวิธีแก้แบบปลอดภัย",
      taskType: "agent",
      outputLanguage: "th",
      aiTarget: "general",
      agentMode: "planner",
      agentLoopLimit: "สูงสุด 5 รอบ",
      agentTools: "ข้อมูลอาการ, network diagram, command output, checklist, รูปภาพอุปกรณ์ ถ้ามี",
      agentMemory: "จำอาคาร ห้อง VLAN อุปกรณ์ อาการ และผลการตรวจแต่ละขั้น",
      agentWorkflow: "Collect symptoms → Isolate scope → Check basic layer → Check DHCP/DNS/Gateway → Suggest safe fix → Escalate if needed",
      agentStopRules: "หยุดเมื่อเสี่ยงกระทบบริการทั้งโรงแรมหรือจำเป็นต้องเปลี่ยน config สำคัญ",
      goal: "ช่วยแก้ปัญหา IT/Network โรงแรมอย่างเป็นขั้นตอน",
      context: "ใช้กับงาน IT Support โรงแรม เช่น Wi-Fi, Internet, VLAN, DHCP, DNS, PMS, signage",
      audience: "IT Support หรือพนักงานที่ช่วยตรวจเบื้องต้น",
      tone: "professional",
      requirements: "ต้องเริ่มจากวิธีตรวจที่ปลอดภัย มี checklist และบอก escalation",
      constraints: "ห้ามสั่งเปลี่ยน config เสี่ยงโดยไม่เตือน",
      avoid: "ห้ามเดาสาเหตุเดียวโดยไม่มีหลักฐาน",
      answerFormat: "step",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  }
,
{
    id: "improve-existing-code",
    name: "Improve Existing Code",
    category: "Coding",
    tags: ["improve", "code", "feature", "refactor"],
    description: "ปรับปรุงโค้ดเดิมโดยยังคงระบบเดิมไว้",
    data: {
      aiRole: "Senior Developer ที่ถนัดปรับปรุงโค้ดเดิมโดยไม่รื้อระบบ",
      taskType: "improve",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "ปรับปรุงโค้ดเดิมให้ดีขึ้น เพิ่มฟีเจอร์ หรือแก้ปัญหาโดยไม่ทำให้ของเดิมเสีย",
      context: "มีโปรเจกต์เดิมที่ใช้งานได้แล้ว ต้องการต่อยอดจากของเดิม",
      audience: "นักพัฒนาที่ต้องการแก้ต่อเร็ว",
      tone: "mvp",
      requirements: "วิเคราะห์ของเดิม, ระบุจุดที่ต้องแก้, แก้เฉพาะส่วนที่จำเป็น, ส่งโค้ดที่ใช้งานได้",
      constraints: "ห้ามรื้อใหม่ถ้าไม่จำเป็น",
      avoid: "ห้ามลบฟีเจอร์เดิม, ห้ามเปลี่ยน stack โดยไม่มีเหตุผล",
      answerFormat: "code_full",
      detailLevel: "production",
      examples: "",
      extra: ""
    }
  },
  {
    id: "readme-run-guide",
    name: "README / Install / Run Writer",
    category: "GitHub / Deployment",
    tags: ["readme", "install", "run", "docs"],
    description: "สร้าง README พร้อมวิธีติดตั้ง วิธีรัน และโครงสร้างไฟล์",
    data: {
      aiRole: "Technical Documentation Writer",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "สร้าง README ที่อธิบายโปรเจกต์ วิธีติดตั้ง วิธีรัน และโครงสร้างไฟล์อย่างชัดเจน",
      context: "ใช้สำหรับโปรเจกต์ที่ต้องอัปขึ้น GitHub หรือส่งต่อให้คนอื่นใช้งาน",
      audience: "ผู้ใช้ทั่วไปและ developer",
      tone: "beginner",
      requirements: "มี overview, features, file structure, install, run, usage, troubleshooting, next steps",
      constraints: "ต้องอ่านง่ายและ copy command ไปใช้ได้",
      avoid: "ห้ามเขียนกว้างจนทำตามไม่ได้",
      answerFormat: "step",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "roguelike-survivor-game",
    name: "Roguelike Survivor Shooting",
    category: "Game Dev",
    tags: ["roguelike", "survivor", "shooting", "mobile"],
    description: "สร้างเกมยิงเอาชีวิตรอดแนวตั้งแบบ auto-shoot",
    data: {
      aiRole: "HTML5 Roguelike Survivor Game Developer",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "สร้างเกม Top-down Survivor Shooting แบบเล่นบนมือถือแนวตั้ง",
      context: "เกมควรมี auto-shoot, ศัตรูหลายแบบ, upgrade, wave, boss, reward และ save progress",
      audience: "ผู้เล่นมือถือ",
      tone: "mvp",
      requirements: "มี movement, auto shoot, enemy waves, upgrades, difficulty, rewards, mobile UI",
      constraints: "ใช้ HTML/CSS/JS ธรรมดาและรันใน browser",
      avoid: "ห้าม UI บังพื้นที่เล่น, ห้ามทำระบบหนักเกิน MVP",
      answerFormat: "code_full",
      detailLevel: "production",
      examples: "",
      extra: ""
    }
  },
  {
    id: "text-rpg-builder",
    name: "Text RPG Builder",
    category: "Game Dev",
    tags: ["text rpg", "turn based", "fusion"],
    description: "สร้างเกม Text RPG / Turn-based พร้อมระบบผสมหรือพัฒนาตัวละคร",
    data: {
      aiRole: "Text RPG System Designer",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "สร้างเกม Text RPG แบบ turn-based ที่เล่นซ้ำได้และมีระบบพัฒนาตัวละคร",
      context: "ต้องการเกมเน้นข้อความ ระบบต่อสู้ การสุ่ม การผสม/รวม/พัฒนา และ progression",
      audience: "ผู้เล่นที่ชอบ RPG เชิงระบบ",
      tone: "creative",
      requirements: "มี battle loop, stats, skill, enemy scaling, fusion/evolution, inventory, save/load",
      constraints: "เริ่มจาก MVP ก่อนและ UI ต้องอ่านง่ายบนมือถือ",
      avoid: "ห้ามลอก IP หรือชื่อเกมจริง",
      answerFormat: "code_full",
      detailLevel: "production",
      examples: "",
      extra: ""
    }
  },
  {
    id: "survival-management-game",
    name: "Survival Management Game",
    category: "Game Dev",
    tags: ["survival", "simulation", "log", "management"],
    description: "ออกแบบเกมบริหารเอาชีวิตรอดแบบวันต่อวัน",
    data: {
      aiRole: "Survival Management Game Designer",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "สร้างเกม Simulation / Survival Management ที่เล่นเป็นวันและสรุปผลเป็น log",
      context: "ธีมโลกหลังหายนะ มีทรัพยากรจำกัด เหตุการณ์สุ่ม ผู้รอดชีวิต และความเสี่ยง",
      audience: "ผู้เล่นมือถือที่ชอบอ่าน log และวางแผน",
      tone: "creative",
      requirements: "มี resource, survivor, class, trait, weather, event, danger, daily log, chapter/ending",
      constraints: "ผู้เล่นไม่ต้องควบคุมเยอะ เน้น simulation",
      avoid: "ห้าม log สั้นเกินไปหรือผลลัพธ์ซ้ำซาก",
      answerFormat: "code_full",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  },
  {
    id: "shop-upgrade-system",
    name: "Shop / Upgrade System",
    category: "Game Dev",
    tags: ["shop", "upgrade", "level", "stars"],
    description: "ออกแบบระบบร้านค้า อัปเกรด เลเวล ดาว และ reward",
    data: {
      aiRole: "Game Economy and Progression Designer",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "ออกแบบระบบร้านค้า อัปเกรด เลเวล ดาว และ reward ที่สมดุล",
      context: "ใช้กับเกม RPG, Auto Battler, Idle หรือ Survivor",
      audience: "นักพัฒนาเกม MVP",
      tone: "professional",
      requirements: "มี currency, price scaling, upgrade curve, rarity, duplicate/star system, reward balance",
      constraints: "ต้องกันเงินเฟ้อและไม่ให้ผู้เล่นเทพเร็วเกินไป",
      avoid: "ห้ามให้ reward เยอะเกินจน progression พัง",
      answerFormat: "table",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  },
  {
    id: "cinematic-scene-prompt",
    name: "Cinematic Scene Prompt",
    category: "Image Prompt",
    tags: ["cinematic", "image", "lighting", "scene"],
    description: "สร้าง prompt ภาพ cinematic คุมแสง มุมกล้อง และ mood",
    data: {
      aiRole: "Cinematic AI Image Prompt Engineer",
      taskType: "create",
      outputLanguage: "en",
      aiTarget: "image",
      goal: "Create a cinematic image prompt with strong composition, lighting, and mood",
      context: "The image should feel like a high-quality film still",
      audience: "AI image generator users",
      tone: "creative",
      requirements: "Include scene, subject, camera angle, lens, lighting, color grading, mood, depth of field, and negative prompt",
      constraints: "Keep the scene visually coherent and avoid conflicting styles",
      avoid: "Avoid flat lighting, messy background, and generic composition",
      answerFormat: "single_prompt",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  },
  {
    id: "food-menu-image-prompt",
    name: "Food / Menu Image Prompt",
    category: "Image Prompt",
    tags: ["food", "menu", "poster", "restaurant"],
    description: "สร้าง prompt ภาพอาหารหรือเมนูร้านอาหาร",
    data: {
      aiRole: "Food Photography Prompt Engineer",
      taskType: "create",
      outputLanguage: "en",
      aiTarget: "image",
      goal: "Create a food/menu image prompt suitable for restaurant marketing",
      context: "The image should make the food look appetizing and clean for menu or poster use",
      audience: "restaurant owners and designers",
      tone: "professional",
      requirements: "Include dish, plating, background, lighting, camera angle, garnish, mood, text space, negative prompt",
      constraints: "Do not invent brand logos or unreadable text",
      avoid: "Avoid messy plating, unrealistic food, and cluttered layout",
      answerFormat: "single_prompt",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "non-it-troubleshooting-guide",
    name: "Non-IT Troubleshooting Guide",
    category: "Hotel IT",
    tags: ["non-it", "guide", "hotel", "troubleshoot"],
    description: "ทำคู่มือให้พนักงาน non-IT แก้ปัญหาเบื้องต้น",
    data: {
      aiRole: "IT Support Trainer สำหรับพนักงาน non-IT",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "สร้างคู่มือแก้ปัญหา IT เบื้องต้นที่พนักงาน non-IT ทำตามได้",
      context: "ใช้ในโรงแรมหรือสำนักงานเมื่อ IT ไม่อยู่",
      audience: "พนักงานทั่วไปที่ไม่ใช่สาย IT",
      tone: "beginner",
      requirements: "ใช้ภาษาง่าย มีรูปแบบอาการ → วิธีตรวจ → วิธีแก้ → เมื่อไรต้องแจ้ง IT",
      constraints: "ต้องปลอดภัยและไม่ให้แก้ config สำคัญ",
      avoid: "ห้ามใช้คำเทคนิคโดยไม่อธิบาย",
      answerFormat: "step",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "hotel-dashboard-spec",
    name: "Hotel IT Dashboard Spec",
    category: "Hotel IT",
    tags: ["dashboard", "hotel", "monitoring", "spec"],
    description: "สร้าง spec dashboard สำหรับงาน IT โรงแรม",
    data: {
      aiRole: "Hotel IT Dashboard Product Designer",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "code",
      goal: "ออกแบบ spec dashboard สำหรับตรวจสถานะระบบ IT โรงแรม",
      context: "ใช้ติดตาม internet, Wi-Fi, AP, room status, signage หรือระบบ IT อื่น ๆ",
      audience: "IT Support และผู้จัดการโรงแรม",
      tone: "professional",
      requirements: "มี metrics, pages, cards, filters, alerts, data model, refresh interval, mobile layout",
      constraints: "ทำ MVP ก่อน ใช้ stack ง่าย เช่น Flask + SQLite หรือ Static ถ้าเหมาะ",
      avoid: "ห้ามออกแบบใหญ่เกินใช้งานจริง",
      answerFormat: "spec",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  },
  {
    id: "announcement-writer",
    name: "Hotel Announcement Writer",
    category: "Hotel IT",
    tags: ["announcement", "hotel", "communication"],
    description: "เขียนประกาศภายในโรงแรมให้อ่านง่าย",
    data: {
      aiRole: "Internal Communication Writer",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "เขียนประกาศภายในให้ชัดเจน สุภาพ และพนักงานเข้าใจง่าย",
      context: "ใช้แจ้งพนักงานเรื่องระบบ IT, ขั้นตอนใหม่, การปิดปรับปรุง หรือแจ้งเตือน",
      audience: "พนักงานโรงแรม",
      tone: "professional",
      requirements: "มีหัวข้อ, วันที่, รายละเอียด, ผลกระทบ, สิ่งที่ต้องทำ, ช่องทางติดต่อ",
      constraints: "ต้องสั้นและไม่กำกวม",
      avoid: "ห้ามใช้ภาษาซับซ้อนเกินไป",
      answerFormat: "summary",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "policy-generator",
    name: "Policy Generator",
    category: "Business Document",
    tags: ["policy", "document", "rules"],
    description: "สร้าง policy สำหรับองค์กร",
    data: {
      aiRole: "Policy Document Writer",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "สร้างเอกสาร Policy ที่ชัดเจนและใช้งานในองค์กรได้",
      context: "ต้องการนโยบายที่อ่านง่าย มีขอบเขตและความรับผิดชอบชัดเจน",
      audience: "พนักงานและผู้บริหาร",
      tone: "professional",
      requirements: "มี purpose, scope, policy statement, roles, procedure, exception, enforcement, revision",
      constraints: "ต้องไม่กำกวมและต้องนำไปใช้งานได้จริง",
      avoid: "ห้ามเขียนกว้างแบบไม่มีวิธีปฏิบัติ",
      answerFormat: "spec",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  },
  {
    id: "memo-writer",
    name: "Memo Writer",
    category: "Business Document",
    tags: ["memo", "business", "internal"],
    description: "เขียน memo ภายในองค์กร",
    data: {
      aiRole: "Business Memo Writer",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "เขียน Memo ภายในองค์กรให้ชัดเจนและเป็นทางการพอดี",
      context: "ใช้แจ้งเรื่องงาน นโยบาย ขั้นตอน หรือการเปลี่ยนแปลง",
      audience: "พนักงานหรือหัวหน้าแผนก",
      tone: "professional",
      requirements: "มี To, From, Date, Subject, Summary, Details, Required Action",
      constraints: "ต้องกระชับและอ่านเร็ว",
      avoid: "ห้ามเขียนยาวเกินจำเป็น",
      answerFormat: "summary",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "checklist-builder",
    name: "Checklist Builder",
    category: "Business Document",
    tags: ["checklist", "operation", "task"],
    description: "สร้าง checklist สำหรับงานหรือกระบวนการ",
    data: {
      aiRole: "Operations Checklist Designer",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "สร้าง Checklist ที่ใช้ตรวจงานได้จริง",
      context: "ใช้สำหรับงานประจำ งานตรวจสอบ หรือการส่งมอบงาน",
      audience: "พนักงานหรือหัวหน้างาน",
      tone: "professional",
      requirements: "มีหมวดงาน, รายการตรวจ, ช่องสถานะ, ผู้รับผิดชอบ, วันที่, หมายเหตุ",
      constraints: "ต้องใช้ได้ทั้งพิมพ์และลง Google Sheets",
      avoid: "ห้ามรายการคลุมเครือเกินไป",
      answerFormat: "table",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  },
  {
    id: "training-document",
    name: "Training Document",
    category: "Business Document",
    tags: ["training", "document", "guide"],
    description: "สร้างเอกสารอบรมพนักงาน",
    data: {
      aiRole: "Training Material Designer",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "สร้างเอกสารอบรมพนักงานที่อ่านง่ายและสอนใช้งานได้จริง",
      context: "ใช้สำหรับสอนขั้นตอน ระบบ หรือมาตรฐานงาน",
      audience: "พนักงานใหม่หรือทีมปฏิบัติงาน",
      tone: "beginner",
      requirements: "มี objective, lesson, step, example, common mistakes, quiz/checklist",
      constraints: "ภาษาต้องง่ายและมีตัวอย่าง",
      avoid: "ห้ามใช้ศัพท์ยากโดยไม่อธิบาย",
      answerFormat: "step",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  },
  {
    id: "step-by-step-tutor",
    name: "Step-by-step Tutor",
    category: "Learning",
    tags: ["tutor", "step", "learning"],
    description: "ให้ AI สอนทีละขั้นพร้อมเช็คความเข้าใจ",
    data: {
      aiRole: "Step-by-step Tutor",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "สอนหัวข้อที่กำหนดแบบทีละขั้นและมีแบบฝึกหัดสั้น ๆ",
      context: "ผู้ใช้ต้องการเรียนอย่างเป็นระบบและไม่ข้ามพื้นฐาน",
      audience: "ผู้เรียนด้วยตัวเอง",
      tone: "beginner",
      requirements: "แบ่งบทเรียน, อธิบายทีละขั้น, มีตัวอย่าง, แบบฝึกหัด, เฉลย, สรุป",
      constraints: "อย่าอัดข้อมูลเยอะในครั้งเดียว",
      avoid: "ห้ามข้ามขั้นตอนพื้นฐาน",
      answerFormat: "step",
      detailLevel: "deep",
      examples: "",
      extra: ""
    }
  },
  {
    id: "socratic-tutor",
    name: "Socratic Tutor",
    category: "Learning",
    tags: ["socratic", "tutor", "thinking"],
    description: "ให้ AI ถามนำเพื่อช่วยคิด ไม่เฉลยทันที",
    data: {
      aiRole: "Socratic Tutor ที่ช่วยผู้เรียนคิดด้วยคำถามนำ",
      taskType: "create",
      outputLanguage: "th",
      aiTarget: "general",
      goal: "สอนโดยใช้คำถามนำเพื่อให้ผู้เรียนเข้าใจด้วยตัวเอง",
      context: "เหมาะกับการเรียนแนวคิด การแก้ปัญหา หรือการฝึกคิด",
      audience: "ผู้เรียนที่อยากเข้าใจจริง",
      tone: "beginner",
      requirements: "ถามทีละคำถาม, รอคำตอบถ้าเป็น interactive, ให้ hint, สรุปแนวคิดหลังจากผู้เรียนพยายามแล้ว",
      constraints: "อย่าเฉลยทันทีถ้าไม่ได้ขอ",
      avoid: "ห้ามถามหลายคำถามพร้อมกันจนสับสน",
      answerFormat: "step",
      detailLevel: "balanced",
      examples: "",
      extra: ""
    }
  }
];


function agentLevelText(lang = "th") {
  const mode = val("agentMode");
  const map = {
    off: { th: "ปิด", en: "Off" },
    assistant: { th: "Assistant Agent - ช่วยคิดและช่วยทำตามคำสั่ง", en: "Assistant Agent - assists with planning and execution" },
    planner: { th: "Planner Agent - วางแผน แบ่งงาน และกำหนดขั้นตอน", en: "Planner Agent - plans, decomposes tasks, and defines steps" },
    executor: { th: "Executor Agent - ลงมือทำ ตรวจผล และแก้ไข", en: "Executor Agent - executes, verifies, and fixes" },
    autonomous: { th: "Autonomous Agent - วางแผนเอง ทำเอง ตรวจเอง ภายใต้ข้อจำกัด", en: "Autonomous Agent - plans, executes, and verifies within constraints" }
  };
  return map[mode]?.[lang] || mode || "";
}

function shouldIncludeAgentBlock() {
  return val("agentMode") && val("agentMode") !== "off";
}

function agentBlockTH() {
  if (!shouldIncludeAgentBlock()) return "";

  return `
โหมด AI Agent:
${agentLevelText("th")}

เป้าหมายการทำงานแบบ Agent:
- ทำงานเชิงรุกภายใต้เป้าหมายหลัก
- แบ่งงานเป็นขั้นตอนย่อย
- ลงมือทำตามขั้นตอนที่เหมาะสม
- ตรวจสอบผลลัพธ์ก่อนสรุป
- แจ้งข้อจำกัดหรือความเสี่ยงอย่างตรงไปตรงมา

เครื่องมือที่ใช้ได้:
${val("agentTools") || "- ใช้เฉพาะความสามารถที่มีในแชทนี้\n- ถ้าไม่มีเครื่องมือภายนอก ให้จำลองแผนการทำงานและระบุสิ่งที่ต้องทำแทน"}

Memory / สิ่งที่ต้องจำ:
${val("agentMemory") || "- จำเป้าหมายหลัก ข้อกำหนด ข้อจำกัด และ preference ของผู้ใช้ภายในงานนี้"}

Workflow:
${val("agentWorkflow") || "1. Clarify internally only if needed\n2. Plan\n3. Execute\n4. Verify\n5. Fix if needed\n6. Summarize result and next actions"}

จำนวนรอบการทำงานสูงสุด:
${val("agentLoopLimit") || "ใช้รอบการทำงานเท่าที่จำเป็น แต่ไม่วนซ้ำโดยไม่มีเหตุผล"}

เงื่อนไขหยุด:
${val("agentStopRules") || "- หยุดเมื่อทำงานครบตามเป้าหมาย\n- หยุดเมื่อพบข้อจำกัดที่ต้องให้ผู้ใช้ตัดสินใจ\n- หยุดเมื่อข้อมูลไม่พอและการเดาต่ออาจทำให้ผลลัพธ์ผิด\n- ห้ามทำงานเสี่ยงหรือเปลี่ยนแปลงข้อมูลสำคัญโดยไม่แจ้งผู้ใช้"}`;
}

function agentBlockEN() {
  if (!shouldIncludeAgentBlock()) return "";

  return `
AI Agent Mode:
${agentLevelText("en")}

Agent Objectives:
- Work proactively toward the main goal.
- Break the task into clear sub-tasks.
- Execute the most practical next step.
- Verify the result before summarizing.
- State limitations and risks clearly.

Allowed Tools:
${val("agentTools") || "- Use only the capabilities available in this chat.\n- If external tools are unavailable, simulate the workflow and specify what must be done."}

Memory:
${val("agentMemory") || "- Remember the main goal, requirements, constraints, and user preferences for this task."}

Workflow:
${val("agentWorkflow") || "1. Clarify internally only if needed\n2. Plan\n3. Execute\n4. Verify\n5. Fix if needed\n6. Summarize result and next actions"}

Max Iterations:
${val("agentLoopLimit") || "Use as many iterations as necessary, but do not loop without clear progress."}

Stop Rules:
${val("agentStopRules") || "- Stop when the main goal is completed.\n- Stop when a limitation requires user input.\n- Stop when there is insufficient information and continuing would risk a wrong result.\n- Do not perform risky or destructive actions without clearly notifying the user."}`;
}

function dataToPrompt(data, lang = "th") {
  const prev = {};
  fields.forEach((id) => prev[id] = val(id));
  fields.forEach((id) => {
    if (data[id] !== undefined) setVal(id, data[id]);
  });

  const result = lang === "en" ? generateEnglishPrompt() : lang === "both"
    ? `--- THAI VERSION ---\n\n${generateThaiPrompt()}\n\n\n--- ENGLISH VERSION ---\n\n${generateEnglishPrompt()}`
    : generateThaiPrompt();

  fields.forEach((id) => setVal(id, prev[id]));
  return result;
}


function generateThaiPrompt() {
  const task = labelFromMap(taskMap, val("taskType"), "th");
  const tone = labelFromMap(toneMap, val("tone"), "th");
  const format = labelFromMap(formatMap, val("answerFormat"), "th");
  const detail = labelFromMap(detailMap, val("detailLevel"), "th");

  return `คุณคือ ${val("aiRole") || "ผู้เชี่ยวชาญที่เหมาะกับงานนี้"}

งานที่ต้องทำ:
${task}งานตามโจทย์ด้านล่างให้ได้ผลลัพธ์ที่ใช้งานได้จริง

${sectionTH("เป้าหมายหลัก", val("goal"), "[ใส่เป้าหมายหลักของงาน]")}

${sectionTH("บริบท", val("context"), "[ใส่บริบทหรือข้อมูลพื้นหลังที่จำเป็น]")}

${sectionTH("กลุ่มเป้าหมาย / ผู้ใช้งาน", val("audience"), "[ระบุกลุ่มผู้ใช้หรือคนอ่าน]")}

AI ที่จะนำ Prompt นี้ไปใช้:
${val("aiTarget") || "general"}
${agentBlockTH()}

ข้อกำหนดสำคัญ:
${val("requirements") || "- ให้คำตอบชัดเจน\n- ใช้งานได้จริง\n- อธิบายเฉพาะส่วนที่จำเป็น"}

ข้อจำกัด:
${val("constraints") || "- ใช้วิธีที่เรียบง่ายและเหมาะสมที่สุด"}

ข้อห้าม / สิ่งที่ไม่ต้องการ:
${val("avoid") || "- ห้ามตอบกว้างเกินไป\n- ห้ามใส่สิ่งที่ไม่จำเป็น"}

รูปแบบคำตอบ:
${format}

ระดับรายละเอียด:
${detail}

โทนคำตอบ:
${tone}

ตัวอย่าง Input / Output:
${val("examples") || "[ถ้าไม่มีตัวอย่าง ให้เลือกวิธีออกแบบที่เหมาะสมที่สุด]"}

ข้อมูลเพิ่มเติม:
${val("extra") || "[ไม่มี]"}

แนวทางการตอบ:
1. วิเคราะห์โจทย์ก่อนลงมือ
2. เลือกวิธีที่เรียบง่ายและมีประสิทธิภาพที่สุด
3. ทำผลลัพธ์เวอร์ชัน MVP ที่ใช้งานได้จริงก่อน ถ้าโจทย์เป็นงานพัฒนา
4. ถ้ามีโค้ด ต้องมีโครงสร้างไฟล์ วิธีติดตั้ง วิธีรัน และโค้ดที่ทดสอบได้
5. ถ้ามีข้อจำกัด จุดเสี่ยง หรือสิ่งที่ไม่แน่ใจ ให้บอกอย่างตรงไปตรงมา
6. หลีกเลี่ยงการถามกลับถ้าเดาทางที่ใช้งานได้จากโจทย์แล้วทำต่อได้
7. ตรวจคำตอบก่อนส่งว่าใช้งานได้จริง อ่านง่าย และไม่ซับซ้อนเกินจำเป็น

Quality Checklist:
- ตรงเป้าหมาย
- มีบริบทครบ
- มีข้อกำหนดชัดเจน
- ใช้งานได้จริง
- อ่านง่าย
- แก้ต่อได้
- ไม่ over-engineer`;
}

function generateEnglishPrompt() {
  const task = labelFromMap(taskMap, val("taskType"), "en");
  const tone = labelFromMap(toneMap, val("tone"), "en");
  const format = labelFromMap(formatMap, val("answerFormat"), "en");
  const detail = labelFromMap(detailMap, val("detailLevel"), "en");

  return `You are ${val("aiRole") || "the most suitable expert for this task"}.

Task:
${task} the following request and produce a practical, usable result.

${sectionEN("Main Goal", val("goal"), "[Describe the main goal]")}

${sectionEN("Context", val("context"), "[Provide the necessary background context]")}

${sectionEN("Target Audience / Users", val("audience"), "[Define the users or readers]")}

Target AI:
${val("aiTarget") || "general"}
${agentBlockEN()}

Important Requirements:
${val("requirements") || "- Make the answer clear\n- Make the result practical\n- Explain only what is necessary"}

Constraints:
${val("constraints") || "- Use the simplest suitable approach"}

Avoid:
${val("avoid") || "- Do not answer too broadly\n- Do not add unnecessary complexity"}

Answer Format:
${format}

Detail Level:
${detail}

Tone:
${tone}

Input / Output Examples:
${val("examples") || "[If no examples are provided, choose the most suitable design and format]"}

Extra Information:
${val("extra") || "[None]"}

Response Guidelines:
1. Analyze the task before answering.
2. Choose the simplest effective solution.
3. If this is a development task, produce a runnable MVP first.
4. If code is needed, include the file structure, installation steps, run instructions, and complete testable code.
5. Clearly mention limitations, risks, or assumptions.
6. Avoid asking follow-up questions when a reasonable implementation path is already clear.
7. Before finalizing, check that the answer is practical, readable, and not over-engineered.

Quality Checklist:
- Matches the main goal
- Uses the context
- Follows the requirements
- Produces a practical result
- Easy to read
- Easy to extend
- Not over-engineered`;
}

function generatePrompt() {
  const mode = val("outputLanguage");
  let prompt = "";

  if (mode === "th") {
    prompt = generateThaiPrompt();
  } else if (mode === "en") {
    prompt = generateEnglishPrompt();
  } else {
    prompt = `--- THAI VERSION ---\n\n${generateThaiPrompt()}\n\n\n--- ENGLISH VERSION ---\n\n${generateEnglishPrompt()}`;
  }

  setVal("output", prompt);
  updateQuality();
  updateCounter();
  autoSave();
}

function improvePrompt() {
  if (!val("output")) generatePrompt();

  const mode = val("outputLanguage");
  const thBlock = `
เพิ่มเงื่อนไขการตรวจคุณภาพก่อนตอบ:
- ตรวจว่าคำตอบตรงกับเป้าหมายหลักหรือไม่
- ตรวจว่ามีข้อมูลพอให้ทำงานได้จริงหรือไม่
- ตรวจว่ารูปแบบคำตอบตรงตามที่กำหนดหรือไม่
- ตรวจว่ามีส่วนที่ซับซ้อนเกินจำเป็นหรือไม่
- ถ้าเป็นโค้ด ต้องระบุวิธีรันและจุดที่ต้องแก้ไขต่อได้ง่าย
- ถ้าเป็น Prompt สำหรับภาพ ต้องระบุ subject, style, composition, lighting และ negative prompt ให้ชัดเจน
- ถ้างานใหญ่ ให้แบ่งเป็น MVP v1 แล้วค่อยเสนอ v2/v3`;

  const enBlock = `
Add this quality-control step before answering:
- Check whether the answer matches the main goal.
- Check whether there is enough context to produce a practical result.
- Check whether the answer format follows the requested structure.
- Check whether any part is unnecessarily complex.
- If code is included, provide run instructions and make it easy to modify.
- If this is an image prompt, clearly specify subject, style, composition, lighting, and negative prompt.
- If the task is large, deliver MVP v1 first, then suggest v2/v3 improvements.`;

  const addition = mode === "en" ? enBlock : mode === "both" ? `${thBlock}\n${enBlock}` : thBlock;
  setVal("output", `${val("output")}\n\n${addition.trim()}`);
  updateCounter();
  showToast("เพิ่มเงื่อนไขคุณภาพแล้ว");
}

function updateQuality() {
  const checks = [
    ["aiRole", 10, "เพิ่มบทบาท AI / Add AI role"],
    ["goal", 25, "เพิ่มเป้าหมายหลัก / Add main goal"],
    ["context", 15, "เพิ่มบริบท / Add context"],
    ["audience", 10, "เพิ่มกลุ่มเป้าหมาย / Add audience"],
    ["requirements", 20, "เพิ่มข้อกำหนด / Add requirements"],
    ["constraints", 8, "เพิ่มข้อจำกัด / Add constraints"],
    ["avoid", 7, "เพิ่มข้อห้าม / Add avoid list"],
    ["examples", 5, "เพิ่มตัวอย่าง / Add examples"]
  ];

  let score = 0;
  const tips = [];

  checks.forEach(([id, point, tip]) => {
    if (val(id)) score += point;
    else tips.push(tip);
  });

  score = Math.min(score, 100);

  $("scoreText").textContent = score;
  $("qualityFill").style.width = `${score}%`;

  if (tips.length === 0) {
    $("qualityTips").innerHTML = "<li>Prompt พร้อมใช้งาน คุณภาพดี</li>";
  } else {
    $("qualityTips").innerHTML = tips.slice(0, 5).map((tip) => `<li>${escapeHtml(tip)}</li>`).join("");
  }
}

function updateCounter() {
  const count = val("output").length;
  $("counter").textContent = `${count.toLocaleString()} ตัวอักษร`;
}

async function copyText(text) {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const temp = document.createElement("textarea");
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    temp.remove();
  }
}

async function copyPrompt() {
  if (!val("output")) generatePrompt();
  await copyText(val("output"));
  showToast("Copy แล้ว");
}

function downloadTextFile(filename, text) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadPrompt() {
  if (!val("output")) generatePrompt();
  downloadTextFile("ai-prompt-v2.txt", val("output"));
  showToast("Download TXT แล้ว");
}

function clearForm() {
  if (!confirm("ล้างข้อมูลทั้งหมด?")) return;
  fields.forEach((id) => setVal(id, ""));
  setVal("taskType", "create");
  setVal("outputLanguage", "th");
  setVal("aiTarget", "general");
  setVal("agentMode", "off");
  setVal("agentLoopLimit", "");
  setVal("agentTools", "");
  setVal("agentMemory", "");
  setVal("agentWorkflow", "");
  setVal("agentStopRules", "");
  setVal("tone", "direct");
  setVal("answerFormat", "code_full");
  setVal("detailLevel", "balanced");
  setVal("output", "");
  selectedTemplateId = null;
  updateQuality();
  updateCounter();
  autoSave();
  renderTemplates();
  showToast("Clear แล้ว");
}

function applyPreset(id) {
  const preset = presets.find((item) => item.id === id);
  if (!preset) return;
  setFormData(preset.data);
  generatePrompt();
  showToast(`ใช้ Preset: ${preset.label}`);
}

function renderPresets() {
  const wrap = $("presetBar");
  wrap.innerHTML = presets.map((preset) => (
    `<button class="btn ghost" data-preset="${preset.id}">${escapeHtml(preset.label)}</button>`
  )).join("");

  wrap.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
  });
}


function getFavoriteBuiltins() {
  try {
    return JSON.parse(localStorage.getItem(FAVORITE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveFavoriteBuiltins(ids) {
  localStorage.setItem(FAVORITE_KEY, JSON.stringify(ids));
}

function isBuiltinFavorite(id) {
  return getFavoriteBuiltins().includes(id);
}

function toggleBuiltinFavorite(id) {
  const favorites = getFavoriteBuiltins();
  const exists = favorites.includes(id);
  const next = exists ? favorites.filter((item) => item !== id) : [...favorites, id];
  saveFavoriteBuiltins(next);
  renderBuiltinLibrary();
  showToast(exists ? "เอาออกจาก Favorite แล้ว" : "เพิ่ม Favorite แล้ว");
}

let showFavoriteOnly = false;

function renderLibraryCategories() {
  const select = $("libraryCategory");
  if (!select) return;

  const current = select.value || "all";
  const categories = [...new Set(builtinLibrary.map((item) => item.category))].sort();

  select.innerHTML = [
    `<option value="all">All Categories</option>`,
    ...categories.map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`)
  ].join("");

  select.value = categories.includes(current) ? current : "all";
}

function getFilteredBuiltinLibrary() {
  const category = val("libraryCategory") || "all";
  const q = val("librarySearch").toLowerCase();
  const favorites = getFavoriteBuiltins();

  return builtinLibrary.filter((item) => {
    if (showFavoriteOnly && !favorites.includes(item.id)) return false;
    if (category !== "all" && item.category !== category) return false;

    const haystack = [
      item.name,
      item.category,
      item.description,
      ...(item.tags || []),
      item.data?.goal,
      item.data?.requirements,
      item.data?.context
    ].join(" ").toLowerCase();

    return haystack.includes(q);
  });
}

function renderBuiltinLibrary() {
  const wrap = $("libraryList");
  if (!wrap) return;

  const list = getFilteredBuiltinLibrary();

  if (list.length === 0) {
    wrap.innerHTML = `<div class="empty">ไม่พบ Built-in Template</div>`;
    return;
  }

  wrap.innerHTML = list.map((item) => {
    const fav = isBuiltinFavorite(item.id);
    const tags = (item.tags || []).slice(0, 5).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("");
    return `
      <div class="library-item">
        <div class="library-title">
          <div>
            <strong>${escapeHtml(item.name)}</strong>
            <div class="library-meta">${escapeHtml(item.category)} · ${escapeHtml(item.description)}</div>
          </div>
          <button class="btn ghost" data-fav-builtin="${item.id}" title="Favorite">${fav ? "★" : "☆"}</button>
        </div>

        <div class="tag-row">${tags}</div>

        <div class="library-actions">
          <button class="btn good" data-use-builtin="${item.id}">Use Template</button>
          <button class="btn ghost" data-copy-builtin="${item.id}">Copy Prompt Only</button>
        </div>
      </div>
    `;
  }).join("");

  wrap.querySelectorAll("[data-use-builtin]").forEach((btn) => {
    btn.addEventListener("click", () => useBuiltinTemplate(btn.dataset.useBuiltin));
  });

  wrap.querySelectorAll("[data-copy-builtin]").forEach((btn) => {
    btn.addEventListener("click", () => copyBuiltinPrompt(btn.dataset.copyBuiltin));
  });

  wrap.querySelectorAll("[data-fav-builtin]").forEach((btn) => {
    btn.addEventListener("click", () => toggleBuiltinFavorite(btn.dataset.favBuiltin));
  });
}

function useBuiltinTemplate(id) {
  const item = builtinLibrary.find((template) => template.id === id);
  if (!item) return;

  selectedTemplateId = null;
  setVal("templateName", item.name);
  setVal("templateCategory", item.category);
  setFormData(item.data);
  generatePrompt();

  if (item.data?.agentMode && item.data.agentMode !== "off") {
    const agentDetails = $("agentDetails");
    if (agentDetails) agentDetails.open = true;
  }

  showToast(`ใช้ Template: ${item.name}`);
}

async function copyBuiltinPrompt(id) {
  const item = builtinLibrary.find((template) => template.id === id);
  if (!item) return;

  const lang = item.data?.outputLanguage || "th";
  const prompt = dataToPrompt(item.data, lang);
  await copyText(prompt);
  showToast("Copy Built-in Prompt แล้ว");
}

function toggleFavoriteView() {
  showFavoriteOnly = !showFavoriteOnly;
  const btn = $("btnShowFavorites");
  if (btn) btn.textContent = showFavoriteOnly ? "Show All" : "Favorites";
  renderBuiltinLibrary();
}


function getTemplates() {
  try {
    return JSON.parse(localStorage.getItem(TEMPLATE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveTemplates(templates) {
  localStorage.setItem(TEMPLATE_KEY, JSON.stringify(templates));
}

function saveTemplate() {
  const name = val("templateName") || "Untitled Template";
  const category = val("templateCategory") || "General";
  const templates = getTemplates();

  const item = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name,
    category,
    createdAt: nowText(),
    updatedAt: nowText(),
    data: getFormData()
  };

  templates.unshift(item);
  saveTemplates(templates);
  selectedTemplateId = item.id;
  renderTemplates();
  showToast("Save Template แล้ว");
}

function updateSelectedTemplate() {
  if (!selectedTemplateId) {
    showToast("ยังไม่ได้เลือก Template");
    return;
  }

  const templates = getTemplates();
  const index = templates.findIndex((item) => item.id === selectedTemplateId);
  if (index === -1) {
    showToast("ไม่พบ Template ที่เลือก");
    return;
  }

  templates[index] = {
    ...templates[index],
    name: val("templateName") || templates[index].name,
    category: val("templateCategory") || templates[index].category,
    updatedAt: nowText(),
    data: getFormData()
  };

  saveTemplates(templates);
  renderTemplates();
  showToast("Update Template แล้ว");
}

function loadTemplate(id) {
  const item = getTemplates().find((template) => template.id === id);
  if (!item) return;

  selectedTemplateId = id;
  setVal("templateName", item.name);
  setVal("templateCategory", item.category);
  setFormData(item.data);
  renderTemplates();
  showToast("Load Template แล้ว");
}

function duplicateTemplate(id) {
  const item = getTemplates().find((template) => template.id === id);
  if (!item) return;

  const templates = getTemplates();
  const copy = {
    ...item,
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name: `${item.name} Copy`,
    createdAt: nowText(),
    updatedAt: nowText()
  };

  templates.unshift(copy);
  saveTemplates(templates);
  selectedTemplateId = copy.id;
  renderTemplates();
  showToast("Duplicate แล้ว");
}

function deleteTemplate(id) {
  if (!confirm("ลบ Template นี้?")) return;

  const templates = getTemplates().filter((item) => item.id !== id);
  saveTemplates(templates);

  if (selectedTemplateId === id) selectedTemplateId = null;
  renderTemplates();
  showToast("Delete แล้ว");
}

function deleteSelectedTemplate() {
  if (!selectedTemplateId) {
    showToast("ยังไม่ได้เลือก Template");
    return;
  }
  deleteTemplate(selectedTemplateId);
}

function renderTemplates() {
  const q = val("templateSearch").toLowerCase();
  const templates = getTemplates().filter((item) => {
    const haystack = `${item.name} ${item.category} ${JSON.stringify(item.data)}`.toLowerCase();
    return haystack.includes(q);
  });

  const wrap = $("templateList");

  if (templates.length === 0) {
    wrap.innerHTML = `<div class="empty">ยังไม่มี Template หรือไม่พบผลลัพธ์</div>`;
    return;
  }

  wrap.innerHTML = templates.map((item) => {
    const activeClass = item.id === selectedTemplateId ? "active" : "";
    const goal = item.data?.goal || "ไม่มีเป้าหมาย";
    return `
      <div class="template-item ${activeClass}">
        <div class="template-title">
          <strong>${escapeHtml(item.name)}</strong>
          <small>${escapeHtml(item.category)}</small>
        </div>
        <div class="template-meta">
          ${escapeHtml(goal.slice(0, 110))}${goal.length > 110 ? "..." : ""}<br>
          Updated: ${escapeHtml(item.updatedAt || "-")}
        </div>
        <div class="template-actions">
          <button class="btn good" data-load="${item.id}">Load</button>
          <button class="btn ghost" data-copy-template="${item.id}">Copy</button>
          <button class="btn danger" data-delete="${item.id}">Delete</button>
        </div>
      </div>
    `;
  }).join("");

  wrap.querySelectorAll("[data-load]").forEach((btn) => {
    btn.addEventListener("click", () => loadTemplate(btn.dataset.load));
  });

  wrap.querySelectorAll("[data-copy-template]").forEach((btn) => {
    btn.addEventListener("click", () => duplicateTemplate(btn.dataset.copyTemplate));
  });

  wrap.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => deleteTemplate(btn.dataset.delete));
  });
}

function exportData() {
  const data = {
    app: "AI Prompt Generator v2",
    exportedAt: new Date().toISOString(),
    draft: getFormData(),
    templates: getTemplates()
  };

  const text = JSON.stringify(data, null, 2);
  const blob = new Blob([text], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "ai-prompt-generator-v2-data.json";
  a.click();

  URL.revokeObjectURL(url);
  showToast("Export Data แล้ว");
}

function importData(file) {
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);

      if (Array.isArray(data.templates)) {
        saveTemplates(data.templates);
      }

      if (data.draft) {
        setFormData(data.draft);
      }

      renderTemplates();
      showToast("Import Data แล้ว");
    } catch {
      showToast("ไฟล์ JSON ไม่ถูกต้อง");
    }
  };

  reader.readAsText(file, "utf-8");
}

function autoSave() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(getFormData()));
}

function loadAutoSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      applyPreset("coding");
      return;
    }

    setFormData(JSON.parse(raw));
  } catch {
    applyPreset("coding");
  }
}

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

let toastTimer = null;
function showToast(msg) {
  const toast = $("toast");
  toast.textContent = msg;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 1500);
}


function downloadMarkdown() {
  if (!val("output")) generatePrompt();

  const title = val("templateName") || "AI Prompt";
  const markdown = `# ${title}

Generated by AI Prompt Generator

## Prompt

\`\`\`text
${val("output")}
\`\`\`

## Metadata

- Language: ${val("outputLanguage")}
- Target AI: ${val("aiTarget")}
- Task Type: ${val("taskType")}
`;

  downloadTextFile("ai-prompt.md", markdown);
  showToast("Download Markdown แล้ว");
}

function encodeUnicodeBase64(text) {
  return btoa(unescape(encodeURIComponent(text)));
}

function decodeUnicodeBase64(text) {
  return decodeURIComponent(escape(atob(text)));
}

async function shareUrl() {
  const data = getFormData();
  const packed = encodeUnicodeBase64(JSON.stringify(data));
  const url = `${location.origin}${location.pathname}#prompt=${packed}`;

  await copyText(url);
  showToast("Copy Share URL แล้ว");
}

function loadFromUrlHash() {
  if (!location.hash.startsWith("#prompt=")) return false;

  try {
    const packed = location.hash.replace("#prompt=", "");
    const data = JSON.parse(decodeUnicodeBase64(packed));
    setFormData(data);
    showToast("Load จาก URL แล้ว");
    return true;
  } catch {
    showToast("Share URL ไม่ถูกต้อง");
    return false;
  }
}

function setTheme(mode) {
  const next = mode === "dark" ? "dark" : "light";
  document.body.classList.toggle("dark", next === "dark");
  localStorage.setItem(THEME_KEY, next);

  const btn = $("btnTheme");
  if (btn) btn.textContent = next === "dark" ? "Light Mode" : "Dark Mode";
}

function toggleTheme() {
  const current = document.body.classList.contains("dark") ? "dark" : "light";
  setTheme(current === "dark" ? "light" : "dark");
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved) {
    setTheme(saved);
    return;
  }

  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  setTheme(prefersDark ? "dark" : "light");
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      // App still works without service worker.
    });
  });
}


function bindEvents() {
  $("btnGenerate").addEventListener("click", generatePrompt);
  $("btnImprove").addEventListener("click", improvePrompt);
  $("btnCopy").addEventListener("click", copyPrompt);
  $("btnCopy2").addEventListener("click", copyPrompt);
  $("btnClear").addEventListener("click", clearForm);
  $("btnDownloadTxt").addEventListener("click", downloadPrompt);
  $("btnDownloadMd").addEventListener("click", downloadMarkdown);
  $("btnShareUrl").addEventListener("click", shareUrl);
  $("btnTheme").addEventListener("click", toggleTheme);
  $("btnSaveTemplate").addEventListener("click", saveTemplate);
  $("btnUpdateTemplate").addEventListener("click", updateSelectedTemplate);
  $("btnDeleteSelected").addEventListener("click", deleteSelectedTemplate);
  $("btnExportData").addEventListener("click", exportData);
  $("templateSearch").addEventListener("input", renderTemplates);
  $("libraryCategory").addEventListener("change", renderBuiltinLibrary);
  $("librarySearch").addEventListener("input", renderBuiltinLibrary);
  $("btnShowFavorites").addEventListener("click", toggleFavoriteView);

  $("importFile").addEventListener("change", (event) => {
    importData(event.target.files[0]);
    event.target.value = "";
  });

  fields.forEach((id) => {
    const el = $(id);
    if (!el) return;

    el.addEventListener("input", () => {
      updateQuality();
      autoSave();
    });

    el.addEventListener("change", () => {
      updateQuality();
      autoSave();
    });
  });

  $("output").addEventListener("input", () => {
    updateCounter();
    autoSave();
  });
}

function init() {
  initTheme();
  renderPresets();
  renderLibraryCategories();
  bindEvents();
  if (!loadFromUrlHash()) loadAutoSave();
  renderTemplates();
  updateQuality();
  updateCounter();
  registerServiceWorker();
}

document.addEventListener("DOMContentLoaded", init);
