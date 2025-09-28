"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { Flashcard } from "@/components/Flashcard";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { progressClientService } from "@/lib/services/progressClient";

interface FlashcardItem {
  id: number;
  type: "vocabulary" | "kanji";
  kanji?: string;
  hiragana?: string;
  meaning: string;
  character?: string;
  reading?: string;
}

interface VocabularyItem {
  id: number;
  kanji: string;
  hiragana: string;
  meaning: string;
  nextReview?: string;
  interval?: number;
  easeFactor?: number;
  correctCount?: number;
  incorrectCount?: number;
  isLearned?: boolean;
}

interface KanjiItem {
  id: number;
  character: string;
  reading: string;
  meaning: string;
  nextReview?: string;
  interval?: number;
  easeFactor?: number;
  correctCount?: number;
  incorrectCount?: number;
  isLearned?: boolean;
}

export default function FlashcardStudyPage() {
  const [studyType, setStudyType] = useState<"vocabulary" | "kanji" | null>(null);
  const [items, setItems] = useState<FlashcardItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sessionComplete, setSessionComplete] = useState(false);

  useEffect(() => {
    if (studyType) {
      fetchStudyItems();
    }
  }, [studyType]);

  const fetchStudyItems = async () => {
    try {
      setLoading(true);
      
      if (studyType === "vocabulary") {
        const dueVocabulary = await progressClientService.getVocabularyDueForReview();
        const vocabularyItems: FlashcardItem[] = dueVocabulary.map(item => ({
          id: item.id,
          type: "vocabulary",
          kanji: item.kanji,
          hiragana: item.hiragana,
          meaning: item.meaning
        }));
        setItems(vocabularyItems);
      } else {
        const dueKanji = await progressClientService.getKanjiDueForReview();
        const kanjiItems: FlashcardItem[] = dueKanji.map(item => ({
          id: item.id,
          type: "kanji",
          character: item.character,
          reading: item.reading,
          meaning: item.meaning
        }));
        setItems(kanjiItems);
      }
    } catch (error) {
      console.error("Error fetching study items:", error);
      toast.error("Failed to load study items");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async (quality: number) => {
    if (currentIndex >= items.length) return;
    
    try {
      const currentItem = items[currentIndex];
      
      if (currentItem.type === "vocabulary") {
        await progressClientService.updateVocabularyProgress(
          currentItem.id,
          { quality }
        );
      } else {
        await progressClientService.updateKanjiProgress(
          currentItem.id,
          { quality }
        );
      }
      
      toast.success("Answer recorded!");
    } catch (error) {
      console.error("Error updating progress:", error);
      toast.error("Failed to record answer");
    }
  };

  const handleNext = () => {
    if (currentIndex < items.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setSessionComplete(true);
    }
  };

  const resetSession = () => {
    setStudyType(null);
    setItems([]);
    setCurrentIndex(0);
    setSessionComplete(false);
  };

  if (!studyType) {
    return (
      <div className="container mx-auto py-10">
        <h1 className="text-3xl font-bold mb-8">Study Flashcards</h1>
        <div className="max-w-md mx-auto space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Select Study Type</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                className="w-full py-6 text-lg" 
                onClick={() => setStudyType("vocabulary")}
              >
                Study Vocabulary
              </Button>
              <Button 
                className="w-full py-6 text-lg" 
                onClick={() => setStudyType("kanji")}
              >
                Study Kanji
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto py-10">
        <h1 className="text-3xl font-bold">Loading study session...</h1>
      </div>
    );
  }

  if (items.length === 0 && !loading) {
    return (
      <div className="container mx-auto py-10">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>No items to review</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">You have no cards due for review right now.</p>
            <Button onClick={resetSession} className="w-full">
              Back to Selection
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (sessionComplete) {
    return (
      <div className="container mx-auto py-10">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Session Complete!</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">Great job! You have completed your study session.</p>
            <div className="mb-4 text-center">
              <p className="text-lg">Reviewed: {items.length} cards</p>
            </div>
            <div className="flex space-x-2">
              <Button onClick={resetSession} variant="outline" className="flex-1">
                Back to Menu
              </Button>
              <Button onClick={() => window.location.reload()} className="flex-1">
                Study Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentItem = items[currentIndex];
  if (!currentItem) return null;

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Study Session</h1>
        <div className="text-lg">
          {currentIndex + 1} / {items.length}
        </div>
      </div>
      
      <div className="mb-6">
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div 
            className="bg-blue-600 h-2.5 rounded-full" 
            style={{ width: `${((currentIndex + 1) / items.length) * 100}%` }}
          ></div>
        </div>
      </div>

      <Flashcard
        type={currentItem.type}
        item={
          currentItem.type === "vocabulary" 
            ? {
                id: currentItem.id,
                kanji: currentItem.kanji || "",
                hiragana: currentItem.hiragana || "",
                meaning: currentItem.meaning,
                userId: "", // Placeholder - userId will be handled by API routes
                createdAt: new Date(),
                updatedAt: new Date()
              }
            : {
                id: currentItem.id,
                character: currentItem.character || "",
                reading: currentItem.reading || "",
                meaning: currentItem.meaning,
                userId: "", // Placeholder - userId will be handled by API routes
                createdAt: new Date(),
                updatedAt: new Date()
              }
        }
        onAnswer={handleAnswer}
        onNext={handleNext}
      />

      <div className="mt-6 text-center">
        <Button variant="outline" onClick={resetSession}>
          Exit Session
        </Button>
      </div>
    </div>
  );
}