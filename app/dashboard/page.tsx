"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import Link from "next/link";
import { progressClientService } from "@/lib/services/progressClient";

interface Statistics {
  vocabulary: {
    total: number;
    learned: number;
    due: number;
  };
  kanji: {
    total: number;
    learned: number;
    due: number;
  };
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await progressClientService.getStatistics();

      console.log(data)
      setStats(data);
    } catch (error) {
      console.error("Error fetching statistics:", error);
      toast.error("Failed to load statistics");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-10">
        <h1 className="text-3xl font-bold">Loading dashboard...</h1>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Vocabulary Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Vocabulary</CardTitle>
            <CardDescription>Learning progress</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.vocabulary.total || 0}</div>
            <div className="mt-2">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Learned: {stats?.vocabulary.learned || 0}</span>
                <span>Due: {stats?.vocabulary.due || 0}</span>
              </div>
              <Progress 
                value={stats?.vocabulary.total ? (stats.vocabulary.learned / stats.vocabulary.total) * 100 : 0} 
                className="h-2" 
              />
            </div>
          </CardContent>
        </Card>

        {/* Kanji Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Kanji</CardTitle>
            <CardDescription>Learning progress</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.kanji.total || 0}</div>
            <div className="mt-2">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Learned: {stats?.kanji.learned || 0}</span>
                <span>Due: {stats?.kanji.due || 0}</span>
              </div>
              <Progress 
                value={stats?.kanji.total ? (stats.kanji.learned / stats.kanji.total) * 100 : 0} 
                className="h-2" 
              />
            </div>
          </CardContent>
        </Card>

        {/* Due Items */}
        <Card>
          <CardHeader>
            <CardTitle>Due for Review</CardTitle>
            <CardDescription>Items ready to study</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats ? (stats.vocabulary.due + stats.kanji.due) : 0}</div>
            <div className="mt-2 space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Vocabulary:</span>
                <span>{stats?.vocabulary.due || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Kanji:</span>
                <span>{stats?.kanji.due || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Learning Rate */}
        <Card>
          <CardHeader>
            <CardTitle>Learning Rate</CardTitle>
            <CardDescription>Overall progress</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {stats ? Math.round(((stats.vocabulary.learned + stats.kanji.learned) / (stats.vocabulary.total + stats.kanji.total || 1)) * 100) : 0}%
            </div>
            <div className="mt-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Mastered:</span>
                <span>{stats ? (stats.vocabulary.learned + stats.kanji.learned) : 0} items</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/flashcards">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle>Study Now</CardTitle>
              <CardDescription>Review due flashcards</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-2xl font-bold mb-2">
                  {stats ? (stats.vocabulary.due + stats.kanji.due) : 0} cards
                </div>
                <Button className="w-full">Start Session</Button>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/vocabulary">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle>Vocabulary</CardTitle>
              <CardDescription>Manage your vocabulary cards</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-2xl font-bold mb-2">
                  {stats?.vocabulary.total || 0} cards
                </div>
                <Button variant="outline" className="w-full">Manage</Button>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/kanji">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle>Kanji</CardTitle>
              <CardDescription>Manage your kanji cards</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-2xl font-bold mb-2">
                  {stats?.kanji.total || 0} cards
                </div>
                <Button variant="outline" className="w-full">Manage</Button>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Manage your learning materials</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link href="/import-export">
                <Button variant="outline" className="w-full h-16 text-lg">
                  Import/Export Cards
                </Button>
              </Link>
              <Link href="/analytics">
                <Button variant="outline" className="w-full h-16 text-lg">
                  View Analytics
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}