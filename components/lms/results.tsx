import { Button } from '@/components/ui/button'
import { CheckCircle2, Trophy, Target, Share2 } from 'lucide-react'

interface ResultsProps {
  courseId: string
  score: number
  onBackToCourse: () => void
}

const courseData: Record<string, any> = {
  'safety-induction': { name: 'Safety Induction', passingScore: 70 },
  'loading-unloading': { name: 'Loading & Unloading', passingScore: 70 },
  'ppe': { name: 'Personal Protective Equipment', passingScore: 70 },
  'fire-safety': { name: 'Fire Safety', passingScore: 70 }
}

export default function Results({ courseId, score, onBackToCourse }: ResultsProps) {
  const course = courseData[courseId] || courseData['safety-induction']
  const passed = score >= course.passingScore
  const performanceLevel = 
    score >= 90 ? 'Excellent' :
    score >= 80 ? 'Good' :
    score >= 70 ? 'Satisfactory' :
    'Needs Improvement'

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-card p-8 flex items-center justify-center">
      <div className="w-full max-w-2xl">
        {/* Result Card */}
        <div className="bg-card border border-border rounded-lg p-12 mb-8 text-center">
          {/* Icon */}
          <div className="flex justify-center mb-8">
            {passed ? (
              <div className="relative">
                <div className="absolute inset-0 bg-accent/20 rounded-full blur-xl"></div>
                <Trophy className="w-24 h-24 text-accent relative" />
              </div>
            ) : (
              <div className="relative">
                <div className="absolute inset-0 bg-muted rounded-full blur-xl"></div>
                <Target className="w-24 h-24 text-muted-foreground relative" />
              </div>
            )}
          </div>

          {/* Score Display */}
          <div className="mb-8">
            <h1 className="text-5xl font-bold text-foreground mb-3">
              {score}%
            </h1>
            <p className={`text-2xl font-bold ${passed ? 'text-accent' : 'text-muted-foreground'}`}>
              {passed ? 'PASSED ✓' : 'FAILED'}
            </p>
          </div>

          {/* Course Name */}
          <h2 className="text-2xl font-bold text-foreground mb-4">{course.name}</h2>
          
          {/* Performance Level */}
          <div className="mb-8 p-4 bg-background rounded-lg border border-border">
            <p className="text-sm text-muted-foreground mb-2">Performance Level</p>
            <p className="text-lg font-bold text-foreground">{performanceLevel}</p>
          </div>

          {/* Status */}
          <div className={`p-6 rounded-lg mb-8 ${
            passed 
              ? 'bg-accent/10 border border-accent' 
              : 'bg-muted/10 border border-muted'
          }`}>
            <div className="flex items-center justify-center gap-3 mb-2">
              {passed && <CheckCircle2 className="w-5 h-5 text-accent" />}
              <p className="font-semibold text-foreground">
                {passed 
                  ? 'Congratulations! You have successfully completed this course.'
                  : `You need ${course.passingScore - score}% more to pass this course.`}
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              {passed
                ? 'Your certificate has been generated and is ready for download.'
                : 'Please review the course material and try again.'}
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-card border border-border rounded-lg p-6 text-center">
            <p className="text-sm text-muted-foreground mb-2">Passing Score</p>
            <p className="text-2xl font-bold text-foreground">{course.passingScore}%</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-6 text-center">
            <p className="text-sm text-muted-foreground mb-2">Your Score</p>
            <p className="text-2xl font-bold text-accent">{score}%</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-6 text-center">
            <p className="text-sm text-muted-foreground mb-2">Completion Date</p>
            <p className="text-2xl font-bold text-foreground">{new Date().toLocaleDateString()}</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-6 text-center">
            <p className="text-sm text-muted-foreground mb-2">Certificate</p>
            <p className="text-2xl font-bold text-foreground">{passed ? '✓ Ready' : '—'}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <Button 
            onClick={onBackToCourse}
            variant="outline"
            className="flex-1"
          >
            Back to Courses
          </Button>
          <Button 
            className="flex-1 gap-2 bg-accent hover:bg-accent/90"
          >
            <Share2 className="w-4 h-4" />
            Share Certificate
          </Button>
        </div>

        {/* Additional Info */}
        {!passed && (
          <div className="mt-8 bg-background border border-border rounded-lg p-6">
            <h3 className="font-bold text-foreground mb-3">Tips for Success</h3>
            <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
              <li>Review the course materials carefully before retaking the quiz</li>
              <li>Pay attention to key concepts and definitions</li>
              <li>Take notes during the video to help with retention</li>
              <li>Take the quiz when you feel confident about the material</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
