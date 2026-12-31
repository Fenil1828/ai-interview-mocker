import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  LoaderCircle,
  MessageSquarePlus,
  Send,
  Star,
  X,
} from "lucide-react";
import { toast } from "sonner";
import Reveal from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/api";

const DEFAULT_REVIEWS = [
  {
    name: "Aarav Mehta",
    role: "SDE-1 Candidate",
    initials: "AM",
    rating: 5,
    quote:
      "Speaking out loud into the camera while seeing my transcript live helped me spot filler words and structure my answers clearly.",
  },
  {
    name: "Priya Sharma",
    role: "Full Stack Developer",
    initials: "PS",
    rating: 5,
    quote:
      "The tailored questions matched my exact tech stack, and comparing my answer with the AI sample answer saved hours of prep.",
  },
  {
    name: "Rohan Patel",
    role: "Data Analyst",
    initials: "RP",
    rating: 5,
    quote:
      "Going through 3 mock rounds here made the real technical interview feel relaxed and familiar. Totally worth practicing.",
  },
  {
    name: "Neha Desai",
    role: "Frontend Engineer",
    initials: "ND",
    rating: 5,
    quote:
      "Instant voice-to-text typing with the laptop webcam preview felt so close to a real Google Meet interview round.",
  },
  {
    name: "Vikram Joshi",
    role: "Backend Developer",
    initials: "VJ",
    rating: 5,
    quote:
      "The AI feedback pointed out exactly which system design trade-offs I missed, so I nailed my follow-up round.",
  },
  {
    name: "Ananya Iyer",
    role: "QA Automation Engineer",
    initials: "AI",
    rating: 5,
    quote:
      "Reviewing all generated Q&As in the Question Bank before my final interview boosted my confidence tremendously.",
  },
];

const RATING_LABELS = {
  1: "Needs improvement",
  2: "Fair",
  3: "Good",
  4: "Very good",
  5: "Excellent",
};

function ReviewSection() {
  const [userReviews, setUserReviews] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [quote, setQuote] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    apiRequest("/api/reviews")
      .then((data) => {
        if (Array.isArray(data)) {
          setUserReviews(data);
        }
      })
      .catch(() => {
        // Fallback smoothly to default reviews if backend is temporarily unreachable
      });
  }, []);

  const allReviews = [...userReviews, ...DEFAULT_REVIEWS];
  const activeRating = hoverRating || rating;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (quote.trim().length < 10) {
      toast.error("Please write at least 10 characters for your review");
      return;
    }

    setSubmitting(true);
    try {
      const created = await apiRequest("/api/reviews", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          role: role.trim(),
          quote: quote.trim(),
          rating,
        }),
      });

      setUserReviews((prev) => [created, ...prev]);
      setName("");
      setRole("");
      setQuote("");
      setRating(5);
      setSubmitted(true);
      toast.success("Thank you! Your review is now live in the slider.");

      setTimeout(() => {
        setSubmitted(false);
        setFormOpen(false);
      }, 1800);
    } catch (err) {
      toast.error(err.message || "Could not submit review");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-gray-50 border-y border-gray-200/80 py-20 overflow-hidden">
      <div className="mx-auto max-w-screen-xl px-4">
        <Reveal className="text-center max-w-xl mx-auto">
          <h2 className="text-3xl font-extrabold text-gray-900">
            Loved by Job Seekers
          </h2>
          <p className="mt-2 text-gray-500">
            Build real speaking fluency before you step into the interview room
          </p>
        </Reveal>
      </div>

      {/* Right-to-Left Auto Slider (Pause & Dark Highlight on Hover) */}
      <div className="marquee-container relative mt-12">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-gray-50 to-transparent md:w-28" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-gray-50 to-transparent md:w-28" />

        <div className="marquee-track flex gap-6 px-3">
          {[...allReviews, ...allReviews].map((item, idx) => (
            <div
              key={`${item._id || item.name}-${idx}`}
              className="group/card flex w-[320px] sm:w-[360px] shrink-0 flex-col justify-between rounded-2xl border border-gray-200 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-gray-900 hover:bg-gray-900 hover:text-white hover:shadow-xl"
            >
              <div>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= (item.rating || 5)
                          ? "text-yellow-400 fill-current"
                          : "text-gray-300 group-hover/card:text-gray-600"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-gray-700 transition-colors duration-300 group-hover/card:text-gray-200">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <div className="mt-6 flex items-center gap-3 border-t border-gray-100 pt-4 transition-colors duration-300 group-hover/card:border-gray-700">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-xs font-bold text-white transition-colors duration-300 group-hover/card:bg-white group-hover/card:text-gray-900">
                  {item.initials}
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-gray-900 transition-colors duration-300 group-hover/card:text-white">
                    {item.name}
                  </p>
                  <p className="text-xs text-gray-500 transition-colors duration-300 group-hover/card:text-gray-400">
                    {item.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Manual Review CTA + Animated Form */}
      <div className="mx-auto mt-12 max-w-2xl px-4">
        {!formOpen ? (
          <Reveal className="flex flex-col items-center gap-3 text-center">
            <p className="text-sm text-gray-500">
              Practiced with AI Interview Mocker? Share your experience with
              other candidates.
            </p>
            <button
              type="button"
              onClick={() => setFormOpen(true)}
              className="group inline-flex items-center gap-2 rounded-full border border-gray-300 bg-white px-6 py-2.5 text-sm font-semibold text-gray-800 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-gray-900 hover:bg-gray-900 hover:text-white hover:shadow-md"
            >
              <MessageSquarePlus className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
              <span>Write a Review</span>
            </button>
          </Reveal>
        ) : (
          <div className="animate-fade-up rounded-2xl border border-gray-200 bg-white p-6 shadow-lg sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Share Your Review
                </h3>
                <p className="mt-0.5 text-xs text-gray-500">
                  Your review appears live in the slider above.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                aria-label="Close review form"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {submitted ? (
              <div className="flex flex-col items-center justify-center py-10 text-center animate-fade-up">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-600">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h4 className="mt-4 text-lg font-semibold text-gray-900">
                  Thank you for your review!
                </h4>
                <p className="mt-1 text-sm text-gray-500">
                  It&apos;s now live in the slider above.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {/* Interactive Star Rating */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-2">
                    Your Rating
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(star)}
                        className="p-0.5 transition-transform duration-150 hover:scale-125 focus:outline-none"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`h-6 w-6 transition-colors duration-150 ${
                            star <= activeRating
                              ? "text-yellow-400 fill-current"
                              : "text-gray-300"
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs font-medium text-gray-600">
                      {RATING_LABELS[activeRating]}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Your Name
                    </label>
                    <Input
                      required
                      maxLength={60}
                      placeholder="Ex. Siddharth Shah"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Role / Position
                    </label>
                    <Input
                      required
                      maxLength={60}
                      placeholder="Ex. Software Engineer"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-medium text-gray-700">
                      Your Experience
                    </label>
                    <span className="text-[11px] text-gray-400">
                      {quote.length} / 400
                    </span>
                  </div>
                  <Textarea
                    required
                    rows={3}
                    maxLength={400}
                    placeholder="Share how AI Interview Mocker helped your preparation..."
                    value={quote}
                    onChange={(e) => setQuote(e.target.value)}
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setFormOpen(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? (
                      <>
                        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                        Posting...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Post Review
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default ReviewSection;
