"use client";

import { useEffect, useState } from "react";

type WordItem = {
  text: string;
  date: number;
  description?: string;
};

const ONE_WEEK = 7 * 24 * 60 * 60 * 1000;

export default function Home() {
  const [input, setInput] = useState("");
  const [words, setWords] = useState<WordItem[]>([]);
  const [deletedWords, setDeletedWords] = useState<WordItem[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [tempDescription, setTempDescription] = useState("");

  // Load words and deleted words from localStorage
  useEffect(() => {
    const storedWords = localStorage.getItem("words");
    if (storedWords) setWords(JSON.parse(storedWords));

    const storedDeleted = localStorage.getItem("deletedWords");
    if (storedDeleted) setDeletedWords(JSON.parse(storedDeleted));
  }, []);

  // Save words and deleted words to localStorage
  useEffect(() => {
    localStorage.setItem("words", JSON.stringify(words));
  }, [words]);

  useEffect(() => {
    localStorage.setItem("deletedWords", JSON.stringify(deletedWords));
  }, [deletedWords]);

  function addWord() {
    if (!input.trim()) return;
    setWords([...words, { text: input.trim(), date: Date.now() }]);
    setInput("");
  }

  function deleteWord(index: number) {
    const wordToDelete = words[index];
    setDeletedWords([wordToDelete, ...deletedWords]);
    setWords(words.filter((_, i) => i !== index));
    if (editingIndex === index) setEditingIndex(null);
  }

  function startEditing(index: number) {
    setEditingIndex(index);
    setTempDescription(words[index].description || "");
  }

  function saveDescription(index: number) {
    const updated = [...words];
    updated[index].description = tempDescription.trim();
    setWords(updated);
    setEditingIndex(null);
    setTempDescription("");
  }

  const now = Date.now();
  const previousWords = words.filter((w) => now - w.date < ONE_WEEK);
  const finalWords = words.filter((w) => now - w.date >= ONE_WEEK);

  const renderWordList = (list: WordItem[]) =>
    list.map((w, i) => {
      const index = words.indexOf(w);
      const isEditing = editingIndex === index;

      return (
        <div
          key={index}
          className="bg-white dark:bg-zinc-800 rounded-lg shadow p-4 mb-4 border border-zinc-200 dark:border-zinc-700"
        >
          <div className="flex justify-between items-center mb-2">
            <button
              className="text-left flex-1 text-black dark:text-white font-semibold px-2 py-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700"
              onClick={() => startEditing(index)}
            >
              {w.text}
            </button>
            <button
              onClick={() => deleteWord(index)}
              className="text-red-600 text-sm hover:underline ml-2"
            >
              Delete
            </button>
          </div>

          {isEditing && (
            <div className="flex flex-col gap-2 mt-2">
              <textarea
                value={tempDescription}
                onChange={(e) => setTempDescription(e.target.value)}
                className="w-full border border-zinc-300 dark:border-zinc-600 p-2 rounded bg-transparent text-black dark:text-white"
                placeholder="Write a description for this word..."
              />
              <button
                onClick={() => saveDescription(index)}
                className="self-end bg-black text-white px-3 py-1 rounded hover:opacity-80"
              >
                Save
              </button>
            </div>
          )}

          {!isEditing && w.description && (
            <p className="mt-2 text-zinc-700 dark:text-zinc-300">
              {w.description}
            </p>
          )}
        </div>
      );
    });

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-black p-8">
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-bold mb-4 text-black dark:text-white">
          Word Collection
        </h1>

        {/* Input */}
        <div className="flex gap-2 mb-6">
          <input
            className="flex-1 border border-zinc-300 dark:border-zinc-700 p-2 rounded bg-transparent text-black dark:text-white"
            placeholder="Type undefined word"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            onClick={addWord}
            className="bg-black text-white px-4 rounded hover:opacity-80"
          >
            Add
          </button>
        </div>

        {/* Previous Words */}
        <section className="mb-6">
          <h2 className="font-semibold mb-2 text-black dark:text-white">
            Previous Words (under 1 week)
          </h2>
          {renderWordList(previousWords)}
        </section>

        {/* Final Words */}
        <section className="mb-6">
          <h2 className="font-semibold mb-2 text-black dark:text-white">
            Words (after 1 week)
          </h2>
          {renderWordList(finalWords)}
        </section>

        {/* Deleted Words / Trash */}
        <section className="mt-8">
          <h2 className="font-semibold mb-2 text-black dark:text-white">
            Deleted Words
          </h2>
          {deletedWords.length === 0 ? (
            <p className="text-zinc-600 dark:text-zinc-400">
              No deleted words.
            </p>
          ) : (
            <ul className="space-y-2">
              {deletedWords.map((w, i) => (
                <li
                  key={i}
                  className="flex justify-between items-center bg-red-50 dark:bg-red-900 p-2 rounded"
                >
                  <span className="text-red-700 dark:text-red-400">{w.text}</span>
                  <div className="flex gap-2">
                    <button
                      className="text-green-600 dark:text-green-400 hover:underline text-sm"
                      onClick={() => {
                        setWords([w, ...words]);
                        setDeletedWords(deletedWords.filter((_, j) => j !== i));
                      }}
                    >
                      Restore
                    </button>
                    <button
                      className="text-red-600 dark:text-red-400 hover:underline text-sm"
                      onClick={() =>
                        setDeletedWords(deletedWords.filter((_, j) => j !== i))
                      }
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {deletedWords.length > 0 && (
            <button
              className="mt-2 bg-red-600 text-white px-3 py-1 rounded hover:opacity-80"
              onClick={() => setDeletedWords([])}
            >
              Clear All
            </button>
          )}
        </section>
      </div>
    </main>
  );
}
