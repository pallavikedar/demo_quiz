'use client'

import { useState } from 'react'
import Sidebar from '@/components/lms/sidebar'
import Dashboard from '@/components/lms/dashboard'
import MyCourses from '@/components/lms/my-courses'
import CourseDetail from '@/components/lms/course-detail'
import Quiz from '@/components/lms/quiz'
import Results from '@/components/lms/results'
import Settings from '@/components/lms/settings'

export default function Home() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null)
  const [courseProgress, setCourseProgress] = useState<Record<string, {watched: boolean}>>({})
  const [quizResults, setQuizResults] = useState<Record<string, number>>({})

  const handleCourseSelect = (courseId: string) => {
    setSelectedCourse(courseId)
    setCurrentPage('course-detail')
  }

  const handleMarkWatched = (courseId: string) => {
    setCourseProgress(prev => ({
      ...prev,
      [courseId]: { watched: true }
    }))
  }

  const handleQuizSubmit = (courseId: string, score: number) => {
    setQuizResults(prev => ({
      ...prev,
      [courseId]: score
    }))
    setCurrentPage('results')
  }

  const handleNavigate = (page: string) => {
    setCurrentPage(page)
    setSelectedCourse(null)
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar currentPage={currentPage} onNavigate={handleNavigate} />
      <main className="flex-1 overflow-auto">
        {currentPage === 'dashboard' && <Dashboard onStartCourse={handleCourseSelect} />}
        {currentPage === 'my-courses' && <MyCourses onSelectCourse={handleCourseSelect} courseProgress={courseProgress} />}
        {currentPage === 'course-detail' && selectedCourse && (
          <CourseDetail 
            courseId={selectedCourse}
            isWatched={courseProgress[selectedCourse]?.watched || false}
            onMarkWatched={() => handleMarkWatched(selectedCourse)}
            onStartQuiz={() => setCurrentPage('quiz')}
          />
        )}
        {currentPage === 'quiz' && selectedCourse && (
          <Quiz courseId={selectedCourse} onSubmit={handleQuizSubmit} />
        )}
        {currentPage === 'results' && selectedCourse && (
          <Results 
            courseId={selectedCourse}
            score={quizResults[selectedCourse] || 0}
            onBackToCourse={() => setCurrentPage('my-courses')}
          />
        )}
        {currentPage === 'settings' && <Settings />}
      </main>
    </div>
  )
}
