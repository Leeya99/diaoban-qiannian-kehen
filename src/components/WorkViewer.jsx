import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { relics } from '../data/relics.js'
import { findWorkObject } from '../data/workObjects.js'
import { pick, useLang } from '../i18n/LangContext.jsx'
import { asset } from '../utils/asset.js'

const FOCUSABLE = 'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'

// 代表作「实物」查看层（v2.12）：叠在人物侧滑面板之上，点开代表作品即见真实照片
//   - 版上乾坤已有同类实物照片（relicId）→ 文物图版（可切换多图）+ 「实物参照」+ 去版上乾坤看全貌
//   - 其余作品 → workPhotos.js 中的真实照片（已标注来源与「配图内容」；参照件如实注明非本人作品）
// 可用按钮或 ←/→ 在本人可看的代表作之间翻看；Esc 只关实物层（捕获阶段拦截，不连带关闭人物面板）
export default function WorkViewer({ person, group, works, zhWorks, index, onChange, onClose, returnFocus }) {
  const { t, lang } = useLang()
  const rootRef = useRef(null)
  const closeRef = useRef(null)
  const restoreRef = useRef(null)
  const [imgIdx, setImgIdx] = useState(0)
  const [failedSrc, setFailedSrc] = useState(null)

  const entries = useMemo(
    () =>
      zhWorks
        .map((z, i) => ({ obj: findWorkObject(person.id, z), i }))
        .filter((e) => e.obj),
    [zhWorks, person.id]
  )
  const pos = Math.max(0, entries.findIndex((e) => e.i === index))
  const entry = entries[pos]
  const obj = entry?.obj
  const relic = obj?.relicId ? relics.find((r) => r.id === obj.relicId) : null
  const photo = !relic && obj?.photo ? obj.photo : null
  const gallery = relic
    ? [{ src: relic.image, caption: null, credit: relic.imageCredit }, ...(relic.moreImages || [])]
    : photo
      ? [{ src: photo.src, caption: null, credit: photo.credit }]
      : []
  const current = gallery[imgIdx] || gallery[0]
  const failed = current && failedSrc === current.src
  const name = pick(person.name, lang)

  // 打开：焦点进关闭按钮；关闭：焦点回到触发它的作品卡
  // （查看层按 index 换 key 重挂载，所以不能沿用 document.activeElement——那会变成上一个查看层的关闭按钮）
  useEffect(() => {
    restoreRef.current =
      (typeof returnFocus === 'function' && returnFocus()) || document.activeElement
    const raf = requestAnimationFrame(() => closeRef.current?.focus())
    return () => {
      cancelAnimationFrame(raf)
      const el = restoreRef.current
      if (el && typeof el.focus === 'function' && el.isConnected) el.focus({ preventScroll: true })
    }
    // 只在挂载 / 卸载时执行
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 捕获阶段接管 Esc / Tab / ←→：拦住面板层的 Esc 与焦点陷阱
  useEffect(() => {
    const onKey = (e) => {
      const root = rootRef.current
      if (!root) return
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        onClose()
        return
      }
      if (e.key === 'Tab') {
        e.stopPropagation()
        const nodes = Array.from(root.querySelectorAll(FOCUSABLE)).filter((n) => n.getClientRects().length > 0)
        if (!nodes.length) {
          e.preventDefault()
          return
        }
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        const active = document.activeElement
        if (e.shiftKey) {
          if (active === first || !root.contains(active)) {
            e.preventDefault()
            last.focus()
          }
        } else if (active === last || !root.contains(active)) {
          e.preventDefault()
          first.focus()
        }
        return
      }
      if (e.key === 'ArrowLeft' && pos > 0) {
        e.preventDefault()
        onChange(entries[pos - 1].i)
      } else if (e.key === 'ArrowRight' && pos < entries.length - 1) {
        e.preventDefault()
        onChange(entries[pos + 1].i)
      }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [entries, pos, onChange, onClose])

  if (!obj || !entry) return null

  const fullWork = works[entry.i] || ''
  const goPrev = () => pos > 0 && onChange(entries[pos - 1].i)
  const goNext = () => pos < entries.length - 1 && onChange(entries[pos + 1].i)

  return createPortal(
    <div className="work-viewer" role="dialog" aria-modal="true" aria-labelledby="work-viewer-title" ref={rootRef}>
      <div className="work-viewer__scrim" aria-hidden="true" onClick={onClose} />
      <article className="work-viewer__sheet">
        <header className="work-viewer__head">
          <p className="work-viewer__kicker">
            {t('work.kicker')} · {name} · {String(pos + 1).padStart(2, '0')} / {String(entries.length).padStart(2, '0')}
          </p>
          <button
            ref={closeRef}
            type="button"
            className="work-viewer__close"
            onClick={onClose}
            aria-label={t('work.close')}
          >
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true" focusable="false">
              <path d="M2.5 2.5 L13.5 13.5 M13.5 2.5 L2.5 13.5" />
            </svg>
          </button>
        </header>

        <div className="work-viewer__body">
          <figure className={`work-viewer__figure${relic || photo ? ' has-photo' : ''}`}>
            <div className="work-plate">
              {failed ? (
                <span className="work-plate__fallback">{t('relics.imgError')}</span>
              ) : (
                <img
                  key={current.src}
                  className="work-plate__img"
                  src={asset(current.src)}
                  alt={
                    relic
                      ? current.caption
                        ? `${pick(relic.name, lang)} · ${pick(current.caption, lang)}`
                        : pick(relic.name, lang)
                      : pick(obj.short, lang)
                  }
                  decoding="async"
                  onError={() => setFailedSrc(current.src)}
                />
              )}
            </div>

            <figcaption className="work-viewer__caption">
              {relic ? (
                <>
                  <span className="work-viewer__caption-tag">{t('work.relicRef')}</span>
                  <span>{pick(current.credit, lang)}</span>
                </>
              ) : photo ? (
                <>
                  <span className="work-viewer__caption-tag">
                    {photo.ref ? t('work.photoRefTag') : t('work.photoTag')}
                  </span>
                  <span>{pick(photo.credit, lang)}</span>
                </>
              ) : null}
            </figcaption>

            {gallery.length > 1 ? (
              <div className="work-viewer__thumbs" role="group" aria-label={t('relics.morePlates')}>
                {gallery.map((img, i) => (
                  <button
                    key={img.src}
                    type="button"
                    className={`relic-thumb${i === imgIdx ? ' is-active' : ''}`}
                    onClick={() => {
                      setImgIdx(i)
                      setFailedSrc(null)
                    }}
                    aria-pressed={i === imgIdx}
                    aria-label={img.caption ? pick(img.caption, lang) : pick(relic.name, lang)}
                  >
                    <img src={asset(img.src)} alt="" loading="lazy" decoding="async" />
                  </button>
                ))}
              </div>
            ) : null}

            {relic ? <p className="work-viewer__ref">{t('work.relicNote')}</p> : null}
            {photo?.ref ? <p className="work-viewer__ref">{t('work.photoRefNote')}</p> : null}
          </figure>

          <div className="work-viewer__info">
            <p className="work-viewer__tag">{t('work.by')} · {group.projectCode} {pick(group.projectName, lang)}</p>
            <h3 id="work-viewer-title" className="work-viewer__title">
              {pick(obj.short, lang)}
            </h3>

            <dl className="work-viewer__meta">
              <div className="work-viewer__row">
                <dt>{t('work.form')}</dt>
                <dd>{pick(obj.form, lang)}</dd>
              </div>
              <div className="work-viewer__row">
                <dt>{t('work.craft')}</dt>
                <dd>{pick(obj.craft, lang)}</dd>
              </div>
              <div className="work-viewer__row">
                <dt>{t('work.work')}</dt>
                <dd>{fullWork}</dd>
              </div>
              {photo ? (
                <div className="work-viewer__row">
                  <dt>{t('work.depict')}</dt>
                  <dd>{pick(photo.depict, lang)}</dd>
                </div>
              ) : null}
              {relic ? (
                <div className="work-viewer__row">
                  <dt>{t('work.relicHolder')}</dt>
                  <dd>{pick(relic.holder, lang)}</dd>
                </div>
              ) : null}
            </dl>

            <p className="work-viewer__note">{pick(obj.note, lang)}</p>

            {relic ? (
              <Link to={`/relics?open=${relic.id}`} className="link-chip work-viewer__link" onClick={onClose}>
                {t('work.toRelic')} <i aria-hidden="true">→</i>
              </Link>
            ) : null}
          </div>
        </div>

        <footer className="work-viewer__foot">
          <button type="button" className="work-viewer__nav" onClick={goPrev} disabled={pos === 0}>
            <i aria-hidden="true">←</i> {t('work.prev')}
          </button>
          <span className="work-viewer__dots" aria-hidden="true">
            {entries.map((e, i) => (
              <i key={e.i} className={i === pos ? 'is-on' : ''} />
            ))}
          </span>
          <button type="button" className="work-viewer__nav" onClick={goNext} disabled={pos === entries.length - 1}>
            {t('work.next')} <i aria-hidden="true">→</i>
          </button>
        </footer>
      </article>
    </div>,
    document.body
  )
}
