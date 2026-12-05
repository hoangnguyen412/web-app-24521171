import { useId } from 'react'
import { grounds } from '../../../shared/appeals/contracts.js'
import { mode } from '../api/client.js'
import { useAppealForm } from './AppealContext.jsx'

function Field({ name, label, type = 'text', hint, children, ...props }) {
  const id = useId()
  const { values, errors, touched, attempted, update, busy } = useAppealForm()
  const error = (touched[name] || attempted) && errors[name]
  const common = { id, name, value: values[name], disabled: busy, 'aria-invalid': Boolean(error), 'aria-describedby': `${id}-hint${error ? ` ${id}-error` : ''}`, onChange: event => update(name, event.target.value), ...props }
  return <div className="field"><label htmlFor={id}>{label}</label>{type === 'textarea' ? <textarea {...common} rows={6} /> : type === 'select' ? <select {...common}>{children}</select> : <input {...common} type={type} />}<small id={`${id}-hint`}>{hint || '\u00a0'}</small>{error && <p className="field-error" id={`${id}-error`}>{error}</p>}</div>
}

export default function AppealForm() {
  const { values, errors, touched, attempted, update, submit, canSubmit, busy, failure, result, mustReload, onReload } = useAppealForm()
  const consentId = useId()
  function fillExample() {
    const example = { appellantName: 'Người gửi mẫu', email: 'demo@example.com', grounds: 'PROPORTIONALITY', statement: 'Tôi đề nghị xem xét lại mức xử lý trong tình huống mô phỏng dựa trên các mốc tham chiếu được trình bày trong hồ sơ. Vui lòng đối chiếu thêm quy trình và tài liệu minh họa.', evidenceUrl: 'https://example.com/evidence', consent: false }
    Object.entries(example).forEach(([name, value]) => update(name, value))
  }
  if (result) return <div className="receipt" role="status"><span className="receipt-icon">✓</span><p className="eyebrow">{mode === 'demo' ? 'BIÊN NHẬN DEMO' : 'BIÊN NHẬN TỪ API'}</p><h3>Đã tiếp nhận đơn</h3><p>Đơn đã lưu {mode === 'demo' ? 'trong trình duyệt' : 'trong MongoDB'}. Đây là trạng thái tiếp nhận, không phải phán quyết.</p><dl><dt>Mã đơn</dt><dd>{result._id}</dd><dt>Lý do</dt><dd>{grounds[result.grounds]}</dd><dt>Trạng thái</dt><dd>RECEIVED · Chờ xem xét</dd></dl></div>
  return <form onSubmit={submit} noValidate>
    {mode === 'demo' && <div className="demo-form-tools"><span>Dùng dữ liệu giả định để trình bày luồng gửi đơn.</span><button type="button" disabled={busy} onClick={fillExample}>Điền ví dụ</button></div>}
    <div className="form-grid"><Field name="appellantName" label="Tên người gửi *" autoComplete="name" maxLength={80} hint="2–80 ký tự; có thể dùng tên mẫu." /><Field name="email" label="Email liên hệ *" type="email" autoComplete="email" maxLength={254} hint="Dùng email ví dụ khi demo." /></div>
    <Field name="grounds" label="Lý do đề nghị xem xét *" type="select"><option value="">Chọn một lý do</option>{Object.entries(grounds).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</Field>
    <Field name="statement" label="Nội dung giải trình *" type="textarea" maxLength={3000} hint={`${values.statement.trim().length} / 3000 ký tự · tối thiểu 50 ký tự`} />
    <Field name="evidenceUrl" label="Liên kết tài liệu bổ sung" type="url" maxLength={2048} hint="Tùy chọn · HTTPS, không chứa tài khoản/mật khẩu. Ứng dụng không tự truy cập link." />
    <div className="consent"><input id={consentId} type="checkbox" checked={values.consent} disabled={busy} onChange={event => update('consent', event.target.checked)} aria-invalid={Boolean((touched.consent || attempted) && errors.consent)} aria-describedby={((touched.consent || attempted) && errors.consent) ? `${consentId}-error` : undefined} /><label htmlFor={consentId}>Tôi xác nhận đây là dữ liệu mô phỏng học tập và không cung cấp thông tin cá nhân nhạy cảm.</label></div>
    {(touched.consent || attempted) && errors.consent && <p id={`${consentId}-error`} className="field-error">{errors.consent}</p>}
    {failure && <div className="form-failure" role="alert"><p>{failure}</p>{mustReload && <button type="button" onClick={onReload}>Đồng bộ lại hồ sơ</button>}</div>}
    <div className="submit-row"><p>Mỗi phiên gửi một đơn cho mỗi hồ sơ.<br />Các trường có dấu * là bắt buộc.</p><button className="primary" type="submit" disabled={!canSubmit}>{busy ? 'Đang gửi…' : mode === 'demo' ? 'Gửi đơn demo ↗' : 'Gửi kháng nghị ↗'}</button></div>
  </form>
}
