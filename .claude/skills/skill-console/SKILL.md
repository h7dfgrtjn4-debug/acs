---
name: skill-console
description: Use when the user asks which skill to use, what a skill or plugin does, wants a list or overview of installed skills, says "คอนโซลสกิล", "มีสกิลอะไรบ้าง", "สกิลนี้ทำอะไร", "ใช้สกิลไหนดี", "skill console", or starts a business task without knowing which skill fits.
---

# Skill Console — คอนโซลรวมสกิล

แผงควบคุมสกิลทั้งหมดที่ติดตั้งอยู่ (ประมาณ 790 รายการ ใน 80 กลุ่ม) หลักการ: **เริ่มจากงานที่อยากได้ผล แล้วค่อยเลือกสกิล** ไม่ใช่ไล่อ่านทีละตัว

## วิธีใช้คอนโซล

1. ฟังว่าผู้ใช้อยากได้ผลลัพธ์อะไร แล้วหาแถวที่ตรงใน "เลือกตามงาน" ด้านล่าง
2. ถ้าไม่เจอ ค้นคำใน [references/catalog.md](references/catalog.md) (ไฟล์ใหญ่ ใช้ค้นด้วย grep อย่าอ่านทั้งไฟล์):
   `grep -i "คำค้น" references/catalog.md`
3. ตอบผู้ใช้เป็น: ชื่อสกิลที่แนะนำ 1–3 ตัว, แต่ละตัวทำอะไร, ต้องเตรียมอะไร, แล้วเรียกสกิลนั้นทำงานต่อทันที
4. เรียกใช้ด้วย `/<กลุ่ม>:<ชื่อ>` เช่น `/small-business:monday-brief` สกิลเดี่ยวเรียก `/<ชื่อ>` เช่น `/property-rental-sales`

catalog ไม่ถูกเก็บใน git เพราะมีรายละเอียดสกิลส่วนตัว ถ้ายังไม่มีไฟล์ หรือเพิ่งติดตั้งหรือลบสกิล ให้รัน `python3 scripts/build_catalog.py` เพื่อสร้างจากของจริงในเครื่อง

## เลือกตามงาน

### 1. ขายและปิดดีลอสังหาฯ (ธุรกิจหลัก)

| อยากทำอะไร | สกิล | ได้อะไร |
|---|---|---|
| ปิดการขายเช่าคอนโด คัดกรอง ตอบแชท นัดดูห้อง | `property-rental-sales` | สคริปต์และขั้นตอนปิดดีล |
| ปิดดีลออนไลน์ล้วนของ Middle Property | `middle-property-online-sales` | ขั้นตอนคัดกรอง เสนอห้อง จนปิด |
| แปลงข้อมูลห้องจากเจ้าของเป็นสต็อกพร้อมขาย | `rental-inventory-kit` | ตารางสต็อก + สคริปต์คัดกรองภาษาอังกฤษ |
| หาลีด 3 แบรนด์ (Middle Property, PropertyCO, ACS) | `nakla-lead-hunter` | รายชื่อลีดและโพสต์หาลูกค้า |
| ส่งดีลด่วนจาก Connex ให้ทีมใน Slack | `connex-deal-dispatch` | ข้อความดีลติดธงแดง |
| ตอบคำถามฮวงจุ้ยบ้าน คอนโด | `ariphuchong-fengshui` | คำตอบจากคลังความรู้อริย์ภุชงค์ |

### 2. หาลูกค้าและขาย (ทั่วไป)

| อยากทำอะไร | สกิล |
|---|---|
| หาลีดใหม่ คัดลีด ตอบลีดเร็ว | `small-business:lead-finder`, `small-business:lead-triage`, `small-business:speed-to-lead`, `apollo:prospect` |
| เตรียมคุยลูกค้า สรุปหลังคุย | `sales:call-prep`, `sales:call-summary`, `sales:account-research` |
| ดูไปป์ไลน์ พยากรณ์ยอด ทบทวนดีล | `sales:pipeline-review`, `sales:forecast`, `sales:deal-review` |
| ร่างข้อความติดต่อ รับมือข้อโต้แย้ง | `sales:draft-outreach`, `sales:handle-objection`, `small-business:outreach-composer` |
| ทำใบเสนอราคา ปลุกลูกค้าเก่า | `small-business:proposal-builder`, `small-business:reactivate` |
| ให้ AI ดูแลลูกค้าและธุรกิจทั้งระบบ | `assistantlabs:al` (เริ่มที่นี่), `assistantlabs:al-brief`, `assistantlabs:al-leads` |

