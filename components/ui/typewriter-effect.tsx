"use client";

import { cn } from "@/lib/utils";
import { motion, stagger, useAnimate, useInView } from "motion/react";
import { useEffect } from "react";

export const TypewriterEffect = ({
  words,
  className,
  cursorClassName,
}: {
  words: {
    text: string;
    className?: string;
  }[];
  className?: string;
  cursorClassName?: string;
}) => {
  // split text inside of words into array of characters
  const wordsArray = words.map((word) => {
    return {
      ...word,
      text: word.text.split(""),
    };
  });

  const [scope, animate] = useAnimate();
  const isInView = useInView(scope);
  useEffect(() => {
    if (isInView) {
      animate(
        "span",
        {
          display: "inline-block",
          opacity: 1,
          width: "fit-content",
        },
        {
          duration: 0.3,
          delay: stagger(0.1),
          ease: "easeInOut",
        }
      );
    }
  }, [isInView]);

  const renderWords = () => {
    return (
      <motion.div ref={scope} className="inline">
        {wordsArray.map((word, idx) => {
          return (
            <div key={`word-${idx}`} className="inline-block">
              {word.text.map((char, index) => (
                <motion.span
                  initial={{}}
                  key={`char-${index}`}
                  className={cn(
                    `dark:text-white text-black opacity-0 hidden`,
                    word.className
                  )}
                >
                  {char}
                </motion.span>
              ))}
              &nbsp;
            </div>
          );
        })}
      </motion.div>
    );
  };
  return (
    <div
      className={cn(
        "text-base sm:text-xl md:text-3xl lg:text-5xl font-bold text-center",
        className
      )}
    >
      {renderWords()}
      <motion.span
        initial={{
          opacity: 0,
        }}
        animate={{
          opacity: 1,
        }}
        transition={{
          duration: 0.8,
          repeat: Infinity,
          repeatType: "reverse",
        }}
        className={cn(
          "inline-block rounded-sm w-[4px] h-4 md:h-6 lg:h-10 bg-blue-500",
          cursorClassName
        )}
      ></motion.span>
    </div>
  );
};

export const TypewriterEffectSmooth = ({
  words,
  className,
  cursorClassName,
}: {
  words: {
    text: string;
    className?: string;
    newLine?: boolean;
  }[];
  className?: string;
  cursorClassName?: string;
}) => {
  // split text inside of words into array of characters
  const wordsArray = words.map((word) => {
    return {
      ...word,
      text: word.text.split(""),
    };
  });
  const renderWords = () => {
    let currentLine: typeof wordsArray = [];
    const lines: (typeof wordsArray)[] = [];
    
    wordsArray.forEach((word) => {
      if (word.newLine && currentLine.length > 0) {
        lines.push(currentLine);
        currentLine = [word];
      } else {
        currentLine.push(word);
      }
    });
    if (currentLine.length > 0) {
      lines.push(currentLine);
    }

    return (
      <div className="flex flex-col items-center">
        {lines.map((line, lineIdx) => (
          <div 
            key={`line-${lineIdx}`} 
            className={lineIdx > 0 ? "block w-full text-center mt-2" : "inline-block"}
          >
            {line.map((word, wordIdx) => (
              <div key={`word-${lineIdx}-${wordIdx}`} className="inline-block">
                {word.text.map((char, charIdx) => (
                  <span
                    key={`char-${lineIdx}-${wordIdx}-${charIdx}`}
                    className={cn(`dark:text-white text-black `, word.className)}
                  >
                    {char}
                  </span>
                ))}
                {wordIdx < line.length - 1 && <>&nbsp;</>}
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  };

  // Extract font size classes from className if provided (including responsive variants)
  const fontSizeMatch = className?.match(/(?:sm|md|lg|xl|2xl):?text-[\w-\[\]]+|text-[\w-\[\]]+/g);
  const fontSizeClasses = fontSizeMatch ? fontSizeMatch.join(' ') : '';
  const baseClassName = className?.replace(/(?:sm|md|lg|xl|2xl):?text-[\w-\[\]]+|text-[\w-\[\]]+/g, '').replace(/\s+/g, ' ').trim() || '';
  
  return (
    <div className={cn("flex flex-col items-center justify-center my-0 sm:my-6 max-w-full", baseClassName)}>
      <motion.div
        className="overflow-hidden pb-2 max-w-full flex items-center justify-center"
        initial={{
          width: "0%",
        }}
        animate={{
          width: "fit-content",
        }}
        transition={{
          duration: 2,
          ease: "linear",
          delay: 1,
        }}
      >
        <div
          className={cn("font-bold", fontSizeClasses || "text-6xl md:text-8xl lg:text-9xl")}
        >
          {renderWords()}{" "}
        </div>
        <motion.span
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            repeatType: "reverse",
          }}
          className={cn(
            "inline-block rounded-sm w-[2px] sm:w-[4px] h-6 sm:h-8 md:h-10 lg:h-12 bg-blue-500 flex-shrink-0 ml-1",
            cursorClassName
          )}
        ></motion.span>
      </motion.div>
    </div>
  );
};
