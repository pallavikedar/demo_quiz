'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Check, Play, Lock, X, Trophy } from 'lucide-react'

interface CourseDetailProps {
  courseId: string
  isWatched: boolean
  onMarkWatched: () => void
  onStartQuiz: () => void
}

const courseData: Record<string, any> = {
  'safety-induction': {
    name: 'Safety Induction',
    description: 'Learn essential safety protocols and procedures in the workplace',
    instructor: 'Sarah Johnson',
    duration: '45 min',
    modules: ['Welcome & Overview', 'Safety Protocols', 'Emergency Procedures', 'Quiz'],
    content: 'This comprehensive course covers all essential workplace safety protocols...'
  },
  'loading-unloading': {
    name: 'Loading & Unloading',
    description: 'Master safe loading and unloading techniques',
    instructor: 'Mike Chen',
    duration: '60 min',
    modules: ['Basics', 'Heavy Equipment', 'Best Practices', 'Safety Checks', 'Quiz'],
    content: 'Learn the fundamentals of safe loading and unloading operations...'
  },
  'ppe': {
    name: 'Personal Protective Equipment',
    description: 'Complete guide to using PPE correctly',
    instructor: 'Emily Davis',
    duration: '30 min',
    modules: ['Introduction', 'Types of PPE', 'Proper Usage', 'Quiz'],
    content: 'Understand the importance and correct usage of personal protective equipment...'
  },
  'fire-safety': {
    name: 'Fire Safety',
    description: 'Fire prevention and emergency response',
    instructor: 'Robert Wilson',
    duration: '35 min',
    modules: ['Fire Prevention', 'Response Procedures', 'Emergency Exits', 'Quiz'],
    content: 'Learn critical fire safety procedures and prevention techniques...'
  }
}

// Time (in seconds) at which each module becomes active
// Module 0 = 0s, Module 1 = 20s, Module 2 = 150s (2:30)
const MODULE_TIMESTAMPS = [0, 20, 150]

