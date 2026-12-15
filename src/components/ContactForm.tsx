import { useId, useState } from 'react';
import { PROFILE } from '../data/portfolio';
import { ContactNotConfiguredError, sendContactMessage, type ContactPayload } from '../lib/contact';

type Field = keyof ContactPayload;
type Errors = Partial<Record<Field, string>>;
type Status = { kind: 'idle' | 'sending' | 'success' | 'error' | 'unconfigured'; text?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LIMITS: Record<Field, number> = { name: 40, email: 120, subject: 100, message: 2000 };

function validate(v: ContactPayload): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = '이름을 입력해 주세요.';
  if (!v.email.trim()) e.email = '회신받을 이메일을 입력해 주세요.';
  else if (!EMAIL_RE.test(v.email.trim())) e.email = '이메일 형식이 올바르지 않습니다.';
  if (!v.subject.trim()) e.subject = '제목을 입력해 주세요.';
  if (!v.message.trim()) e.message = '메시지를 입력해 주세요.';
  else if (v.message.trim().length < 10) e.message = '메시지는 10자 이상 입력해 주세요.';
  (Object.keys(LIMITS) as Field[]).forEach((k) => {
    if (!e[k] && v[k].length > LIMITS[k]) e[k] = `${LIMITS[k]}자 이내로 입력해 주세요.`;
  });
  return e;
}

const EMPTY: ContactPayload = { name: '', email: '', subject: '', message: '' };

export default function ContactForm() {
  const uid = useId();
  const [values, setValues] = useState<ContactPayload>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [trap, setTrap] = useState(''); // 스팸 봇용 숨김 필드

  const errors = validate(values);
  const show = (f: Field) => (touched[f] ? errors[f] : undefined);
  const sending = status.kind === 'sending';

  const set = (f: Field) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [f]: e.target.value }));
    if (status.kind !== 'idle' && status.kind !== 'sending') setStatus({ kind: 'idle' });
  };
  const blur = (f: Field) => () => setTouched((t) => ({ ...t, [f]: true }));

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({ name: true, email: true, subject: true, message: true });
    const errs = validate(values);
    if (Object.keys(errs).length) {
      const first = (Object.keys(errs) as Field[])[0];
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    if (trap) return; // 봇으로 판단, 조용히 무시

    setStatus({ kind: 'sending' });
    try {
      const payload = {
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
      };
      await sendContactMessage(payload);
      setStatus({ kind: 'success', text: '메시지를 보냈습니다. 확인 후 입력하신 이메일로 답장드리겠습니다.' });
      setValues(EMPTY);
      setTouched({});
    } catch (err) {
      if (err instanceof ContactNotConfiguredError && PROFILE.email) {
        // 전송 서비스가 아직 없으면 방문자의 메일 앱을 작성한 내용 그대로 연다
        const body = `${values.message.trim()}\n\n—\n${values.name.trim()} <${values.email.trim()}>`;
        window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(values.subject.trim())}&body=${encodeURIComponent(body)}`;
        setStatus({ kind: 'success', text: '메일 앱에서 작성한 내용으로 메일 창을 열었습니다. 메일 앱에서 보내기를 눌러 주세요.' });
      } else if (err instanceof ContactNotConfiguredError) {
        setStatus({
          kind: 'unconfigured',
          text: '아직 전송 서비스가 연결되지 않아 메시지를 보내지 않았습니다. 작성한 내용은 그대로 남아 있습니다.',
        });
      } else {
        setStatus({ kind: 'error', text: '전송에 실패했습니다. 잠시 후 다시 시도해 주세요.' });
      }
    }
  };

  const input = (f: Field, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className={`field${show(f) ? ' has-error' : ''}`}>
      <label htmlFor={`${uid}-${f}`}>
        {label} <span aria-hidden>*</span>
      </label>
      <input
        id={`${uid}-${f}`}
        name={f}
        value={values[f]}
        onChange={set(f)}
        onBlur={blur(f)}
        aria-invalid={!!show(f)}
        aria-describedby={show(f) ? `${uid}-${f}-err` : undefined}
        aria-required
        disabled={sending}
        maxLength={LIMITS[f] + 20}
        {...props}
      />
      {show(f) && (
        <p className="field__err" id={`${uid}-${f}-err`}>
          {show(f)}
        </p>
      )}
    </div>
  );

  return (
    <form className="cform" onSubmit={onSubmit} noValidate>
      <div className="cform__row">
        {input('name', 'Name', { autoComplete: 'name', placeholder: '홍길동' })}
        {input('email', 'Email', { type: 'email', autoComplete: 'email', inputMode: 'email', placeholder: 'you@company.com' })}
      </div>
      {input('subject', 'Subject', { placeholder: '문의 제목' })}

      <div className={`field${show('message') ? ' has-error' : ''}`}>
        <label htmlFor={`${uid}-message`}>
          Message <span aria-hidden>*</span>
        </label>
        <textarea
          id={`${uid}-message`}
          name="message"
          rows={6}
          value={values.message}
          onChange={set('message')}
          onBlur={blur('message')}
          aria-invalid={!!show('message')}
          aria-describedby={`${uid}-message-count${show('message') ? ` ${uid}-message-err` : ''}`}
          aria-required
          disabled={sending}
          placeholder="채용, 협업, 프로젝트에 관한 이야기를 남겨 주세요."
        />
        <div className="field__foot">
          {show('message') ? (
            <p className="field__err" id={`${uid}-message-err`}>
              {show('message')}
            </p>
          ) : (
            <span />
          )}
          <span id={`${uid}-message-count`} className={values.message.length > LIMITS.message ? 'over' : ''}>
            {values.message.length} / {LIMITS.message}
          </span>
        </div>
      </div>

      <div className="hp" aria-hidden>
        <label>
          Company
          <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
        </label>
      </div>

      <div className="cform__foot">
        <button className="send-btn" type="submit" disabled={sending} aria-busy={sending}>
          {sending ? (
            <>
              <span className="spinner" aria-hidden /> SENDING…
            </>
          ) : (
            'SEND MESSAGE'
          )}
        </button>
        <p className={`cform__status cform__status--${status.kind}`} role="status" aria-live="polite">
          {status.text}
        </p>
      </div>
    </form>
  );
}
