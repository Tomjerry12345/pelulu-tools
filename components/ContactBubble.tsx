"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";

const GOOGLE_SCRIPT_URL = process.env.NEXT_PUBLIC_CONTACT_URL ?? "";

type FormType = "Bug Report" | "Feature Request" | "Suggestion" | "Other";

const TYPE_OPTIONS: { value: FormType; icon: string; label: string }[] = [
  { value: "Bug Report", icon: "🐛", label: "Bug Report" },
  { value: "Feature Request", icon: "✨", label: "Feature Request" },
  { value: "Suggestion", icon: "💡", label: "Suggestion" },
  { value: "Other", icon: "💬", label: "Other" },
];

export default function ContactBubble() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<FormType>("Bug Report");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const handleSubmit = async () => {
    if (!name.trim() || !message.trim()) return;

    if (!GOOGLE_SCRIPT_URL) {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
      return;
    }

    setStatus("loading");
    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          type,
          message: message.trim(),
        }),
      });
      setStatus("success");
      setName("");
      setMessage("");
      setType("Bug Report");
      setTimeout(() => {
        setStatus("idle");
        setOpen(false);
      }, 2000);
    } catch {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  const handleClose = () => {
    if (status === "loading") return;
    setOpen(false);
    setTimeout(() => {
      setStatus("idle");
      setName("");
      setMessage("");
      setType("Bug Report");
    }, 300);
  };

  return (
    <>
      {/* FLOATING BUBBLE BUTTON */}
      <m.button
        onClick={() => setOpen(true)}
        title="Contact / Feedback"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: "spring", stiffness: 400, damping: 22, delay: 0.5 }}
        className="fixed bottom-6 right-4 z-50 w-13 h-13 rounded-full
                   bg-[#1a6fa8] hover:bg-accent-2
                   shadow-lg shadow-[#1a6fa8]/40 hover:shadow-accent-2/50
                   flex items-center justify-center text-xl
                   transition-colors duration-200 cursor-pointer"
      >
        💬
      </m.button>

      {/* BACKDROP */}
      <AnimatePresence>
        {open && (
          <m.div
            key="backdrop"
            onClick={handleClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center px-4"
          >
            {/* MODAL */}
            <m.div
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="relative w-full max-w-md bg-panel border border-line rounded-2xl p-6 shadow-2xl"
            >
              {/* Top accent bar */}
              <span className="absolute top-0 left-0 right-0 h-0.75 bg-linear-to-r from-[#1a6fa8] to-accent-2 rounded-t-2xl" />

              {/* HEADER */}
              <div className="flex items-center justify-between mb-5">
                <div>
                  <div className="font-rajdhani font-bold text-[20px] text-ink tracking-[0.5px]">
                    Contact & Feedback
                  </div>
                  <div className="text-[12px] text-ink-2 mt-0.5">
                    Report bugs, suggest features, or anything!
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="w-8 h-8 rounded-lg bg-panel-2 border border-line
                           hover:border-[#1a6fa8] text-ink-2 hover:text-ink
                           flex items-center justify-center text-sm transition-all duration-150 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {status === "success" ? (
                /* SUCCESS STATE */
                <div className="flex flex-col items-center justify-center py-8 gap-3">
                  <div className="text-4xl">✅</div>
                  <div className="font-rajdhani font-bold text-[18px] text-ok tracking-wide">
                    Sent Successfully!
                  </div>
                  <div className="text-[13px] text-ink-2 text-center">
                    Thanks for your feedback! I&apos;ll look into it soon.
                  </div>
                </div>
              ) : (
                /* FORM */
                <div className="flex flex-col gap-4">
                  {/* NAME */}
                  <div>
                    <label className="block text-[12px] text-ink-2 mb-1.5 font-semibold tracking-wide uppercase">
                      Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name or IGN..."
                      maxLength={50}
                      className="w-full bg-panel-2 border border-line rounded-lg px-3.5 py-2.5
                               text-[14px] text-ink placeholder-ink-3
                               focus:outline-none focus:border-[#1a6fa8]
                               transition-colors duration-150"
                    />
                  </div>

                  {/* TYPE */}
                  <div>
                    <label className="block text-[12px] text-ink-2 mb-1.5 font-semibold tracking-wide uppercase">
                      Type
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {TYPE_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => setType(opt.value)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-[13px]
                                    transition-all duration-150 cursor-pointer
                                    ${
                                      type === opt.value
                                        ? "bg-accent-soft border-[#1a6fa8] text-accent-2"
                                        : "bg-panel-2 border-line text-ink-2 hover:border-[#1a6fa8]/50"
                                    }`}
                        >
                          <span>{opt.icon}</span>
                          <span className="font-semibold">{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* MESSAGE */}
                  <div>
                    <label className="block text-[12px] text-ink-2 mb-1.5 font-semibold tracking-wide uppercase">
                      Message
                    </label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Describe your bug, idea, or feedback here..."
                      rows={4}
                      maxLength={500}
                      className="w-full bg-panel-2 border border-line rounded-lg px-3.5 py-2.5
                               text-[14px] text-ink placeholder-ink-3 resize-none
                               focus:outline-none focus:border-[#1a6fa8]
                               transition-colors duration-150"
                    />
                    <div className="text-right text-[11px] text-ink-3 mt-1">
                      {message.length}/500
                    </div>
                  </div>

                  {/* ERROR */}
                  {status === "error" && (
                    <div className="text-[12px] text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
                      ⚠️ Failed to send. Please try again.
                    </div>
                  )}

                  {/* SUBMIT */}
                  <button
                    onClick={handleSubmit}
                    disabled={
                      !name.trim() || !message.trim() || status === "loading"
                    }
                    className="w-full py-2.5 rounded-lg font-rajdhani font-bold text-[15px] tracking-wide
                             bg-[#1a6fa8] hover:bg-accent-2 text-white
                             disabled:opacity-40 disabled:cursor-not-allowed
                             active:scale-[0.98] transition-all duration-150 cursor-pointer"
                  >
                    {status === "loading" ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" />
                        Sending...
                      </span>
                    ) : (
                      "Send Feedback"
                    )}
                  </button>
                </div>
              )}
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
