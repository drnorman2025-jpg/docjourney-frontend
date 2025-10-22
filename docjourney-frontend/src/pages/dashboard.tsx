import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Brain, TrendingUp, Clock, ArrowRight, Award } from "lucide-react";
import { Link } from "wouter";
import type { CourseWithProgress, ProgressStats } from "@shared/schema";

export default function Dashboard() {
  const { data: courses, isLoading: coursesLoading } = useQuery<CourseWithProgress[]>({
    queryKey: ["/api/courses"],
  });

  const { data: stats, isLoading: statsLoading } = useQuery<ProgressStats>({
    queryKey: ["/api/progress/stats"],
  });

  const isLoading = coursesLoading || statsLoading;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-primary/10 via-background to-background border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
          <div className="max-w-3xl">
            <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-4">
              Welcome to Your PreMed Journey
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Master the essential subjects for medical school with interactive quizzes, AI-powered study assistance, and comprehensive progress tracking.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg" data-testid="button-start-learning">
                <Link href="/courses">
                  <BookOpen className="h-5 w-5 mr-2" />
                  Start Learning
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" data-testid="button-ai-assistant">
                <Link href="/chat">
                  <Brain className="h-5 w-5 mr-2" />
                  AI Study Assistant
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-3">
                  <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                </CardHeader>
                <CardContent>
                  <div className="h-8 w-16 bg-muted animate-pulse rounded mb-2" />
                  <div className="h-3 w-32 bg-muted animate-pulse rounded" />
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
                    Time invested in learning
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
                    Days of consistent study
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="card-weak-areas">
                <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Areas to Review
                  </CardTitle>
                  <Brain className="h-4 w-4 text-muted-foreground" />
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

        {/* Course Overview */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-semibold text-foreground">Your Courses</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Continue your learning journey across key premed subjects
              </p>
            </div>
            <Button asChild variant="outline" data-testid="button-view-all-courses">
              <Link href="/courses">
                View All
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <div className="h-6 w-32 bg-muted animate-pulse rounded mb-2" />
                    <div className="h-4 w-full bg-muted animate-pulse rounded" />
                  </CardHeader>
                  <CardContent>
                    <div className="h-2 w-full bg-muted animate-pulse rounded mb-4" />
                    <div className="h-10 w-full bg-muted animate-pulse rounded" />
                  </CardContent>
                </Card>
              ))
            ) : courses && courses.length > 0 ? (
              courses.slice(0, 4).map((course) => {
                const progress = course.totalQuizzes > 0 
                  ? (course.completedQuizzes / course.totalQuizzes) * 100 
                  : 0;
                
                return (
                  <Card key={course.id} className="hover-elevate" data-testid={`card-course-${course.id}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <CardTitle className="text-xl mb-2">{course.title}</CardTitle>
                          <CardDescription className="line-clamp-2">
                            {course.description}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-medium text-foreground">
                            {course.completedQuizzes}/{course.totalQuizzes} quizzes
                          </span>
                        </div>
                        <Progress value={progress} className="h-2" />
                      </div>
                      
                      {course.averageScore > 0 && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Average Score</span>
                          <span className="font-semibold text-primary">
                            {Math.round(course.averageScore)}%
                          </span>
                        </div>
                      )}

                      <Button
                        asChild
                        className="w-full"
                        variant={progress > 0 ? "default" : "outline"}
                        data-testid={`button-continue-${course.id}`}
                      >
                        <Link href={`/courses/${course.id}`}>
                          {progress > 0 ? "Continue Learning" : "Start Course"}
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              <Card className="col-span-full">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground text-center">
                    No courses available yet. Check back soon!
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