### 3. คอนเทนต์และโซเชียล

| อยากทำอะไร | สกิล |
|---|---|
| วางกลยุทธ์ เสาหลักคอนเทนต์ ปฏิทิน | `social-media-skills:social-strategy`, `:content-pillars`, `:content-calendar` |
| เขียนฮุก แคปชัน คารูเซล สคริปต์คลิปสั้น | `social-media-skills:hook-writer`, `:caption-writer`, `:carousel-writer`, `:short-form-video-script` |
| โตเฉพาะแพลตฟอร์ม | `social-media-skills:tiktok-growth`, `:instagram-growth`, `:facebook-strategy`, `:linkedin-growth`, `:youtube-shorts` |
| ทำคลิป TikTok หรือวิดีโอสินค้า | `tiktok-video-production`, `video-shotcraft`, `social-media-skills:capcut`, `:ai-video` |
| สร้างโพสต์และตั้งเวลาโพสต์จริง | `marky:marky` (เริ่ม), `marky:schedule-posts`, `so-me-studio:social-posting`, `postiz`, `windsor-ai:publish-post` |
| ทำกราฟิก | `canva:*`, `adobe-for-creativity:*`, `social-media-skills:design-and-templates` |
| คุมน้ำเสียงแบรนด์ | `brand-voice:discover-brand`, `brand-voice:enforce-voice`, `my-writing-style` |

### 4. โฆษณาและวัดผล

| อยากทำอะไร | สกิล |
|---|---|
| ยิงแอดและปรับแอด Google, Meta, TikTok | `adspirer-ads-agent:adspirer-launch`, `:adspirer-optimize`, `small-business:ad-manager` |
| หาเงินที่เสียเปล่าในแอด | `adspirer-ads-agent:wasted-spend`, `windsor-ai:wasted-spend` |
| รายงานผลข้ามช่องทาง | `windsor-ai:performance-review`, `windsor-ai:campaign-report`, `marketing:performance-report` |
| วิเคราะห์เว็บและยอดตก | `seal-copilot:weekly-health-check`, `seal-copilot:diagnose-drop`, `seal-copilot:funnel-analysis` |
| วางแผนแคมเปญ อีเมลต่อเนื่อง | `marketing:campaign-plan`, `marketing:email-sequence` |

### 5. SEO และการถูกค้นเจอ (รวม AI search)

`searchfit-seo:seo-audit`, `searchfit-seo:keyword-cluster`, `searchfit-seo:create-content`, `searchfit-seo:ai-visibility`, `small-business:seo-ai-visibility`, `brightdata-plugin:seo-audit`

### 6. เว็บไซต์ แอป และดีไซน์

| อยากทำอะไร | สกิล |
|---|---|
| ทำ landing page ที่ปิดการขายได้ | `landing-page-design`, `frontend-design:frontend-design`, `assistantlabs:al-landing` |
| ออกแบบฟอร์มลีด ฟอร์มจอง | `form-design` |
| ตรวจคุณภาพหน้าจอ | `screen-visual-critique`, `heuristic-evaluation`, `audit-ai-design-slop`, `design:design-critique` |
| ทำงานใน Figma | `figma-designer`, `figma:figma-use`, `figma:figma-generate-design` |
| ขึ้นเว็บ ดูสถานะ ตั้งโดเมน | `vercel:deploy`, `vercel:status`, `vercel:domains`, `godaddy-domain-dns-fix` |
| ทดสอบของจริงบน production | `prod-uat-browser-check`, `artifact-recheck-with-proof` |
| สร้าง POC ด้าน AI ให้ลูกค้า | `ateam-poc-architect:poc-handover` → `:poc-architect` → `:poc-build` |

### 7. เงิน บัญชี และกฎหมาย

