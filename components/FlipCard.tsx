"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface FlipCardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  isFlipped: boolean;
  onClick?: () => void;
}

export const FlipCard = ({ front, back, isFlipped, onClick }: FlipCardProps) => {
  return (
    <motion.div
      className="relative w-full h-64 cursor-pointer"
      onClick={onClick}
      initial={false}
      animate={{ rotateY: isFlipped ? 180 : 0 }}
      transition={{ duration: 0.6, ease: "easeInOut" }}
      style={{ transformStyle: "preserve-3d" }}
    >
      {/* Front of card */}
      <motion.div
        className="absolute w-full h-full backface-hidden rounded-xl border bg-card text-card-foreground shadow"
        style={{ backfaceVisibility: "hidden" }}
      >
        {front}
      </motion.div>
      
      {/* Back of card */}
      <motion.div
        className="absolute w-full h-full backface-hidden rounded-xl border bg-card text-card-foreground shadow"
        style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
      >
        {back}
      </motion.div>
    </motion.div>
  );
};