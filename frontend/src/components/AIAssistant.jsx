import { useState } from "react";
import { Send, X } from "lucide-react";

const starterMessages = [
  {
    sender: "assistant",
    text: "Hi, main Hunger assistant hoon. Restaurant, order, reservation ya allergy help ke liye message bhejo."
  }
];

const buildReply = (message) => {
  const text = message.toLowerCase();
  if (text.includes("order")) return "Order ke liye cart checkout karo. Status update hota rahega aur bell me notification bhi aayegi.";
  if (text.includes("reservation") || text.includes("table")) {
    return "Restaurant page par Book a Table se reservation bhejo. Admin accept/decline aur chat reply kar sakta hai.";
  }
  if (text.includes("allergy")) return "Allergy profile me save rakho. Checkout ke baad restaurant admin ko allergy snapshot dikhega.";
  if (text.includes("support")) return "Profile > Customer Support se restaurant ya Hunger support ko direct chat bhej sakte ho.";
  return "Samjha. Main tumhe restaurants, menu, orders, reservations aur support chat me guide kar sakta hoon.";
};

export default function AIAssistant({ open, onClose }) {
  const [messages, setMessages] = useState(starterMessages);
  const [draft, setDraft] = useState("");

  if (!open) return null;

  const submit = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setMessages((current) => [
      ...current,
      { sender: "user", text },
      { sender: "assistant", text: buildReply(text) }
    ]);
    setDraft("");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/35 p-4" onClick={onClose}>
      <section
        className="ml-auto flex h-[min(680px,calc(100vh-2rem))] w-full max-w-md flex-col rounded-lg bg-white shadow-soft"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 p-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-xl">🤖</span>
            <div>
              <h2 className="font-black text-slate-950">Hunger Assistant</h2>
              <p className="text-xs font-bold text-emerald-600">Live chat style</p>
            </div>
          </div>
          <button className="rounded-full p-2 hover:bg-slate-100" onClick={onClose} aria-label="Close assistant">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((message, index) => (
            <div
              key={`${message.sender}-${index}`}
              className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <p
                className={`max-w-[82%] rounded-lg px-3 py-2 text-sm font-semibold ${
                  message.sender === "user"
                    ? "bg-brand-600 text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {message.text}
              </p>
            </div>
          ))}
        </div>

        <form className="flex gap-2 border-t border-slate-100 p-3" onSubmit={submit}>
          <input
            className="input h-11"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Ask Hunger assistant"
          />
          <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-600 text-white" aria-label="Send">
            <Send size={18} />
          </button>
        </form>
      </section>
    </div>
  );
}
