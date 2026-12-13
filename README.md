# نظام إدارة الدورات التعليمية

Backend مبني باستخدام NestJS وPrisma وPostgreSQL لإدارة المستخدمين، الدورات، والتسجيلات.

## التشغيل

1. ثبّت Node.js ثم نفّذ:

```bash
npm install
```

2. أنشئ ملف `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/lms?schema=public"
JWT_SECRET="change-this-secret"
JWT_EXPIRES_IN="1h"
EXTERNAL_API_BASE_URL="https://api.open-meteo.com/v1"
```

3. طبّق مخطط قاعدة البيانات:

```bash
npx prisma migrate dev --name course-management
```

4. شغّل المشروع:

```bash
npm run start:dev
```

توثيق Swagger متاح على `http://localhost:3000/docs`.

## الأدوار والصلاحيات

- `STUDENT`: استعراض الدورات المنشورة، التسجيل مرة واحدة في الدورة، واستعراض تسجيلاته.
- `TEACHER`: إنشاء وتعديل وحذف دوراته واستعراض الطلاب المسجلين.
- `ADMIN`: إدارة المستخدمين وكل الدورات والتسجيلات.

الصلاحيات مطبقة في الـ Backend بواسطة JWT و`RolesGuard`، وليست مجرد إخفاء أزرار في الواجهة.

## المسارات

### المصادقة

- `POST /auth/register` إنشاء حساب طالب.
- `POST /auth/login` تسجيل الدخول وإرجاع `accessToken`.

ضع التوكن في ترويسة:

```text
Authorization: Bearer <accessToken>
```

### الدورات

- `GET /courses` استعراض عام مع `page`, `limit`, `search`, `status`, و`sort`.
- `GET /courses/:id` تفاصيل الدورة والطلاب المسجلين.
- `POST /courses` للمدرس أو المدير.
- `PATCH /courses/:id` للمدرس المسؤول أو المدير.
- `DELETE /courses/:id` للمدرس المسؤول أو المدير.

### التسجيلات

- `POST /enrollments` للطالب، والجسم `{ "courseId": 1 }`.
- `GET /enrollments/mine` تسجيلات الطالب الحالي.
- `GET /enrollments/course/:courseId` للمدرس أو المدير.
- `DELETE /enrollments/:id` للطالب صاحب التسجيل أو المدير.

### المستخدمون

- `GET /users` للمدير.
- `POST /users` للمدير، مع `username`, `email`, `password`, و`role`.
- `PATCH /users/:id` للمدرس فقط لتحديث حسابه هو (`username`, `email`, أو `password`)؛ لا يمكنه تعديل حساب مدرس آخر أو تغيير دوره.
- `DELETE /users/:id` للمدير.

## مخطط البيانات

- `User` يرتبط بالمدرس عبر `Course.teacherId`.
- `User` يرتبط بالطلاب عبر `Enrollment.studentId`.
- `Course` يحتوي على تسجيلات متعددة.
- يوجد قيد فريد مركب على `(studentId, courseId)` لمنع التسجيل المكرر.
- البريد الإلكتروني واسم المستخدم فريدان.
