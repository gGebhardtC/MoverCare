import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  ChevronRight,
  MapPin,
  QrCode,
  Users,
  Zap,
} from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

/* ─────────────────────────────────────────────
   NAV — floating glass pill
───────────────────────────────────────────── */
function Nav() {
  const ref = useRef(null)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    gsap.fromTo(ref.current,
      { y: -80, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', delay: 0.2 }
    )
    const st = ScrollTrigger.create({
      start: 60,
      end: 99999,
      onEnter: () => setScrolled(true),
      onLeaveBack: () => setScrolled(false),
    })
    return () => st.kill()
  }, [])

  return (
    <nav ref={ref} className={`nav-pill${scrolled ? ' nav-pill--scrolled' : ''}`}>
      <div className="nav-pill__inner">
        <span className="nav-logo">Mover<em>Care</em></span>
        <div className="nav-links">
          <a href="#funcionalidades">Funcionalidades</a>
          <a href="#como-funciona">Como funciona</a>
          <a href="#depoimentos">Depoimentos</a>
        </div>
        <a href="#contato" className="btn btn--primary btn--sm">Solicitar demo</a>
      </div>
    </nav>
  )
}

/* ─────────────────────────────────────────────
   HERO — Editorial Split (seed result)
   text left / hospital image right
───────────────────────────────────────────── */
function Hero() {
  const sectionRef = useRef(null)
  const titleRef   = useRef(null)
  const subRef     = useRef(null)
  const ctaRef     = useRef(null)
  const imgRef     = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Word-by-word stagger reveal
      const words = titleRef.current.querySelectorAll('.word')
      gsap.fromTo(words,
        { y: 70, opacity: 0, rotateX: -25 },
        { y: 0, opacity: 1, rotateX: 0, duration: 0.75, stagger: 0.06, ease: 'power3.out', delay: 0.4 }
      )
      gsap.fromTo([subRef.current, ctaRef.current],
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.15, ease: 'power2.out', delay: 1.1 }
      )
      // Image: scale-in + subtle float
      gsap.fromTo(imgRef.current,
        { scale: 1.07, opacity: 0, x: 40 },
        { scale: 1, opacity: 1, x: 0, duration: 1.2, ease: 'power3.out', delay: 0.3 }
      )
      // Scroll parallax on hero image
      gsap.to(imgRef.current, {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  const headline = 'Transporte de pacientes. Coordenado em tempo real.'

  return (
    <section ref={sectionRef} className="hero">
      <div className="hero__left">
        <div className="hero__eyebrow">
          <span className="eyebrow-dot" />
          Gestão hospitalar inteligente
        </div>

        <h1 ref={titleRef} className="hero__title">
          {headline.split(' ').map((w, i) => (
            <span key={i} className="word">{w} </span>
          ))}
        </h1>

        <p ref={subRef} className="hero__sub">
          Unifique maqueiros, enfermagem e coordenação em uma plataforma visual.
          Menos chamadas. Menos erros. Mais segurança para o paciente.
        </p>

        <div ref={ctaRef} className="hero__cta">
          <a href="#contato" className="btn btn--white">
            Ver demonstração <ArrowRight size={17} />
          </a>
          <a href="#como-funciona" className="btn btn--ghost">
            Como funciona <ChevronRight size={17} />
          </a>
        </div>

      </div>

      <div className="hero__right">
        <div className="hero__img-wrap" ref={imgRef}>
          <img
            src="/fotos/hero.png"
            alt="Corredor hospitalar"
            className="hero__img"
          />
          <div className="hero__img-overlay" />
        </div>

        {/* Floating status card */}
        <div className="hero__float-card">
          <div className="hero__float-card__dot hero__float-card__dot--green" />
          <div>
            <strong>Chamado #312 concluído</strong>
            <span>Carlos S. · UTI Adulto para CC</span>
          </div>
          <CheckCircle2 size={18} style={{ color: '#10b981', flexShrink: 0 }} />
        </div>
        {/* Floating SLA alert */}
        <div className="hero__float-card hero__float-card--warn">
          <div className="hero__float-card__dot hero__float-card__dot--amber" />
          <div>
            <strong>Chamado #314 com risco de SLA</strong>
            <span>Aguardando maqueiro há 6 min</span>
          </div>
          <Bell size={18} style={{ color: '#f59e0b', flexShrink: 0 }} />
        </div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────
   STATS — animated counters
───────────────────────────────────────────── */
function Counter({ to, suffix = '', prefix = '', decimals = 0 }) {
  const ref = useRef(null)
  useEffect(() => {
    const obj = { v: 0 }
    ScrollTrigger.create({
      trigger: ref.current,
      start: 'top 85%',
      once: true,
      onEnter: () =>
        gsap.to(obj, {
          v: to,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate: () => {
            if (!ref.current) return
            const n = decimals > 0
              ? obj.v.toFixed(decimals)
              : Math.round(obj.v).toLocaleString('pt-BR')
            ref.current.textContent = prefix + n + suffix
          },
        }),
    })
  }, [to, suffix, prefix, decimals])
  return <span ref={ref}>{prefix}0{suffix}</span>
}

function Stats() {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current.querySelectorAll('.stat-item'),
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.12, ease: 'power3.out',
          scrollTrigger: { trigger: ref.current, start: 'top 80%' } }
      )
    }, ref)
    return () => ctx.revert()
  }, [])
  return (
    <section className="stats" ref={ref}>
      <div className="container">
        <div className="stats__grid">
          <div className="stat-item">
            <div className="stat-num"><Counter to={2400} suffix="+" /></div>
            <div className="stat-label">transportes monitorados por mês</div>
          </div>
          <div className="stats__rule" />
          <div className="stat-item">
            <div className="stat-num"><Counter to={99.8} suffix="%" decimals={1} /></div>
            <div className="stat-label">uptime garantido na plataforma</div>
          </div>
          <div className="stats__rule" />
          <div className="stat-item">
            <div className="stat-num"><Counter to={8} prefix="&lt; " suffix=" min" /></div>
            <div className="stat-label">tempo médio de aceite do chamado</div>
          </div>
          <div className="stats__rule" />
          <div className="stat-item">
            <div className="stat-num"><Counter to={3} suffix=" papéis" /></div>
            <div className="stat-label">unificados em uma só plataforma</div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────
   FEATURES BENTO — 3 cols × 2 rows, zero gaps
   grid-auto-flow: dense
   Card1(span-2) + Card2(span-1) = row 1 (3 cells)
   Card3(span-1) + Card4(span-1) + Card5(span-1) = row 2 (3 cells)
   Total: 6 cells, 6 spaces. No gaps.
───────────────────────────────────────────── */
function Features() {
  const gridRef = useRef(null)

  useEffect(() => {
    gsap.fromTo(
      gridRef.current.querySelectorAll('.bc'),
      { y: 55, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.72, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: gridRef.current, start: 'top 72%' },
      }
    )
  }, [])

  return (
    <section id="funcionalidades" className="features">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">
            Projetado para o fluxo{' '}
            <span
              className="inline-img-word"
              style={{ backgroundImage: 'url(https://picsum.photos/seed/nursingteam/300/120)' }}
            />
            {' '}real do hospital
          </h2>
          <p className="section-sub">Cada papel. Cada etapa. Cobertos em uma única interface.</p>
        </div>

        <div ref={gridRef} className="bento">
          {/* Card 1 — span-2 — Enfermagem */}
          <div className="bc bc--span2 bc--img"
            style={{ backgroundImage: 'url(https://picsum.photos/seed/nursestation/1000/480)' }}>
            <div className="bc__glaze" />
            <div className="bc__body">
              <span className="bc__icon"><Users size={22} /></span>
              <h3>Painel da Enfermagem</h3>
              <p>Crie chamados em menos de 60 segundos. Acompanhe cada transporte com timeline visual e status ao vivo.</p>
            </div>
          </div>

          {/* Card 2 — span-1 — Prioridade */}
          <div className="bc bc--accent">
            <div className="bc__body">
              <span className="bc__icon"><Zap size={22} /></span>
              <h3>Prioridade em destaque</h3>
              <p>NORMAL, URGENTE e CRÍTICO com cores e alertas automáticos para cada nível de risco.</p>
              <div className="priority-pills">
                <span className="ppill ppill--ok">NORMAL</span>
                <span className="ppill ppill--warn">URGENTE</span>
                <span className="ppill ppill--danger">CRÍTICO</span>
              </div>
            </div>
          </div>

          {/* Card 3 — span-1 — QR Code */}
          <div className="bc bc--img"
            style={{ backgroundImage: 'url(https://picsum.photos/seed/qrtechnology/600/400)' }}>
            <div className="bc__glaze" style={{ background: 'linear-gradient(135deg, rgba(6,182,212,0.18) 0%, rgba(8,13,26,0.9) 58%)' }} />
            <div className="bc__body">
              <span className="bc__icon"><QrCode size={22} /></span>
              <h3>QR Code nos setores</h3>
              <p>Maqueiro escaneia na origem e no destino. Checkpoint automático sem nenhuma digitação.</p>
            </div>
          </div>

          {/* Card 4 — span-1 — Mapa */}
          <div className="bc bc--img"
            style={{ backgroundImage: 'url(https://picsum.photos/seed/hospitalfloor/600/400)' }}>
            <div className="bc__glaze" style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(8,13,26,0.9) 58%)' }} />
            <div className="bc__body">
              <span className="bc__icon"><MapPin size={22} /></span>
              <h3>Mapa de setores</h3>
              <p>Visualize a carga de chamados por setor. Identifique gargalos antes que virem incidentes.</p>
            </div>
          </div>

          {/* Card 5 — span-1 — Coordenação */}
          <div className="bc bc--glass">
            <div className="bc__body">
              <span className="bc__icon"><BarChart3 size={22} /></span>
              <h3>Coordenação ao vivo</h3>
              <p>Reatribua chamados, monitore SLAs e receba alertas automáticos.</p>
              <div className="mini-dash">
                <div className="mini-dash__row">
                  <span className="md-badge md-badge--ok">DISPONÍVEL</span>
                  <span>Carlos S.</span>
                </div>
                <div className="mini-dash__row">
                  <span className="md-badge md-badge--info">EM TRÂNSITO</span>
                  <span>Rodrigo M.</span>
                </div>
                <div className="mini-dash__row">
                  <span className="md-badge md-badge--danger">ATRASADO</span>
                  <span>Chamado #247</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────
   HOW IT WORKS — Pinned left + Image Scale/Fade
───────────────────────────────────────────── */
const STEPS = [
  {
    num: '01', color: '#3b82f6',
    title: 'Enfermeira abre o chamado',
    desc: 'Do painel de enfermagem: seleciona origem, destino, tipo de transporte, prioridade e risco. Menos de 60 segundos do início ao envio.',
    img: 'https://picsum.photos/seed/nursingcall/900/540',
  },
  {
    num: '02', color: '#8b5cf6',
    title: 'Sistema designa o maqueiro',
    desc: 'A plataforma identifica automaticamente o maqueiro disponível mais próximo da origem, priorizando por setor e tempo de resposta histórico.',
    img: 'https://picsum.photos/seed/porterapp/900/540',
  },
  {
    num: '03', color: '#06b6d4',
    title: 'Maqueiro aceita e parte',
    desc: 'Notificação instantânea no app. Aceitando, o status muda para "A caminho". Atraso? O coordenador é alertado em segundos.',
    img: 'https://picsum.photos/seed/mobilehospital/900/540',
  },
  {
    num: '04', color: '#10b981',
    title: 'QR Code confirma cada etapa',
    desc: 'Leitura do QR no setor de origem e no setor de destino registra cada checkpoint automaticamente. Zero digitação manual.',
    img: 'https://picsum.photos/seed/qrscan/900/540',
  },
  {
    num: '05', color: '#f59e0b',
    title: 'Coordenador vê tudo',
    desc: 'Dashboard ao vivo com chamados ativos, status dos maqueiros, SLAs em risco e histórico completo para auditoria interna.',
    img: 'https://picsum.photos/seed/hospitaldesk/900/540',
  },
]

function HowItWorks() {
  const sectionRef = useRef(null)
  const leftRef    = useRef(null)
  const rightRef   = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Pin left panel
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: () => `+=${rightRef.current.scrollHeight - window.innerHeight * 0.55}`,
        pin: leftRef.current,
        pinSpacing: false,
      })

      // Image Scale & Fade for each step
      rightRef.current.querySelectorAll('.step').forEach(step => {
        const img = step.querySelector('.step__img')
        if (!img) return
        gsap.fromTo(img,
          { scale: 0.84, opacity: 0 },
          {
            scale: 1, opacity: 1, duration: 0.65, ease: 'power2.out',
            scrollTrigger: { trigger: step, start: 'top 68%', once: true },
          }
        )
        gsap.to(img, {
          scale: 0.93, opacity: 0.12,
          ease: 'none',
          scrollTrigger: {
            trigger: step, start: 'bottom 65%', end: 'bottom 20%', scrub: true,
          },
        })
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="como-funciona" ref={sectionRef} className="how">
      <div className="how__wrap">
        {/* LEFT — pinned */}
        <div ref={leftRef} className="how__left">
          <p className="eyebrow">Fluxo completo</p>
          <h2 className="how__title">Como o MoverCare funciona</h2>
          <p className="how__desc">
            Do chamado à conclusão. Cada etapa rastreada, cada ator notificado,
            cada SLA monitorado.
          </p>
          <div className="how__dots">
            {STEPS.map((s) => (
              <div key={s.num} className="how-dot" style={{ '--c': s.color }}>
                <span>{s.num}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT — scrolling steps */}
        <div ref={rightRef} className="how__right">
          {STEPS.map((s) => (
            <div key={s.num} className="step">
              <div className="step__img-wrap">
                <img
                  src={s.img}
                  alt={s.title}
                  className="step__img"
                  style={{ filter: 'brightness(0.88) contrast(1.08)' }}
                />
                <div className="step__img-tint"
                  style={{ background: `linear-gradient(135deg,${s.color}2a 0%,transparent 55%)` }} />
              </div>
              <div className="step__body">
                <span className="step__num" style={{ color: s.color }}>{s.num}</span>
                <h3 className="step__title">{s.title}</h3>
                <p className="step__desc">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────
   TESTIMONIALS — Feedback Carousel (static 3-col)
───────────────────────────────────────────── */
const TESTIMONIALS = [
  {
    quote: 'Antes perdíamos 20 minutos por turno só ligando para confirmar onde estava o maqueiro. Hoje o status aparece em tempo real.',
    name: 'Dra. Camila Torres',
    role: 'Coordenadora de Enfermagem',
    hospital: 'Hospital Regional Sul',
    img: 'https://picsum.photos/seed/nurse01face/200/200',
  },
  {
    quote: 'A reatribuição manual pelo painel do coordenador foi um divisor de águas. Chamado parado? Em dois cliques eu redesigno.',
    name: 'Fernando Luz',
    role: 'Coordenador Operacional',
    hospital: 'Instituto Cardíaco Central',
    img: 'https://picsum.photos/seed/coord02face/200/200',
  },
  {
    quote: 'Os alertas de SLA evitam que chamados críticos fiquem esquecidos. Nunca mais tivemos paciente esperando mais de 15 minutos.',
    name: 'Ana Paula Reis',
    role: 'Gerente de Operações',
    hospital: 'UPA Metropolitana Norte',
    img: 'https://picsum.photos/seed/mgr03face/200/200',
  },
]

function Testimonials() {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current.querySelectorAll('.tcard'),
        { y: 55, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.75, stagger: 0.14, ease: 'power3.out',
          scrollTrigger: { trigger: ref.current, start: 'top 72%' },
        }
      )
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section id="depoimentos" className="testimonials">
      <div className="container">
        <div className="section-header section-header--center">
          <h2 className="section-title">O que dizem os hospitais que já usam</h2>
          <p className="section-sub">Coordenadores, enfermeiras e gestores sobre a mudança no dia a dia.</p>
        </div>
        <div ref={ref} className="tcards">
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className="tcard">
              <p className="tcard__quote">"{t.quote}"</p>
              <div className="tcard__foot">
                <img src={t.img} alt={t.name} className="tcard__avatar" />
                <div className="tcard__meta">
                  <strong>{t.name}</strong>
                  <span>{t.role}</span>
                  <span className="tcard__hospital">{t.hospital}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────
   MARQUEE — infinite scroll via GSAP
───────────────────────────────────────────── */
const MARQUEE_ITEMS = [
  'Enfermagem', 'Maqueiros', 'UTI', 'Centro Cirúrgico', 'Pronto-Socorro',
  'Coordenação', 'SADT', 'Maternidade', 'Pediatria', 'Oncologia',
  'Cardiologia', 'CTI Neonatal', 'Gestão Hospitalar', 'Segurança do Paciente',
]

function Marquee() {
  const trackRef = useRef(null)
  useEffect(() => {
    const track = trackRef.current
    const width = track.scrollWidth / 2
    const tween = gsap.to(track, {
      x: -width, duration: 38, ease: 'none', repeat: -1,
    })
    return () => tween.kill()
  }, [])

  const doubled = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS]
  return (
    <section className="marquee-section">
      <p className="marquee-label">Cobrindo todas as especialidades</p>
      <div className="marquee-clip">
        <div ref={trackRef} className="marquee-track">
          {doubled.map((item, i) => (
            <span key={i} className="marquee-item">
              <span className="marquee-dot" />{item}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────
   CTA — scrubbing text reveal
───────────────────────────────────────────── */
function CTASection() {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current.querySelectorAll('.sw'),
        { opacity: 0.08 },
        {
          opacity: 1, stagger: 0.04, ease: 'none',
          scrollTrigger: {
            trigger: ref.current, start: 'top 72%', end: 'center 38%', scrub: 1,
          },
        }
      )
      gsap.fromTo(
        ref.current.querySelectorAll('.cta-section__actions'),
        { y: 28, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.7, ease: 'power2.out',
          scrollTrigger: { trigger: ref.current, start: 'center 70%', once: true },
        }
      )
    }, ref)
    return () => ctx.revert()
  }, [])

  const ctaText = 'Pronto para transformar o transporte do seu hospital?'
  return (
    <section id="contato" ref={ref} className="cta-section">
      <div className="cta-section__bg" />
      <div className="container cta-section__inner">
        <h2 className="cta-section__title">
          {ctaText.split(' ').map((w, i) => <span key={i} className="sw">{w} </span>)}
        </h2>
        <p className="cta-section__sub">
          Agende uma demonstração gratuita. Nossa equipe configura o sistema
          para o fluxo exato do seu hospital em até 48 horas.
        </p>
        <div className="cta-section__actions">
          <a href="mailto:contato@movercare.com.br" className="btn btn--white btn--lg">
            Falar com o time <ArrowRight size={20} />
          </a>
          <a href="#como-funciona" className="btn btn--ghost btn--lg">
            Explorar o sistema
          </a>
        </div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────
   FOOTER
───────────────────────────────────────────── */
function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <span className="nav-logo">Mover<em>Care</em></span>
            <p>Gestão inteligente de transporte hospitalar. Segurança, agilidade e rastreabilidade em cada chamado.</p>
          </div>
          <div className="footer__cols">
            <div className="footer__col">
              <strong>Produto</strong>
              <a href="#funcionalidades">Funcionalidades</a>
              <a href="#como-funciona">Como funciona</a>
              <a href="#depoimentos">Depoimentos</a>
            </div>
            <div className="footer__col">
              <strong>Sistema</strong>
              <a href="#">Painel Enfermagem</a>
              <a href="#">Painel Coordenador</a>
              <a href="#">App Maqueiro</a>
            </div>
            <div className="footer__col">
              <strong>Contato</strong>
              <a href="mailto:contato@movercare.com.br">contato@movercare.com.br</a>
              <a href="mailto:suporte@movercare.com.br">suporte@movercare.com.br</a>
            </div>
          </div>
        </div>
        <div className="footer__bottom">
          <span>© 2026 MoverCare. Todos os direitos reservados.</span>
          <span>Feito para hospitais brasileiros.</span>
        </div>
      </div>
    </footer>
  )
}

/* ─────────────────────────────────────────────
   APP ROOT
───────────────────────────────────────────── */
export default function App() {
  return (
    <main style={{ overflowX: 'hidden', width: '100%', maxWidth: '100%' }}>
      <Nav />
      <Hero />
      <Stats />
      <Features />
      <HowItWorks />
      <Testimonials />
      <Marquee />
      <CTASection />
      <Footer />
    </main>
  )
}
