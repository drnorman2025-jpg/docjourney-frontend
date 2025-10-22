import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dna, Beaker, Atom, User, ArrowRight, BookOpen } from "lucide-react";
import { Link, useSearch } from "wouter";
import type { CourseWithProgress } from "@shared/schema";

const subjectIcons: Record<string, any> = {
  Biology: Dna,
  Chemistry: Beaker,
  Physics: Atom,
  Anatomy: User,
};

export default function Courses() {
  const search = useSearch();
  const subjectFilter = useMemo(() => {
    const params = new URLSearchParams(search);
    return params.get('subject');
  }, [search]);

  const { data: courses, isLoading } = useQuery<CourseWithProgress[]>({
    queryKey: ["/api/courses"],
  });

  const filteredCourses = courses?.filter(
    (course) => !subjectFilter || course.subject === subjectFilter
  );

  const subjects = ["Biology", "Chemistry", "Physics", "Anatomy"];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Course Library</h1>
          <p className="text-muted-foreground">
            Explore comprehensive courses across essential premed subjects
          </p>
        </div>

        {/* Subject Filter */}
        <div className="flex flex-wrap gap-3 mb-8">
          <Button
            asChild
            variant={!subjectFilter ? "default" : "outline"}
            data-testid="filter-all"
          >
            <Link href="/courses">All Subjects</Link>
          </Button>
          {subjects.map((subject) => {
            const Icon = subjectIcons[subject];
            return (
              <Button
                key={subject}
                asChild
                variant={subjectFilter === subject ? "default" : "outline"}
                data-testid={`filter-${subject.toLowerCase()}`}
              >
                <Link href={`/courses?subject=${subject}`}>
                  <Icon className="h-4 w-4 mr-2" />
                  {subject}
                </Link>
              </Button>
            );
          })}
        </div>

        {/* Courses Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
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
            ))}
          </div>
        ) : filteredCourses && filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => {
              const Icon = subjectIcons[course.subject] || BookOpen;
              const progress = course.totalQuizzes > 0 
                ? (course.completedQuizzes / course.totalQuizzes) * 100 
                : 0;

              return (
                <Card
                  key={course.id}
                  className="hover-elevate"
                  data-testid={`card-course-${course.id}`}
                >
                  <CardHeader>
                    <div className="flex items-start gap-4 mb-2">
                      <div className="flex h-12 w-12 items-center justify-center rounded-md bg-primary/10 text-primary">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-1">{course.title}</CardTitle>
                        <div className="text-xs text-muted-foreground">{course.subject}</div>
                      </div>
                    </div>
                    <CardDescription className="line-clamp-2">
                      {course.description}
                    </CardDescription>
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
                      data-testid={`button-view-course-${course.id}`}
                    >
                      <Link href={`/courses/${course.id}`}>
                        View Course
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <BookOpen className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                No courses found
              </h3>
              <p className="text-muted-foreground text-center mb-6">
                {subjectFilter
                  ? `No courses available for ${subjectFilter} yet.`
                  : "No courses available yet. Check back soon!"}
              </p>
              {subjectFilter && (
                <Button asChild variant="outline" data-testid="button-clear-filter">
                  <Link href="/courses">View All Courses</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
