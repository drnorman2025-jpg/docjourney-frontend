import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { QuizWithQuestions, QuizResult } from "@shared/schema";

export default function Quiz() {
  const [, params] = useRoute("/quiz/:id");
  const [, setLocation] = useLocation();
  const quizId = params?.id;
  const { toast } = useToast();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);

  const { data: quiz, isLoading } = useQuery<QuizWithQuestions>({
    queryKey: ["/api/quizzes", quizId],
    enabled: !!quizId,
  });

  const submitQuizMutation = useMutation({
    mutationFn: async (answers: Record<string, number>) => {
      return apiRequest<QuizResult>("POST", `/api/quizzes/${quizId}/submit`, { answers });
    },
    onSuccess: (result) => {
      setQuizResult(result);
      setShowResults(true);
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
      queryClient.invalidateQueries({ queryKey: ["/api/courses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/progress/stats"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit quiz. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-48 bg-muted animate-pulse rounded mb-4 mx-auto" />
          <div className="h-4 w-32 bg-muted animate-pulse rounded mx-auto" />
        </div>
      </div>
    );
  }

  if (!quiz || !quiz.questions || quiz.questions.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground text-center mb-6">
              Quiz not found or has no questions.
            </p>
            <Button onClick={() => setLocation("/courses")} data-testid="button-back-courses">
              Back to Courses
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;
  const allAnswered = quiz.questions.every((q) => selectedAnswers[q.id] !== undefined);

  const handleAnswerSelect = (questionId: string, answerIndex: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: answerIndex }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleSubmit = () => {
    if (allAnswered) {
      submitQuizMutation.mutate(selectedAnswers);
    }
  };

  const handleRetake = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setShowResults(false);
    setQuizResult(null);
  };

  if (showResults && quizResult) {
    const percentage = (quizResult.score / quizResult.totalQuestions) * 100;
    const passed = percentage >= 70;

    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <Card className="mb-8">
            <CardHeader className="text-center pb-8">
              <div className="flex justify-center mb-6">
                {passed ? (
                  <div className="h-20 w-20 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                    <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-500" />
                  </div>
                ) : (
                  <div className="h-20 w-20 rounded-full bg-amber-100 dark:bg-amber-900/20 flex items-center justify-center">
                    <XCircle className="h-12 w-12 text-amber-600 dark:text-amber-500" />
                  </div>
                )}
              </div>
              <CardTitle className="text-3xl mb-2">Quiz Complete!</CardTitle>
              <CardDescription className="text-lg">
                You scored {quizResult.score} out of {quizResult.totalQuestions}
              </CardDescription>
              <div className="text-4xl font-bold text-primary mt-4" data-testid="text-score">
                {Math.round(percentage)}%
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <Button
                  onClick={handleRetake}
                  variant="outline"
                  className="flex-1"
                  data-testid="button-retake"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Retake Quiz
                </Button>
                <Button
                  onClick={() => setLocation("/courses")}
                  className="flex-1"
                  data-testid="button-back-to-courses"
                >
                  Back to Courses
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Answer Review */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-foreground mb-4">Review Your Answers</h2>
            {quizResult.answers.map((answer, index) => {
              const question = quiz.questions.find((q) => q.id === answer.questionId);
              if (!question) return null;

              return (
                <Card key={answer.questionId} data-testid={`review-question-${index}`}>
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted text-sm font-semibold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">
                          {question.questionText}
                        </CardTitle>
                        <Badge
                          variant={answer.isCorrect ? "default" : "destructive"}
                          data-testid={`badge-result-${index}`}
                        >
                          {answer.isCorrect ? "Correct" : "Incorrect"}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {question.options.map((option, optionIndex) => {
                        const isSelected = answer.selectedAnswer === optionIndex;
                        const isCorrect = question.correctAnswer === optionIndex;
                        
                        let className = "p-3 rounded-md border ";
                        if (isCorrect) {
                          className += "bg-green-50 dark:bg-green-900/10 border-green-500";
                        } else if (isSelected && !isCorrect) {
                          className += "bg-red-50 dark:bg-red-900/10 border-red-500";
                        } else {
                          className += "bg-muted/50 border-border";
                        }

                        return (
                          <div key={optionIndex} className={className}>
                            <div className="flex items-center gap-2">
                              {isCorrect && (
                                <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                              )}
                              {isSelected && !isCorrect && (
                                <XCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
                              )}
                              <span className="text-sm">{option}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    
                    <div className="bg-primary/5 border border-primary/20 rounded-md p-4">
                      <p className="text-sm font-medium text-foreground mb-1">Explanation:</p>
                      <p className="text-sm text-muted-foreground">{answer.explanation}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Progress Bar */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">
              Question {currentQuestionIndex + 1} of {quiz.questions.length}
            </span>
            <span className="text-sm text-muted-foreground">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <Progress value={progress} className="h-2" data-testid="progress-quiz" />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Quiz Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground mb-2">{quiz.title}</h1>
          <p className="text-muted-foreground">{quiz.description}</p>
        </div>

        {/* Question Card */}
        <Card className="mb-8" data-testid={`question-${currentQuestionIndex}`}>
          <CardHeader>
            <CardTitle className="text-xl">{currentQuestion.questionText}</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={selectedAnswers[currentQuestion.id]?.toString()}
              onValueChange={(value) =>
                handleAnswerSelect(currentQuestion.id, parseInt(value))
              }
            >
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-3 p-4 rounded-md border border-border hover-elevate"
                  >
                    <RadioGroupItem
                      value={index.toString()}
                      id={`option-${index}`}
                      data-testid={`option-${index}`}
                    />
                    <Label
                      htmlFor={`option-${index}`}
                      className="flex-1 cursor-pointer text-base"
                    >
                      {option}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between gap-4">
          <Button
            onClick={handlePrevious}
            variant="outline"
            disabled={currentQuestionIndex === 0}
            data-testid="button-previous"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>

          <div className="flex gap-2">
            {quiz.questions.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestionIndex(index)}
                className={`h-2 w-2 rounded-full transition-colors ${
                  index === currentQuestionIndex
                    ? "bg-primary"
                    : selectedAnswers[quiz.questions[index].id] !== undefined
                    ? "bg-primary/50"
                    : "bg-muted"
                }`}
                data-testid={`dot-${index}`}
              />
            ))}
          </div>

          {currentQuestionIndex === quiz.questions.length - 1 ? (
            <Button
              onClick={handleSubmit}
              disabled={!allAnswered || submitQuizMutation.isPending}
              data-testid="button-submit"
            >
              {submitQuizMutation.isPending ? "Submitting..." : "Submit Quiz"}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              disabled={selectedAnswers[currentQuestion.id] === undefined}
              data-testid="button-next"
            >
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
