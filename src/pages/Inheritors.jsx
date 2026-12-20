import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageHead from '../components/PageHead.jsx'
import PersonCard from '../components/PersonCard.jsx'
import PersonImage from '../components/PersonImage.jsx'
import SlidePanel from '../components/SlidePanel.jsx'
import WorkViewer from '../components/WorkViewer.jsx'
import { groups, people } from '../data/inheritors.js'
import { relics } from '../data/relics.js'
import { sourceLabels } from '../data/sources.js'
import { findWorkObject } from '../data/workObjects.js'
import { pick, useLang } from '../i18n/LangContext.jsx'
import { asset } from '../utils/asset.js'
import { useReducedMotion } from '../utils/useReducedMotion.js'
import { workItems } from '../utils/works.js'

const totalPeople = String(people.length).padStart(2, '0')
const totalGroups = String(groups.length).padStart(2, '0')
const groupById = Object.fromEntries(groups.map((g) => [g.id, g]))
const peopleByGroup = Object.fromEntries(groups.map((g) => [g.id, people.filter((p) => p.groupId === g.id)]))
const indexById = Object.fromEntries(people.map((p, i) => [p.id, i]))

// 项目与批次（含国家级名录序号，如有）
function programmeLine(group, person, lang, t) {
  const base = `${group.projectCode} ${pick(group.projectName, lang)} · ${pick(group.batch, lang)}`
  if (!person.listing) return base
  return lang === 'zh'
    ? `${base}（${t('inheritors.field.listing')} ${person.listing}）`
    : `${base} (${t('inheritors.field.listing')} ${person.listing})`
}

// 详情首句（附录 A.3 写法要求）：
// 「×××，×××代表性传承人（国家级/省级），项目：……」
function introLine(person, group, lang, t) {
  const name = pick(person.name, lang)
  const project = pick(group.projectName, lang)
  const level = pick(person.level, lang)
  if (lang === 'zh') {
    return `${name}，${project}代表性传承人（${level}），${t('inheritors.intro.programme')}：${programmeLine(group, person, lang, t)}。`
  }
  const batchRaw = pick(group.batch, lang)
  const batch = batchRaw.charAt(0).toLowerCase() + batchRaw.slice(1)
  const base = `${group.projectCode} ${project}, ${batch}`
  const listing = person.listing ? ` (${t('inheritors.field.listing')} ${person.listing})` : ''
  return `${name}, ${level.toLowerCase()}-level representative inheritor of ${project} · ${t('inheritors.intro.programme')}: ${base}${listing}.`
}

