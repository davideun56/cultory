import React, { useEffect, useState } from "react";

export default function CultoryApp() {
  const [records, setRecords] = useState(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem("cultory_records") || "[]");
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState({
    title: "",
    category: "",
    emotion: "",
    note: "",
    image: ""
  });

  const categories = ["Book", "Movie", "Exhibition", "Performance", "Travel", "Other"];
  const emotions = ["😊 Happy", "😌 Relaxed", "🥹 Moved", "🤔 Thoughtful", "😐 Neutral", "😴 Bored"];

  // =============================
  // Safe PWA Service Worker Registration
  // =============================
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (typeof navigator === "undefined") return;

    const registerServiceWorker = async () => {
      try {
        const isSecure = window.location.protocol === "https:" || window.location.hostname === "localhost";
        const hasSW = "serviceWorker" in navigator;

        if (!isSecure || !hasSW) return;

        await navigator.serviceWorker.register("/service-worker.js");
      } catch (err) {
        console.warn("ServiceWorker registration failed:", err);
      }
    };

    if (document.readyState === "complete") {
      registerServiceWorker();
    } else {
      window.addEventListener("load", registerServiceWorker);
    }
  }, []);

  function saveRecords(newRecords) {
    setRecords(newRecords);
    try {
      localStorage.setItem("cultory_records", JSON.stringify(newRecords));
    } catch {}
  }

  function addRecord() {
    if (!form.title) return;

    const newRecord = {
      id: Date.now(),
      date: new Date().toISOString().split("T")[0],
      ...form
    };

    saveRecords([newRecord, ...records]);

    setForm({ title: "", category: "", emotion: "", note: "", image: "" });
  }

  function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setForm(prev => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 grid gap-6 max-w-3xl mx-auto">
      <div className="text-center grid gap-1">
        <h1 className="text-4xl font-light">Cultory</h1>
        <p className="text-gray-500">Your Cultural Memory Archive</p>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow grid gap-4">
        <h2 className="text-xl font-light">Add Memory</h2>

        <input
          placeholder="Title"
          className="p-4 border rounded-xl text-lg"
          value={form.title}
          onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
        />

        <select
          className="p-4 border rounded-xl text-lg"
          value={form.category}
          onChange={e => setForm(prev => ({ ...prev, category: e.target.value }))}
        >
          <option value="">Category</option>
          {categories.map(c => (
            <option key={c}>{c}</option>
          ))}
        </select>

        <select
          className="p-4 border rounded-xl text-lg"
          value={form.emotion}
          onChange={e => setForm(prev => ({ ...prev, emotion: e.target.value }))}
        >
          <option value="">Emotion</option>
          {emotions.map(e => (
            <option key={e}>{e}</option>
          ))}
        </select>

        <textarea
          placeholder="Short memory note"
          className="p-4 border rounded-xl text-lg min-h-[120px]"
          value={form.note}
          onChange={e => setForm(prev => ({ ...prev, note: e.target.value }))}
        />

        <div className="grid gap-2">
          <label className="text-sm text-gray-500">Photo</label>
          <input type="file" accept="image/*" onChange={handleImageUpload} />
        </div>

        {form.image && (
          <img src={form.image} alt="preview" className="rounded-xl max-h-60 object-cover" />
        )}

        <button
          onClick={addRecord}
          className="bg-black text-white p-4 rounded-xl text-lg hover:opacity-80 transition"
        >
          Save Memory
        </button>
      </div>

      <div className="grid gap-5">
        <h2 className="text-xl font-light">My Archive</h2>

        {records.map(record => (
          <div key={record.id} className="bg-white p-5 rounded-2xl shadow grid gap-3">
            <div className="flex justify-between text-sm text-gray-500">
              <span>{record.date}</span>
              <span>{record.category}</span>
            </div>

            <div className="text-xl font-medium">{record.title}</div>
            <div className="text-purple-600">{record.emotion}</div>
            <div className="text-gray-600 text-base whitespace-pre-line">{record.note}</div>

            {record.image && (
              <img src={record.image} alt="memory" className="rounded-xl max-h-60 object-cover mt-2" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
      {/* Floating Add Button */}
      <button
        onClick={() => document.querySelector('input[placeholder="Title"]')?.focus()}
        className="fixed bottom-6 right-6 md:right-1/2 md:translate-x-1/2 bg-black text-white w-16 h-16 rounded-full text-3xl shadow-xl flex items-center justify-center hover:opacity-80 transition"
        aria-label="Add Memory"
      >
        +
      </button>
    </div>
  );
}

