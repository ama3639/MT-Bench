from django.utils.functional import lazy
from django.utils.translation import get_language

FA = {
    "Evaluation workspace": "محیط ارزیابی",
    "System": "سامانه", "Systems": "سامانه‌ها",
    "Release": "نسخه", "Releases": "نسخه‌ها",
    "Market": "بازار", "Markets": "بازارها",
    "Metric": "معیار", "Metrics": "معیارها",
    "Protocol": "پروتکل", "Protocols": "پروتکل‌ها",
    "Source": "منبع", "Sources": "منابع",
    "Evidence": "شواهد", "Evidences": "شواهد",
    "Run": "اجرای آزمون", "Runs": "اجراهای آزمون",
    "Publication": "انتشار نتیجه", "Publications": "انتشار نتایج",
    "Profile publication": "انتشار شناسنامه", "Profile publications": "انتشار شناسنامه‌ها",
    "Claim": "ادعا", "Claims": "ادعاها",
    "Roadmap": "نقشه راه", "Roadmaps": "نقشه راه",
    "Capability": "قابلیت", "Capabilitys": "ماتریس قابلیت‌ها", "Capabilities": "قابلیت‌ها",
    "Audit": "ممیزی", "Audits": "سوابق ممیزی",
    "Users": "کاربران", "Groups": "نقش‌ها", "Bench": "بنچمارک",
    "Key": "شناسه", "Name": "نام", "Owner": "مالک", "Website": "وب‌سایت", "Category": "دسته‌بندی",
    "Official sources": "منابع رسمی", "Architecture": "معماری", "Analysis engine": "موتور تحلیل",
    "Models used": "مدل‌ها", "Dependencies": "وابستگی‌ها", "Data sources": "منابع داده",
    "Infrastructure": "زیرساخت", "Access api": "دسترسی و API", "Openness": "وضعیت دسترسی به کد",
    "Review date": "تاریخ بازبینی", "Technical evidence": "شواهد فنی", "Operational evidence": "شواهد عملیاتی",
    "Validation": "اعتبارسنجی", "Isolated": "ایزوله", "Version": "نسخه", "Released": "تاریخ انتشار",
    "Revision": "شناسه نسخه", "Code": "کد", "Description": "شرح",
    "Domain": "حوزه", "Label": "برچسب", "Unit": "واحد", "Definition": "تعریف",
    "Higher is better": "مقدار بالاتر بهتر است", "Mode": "نوع آزمون", "Instructions": "دستورالعمل",
    "Limitations": "محدودیت‌ها", "Kind": "نوع", "Provenance": "منشأ", "Authorized": "مجاز",
    "Test only": "صرفاً آزمایشی", "Evidence json": "فایل JSON شواهد", "Expected SHA-256": "SHA-256 مورد انتظار",
    "Correction of": "اصلاح نتیجهٔ", "Title": "عنوان", "State": "وضعیت", "Decision": "تصمیم",
    "Status": "وضعیت", "Evidence reference": "مرجع شواهد", "Reason": "دلیل", "Method": "روش اجرا",
    "Freshness": "تازگی", "Public evidence source URL": "نشانی عمومی شواهد",
    "Public correction reason": "دلیل عمومی اصلاح",
    "Evidence and public metadata are authorized for release": "شواهد و فراداده برای انتشار عمومی مجازند",
    "I authorize release of the displayed profile fields and release dates": "انتشار فیلدهای نمایش‌داده‌شده و تاریخ نسخه‌ها را تأیید می‌کنم",
    "Public evidence for assessed claims": "شواهد عمومی ادعاهای ارزیابی‌شده",
    "Created": "زمان ثبت", "Created by": "ثبت‌کننده", "Stage": "مرحله", "Computed": "نتایج محاسبه",
    "Error": "خطا", "Validated": "زمان اعتبارسنجی", "Release notes": "یادداشت انتشار",
    "Engine outcome": "وضعیت موتور", "Replay complete": "بازپخش تکمیل شد", "Pending": "در انتظار",
    "Review": "بازبینی", "Public profile": "شناسنامه عمومی", "Collected": "زمان دریافت",
    "Original name": "نام فایل اصلی", "Digest": "هش ورودی", "Dataset digest": "هش مجموعه داده",
    "Snapshot": "تصویر ثبت‌شده", "Actor": "کاربر", "Action": "عملیات", "Target": "هدف",
    "Review profile release": "بررسی انتشار شناسنامه", "Open review workflow": "نمایش جریان بازبینی",
    "Record decision": "ثبت تصمیم",
    "System catalogue": "رجیستری سامانه‌ها", "Evaluation": "ارزیابی", "Review and publication": "بازبینی و انتشار",
    "Workspace governance": "مدیریت محیط کار", "Local workspace": "محیط محلی",
    "Evidence records": "رکورد شواهد", "Benchmark runs": "اجرای آزمون", "Public result snapshots": "نسخه نتیجه عمومی",
    "Channel": "کانال", "Market scope": "محدوده بازار", "Task": "وظیفه", "Access conditions": "شرایط دسترسی",
    "Required": "الزامی", "Declared availability": "دسترسی اعلام‌شده", "Declaration source": "منبع اعلام",
    "Readiness": "آمادگی مشاهده‌شده", "Assessed at": "تاریخ ارزیابی", "Performance": "وضعیت عملکرد",
    "Outcome": "نتیجهٔ مشاهده",
    "Execution report": "گزارش اجرا", "Isolated test evidence": "شاهد آزمایشی ایزوله",
    "Evaluation period": "دوره ارزیابی", "Data limitation": "محدودیت داده", "Abstentions": "بدون تصمیم",
}


def label(value):
    value = str(value)
    return FA.get(value, value) if get_language() == "fa" else value


localized = lazy(label, str)


def form_labels(form):
    for field in form.fields.values():
        if field.label:
            field.label = label(field.label)
    return form
