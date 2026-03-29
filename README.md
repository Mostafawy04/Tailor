# الترزي الذكي — Smart Tailor System

> نظام إدارة متكامل لمحلات الخياطة المحترفة  
> A comprehensive offline-first management system for professional tailor shops.

---

## نظرة عامة / Overview

**الترزي الذكي** هو تطبيق ويب يعمل بالكامل في المتصفح دون الحاجة لإنترنت أو خادم. يوفر ادارة شاملة لملفات العملاء والمقاسات والطلبات والمدفوعات.

A fully offline, single-page web application to manage customer profiles, body measurements, tailoring orders, and financial balances — all stored locally in the browser via `localStorage`.

---

## الميزات / Features

### 📋 ملفات العملاء / Customer Profiles
- الاسم، رقم الهاتف، الملاحظات
- 17 حقل مقاس بالكامل (cm أو إنش)
- تنبيه فوري عند نقص القياسات المطلوبة

### 🧵 إدارة الطلبات / Order Management
- نوع القماش، تكلفة القماش، أجرة الخياطة
- تاريخ التسليم وملاحظات التصميم
- حالات الطلب: انتظار القماش → في الخياطة → جاهز للقياس → مكتمل

### 💰 السجل المالي / Financial Ledger
- حساب تلقائي: **الإجمالي = تكلفة القماش + أجرة الخياطة**
- **الرصيد = الإجمالي − المدفوع**
- تسجيل الدفعات المتعددة مع تاريخ ووصف لكل دفعة
- تقييد تعديل المبالغ — يتطلب "تحديث الدفع" الصريح

### 🔍 الدليل الرئيسي / Master Directory
- بحث فوري بالاسم أو الهاتف
- تصفية حسب حالة الطلب
- عرض الأرصدة المستحقة بالأحمر

---

## التقنيات / Tech Stack

| Layer | Technology |
|-------|-----------|
| Structure | HTML5 (Semantic, RTL) |
| Styling | Vanilla CSS (Design System with CSS Variables) |
| Logic | Vanilla JavaScript (ES6+, no frameworks) |
| Data | `localStorage` (offline-first) |
| Font | [Cairo](https://fonts.google.com/specimen/Cairo) — Google Fonts |
| Routing | Hash-based SPA routing |

---

## هيكل الملفات / File Structure

```
Tailor/
├── index.html              # App shell + routing containers
├── css/
│   ├── index.css           # Design system tokens, reset, typography
│   └── components.css      # All UI components (cards, forms, tables, etc.)
├── js/
│   ├── store.js            # Data layer (localStorage CRUD)
│   ├── utils.js            # Formatters, validators, helpers
│   ├── router.js           # Hash-based SPA router (loaded last)
│   ├── dashboard.js        # Home page controller
│   ├── customers.js        # Customer directory page
│   ├── customer-detail.js  # Customer profile + orders + payments
│   ├── customer-form.js    # Add / edit customer form
│   ├── order-form.js       # Add / edit order form
│   └── ledger.js           # Financial ledger page
└── CLAUDE.md               # Project specification & operating rules
```

---

## كيفية الاستخدام / How to Run

**لا يحتاج لتثبيت أي شيء. افتح الملف مباشرة في المتصفح:**

```bash
# Simply open in any modern browser:
open index.html
```

Or double-click `index.html` in Finder.

---

## قواعد التشغيل / Operating Principles

1. **سلامة القياسات** — تنبيه فوري عند نقص الحقول المطلوبة
2. **منطق مالي تلقائي** — `الإجمالي = القماش + الخياطة` و `الرصيد = الإجمالي − المدفوع`
3. **تتبع الحالة** — 4 مراحل لكل طلب
4. **أمان البيانات المالية** — لا يمكن تعديل المبالغ إلا بأمر "تحديث الدفع" الصريح
5. **إبراز المتأخرات** — العملاء أصحاب الأرصدة يُبرزون باللون الأحمر
6. **سجل التصاميم** — تاريخ كل طلب محفوظ لسهولة إعادة الطلب

---

## لقطات شاشة / Screenshots

| الصفحة | الوصف |
|-------|-------|
| لوحة التحكم | إحصائيات + تنبيهات الأرصدة + آخر الطلبات |
| العملاء | بطاقات العملاء + بحث + تصفية |
| ملف العميل | مقاسات + طلبات + سجل دفعات |
| السجل المالي | جدول شامل + ملخص حسب العميل |

---

*نظام الترزي الذكي — بُني بالكامل بـ HTML + CSS + JavaScript خالص. لا خوادم، لا قواعد بيانات خارجية، يعمل offline بالكامل.*
