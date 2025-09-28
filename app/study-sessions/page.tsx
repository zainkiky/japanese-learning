"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { format, differenceInMinutes } from 'date-fns';
import { studySessionClientService } from "@/lib/services/studySessionClient";

interface StudySession {
  id: number;
  sessionType: string;
  totalCards: number;
  correctAnswers: number;
  incorrectAnswers: number;
  duration: number | null; // in seconds
  startedAt: string; // Will be ISO string from API
  completedAt: string | null; // Will be ISO string from API
  userId: string;
}

export default function StudySessionHistoryPage() {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [stats, setStats] = useState({
    totalSessions: 0,
    totalCards: 0,
    totalCorrect: 0,
    totalIncorrect: 0,
    avgAccuracy: 0,
    totalTime: 0, // in seconds
    lastSession: null as StudySession | null
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudySessions();
  }, []);

  const fetchStudySessions = async () => {
    try {
      const data = await studySessionClientService.getAll();
      setSessions(data.sessions.map(s => ({
        ...s,
        startedAt: typeof s.startedAt === 'string' ? s.startedAt : new Date(s.startedAt).toISOString(),
        completedAt: s.completedAt ? (typeof s.completedAt === 'string' ? s.completedAt : new Date(s.completedAt).toISOString()) : null
      })));
      // Convert the timestamps to strings to match the component's expectation
      setStats({
        ...data.stats,
        lastSession: data.stats.lastSession ? {
          ...data.stats.lastSession,
          startedAt: typeof data.stats.lastSession.startedAt === 'string' 
            ? data.stats.lastSession.startedAt 
            : data.stats.lastSession.startedAt.toISOString(),
          completedAt: data.stats.lastSession.completedAt 
            ? (typeof data.stats.lastSession.completedAt === 'string' 
              ? data.stats.lastSession.completedAt 
              : data.stats.lastSession.completedAt.toISOString()) 
            : null
        } : null
      });
    } catch (error) {
      console.error("Error fetching study sessions:", error);
      toast.error("Failed to load study sessions");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-10">
        <h1 className="text-3xl font-bold">Loading study sessions...</h1>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8">Study Session History</h1>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">Total Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalSessions}</div>
            <p className="text-xs text-gray-500 mt-1">Study sessions completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">Total Cards</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalCards}</div>
            <p className="text-xs text-gray-500 mt-1">Cards reviewed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">Avg. Accuracy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.avgAccuracy.toFixed(1)}%</div>
            <Progress value={stats.avgAccuracy} className="mt-2" />
            <p className="text-xs text-gray-500 mt-1">Correct responses</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">Study Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {Math.floor(stats.totalTime / 60)}m {stats.totalTime % 60}s
            </div>
            <p className="text-xs text-gray-500 mt-1">Total time spent</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Sessions */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Recent Sessions</CardTitle>
          <CardDescription>Your last 10 study sessions</CardDescription>
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <p className="text-center text-gray-500 py-4">No study sessions yet</p>
          ) : (
            <div className="space-y-4">
              {sessions.slice(0, 10).map(session => (
                <div key={session.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <div>
                      <h3 className="font-bold">
                        {format(new Date(session.startedAt), 'MMM d, yyyy h:mm a')}
                        {session.completedAt && (
                          <span className="text-sm text-gray-500 ml-2">
                            ({differenceInMinutes(new Date(session.completedAt), new Date(session.startedAt))} min)
                          </span>
                        )}
                      </h3>
                      <Badge variant={session.sessionType === 'vocabulary' ? 'default' : 'secondary'}>
                        {session.sessionType}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">
                        {session.correctAnswers}/{session.totalCards} correct
                      </div>
                      <div className="text-sm text-gray-500">
                        {(session.totalCards > 0 ? (session.correctAnswers / session.totalCards) * 100 : 0).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-2">
                    <Progress 
                      value={session.totalCards > 0 ? (session.correctAnswers / session.totalCards) * 100 : 0} 
                      className="h-2" 
                    />
                  </div>
                  
                  <div className="flex justify-between text-sm mt-2 text-gray-600">
                    <span>Total: {session.totalCards}</span>
                    <span>Correct: {session.correctAnswers}</span>
                    <span>Incorrect: {session.incorrectAnswers}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Start New Session */}
      <Card>
        <CardHeader>
          <CardTitle>Start New Study Session</CardTitle>
          <CardDescription>Begin a new flashcard study session</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-4">
            <Button className="flex-1" onClick={() => window.location.href = '/flashcards'}>
              Study Flashcards
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}