export default function CourseDetail({
  courseId,
  isWatched,
  onMarkWatched,
  onStartQuiz
}: CourseDetailProps) {
  const course = courseData[courseId] || courseData['safety-induction']
  const contentModules: string[] = course.modules.filter((m: string) => m !== 'Quiz')

  const videoRef = useRef<HTMLVideoElement>(null)
  const [videoPlaying, setVideoPlaying] = useState(false)
  const [currentModuleIdx, setCurrentModuleIdx] = useState(0)
  const [completedModules, setCompletedModules] = useState<number[]>([])
  const [showPopup, setShowPopup] = useState(false)
  const [watched, setWatched] = useState(isWatched)

  // ─── Time-based module progression ───────────────────────────────────────
  const handleTimeUpdate = () => {
    const video = videoRef.current
    if (!video) return
    const t = video.currentTime

    let newIdx = 0
    for (let i = MODULE_TIMESTAMPS.length - 1; i >= 0; i--) {
      if (t >= MODULE_TIMESTAMPS[i]) { newIdx = i; break }
    }

    if (newIdx !== currentModuleIdx) {
      // Mark all previous modules as completed
      setCompletedModules(Array.from({ length: newIdx }, (_, i) => i))
      setCurrentModuleIdx(newIdx)
    }
  }

  // ─── Video ended ──────────────────────────────────────────────────────────
  const handleVideoEnd = () => {
    setVideoPlaying(false)
    setWatched(true)
    setCompletedModules(contentModules.map((_, i) => i))
    setCurrentModuleIdx(-1) // none active; all done
    onMarkWatched()
    // Show popup after short delay
    setTimeout(() => setShowPopup(true), 600)
  }

  // ─── Play button overlay ──────────────────────────────────────────────────
  const handlePlayClick = () => {
    setVideoPlaying(true)
    videoRef.current?.play()
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────
  const getModuleState = (idx: number) => {
    if (watched) return 'completed'
    if (completedModules.includes(idx)) return 'completed'
    if (idx === currentModuleIdx) return 'active'
    return 'idle'
  }

  const progressPct = watched
    ? 100
    : Math.round((completedModules.length / contentModules.length) * 66)

  return (
    <div className="p-8">

      {/* Back */}
      <button className="flex items-center gap-2 text-accent hover:text-accent/80 mb-6">
        <ArrowLeft className="w-4 h-4" />
        Back to Courses
      </button>

      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-foreground mb-2">{course.name}</h1>
        <p className="text-muted-foreground mb-4">{course.description}</p>
        <div className="flex gap-6 text-sm">
          <div>
            <span className="text-muted-foreground">Instructor: </span>
            <span className="text-foreground font-medium">{course.instructor}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Duration: </span>
            <span className="text-foreground font-medium">{course.duration}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* ── Main Content ────────────────────────────────────────────────── */}
        <div className="lg:col-span-2">

          {/* Video Player */}
          <div className="bg-card border border-border rounded-lg overflow-hidden mb-8">
            <div className="aspect-video bg-background flex items-center justify-center relative">

              {/* Overlay play button (shown before first play) */}
              {!videoPlaying && (
                <div
                  className="absolute inset-0 z-10 bg-black/40 hover:bg-black/30 transition-colors flex items-center justify-center cursor-pointer"
                  onClick={handlePlayClick}
                >
                  <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center shadow-lg">
                    <Play className="w-8 h-8 text-accent-foreground ml-1" fill="currentColor" />
                  </div>

                  {/* Current module label */}
                  <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm text-white text-sm font-medium px-3 py-1 rounded-md">
                    {watched ? 'Completed' : contentModules[currentModuleIdx] ?? contentModules[0]}
                  </div>
                </div>
              )}

              {/* Live module label while playing */}
              {videoPlaying && !watched && (
                <div className="absolute bottom-4 left-4 z-10 bg-black/60 backdrop-blur-sm text-white text-sm font-medium px-3 py-1 rounded-md pointer-events-none">
                  {contentModules[currentModuleIdx] ?? ''}
                </div>
              )}

              <video
                ref={videoRef}
                className="w-full h-full"
                controls={videoPlaying}
                onTimeUpdate={handleTimeUpdate}
                onEnded={handleVideoEnd}
                onPlay={() => setVideoPlaying(true)}
                onPause={() => setVideoPlaying(false)}
              >
                <source src="./video.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>

          {/* Course Overview */}
          <div className="bg-card border border-border rounded-lg p-6 mb-8">
            <h2 className="text-xl font-bold text-foreground mb-4">Course Overview</h2>
            <p className="text-muted-foreground mb-6">{course.content}</p>
            <div className="space-y-2">
              <h3 className="font-semibold text-foreground mb-3">Key Topics Covered:</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>Comprehensive safety guidelines and best practices</li>
                <li>Real-world scenarios and case studies</li>
                <li>Emergency procedures and response protocols</li>
                <li>Compliance and regulatory requirements</li>
              </ul>
            </div>
          </div>

          {/* Completion Banner */}
          {watched && (
            <div className="bg-accent/10 border border-accent rounded-lg p-6 flex items-center gap-3">
              <Check className="w-6 h-6 text-accent" />
              <div>
                <p className="font-semibold text-foreground">Video Completed!</p>
                <p className="text-sm text-muted-foreground">You can now proceed to the quiz assessment</p>
              </div>
            </div>
          )}
        </div>

        {/* ── Sidebar ─────────────────────────────────────────────────────── */}
        <div className="lg:col-span-1">

          {/* Course Modules */}
          <div className="bg-card border border-border rounded-lg p-6 mb-8">
            <h3 className="font-bold text-foreground mb-4">Course Modules</h3>
            <div className="space-y-2">
              {course.modules.map((module: string, idx: number) => {
                const isQuiz = module === 'Quiz'
                const contentIdx = isQuiz ? -1 : idx
                const state = isQuiz
                  ? (watched ? 'active' : 'locked')
                  : getModuleState(contentIdx)

                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg flex items-center gap-3 transition-colors border ${
                      state === 'active'
                        ? 'border-accent bg-accent/5'
                        : state === 'completed'
                        ? 'border-green-500/40 bg-green-500/5'
                        : 'border-border bg-background'
                    }`}
                  >
                    {/* Badge */}
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                        state === 'completed'
                          ? 'bg-green-500 text-white'
                          : state === 'active'
                          ? 'bg-accent text-accent-foreground'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {state === 'completed' ? (
                        <Check className="w-3 h-3" />
                      ) : isQuiz ? (
                        <Lock className="w-3 h-3" />
                      ) : (
                        idx + 1
                      )}
                    </div>

                    <span
                      className={`text-sm font-medium ${
                        state === 'active'
                          ? 'text-accent'
                          : state === 'completed'
                          ? 'text-green-500'
                          : 'text-foreground'
                      }`}
                    >
                      {module}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Assessment Card */}
          <div className="bg-accent/10 border border-accent rounded-lg p-6">
            <h3 className="font-bold text-foreground mb-3">Assessment</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {watched
                ? 'You have completed the video. Take the quiz to test your knowledge.'
                : 'Watch the video to unlock the quiz assessment.'}
            </p>
            <Button
              onClick={() => watched ? setShowPopup(true) : undefined}
              disabled={!watched}
              className={`w-full ${!watched ? 'opacity-50 cursor-not-allowed' : 'bg-accent hover:bg-accent/90'}`}
            >
              {watched ? 'Take Quiz' : 'Video Required'}
            </Button>
          </div>

          {/* Course Info */}
          <div className="bg-card border border-border rounded-lg p-6 mt-8">
            <h3 className="font-bold text-foreground mb-4">Course Info</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground mb-1">Status</p>
                <p className="text-foreground font-medium">
                  {watched ? 'Completed' : videoPlaying ? 'In Progress' : 'Not Started'}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">Current Module</p>
                <p className="text-foreground font-medium">
                  {watched
                    ? 'All modules done'
                    : contentModules[currentModuleIdx] ?? contentModules[0]}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">Progress</p>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-accent h-2 rounded-full transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Assessment Popup ──────────────────────────────────────────────── */}
      {showPopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) setShowPopup(false) }}
        >
          <div className="bg-card border border-border rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl animate-in zoom-in-95 duration-300">

            {/* Close */}
            <button
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
              onClick={() => setShowPopup(false)}
            >
              <X className="w-5 h-5" />
            </button>

            {/* Icon */}
            <div className="flex justify-center mb-5">
              <div className="w-20 h-20 rounded-full bg-accent/15 border border-accent/30 flex items-center justify-center">
                <Trophy className="w-10 h-10 text-accent" />
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground text-center mb-2">
              Course Complete! 🎉
            </h2>
            <p className="text-muted-foreground text-center text-sm mb-6 leading-relaxed">
              You've finished watching <span className="text-foreground font-medium">{course.name}</span>.
              You're now ready to test your knowledge with the assessment quiz.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-background border border-border rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-accent">{contentModules.length}</p>
                <p className="text-xs text-muted-foreground mt-1">Modules Watched</p>
              </div>
              <div className="bg-background border border-border rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-accent">{course.duration}</p>
                <p className="text-xs text-muted-foreground mt-1">Course Duration</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowPopup(false)}
              >
                Later
              </Button>
              <Button
                className="flex-1 bg-accent hover:bg-accent/90"
                onClick={() => { setShowPopup(false); onStartQuiz() }}
              >
                Start Quiz Now →
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}