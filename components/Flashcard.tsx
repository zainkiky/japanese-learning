"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Vocabulary, Kanji } from "@/db/schema";
import { FlipCard } from "./FlipCard";

interface FlashcardProps {
  type: "vocabulary" | "kanji";
  item: Vocabulary | Kanji;
  onAnswer: (quality: number) => void; // Quality: 0-5 (0=wrong, 5=perfect)
  onNext: () => void;
}

export const Flashcard = ({ type, item, onAnswer, onNext }: FlashcardProps) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [answerQuality, setAnswerQuality] = useState<number | null>(null);

  const handleFlip = () => {
    if (answerQuality === null) {
      setIsFlipped(!isFlipped);
    }
  };

  const handleAnswer = (quality: number) => {
    setAnswerQuality(quality);
    onAnswer(quality);
  };

  const handleNext = () => {
    setIsFlipped(false);
    setAnswerQuality(null);
    onNext();
  };

  // Determine front and back content based on type
  let frontContent, backContent;
  
  if (type === "vocabulary") {
    const vocab = item as Vocabulary;
    frontContent = (
      <div className="text-center p-6">
        <div className="text-3xl font-bold mb-2">{vocab.kanji}</div>
        <div className="text-xl text-gray-600">{vocab.hiragana}</div>
      </div>
    );
    backContent = (
      <div className="text-center p-6">
        <div className="text-2xl font-bold mb-4">{vocab.meaning}</div>
        <div className="text-lg">{vocab.kanji} ({vocab.hiragana})</div>
      </div>
    );
  } else {
    const kanjiItem = item as Kanji;
    frontContent = (
      <div className="text-center p-6">
        <div className="text-5xl font-bold mb-4">{kanjiItem.character}</div>
      </div>
    );
    backContent = (
      <div className="text-center p-6">
        <div className="text-2xl font-bold mb-2">{kanjiItem.reading}</div>
        <div className="text-xl">{kanjiItem.meaning}</div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <Card className="w-full">
        <CardContent className="p-6">
          {/* Flashcard */}
          <div className="mb-6">
            <FlipCard 
              isFlipped={isFlipped || answerQuality !== null} 
              front={frontContent} 
              back={backContent}
              onClick={handleFlip}
            />
          </div>

          {/* Answer buttons - only show after flipping */}
          {isFlipped && answerQuality === null && (
            <div className="grid grid-cols-2 gap-3 mt-4">
              <Button 
                variant="destructive" 
                onClick={() => handleAnswer(0)}
                className="py-6 text-lg"
              >
                Wrong (0)
              </Button>
              <Button 
                variant="secondary" 
                onClick={() => handleAnswer(1)}
                className="py-6 text-lg"
              >
                Hard (1)
              </Button>
              <Button 
                variant="secondary" 
                onClick={() => handleAnswer(2)}
                className="py-6 text-lg"
              >
                Moderate (2)
              </Button>
              <Button 
                variant="default" 
                onClick={() => handleAnswer(3)}
                className="py-6 text-lg"
              >
                Good (3)
              </Button>
              <Button 
                variant="default" 
                onClick={() => handleAnswer(4)}
                className="py-6 text-lg col-span-2"
              >
                Easy (4)
              </Button>
            </div>
          )}

          {/* After answering - show quality and next button */}
          {answerQuality !== null && (
            <div className="mt-4 text-center">
              <p className="mb-4">
                You rated this as: 
                <span className={`ml-2 font-bold ${
                  answerQuality === 0 ? "text-red-600" : 
                  answerQuality <= 2 ? "text-yellow-600" : 
                  "text-green-600"
                }`}>
                  {answerQuality === 0 ? "Wrong" : 
                   answerQuality === 1 ? "Hard" : 
                   answerQuality === 2 ? "Moderate" : 
                   answerQuality === 3 ? "Good" : "Easy"}
                </span>
              </p>
              <Button onClick={handleNext} className="w-full py-6 text-lg">
                Next Card
              </Button>
            </div>
          )}

          {/* Flip hint before flipping */}
          {!isFlipped && answerQuality === null && (
            <div className="text-center text-gray-500 mt-4">
              Click card to reveal answer
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};