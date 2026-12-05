import type { LegalDocument } from "./flow-legal-content";

export function accountDeletionDocument(ar: boolean): LegalDocument {
  if (ar) return {
    title: "حذف الحساب والبيانات",
    intro: "يمكنك طلب حذف حساب هيرزيكسا فلو دون إعادة تثبيت التطبيق أو تسجيل الدخول إليه.",
    sections: [
      { id: "request", title: "طلب الحذف دون التطبيق", paragraphs: [
        "أرسل رسالة من عنوان البريد المرتبط بحسابك إلى support@hirzexa.com بعنوان «Account Deletion Request». سيطلب فريق الدعم ما يلزم للتحقق من ملكية الحساب قبل تنفيذ الحذف. لا ترسل كلمة المرور أو رموز الدخول أو تسجيلات خاصة.",
        "يمكنك إرسال الطلب من أي جهاز أو متصفح بعد إزالة التطبيق. فتح زر «طلب حذف الحساب» ينشئ رسالة بريد في تطبيق البريد لديك؛ تأكد من إرسالها.",
      ] },
      { id: "in-app", title: "الحذف من داخل التطبيق", paragraphs: [
        "إذا كان التطبيق مثبتًا ويمكنك تسجيل الدخول، افتح الملف الشخصي ثم اختر «حذف الحساب» وأكّد الطلب. قد تتطلب ملكية مؤسسة تضم أعضاء آخرين نقل الملكية أو إزالة الأعضاء أولًا.",
      ] },
      { id: "scope", title: "ما الذي يحذفه النظام", paragraphs: [
        "عند اكتمال حذف حساب فلو، يزيل الخادم سجل المستخدم وسجلات الهوية المرتبطة به داخل قاعدة بيانات فلو، وجلسات الأجهزة، والبيانات الشخصية المرتبطة بالحساب مثل القاموس والاختصارات وأساليب الكتابة والملاحظات والاجتماعات وبيانات الاستخدام المرتبطة به. وتُرفض رموز الوصول والتحديث المسجلة لتلك الجلسات.",
        "قد تتطلب هوية مزود الدخول الخارجي، والملفات المحلية على الأجهزة، والبيانات الموجودة لدى Google أو خدمات أخرى، وسجلات البنية التحتية والنسخ الاحتياطية معالجة منفصلة. لا يؤدي حذف الحساب تلقائيًا إلى حذف الرسائل الموجودة في حساب Gmail أو الملفات المحلية بعد إزالة التطبيق. سنوضح نطاق الحذف وأي استثناء ينطبق على طلبك.",
      ] },
      { id: "timing", title: "التحقق والمتابعة", paragraphs: [
        "يُراجع الطلب بعد وصوله والتحقق من ملكية الحساب. إذا كان الحساب يملك مؤسسة نشطة أو احتجنا خطوة إضافية لحماية بيانات أعضاء آخرين، سنوضح المطلوب قبل التنفيذ. اطلب تأكيدًا كتابيًا بعد اكتمال المعالجة.",
      ] },
    ],
  };
  return {
    title: "Account & Data Deletion",
    intro: "Request deletion of your HIRZEXA Flow account without reinstalling or signing in to the app.",
    sections: [
      { id: "request", title: "Request deletion without the app", paragraphs: [
        "Email support@hirzexa.com from the address registered to your account with the subject “Account Deletion Request”. Support will verify account ownership before deleting account data. Do not send passwords, access tokens, or private recordings.",
        "You can send the request from any device or browser after uninstalling the app. The “Request account deletion” button opens a draft in your email app; make sure you send it.",
      ] },
      { id: "in-app", title: "Delete from inside the app", paragraphs: [
        "If the app is installed and you can sign in, open Profile, choose Delete account, and confirm. Owners of organizations with other active members may need to transfer ownership or remove those members first.",
      ] },
      { id: "scope", title: "What deletion covers", paragraphs: [
        "When Flow account deletion completes, the server removes the user record and linked identity records in Flow's database, registered device sessions, and account-linked personal data such as dictionary entries, snippets, writing styles, notes, meetings, and usage records. Access and refresh tokens for those registered sessions are then rejected.",
        "An external sign-in provider identity, files stored locally on devices, information held by Google or another service, infrastructure logs, and backups may need separate handling. Deleting Flow does not erase messages in your Gmail account or local files left on a device. We will explain the scope and any applicable exceptions for your request.",
      ] },
      { id: "timing", title: "Verification and follow-up", paragraphs: [
        "We review requests after receipt and verification of account ownership. If the account owns an active organization or another step is needed to protect other members' data, support will explain the required action before deletion. Ask for written confirmation when processing is complete.",
      ] },
    ],
  };
}