// 传承人详情（step-5）：人物照片（无照片时为示意形象）+ 首句 + 字段（生年 / 级别 / 项目与批次 / 单位 / 技艺特点 / 代表作品 / 口述摘录）+ 来源
function PersonDetail({ person }) {
  const { t, lang } = useLang()
  const group = groupById[person.groupId]
  const index = indexById[person.id]
  const name = pick(person.name, lang)
  const isNational = person.level?.zh === '国家级'
  const levelValue =
    !isNational && person.province ? pick(person.province, lang) : pick(person.level, lang)
  const quote = pick(person.quote, lang).trim()
  const works = workItems(person.works, lang)
  const zhWorks = workItems(person.works, 'zh')
  // 可点开看实物的代表作（workObjects.js 按中文条目原文索引；中英条目数一致由 check:data 保证）
  const objectCount = zhWorks.filter((z) => findWorkObject(person.id, z)).length
  const [viewWork, setViewWork] = useState(null)
  // 各作品卡按钮，关闭实物查看层时把焦点还回触发它的那一张卡
  const chipRefs = useRef(new Map())
  const photoNote = person.photo?.src
    ? `${pick(person.photo.credit, lang)} · ${t('inheritors.photoUse')}`
    : t('inheritors.portraitNote')

  return (
    <article className="person-detail">
      <header className="person-detail__head">
        <figure className="person-detail__portrait">
          <PersonImage person={person} index={index} name={name} />
          <figcaption>{photoNote}</figcaption>
        </figure>
        <div className="person-detail__id">
          <p className="person-detail__kicker">
            {t('inheritors.kicker')} · {String(index + 1).padStart(2, '0')} / {totalPeople}
          </p>
          <h2 id="slide-panel-title" className="person-detail__name">
            {name}
          </h2>
          <p className="person-detail__group">
            {group.projectCode} · {pick(group.projectName, lang)}
          </p>
          <p className="person-detail__badge">
            <span className={`level-badge level-badge--${isNational ? 'national' : 'provincial'}`}>
              {levelValue}
            </span>
          </p>
        </div>
      </header>

      <p className="person-detail__intro">{introLine(person, group, lang, t)}</p>

      <dl className="detail-list">
        <div className="detail-list__row">
          <dt>{t('inheritors.field.birth')}</dt>
          <dd>{pick(person.birth, lang)}</dd>
        </div>
        <div className="detail-list__row">
          <dt>{t('inheritors.field.level')}</dt>
          <dd>{levelValue}</dd>
        </div>
        <div className="detail-list__row">
          <dt>{t('inheritors.field.programme')}</dt>
          <dd>{programmeLine(group, person, lang, t)}</dd>
        </div>
        <div className="detail-list__row">
          <dt>{t('inheritors.field.org')}</dt>
          <dd>{pick(person.org, lang)}</dd>
        </div>
        <div className="detail-list__row">
          <dt>{t('inheritors.field.craft')}</dt>
          <dd>{pick(person.craft, lang)}</dd>
        </div>
        <div className="detail-list__row">
          <dt>{t('inheritors.field.works')}</dt>
          <dd>
            {works.length ? (
              <>
                {objectCount ? <p className="person-works__hint">{t('inheritors.worksHint')}</p> : null}
                <ul className="person-detail__works">
                  {works.map((work, i) => {
                    const obj = findWorkObject(person.id, zhWorks[i] || '')
                    if (!obj) {
                      return (
                        <li key={i} className="person-detail__work-plain">
                          {work}
                        </li>
                      )
                    }
                    const relic = obj.relicId ? relics.find((r) => r.id === obj.relicId) : null
                    const thumb = relic ? relic.image : obj.photo?.src
                    return (
                      <li key={i} className="work-item">
                        <button
                          type="button"
                          className="work-chip"
                          ref={(el) => {
                            if (el) chipRefs.current.set(i, el)
                            else chipRefs.current.delete(i)
                          }}
                          onClick={() => setViewWork(i)}
                          aria-label={`${t('inheritors.workOpen')}：${work}`}
                        >
                          <span className="work-chip__thumb" aria-hidden="true">
                            {thumb ? (
                              <img src={asset(thumb)} alt="" loading="lazy" decoding="async" />
                            ) : null}
                          </span>
                          <span className="work-chip__text">
                            <span className="work-chip__title">{work}</span>
                            <span className="work-chip__meta">{pick(obj.form, lang)}</span>
                          </span>
                          <span className="work-chip__go">
                            {t('inheritors.workOpen')} <i aria-hidden="true">→</i>
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </>
            ) : (
              t('inheritors.worksNone')
            )}
          </dd>
        </div>
        {quote ? (
          <div className="detail-list__row">
            <dt>{t('inheritors.field.quote')}</dt>
            <dd className="person-detail__quote">“{quote}”</dd>
          </div>
        ) : null}
      </dl>

      <footer className="detail-source">
        <p className="detail-source__label">{t('inheritors.field.source')}</p>
        <ul className="detail-source__list">
          {sourceLabels(person.source, lang).map((label, i) => (
            <li key={i}>{label}</li>
          ))}
        </ul>
      </footer>

      {viewWork !== null ? (
        <WorkViewer
          key={viewWork}
          person={person}
          group={group}
          works={works}
          zhWorks={zhWorks}
          index={viewWork}
          onChange={setViewWork}
          onClose={() => setViewWork(null)}
          returnFocus={() => chipRefs.current.get(viewWork) || null}
        />
      ) : null}
    </article>
  )
}

// 守艺之人（step-5）：顶部 7 组跳转导航 + 7 个项目分组档案 + 14 位人物卡 + 人物详情弹层
// 当前人物记在 URL 查询参数 ?open=<id> 里：可分享、可直接打开，关闭后回到列表
export default function Inheritors() {
  const { t, lang } = useLang()
  const reduced = useReducedMotion()
  const [params, setParams] = useSearchParams()
  const [shown, setShown] = useState(reduced)
  const [current, setCurrent] = useState(groups[0].id)
  const listRef = useRef(null)

  const openId = params.get('open')
  const activeIndex = people.findIndex((p) => p.id === openId)
  const active = activeIndex >= 0 ? people[activeIndex] : null

  // 卡片进入视口后依次浮现（480 ms，--ease-soft）
  useEffect(() => {
    if (shown) return undefined
    const el = listRef.current
    if (!el) return undefined
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return undefined
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true)
          io.disconnect()
        }
      },
      { threshold: 0.04, rootMargin: '0px 0px -4% 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [shown])

  // 顶部导航：随滚动高亮当前组
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined
    const els = groups.map((g) => document.getElementById(`group-${g.id}`)).filter(Boolean)
    if (!els.length) return undefined
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setCurrent(visible[0].target.id.replace(/^group-/, ''))
      },
      { rootMargin: '-22% 0px -58% 0px', threshold: 0 }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const jumpTo = (id) => {
    const el = document.getElementById(`group-${id}`)
    if (!el) return
    setCurrent(id)
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }

  const openPerson = useCallback((id) => setParams({ open: id }, { replace: true }), [setParams])
  const closePerson = useCallback(() => setParams({}, { replace: true }), [setParams])

  return (
    <section className="inheritors" aria-labelledby="inheritors-title">
      <PageHead
        titleId="inheritors-title"
        kicker="inheritors.kicker"
        title="inheritors.title"
        lead="inheritors.lead"
      />

      <nav className="group-nav" aria-label={t('inheritors.navAria')}>
        {groups.map((g, i) => (
          <button
            key={g.id}
            type="button"
            className={`group-nav__item${current === g.id ? ' is-current' : ''}`}
            onClick={() => jumpTo(g.id)}
            aria-current={current === g.id ? 'location' : undefined}
            aria-label={pick(g.projectName, lang)}
          >
            <span className="group-nav__idx">{String(i + 1).padStart(2, '0')}</span>
            <span className="group-nav__label">{pick(g.region, lang)}</span>
          </button>
        ))}
      </nav>

      <p className="page-hint">{t('inheritors.hint')}</p>

      <div ref={listRef} className={`group-list${shown ? ' is-shown' : ''}`}>
        {groups.map((g, gi) => {
          const members = peopleByGroup[g.id]
          return (
            <section
              key={g.id}
              id={`group-${g.id}`}
              className="group-block"
              aria-labelledby={`group-title-${g.id}`}
            >
              <header className="group-head">
                <p className="group-head__kicker">
                  <span className="group-head__no">
                    {String(gi + 1).padStart(2, '0')} / {totalGroups}
                  </span>
                  <span className="group-head__code">{g.projectCode}</span>
                </p>
                <h2 id={`group-title-${g.id}`} className="group-head__title">
                  {pick(g.projectName, lang)}
                </h2>
                <p className="group-head__meta">
                  <span className="chip">{pick(g.region, lang)}</span>
                  <span className="chip">{pick(g.batch, lang)}</span>
                  <span className="group-head__count">
                    {members.length} {t('inheritors.groupCount')}
                  </span>
                </p>
              </header>

              <ul className="people-grid" aria-label={pick(g.projectName, lang)}>
                {members.map((p) => (
                  <li key={p.id} className="people-grid__item">
                    <PersonCard person={p} index={indexById[p.id]} onOpen={() => openPerson(p.id)} />
                  </li>
                ))}
              </ul>

              <p className="group-note">
                <span className="group-note__label">{t('inheritors.groupNoteLabel')}</span>
                <span>{pick(g.note, lang)}</span>
              </p>
            </section>
          )
        })}
      </div>

      <SlidePanel open={!!active} onClose={closePerson} titleId="slide-panel-title" closeLabel={t('panel.close')}>
        {active ? <PersonDetail key={active.id} person={active} /> : null}
      </SlidePanel>
    </section>
  )
}