| อยากทำอะไร | สกิล |
|---|---|
| ดูกระแสเงินสด ตามหนี้ จ่ายบิล | `small-business:cash-flow-snapshot`, `:invoice-chase`, `:pay-the-bills` |
| ปิดบัญชีรายเดือน เตรียมภาษี เงินเดือน | `small-business:close-month`, `:tax-prep`, `:payroll-prep`, `finance:close-management` |
| งบการเงิน กระทบยอด วิเคราะห์ผลต่าง | `finance:financial-statements`, `finance:reconciliation`, `finance:variance-analysis` |
| ตรวจสัญญา NDA ความเสี่ยงกฎหมาย | `legal:review-contract`, `legal:triage-nda`, `small-business:contract-review` |
| วิเคราะห์บริษัทและตลาดทุน (ระดับนักลงทุน) | `daloopa:*`, `bigdata-com:*`, `sp-global:tear-sheet` |

### 8. บริหารงานประจำวันและทีม

| อยากทำอะไร | สกิล |
|---|---|
| สรุปเช้า สรุปสัปดาห์ | `small-business:monday-brief`, `small-business:business-pulse`, `sales:daily-briefing`, `gia-chief-of-staff:ops-check` |
| จัดการอีเมลและงานค้าง | `small-business:inbox-manager`, `productivity:task-management`, `agentmail-check-email` |
| จ้างคน สัมภาษณ์ ประเมินผล | `small-business:job-post-builder`, `small-business:hiring-screener`, `human-resources:interview-prep` |
| เขียนขั้นตอนงาน ประเมินความเสี่ยง | `operations:process-doc`, `operations:runbook`, `operations:risk-assessment` |
| จ้างพนักงาน AI 8 ตำแหน่ง | `ai-employees:hire` |
| ต่ออัตโนมัติระหว่างแอป | `zapier:zapier-onboard`, `small-business:build-agent` |
| วางแผนสินค้า สเปก โรดแมป | `product-management:write-spec`, `product-management:roadmap-update` |

### 9. ข้อมูลและวิจัย

`data:analyze`, `data:build-dashboard`, `anthropic-skills:deep-research`, `brightdata-plugin:competitive-intel`, `brightdata-plugin:scrape`, `marketing:competitive-brief`, `wem:compare` (เทียบราคาสินค้า)

### 10. เอกสารและไฟล์

`anthropic-skills:docx` (Word), `anthropic-skills:xlsx` (Excel), `anthropic-skills:pptx` (สไลด์), `anthropic-skills:pdf`, `pdf-viewer:fill-form`, `pdf-viewer:sign`, `anthropic-skills:doc-coauthoring`

### 11. วิธีทำงานของ Claude เอง (ทำงานเบื้องหลัง)

| เมื่อไร | สกิล |
|---|---|
| ก่อนวางแผนงานหรือตอบเรื่องธุรกิจของผู้ใช้ | `memory-first-planning` |
| สร้างของทีละขั้น มีหลักฐานทุกขั้น | `incremental-delivery`, `superpowers:brainstorming`, `superpowers:writing-plans` |
| แก้บั๊ก ทดสอบ ตรวจก่อนบอกว่าเสร็จ | `superpowers:systematic-debugging`, `superpowers:test-driven-development`, `superpowers:verification-before-completion` |
| ส่งงานต่อให้เอเจนต์อื่น | `handoff-ack-dispatch`, `account-handoff-clarity` |
| ผู้ใช้ต้องกดอะไรในเบราว์เซอร์ | `open-page-and-link` |
| GitHub หลุดกลางงาน | `github-access-lost-recovery` |
| สร้างสกิลใหม่ | `anthropic-skills:skill-creator`, `superpowers:writing-skills` |

## สรุปทุกกลุ่ม (ทำอะไรได้)

