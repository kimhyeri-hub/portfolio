// 문의 메시지 전송
//
// 두 가지 방법 중 하나를 .env.local 에 설정하면 실제로 전송됩니다. (.env.example 참고)
//
//  1) VITE_CONTACT_ENDPOINT — 직접 만든 백엔드 API (권장)
//     예: AWS Lambda + SES, Spring Boot 메일 API 등.
//     메일 서비스의 비밀 키는 서버에만 두고, 이 주소로 JSON을 POST합니다.
//
//  2) EmailJS — 서버 없이 쓰는 방법
//     VITE_EMAILJS_SERVICE_ID / VITE_EMAILJS_TEMPLATE_ID / VITE_EMAILJS_PUBLIC_KEY
//     Public Key는 브라우저에 노출되도록 만들어진 값입니다.
//     EmailJS의 Private Key(accessToken)는 절대 VITE_ 변수에 넣지 마세요.
//     (VITE_로 시작하는 값은 빌드 결과물에 그대로 포함됩니다.)
//     대시보드에서 허용 도메인 제한과 요청 제한을 함께 설정하세요.

export type ContactPayload = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

const env = import.meta.env;

export const contactProvider: 'endpoint' | 'emailjs' | null = env.VITE_CONTACT_ENDPOINT
  ? 'endpoint'
  : env.VITE_EMAILJS_SERVICE_ID && env.VITE_EMAILJS_TEMPLATE_ID && env.VITE_EMAILJS_PUBLIC_KEY
    ? 'emailjs'
    : null;

export class ContactNotConfiguredError extends Error {}

export async function sendContactMessage(payload: ContactPayload): Promise<void> {
  if (contactProvider === 'endpoint') {
    const res = await fetch(env.VITE_CONTACT_ENDPOINT!, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`전송 실패 (${res.status})`);
    return;
  }

  if (contactProvider === 'emailjs') {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: env.VITE_EMAILJS_SERVICE_ID,
        template_id: env.VITE_EMAILJS_TEMPLATE_ID,
        user_id: env.VITE_EMAILJS_PUBLIC_KEY,
        // EmailJS 템플릿에서 {{from_name}} {{reply_to}} {{subject}} {{message}} 로 사용
        template_params: {
          from_name: payload.name,
          reply_to: payload.email,
          subject: payload.subject,
          message: payload.message,
        },
      }),
    });
    if (!res.ok) throw new Error(`전송 실패 (${res.status})`);
    return;
  }

  throw new ContactNotConfiguredError('메시지 전송 서비스가 아직 연결되지 않았습니다.');
}
