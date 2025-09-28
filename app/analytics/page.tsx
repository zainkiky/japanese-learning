"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell
} from "recharts";
import { toast } from "sonner";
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

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export default function AnalyticsPage() {
  const [stats, setStats] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await progressClientService.getStatistics();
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
        <h1 className="text-3xl font-bold">Loading analytics...</h1>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="container mx-auto py-10">
        <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
        <p className="text-gray-500">No statistics available</p>
      </div>
    );
  }

  // Data for charts
  const vocabularyData = [
    { name: 'Learned', value: stats.vocabulary.learned },
    { name: 'In Progress', value: stats.vocabulary.total - stats.vocabulary.learned - stats.vocabulary.due },
    { name: 'Due for Review', value: stats.vocabulary.due },
  ];

  const kanjiData = [
    { name: 'Learned', value: stats.kanji.learned },
    { name: 'In Progress', value: stats.kanji.total - stats.kanji.learned - stats.kanji.due },
    { name: 'Due for Review', value: stats.kanji.due },
  ];

  // Mock data for progress over time chart
  const progressData = [
    { day: 'Mon', vocab: 5, kanji: 3 },
    { day: 'Tue', vocab: 7, kanji: 5 },
    { day: 'Wed', vocab: 6, kanji: 4 },
    { day: 'Thu', vocab: 9, kanji: 7 },
    { day: 'Fri', vocab: 12, kanji: 8 },
    { day: 'Sat', vocab: 15, kanji: 10 },
    { day: 'Sun', vocab: 18, kanji: 12 },
  ];

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8">Learning Analytics Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Vocabulary Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Vocabulary</CardTitle>
            <CardDescription>Total items</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.vocabulary.total}</div>
            <div className="mt-2">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Learned: {stats.vocabulary.learned}</span>
                <span>Due: {stats.vocabulary.due}</span>
              </div>
              <Progress 
                value={stats.vocabulary.total > 0 ? (stats.vocabulary.learned / stats.vocabulary.total) * 100 : 0} 
                className="h-2" 
              />
            </div>
          </CardContent>
        </Card>

        {/* Kanji Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Kanji</CardTitle>
            <CardDescription>Total items</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.kanji.total}</div>
            <div className="mt-2">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Learned: {stats.kanji.learned}</span>
                <span>Due: {stats.kanji.due}</span>
              </div>
              <Progress 
                value={stats.kanji.total > 0 ? (stats.kanji.learned / stats.kanji.total) * 100 : 0} 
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
            <div className="text-3xl font-bold">{stats.vocabulary.due + stats.kanji.due}</div>
            <div className="mt-2 space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Vocabulary:</span>
                <span>{stats.vocabulary.due}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Kanji:</span>
                <span>{stats.kanji.due}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Learning Rate */}
        <Card>
          <CardHeader>
            <CardTitle>Learning Rate</CardTitle>
            <CardDescription>Estimated progress</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {stats.vocabulary.total + stats.kanji.total > 0 
                ? Math.round(((stats.vocabulary.learned + stats.kanji.learned) / (stats.vocabulary.total + stats.kanji.total)) * 100) 
                : 0}%
            </div>
            <div className="mt-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Mastered:</span>
                <span>{stats.vocabulary.learned + stats.kanji.learned} items</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Vocabulary Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Vocabulary Breakdown</CardTitle>
            <CardDescription>Learned vs In Progress vs Due</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={vocabularyData}
                  cx="50%"
                  cy="50%"
                  labelLine={true}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {vocabularyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Kanji Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Kanji Breakdown</CardTitle>
            <CardDescription>Learned vs In Progress vs Due</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={kanjiData}
                  cx="50%"
                  cy="50%"
                  labelLine={true}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {kanjiData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Progress Over Time */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Weekly Progress</CardTitle>
          <CardDescription>Your learning activity over the past week</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart
              data={progressData}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="vocab" stackId="1" stroke="#8884d8" fill="#8884d8" name="Vocabulary" />
              <Area type="monotone" dataKey="kanji" stackId="1" stroke="#82ca9d" fill="#82ca9d" name="Kanji" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}