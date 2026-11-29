import { useState } from 'react'
import { ArrowRight, Check, Layers, ShieldCheck, Sparkles } from 'lucide-react'
import { GrowviaLogo } from '../components/layout/GrowviaLogo'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  EmptyState,
  ErrorState,
  EvidenceOriginBadge,
  LoadingState,
  Modal,
  ProgressBar,
  SkillStateBadge,
  SuccessBanner,
} from '../components/ui'
import { SKILL_STATES } from '../data/skillStates'

const COLOR_SWATCHES = [
  { name: 'Navy 900 (Brand / Sidebar)', hex: '#09152B', className: 'bg-navy-900 text-white' },
  { name: 'Navy 800 (Elevated Dark)', hex: '#0F2142', className: 'bg-navy-800 text-white' },
  { name: 'Teal 600 (Primary Accent)', hex: '#0D9488', className: 'bg-teal-600 text-white' },
  { name: 'Teal 50 (Subtle Tint)', hex: '#F0FDFA', className: 'bg-teal-50 text-teal-900 border border-teal-200' },
  { name: 'Canvas Slate 50', hex: '#F8FAFC', className: 'bg-slate-50 text-slate-900 border border-slate-200' },
  { name: 'Card White', hex: '#FFFFFF', className: 'bg-white text-slate-900 border border-slate-200' },
]

/**
 * Interactive Phase 1 showcase verifying Growvia's tokens, typography, and UI primitives.
 */
export function DesignSystemPage() {
  const [modalOpen, setModalOpen] = useState(false)
  const [activeStateView, setActiveStateView] = useState('success')
  const [simulatingLoad, setSimulatingLoad] = useState(false)

  const handleSimulateLoading = () => {
    setSimulatingLoad(true)
    window.setTimeout(() => setSimulatingLoad(false), 900)
  }

  return (
    <div className="space-y-8">
      {/* Phase 1 Hero Banner */}
      <Card className="bg-gradient-to-br from-navy-900 via-navy-800 to-navy-900 text-white border-navy-800 overflow-hidden">
        <CardContent className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <Badge variant="teal" className="bg-teal-500/15 text-teal-200 border-teal-400/30">
              Phase 1 Complete — Foundation & Design System
            </Badge>
            <GrowviaLogo theme="dark" showTagline />
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed pt-1">
              Deep navy, crisp white, and subtle teal SaaS foundation with modular UI primitives,
              responsive app shell, and canonical evidence-based skill states.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button variant="teal" icon={Sparkles} onClick={() => setModalOpen(true)}>
              Test Modal Dialog
            </Button>
            <Button
              variant="secondary"
              loading={simulatingLoad}
              onClick={handleSimulateLoading}
              className="bg-white/10 text-white border-white/20 hover:bg-white/15"
            >
              {simulatingLoad ? 'Testing...' : 'Test Loading Button'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Brand Palette & Typography */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Color Palette</CardTitle>
              <CardDescription>Deep navy authority paired with calm EdTech teal accents.</CardDescription>
            </div>
            <Layers className="h-5 w-5 text-teal-600 shrink-0" aria-hidden="true" />
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {COLOR_SWATCHES.map((swatch) => (
              <div
                key={swatch.name}
                className={`rounded-xl p-3.5 flex items-center justify-between ${swatch.className}`}
              >
                <span className="text-xs font-medium">{swatch.name}</span>
                <span className="text-xs font-mono opacity-85">{swatch.hex}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Evidence-Based Skill States</CardTitle>
              <CardDescription>
                Verified evidence is strictly separated from self-reported familiarity.
              </CardDescription>
            </div>
            <ShieldCheck className="h-5 w-5 text-teal-600 shrink-0" aria-hidden="true" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <SkillStateBadge state={SKILL_STATES.NOT_ASSESSED} />
              <SkillStateBadge state={SKILL_STATES.DEVELOPING} />
              <SkillStateBadge state={SKILL_STATES.PROFICIENT} />
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <EvidenceOriginBadge source="verified" />
              <EvidenceOriginBadge source="self_reported" />
            </div>
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <ProgressBar
                label="Verified Skill Readiness"
                sublabel="Deterministic score"
                value={68}
                variant="teal"
              />
              <ProgressBar
                label="Roadmap Milestone Progress"
                sublabel="4 of 10 tasks"
                value={40}
                variant="navy"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Interactive Controls & State Views */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card interactive>
          <CardHeader>
            <div>
              <CardTitle>Button System & Interactive Cards</CardTitle>
              <CardDescription>Consistent hover feedback, focus rings, and icon alignment.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2.5">
              <Button variant="primary" icon={ArrowRight}>
                Primary Navy
              </Button>
              <Button variant="teal" icon={Check}>
                Teal Action
              </Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger" size="sm">
                Danger
              </Button>
            </div>
          </CardContent>
          <CardFooter>
            <span className="text-xs text-slate-500">Hover this card to preview subtle elevation</span>
            <Badge variant="navy">v1.0 Tokens</Badge>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>System Feedback States</CardTitle>
              <CardDescription>Reusable loading, empty, error, and success views.</CardDescription>
            </div>
            <div className="flex gap-1.5">
              {['success', 'loading', 'empty', 'error'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setActiveStateView(mode)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize cursor-pointer transition-colors ${
                    activeStateView === mode
                      ? 'bg-navy-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            {activeStateView === 'success' && (
              <SuccessBanner
                title="Design system initialized"
                description="Reusable tokens, layout shell, and UI states are ready for Phase 2."
              />
            )}
            {activeStateView === 'loading' && (
              <LoadingState
                title="Calculating skill profile..."
                description="Aggregating assessment scores and verified project evidence."
              />
            )}
            {activeStateView === 'empty' && (
              <EmptyState
                title="No career goal selected yet"
                description="Choose a target career path in Phase 3 to unlock personalized gap analysis."
                actionLabel="Preview Modal"
                onAction={() => setModalOpen(true)}
              />
            )}
            {activeStateView === 'error' && (
              <ErrorState
                title="AI service unavailable"
                description="Falling back to deterministic Demo Mode recommendations."
                onRetry={() => setActiveStateView('success')}
              />
            )}
          </CardContent>
        </Card>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Growvia Design System Verified"
        description="Accessible modal component with Escape key and backdrop dismissal."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Close
            </Button>
            <Button variant="teal" onClick={() => setModalOpen(false)}>
              Looks Great
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 leading-relaxed">
          All Phase 1 primitives—typography, deep-navy/teal tokens, cards, progress bars, badges,
          and system feedback states—are wired and ready for Phase 2 (Landing Page & Student
          Dashboard).
        </p>
      </Modal>
    </div>
  )
}
