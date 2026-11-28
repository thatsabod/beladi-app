import { useState } from 'react'
import { company } from '../data/config'
import { complaintMessage, waLink } from '../lib/whatsapp'
import { Icon } from './Icon'
import { Sheet } from './Sheet'

interface Props {
  car: string | null
  lastServiceDate: string | null
  warrantyLeft: number | null
  onClose: () => void
}

export function ComplaintSheet({ car, lastServiceDate, warrantyLeft, onClose }: Props) {
  const [text, setText] = useState('')
  const ready = text.trim().length >= 5

  return (
    <Sheet title="شكوى بعد الصيانة" icon="shield" iconBg="var(--green)" onClose={onClose}>
      <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.7 }}>
        {warrantyLeft != null && warrantyLeft > 0 ? `صيانتك بعدها بالضمان (باقي ${warrantyLeft} يوم). ` : ''}
        الشكوى توصل لقسم الشكاوي على واتساب ويا معلومات سيارتك.
      </p>
      <label className="field">
        <span className="field__label">شنو المشكلة؟</span>
        <textarea className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب المشكلة بالتفصيل" maxLength={600} />
      </label>
      {ready ? (
        <a className="btn btn--primary" href={waLink(company.phones.complaints, complaintMessage(car, lastServiceDate, text))} target="_blank" rel="noreferrer" onClick={onClose}>
          <Icon name="chat" size={18} color="#fff" stroke={2.2} />
          دز الشكوى على واتساب
        </a>
      ) : (
        <button type="button" className="btn btn--primary" disabled>
          <Icon name="chat" size={18} color="#fff" stroke={2.2} />
          دز الشكوى على واتساب
        </button>
      )}
    </Sheet>
  )
}