| กลุ่ม | จำนวน | ทำอะไร |
|---|---|---|
| `social-media-skills` | 106 | ครบวงจรโซเชียล: กลยุทธ์ เขียน คลิป เครื่องมือ AI วัดผล |
| `windsor-ai` | 65 | ดึงข้อมูลการตลาดและยอดขายจากกว่า 350 แหล่ง ทำรายงาน |
| `vercel` | 45 | ขึ้นเว็บ ฐานข้อมูล โดเมน ระบบ AI บน Vercel |
| `small-business` | 44 | งานเจ้าของกิจการ: เงิน ลีด จ้างคน สต็อก รายงาน |
| `assistantlabs` | 40 | ให้ AI รันธุรกิจ: แชทลูกค้า ลีด เงิน รายงาน สร้างแอป |
| `sales` | 36 | กระบวนการขาย B2B ตั้งแต่ลีดถึงต่อสัญญา |
| `zoom-plugin` | 30 | พัฒนาระบบที่ต่อกับ Zoom |
| `bigdata-com` | 27 | วิจัยหุ้น บริษัท ประเทศ กลุ่มอุตสาหกรรม |
| `anthropic-skills` | 26 | ไฟล์ Office, PDF, วิจัยลึก, สร้างสกิล, คุมเบราว์เซอร์ |
| `daloopa` | 21 | โมเดลการเงินและวิเคราะห์ผลประกอบการ |
| `brightdata-plugin` | 21 | ดึงข้อมูลเว็บ ค้นหา ส่องคู่แข่ง เทียบราคา |
| `adspirer-ads-agent` | 20 | ยิงและปรับแอดทุกแพลตฟอร์ม |
| `marky` | 18 | สร้างโพสต์ กราฟิก วิดีโอ และตั้งเวลาโพสต์ |
| `claude-for-manufacturing` | 17 | งานโรงงาน: ใบเสนอราคา คุณภาพ เครื่องเสีย |
| `searchfit-seo` | 17 | ตรวจ SEO คีย์เวิร์ด เขียนคอนเทนต์ การมองเห็นใน AI |
| `figma` | 17 | ออกแบบและแปลงดีไซน์เป็นโค้ดใน Figma |
| `seal-copilot` | 15 | วิเคราะห์เว็บด้วย Sealmetrics และตั้งแจ้งเตือน |
| `superpowers` | 15 | วินัยการทำงาน: คิดก่อนทำ ทดสอบ ดีบั๊ก ตรวจงาน |
| `adobe-for-creativity` | 15 | แต่งรูป ทำ PDF ตัดต่อ ปรับขนาดงาน |
| `common-room` | 12 | วิจัยบัญชีลูกค้าและหาโอกาสขาย |
| `engineering`, `data` | 10, 10 | งานวิศวกรรมซอฟต์แวร์ และวิเคราะห์ข้อมูล |
| `human-resources`, `legal`, `operations`, `product-management` | 9 ต่อกลุ่ม | งานบุคคล กฎหมาย ปฏิบัติการ ผลิตภัณฑ์ |
| `finance`, `marketing` | 8, 8 | บัญชีการเงิน และการตลาด |
| `design`, `product-tracking-skills`, `slack-by-salesforce` | 7 ต่อกลุ่ม | ดีไซน์ วางระบบเก็บข้อมูลผู้ใช้ สรุป Slack |
| `canva`, `desktop-commander` | 6, 6 | ทำงานใน Canva และคุมเครื่องคอมพิวเตอร์ |
| กลุ่มเล็กและสกิลเดี่ยวที่เหลือ | 1–5 | ดูในหัวข้อ "เลือกตามงาน" หรือ catalog |

## ข้อควรรู้ก่อนใช้

- สกิลที่ต่อบริการภายนอกต้องเชื่อมบัญชีก่อน ถ้าเรียกแล้วติดสิทธิ์ ให้เริ่มที่สกิลตั้งค่าของกลุ่มนั้น เช่น `windsor-ai:setup`, `adspirer-ads-agent:setup`, `marky:get-started`, `small-business:smb-onboard`, `assistantlabs:al`
- สกิลที่ส่งของออกไปจริง (โพสต์ ส่งอีเมล ยิงแอด จ่ายเงิน) ให้ร่างและขอคำยืนยันจากผู้ใช้ก่อนทุกครั้ง
- งานเดียวมีหลายสกิลทับกัน ให้เลือกตัวที่ต่อกับบัญชีที่ผู้ใช้เชื่อมไว้แล้ว และบอกผู้ใช้ว่าเลือกตัวไหนเพราะอะไร
- catalog ใช้คำอธิบายต้นฉบับของแต่ละสกิล (ส่วนใหญ่เป็นภาษาอังกฤษ) ให้แปลเป็นไทยตอนตอบผู้ใช้
