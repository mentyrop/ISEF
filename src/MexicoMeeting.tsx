import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Maximize2, X } from 'lucide-react'
import { content, type Language } from './content'
import { meetingCopy } from './mexico-meeting-copy'
import meetingPhoto from './assets/mexico/meeting.webp'
import fullPhoto from './assets/mexico/meeting-full.webp'
import letterPreview from './assets/mexico/letter-preview.webp'
import letterScan from './assets/mexico/letter-scan.webp'
import './mexico-meeting.css'

type View = 'photo' | 'original' | 'translation'

function RussianLetter() {
  return <article className="meeting-translation" lang="ru" aria-label="Перевод письма с испанского">
    <p className="meeting-letter-id">Посольство Мексики в Российской Федерации<br />№ RUS-01874/26 · Москва, 4 декабря 2026 года</p>
    <p><strong>Исполнительному директору Фонда развития международного сотрудничества в ледовых видах спорта (ISEF) господину Александру Глазову</strong></p>
    <p>Уважаемый господин Глазов!</p>
    <p>От имени Посольства Мексиканских Соединённых Штатов в Российской Федерации благодарю Вас за встречу, состоявшуюся 30 ноября 2026 года в нашем посольстве, а также за презентацию проекта развития ледовых видов спорта в Мексике.</p>
    <p>На встрече был представлен комплекс мер, включающий строительство ледовой арены в Мехико и реализацию образовательных программ по подготовке спортсменов в хоккее, фигурном катании и других ледовых видах спорта в различных городах Мексиканских Соединённых Штатов.</p>
    <p>Мы очень положительно оцениваем эту инициативу, которую Вы представили вместе с Владимиром Миляевым и Валерием Афанасьевым. Мы убеждены, что проект открывает широкие возможности для укрепления сотрудничества и развития двусторонних отношений в области спорта между Российской Федерацией и Мексиканскими Соединёнными Штатами.</p>
    <p>Пользуясь случаем, вновь заверяю Вас в своём глубоком уважении.</p>
    <p>С уважением,<br /><strong>Эдуардо Вильегас Мехиас</strong><br />Посол</p>
  </article>
}

export default function MexicoMeeting({ language }: { language: Language }) {
  const copy = meetingCopy[language]
  const [view, setView] = useState<View | null>(null)
  const [zoomed, setZoomed] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const opened = view !== null

  useEffect(() => {
    if (!opened) return
    const element = dialog.current!
    const trigger = opener.current
    element.showModal()
    document.body.classList.add('dialog-open')
    return () => {
      element.close()
      if (!document.querySelector('dialog[open]')) document.body.classList.remove('dialog-open')
      if (trigger?.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [opened])

  useEffect(() => {
    const area = viewport.current
    if (!area) return
    if (zoomed && view === 'photo') {
      area.scrollLeft = (area.scrollWidth - area.clientWidth) / 2
      area.scrollTop = area.scrollHeight * .42 - area.clientHeight / 2
    } else {
      area.scrollTo(0, 0)
    }
  }, [view, zoomed])

  function show(next: View, trigger?: HTMLButtonElement) {
    if (trigger) opener.current = trigger
    setZoomed(false)
    setView(next)
  }

  return <article id="country-project" className="mexico-meeting" aria-labelledby="mexico-meeting-title">
    <header className="meeting-intro">
      <h3 className="section-title" id="mexico-meeting-title">{copy.title}</h3>
      <p className="meeting-summary">{copy.intro}</p>
    </header>
    <div className="meeting-media">
      <figure>
        <button type="button" className="meeting-photo" aria-label={copy.openPhoto} aria-haspopup="dialog" onClick={e => show('photo', e.currentTarget)}>
          <img src={meetingPhoto} alt={copy.photoAlt} width="1080" height="1440" loading="lazy" decoding="async" />
          <span className="meeting-expand"><Maximize2 size={17} aria-hidden="true" /></span>
        </button>
        <figcaption>{copy.caption}</figcaption>
      </figure>
      <aside className="meeting-letter-card" aria-label={copy.letterTitle}>
        <button type="button" className="meeting-paper" aria-label={copy.openScan} aria-haspopup="dialog" onClick={e => show('original', e.currentTarget)}>
          <img src={letterPreview} alt="" width="400" height="565" loading="lazy" decoding="async" />
          <span className="meeting-expand"><Maximize2 size={17} aria-hidden="true" /></span>
        </button>
        <div className="meeting-quote">
          <blockquote>{copy.quote}</blockquote>
          <p><strong>{copy.ambassador}</strong><br />{copy.role}</p>
          <p className="meeting-date">{copy.letterDate}</p>
        </div>
        <button type="button" className="meeting-read" aria-haspopup="dialog" onClick={e => show('translation', e.currentTarget)}>
          {copy.read}<ArrowUpRight size={19} aria-hidden="true" />
        </button>
      </aside>
    </div>
    <dialog ref={dialog} className="meeting-dialog" aria-labelledby="meeting-dialog-title"
      onClose={e => { if (!e.currentTarget.open) setView(null) }}
      onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
      {view && <>
        <header className="meeting-dialog-head">
          <h4 id="meeting-dialog-title">{view === 'photo' ? copy.photoTitle : copy.letterTitle}</h4>
          {view === 'photo' && <button type="button" className="meeting-zoom" aria-pressed={zoomed} onClick={() => setZoomed(!zoomed)}>
            {zoomed ? copy.fullFrame : '1:1'}
          </button>}
          <button type="button" className="icon-button" autoFocus aria-label={content[language].close} onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true" /></button>
        </header>
        {view !== 'photo' && <div className="meeting-controls">
          <div className="meeting-versions" role="group" aria-label={copy.versions}>
            <button type="button" aria-pressed={view === 'original'} onClick={() => show('original')}>{copy.original}</button>
            <button type="button" aria-pressed={view === 'translation'} onClick={() => show('translation')}>{copy.translation}</button>
          </div>
          {view === 'original' && <button type="button" aria-pressed={zoomed} onClick={() => setZoomed(!zoomed)}>
            {zoomed ? copy.fit : copy.zoom}
          </button>}
        </div>}
        <div ref={viewport} className="meeting-viewport" data-view={view} data-zoomed={zoomed}>
          {view === 'translation' && <RussianLetter />}
          {view === 'original' && <img src={letterScan} alt={copy.letterTitle + ' · RUS-01874/26'} width="1097" height="1550" />}
          {view === 'photo' && <img src={fullPhoto} alt={copy.photoAlt} width="4284" height="5712" />}
        </div>
      </>}
    </dialog>
  </article>
}
