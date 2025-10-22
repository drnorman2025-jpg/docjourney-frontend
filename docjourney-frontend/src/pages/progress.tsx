import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar, TrendingUp, Award, Clock, Target, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import type { UserProgress, ProgressStats, CourseWithProgress } from "@shared/schema";

export default function ProgressPage() {
  const { data: stats, isLoading: statsLoading } = useQuery<ProgressStats>({
    queryKey: ["/api/progress/stats"],
  });

  const { data: progress, isLoading: progressLoading } = useQuery<UserProgress[]>({
    queryKey: ["/api/progress"],
  });

  const { data: courses, isLoading: coursesLoading } = useQuery<CourseWithProgress[]>({
    queryKey: ["/api/courses"],
  });

  const isLoading = statsLoading || progressLoading || coursesLoading;

  // Calculate subject performance
  const subjectPerformance = courses?.map((course) => ({
    subject: course.subject,
    title: course.title,
    progress: course.totalQuizzes > 0 
      ? (course.completedQuizzes / course.totalQuizzes) * 100 
      : 0,
    averageScore: course.averageScore,
  })) || [];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Your Progress</h1>
          <p className="text-muted-foreground">
            Track your learning journey and identify areas for improvement
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-3">
                  <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                </CardHeader>
                <CardContent>
                  <div className="h-8 w-16 bg-muted animate-pulse rounded" />
                </CardContent>
              </Card>
            ))
          ) : (
            <>
              <Card data-testid="card-total-hours">
                <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Study Hours
                  </CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">
                    {stats?.totalHours || 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Hours of dedication
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="card-quizzes-completed">
                <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Quizzes Completed
                  </CardTitle>
                  <Award className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">
                    {stats?.quizzesCompleted || 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Assessments finished
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="card-current-streak">
                <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Current Streak
                  </CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">
                    {stats?.currentStreak || 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Days in a row
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="card-weak-areas">
                <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Areas to Review
                  </CardTitle>
                  <AlertCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">
                    {stats?.weakAreas?.length || 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Topics needing attention
                  </p>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Subject Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Subject Performance
              </CardTitle>
              <CardDescription>
                Your progress across all subjects
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <div className="h-4 w-32 bg-muted animate-pulse rounded" />
                      <div className="h-2 w-full bg-muted animate-pulse rounded" />
                    </div>
                  ))}
                </div>
              ) : subjectPerformance.length > 0 ? (
                <div className="space-y-6">
                  {subjectPerformance.map((item) => (
                    <div key={item.subject} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-foreground">{item.title}</p>
                          <p className="text-sm text-muted-foreground">{item.subject}</p>
                        </div>
                        {item.averageScore > 0 && (
                          <Badge variant="secondary" data-testid={`badge-score-${item.subject}`}>
                            {Math.round(item.averageScore)}% avg
                          </Badge>
                        )}
                      </div>
                      <Progress value={item.progress} className="h-2" />
                      <p className="text-xs text-muted-foreground">
                        {Math.round(item.progress)}% complete
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    No progress data yet. Start taking quizzes!
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Weak Areas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Areas to Review
              </CardTitle>
              <CardDescription>
                Focus on these subjects to improve
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-16 bg-muted animate-pulse rounded" />
                  ))}
                </div>
              ) : stats?.weakAreas && stats.weakAreas.length > 0 ? (
                <div className="space-y-4">
                  {stats.weakAreas.map((area, index) => (
                    <div
                      key={index}
                      className="p-4 rounded-md border border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-900/10"
                      data-testid={`weak-area-${index}`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-foreground">{area.subject}</p>
                          <p className="text-sm text-muted-foreground">
                            Average score: {Math.round(area.score)}%
                          </p>
                        </div>
                        <Badge variant="outline" className="border-amber-500">
                          Review
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Great job! No weak areas identified yet.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Recent Quiz Results
              </CardTitle>
              <CardDescription>
                Your latest quiz performances
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-16 bg-muted animate-pulse rounded" />
                  ))}
                </div>
              ) : progress && progress.length > 0 ? (
                <div className="space-y-3">
                  {progress
                    .slice(0, 10)
                    .map((item, index) => {
                      const percentage = (item.score / item.totalQuestions) * 100;
                      const passed = percentage >= 70;

                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-4 rounded-md border border-border hover-elevate"
                          data-testid={`progress-item-${index}`}
                        >
                          <div className="flex-1">
                            <p className="font-medium text-foreground">Quiz #{index + 1}</p>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(item.completedAt), "MMM d, yyyy 'at' h:mm a")}
                            </p>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="text-sm text-muted-foreground">
                                {item.score}/{item.totalQuestions}
                              </p>
                              <Badge
                                variant={passed ? "default" : "secondary"}
                                data-testid={`badge-result-${index}`}
                              >
                                {Math.round(percentage)}%
                              </Badge>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    No quiz history yet. Complete your first quiz to see results here!
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
