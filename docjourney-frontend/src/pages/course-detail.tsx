import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, BookOpen, CheckCircle2, Circle, PlayCircle } from "lucide-react";
import type { Course, Quiz, UserProgress } from "@shared/schema";

export default function CourseDetail() {
  const [, params] = useRoute("/courses/:id");
  const courseId = params?.id;

  const { data: course, isLoading: courseLoading } = useQuery<Course>({
    queryKey: ["/api/courses", courseId],
    enabled: !!courseId,
  });

  const { data: quizzes, isLoading: quizzesLoading } = useQuery<Quiz[]>({
    queryKey: ["/api/courses", courseId, "quizzes"],
    enabled: !!courseId,
  });

  const { data: progress } = useQuery<UserProgress[]>({
    queryKey: ["/api/progress"],
  });

  const isLoading = courseLoading || quizzesLoading;

  const completedQuizIds = new Set(
    progress?.filter((p) => p.courseId === courseId).map((p) => p.quizId)
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-6 py-8">
        <Button
          asChild
          variant="ghost"
          className="mb-6"
          data-testid="button-back-to-courses"
        >
          <Link href="/courses">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Courses
          </Link>
        </Button>

        {isLoading ? (
          <div className="space-y-6">
            <div className="h-12 w-3/4 bg-muted animate-pulse rounded" />
            <div className="h-6 w-1/2 bg-muted animate-pulse rounded" />
            <div className="grid gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-24 bg-muted animate-pulse rounded" />
              ))}
            </div>
          </div>
        ) : course ? (
          <div className="space-y-8">
            {/* Course Header */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Badge variant="secondary" data-testid="badge-subject">
                  {course.subject}
                </Badge>
              </div>
              <h1 className="text-4xl font-bold text-foreground mb-4">
                {course.title}
              </h1>
              <p className="text-lg text-muted-foreground">
                {course.description}
              </p>
            </div>

            {/* Quizzes List */}
            <div>
              <h2 className="text-2xl font-semibold text-foreground mb-6">
                Course Quizzes
              </h2>
              
              {quizzes && quizzes.length > 0 ? (
                <div className="space-y-4">
                  {quizzes.map((quiz, index) => {
                    const isCompleted = completedQuizIds.has(quiz.id);
                    
                    return (
                      <Card
                        key={quiz.id}
                        className="hover-elevate"
                        data-testid={`card-quiz-${quiz.id}`}
                      >
                        <CardHeader>
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex gap-4 flex-1">
                              <div className="flex h-12 w-12 items-center justify-center rounded-md bg-muted text-muted-foreground font-semibold">
                                {index + 1}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <CardTitle className="text-xl">
                                    {quiz.title}
                                  </CardTitle>
                                  {isCompleted && (
                                    <CheckCircle2
                                      className="h-5 w-5 text-green-600"
                                      data-testid={`icon-completed-${quiz.id}`}
                                    />
                                  )}
                                </div>
                                <CardDescription>
                                  {quiz.description}
                                </CardDescription>
                              </div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <Button
                            asChild
                            variant={isCompleted ? "outline" : "default"}
                            data-testid={`button-start-quiz-${quiz.id}`}
                          >
                            <Link href={`/quiz/${quiz.id}`}>
                              {isCompleted ? (
                                <>
                                  <Circle className="h-4 w-4 mr-2" />
                                  Retake Quiz
                                </>
                              ) : (
                                <>
                                  <PlayCircle className="h-4 w-4 mr-2" />
                                  Start Quiz
                                </>
                              )}
                            </Link>
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground text-center">
                      No quizzes available for this course yet.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <BookOpen className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Course not found
              </h3>
              <p className="text-muted-foreground text-center mb-6">
                The course you're looking for doesn't exist.
              </p>
              <Button asChild variant="outline" data-testid="button-back">
                <Link href="/courses">Back to Courses</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
