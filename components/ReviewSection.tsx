
"use client";

import { useState, useEffect } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "next-auth/react";
import { toast } from "sonner"; // Assuming sonner or similar toast is used, if not will replace

interface Review {
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    user: {
        name: string;
        image?: string | null;
    };
}

export default function ReviewSection({ carId }: { carId: string }) {
    const { data: session } = useSession();
    const [reviews, setReviews] = useState<Review[]>([]);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchReviews();
    }, [carId]);

    const fetchReviews = async () => {
        try {
            const res = await fetch(`/api/reviews?carId=${carId}`);
            if (res.ok) {
                const data = await res.json();
                setReviews(data);
            }
        } catch (error) {
            console.error("Failed to fetch reviews", error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!session) {
            toast.error("Please login to leave a review");
            return;
        }
        if (rating === 0) {
            toast.error("Please select a rating");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/reviews", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ carId, rating, comment }),
            });

            if (res.ok) {
                toast.success("Review submitted!");
                setComment("");
                setRating(0);
                fetchReviews(); // Refresh list
            } else {
                toast.error("Failed to submit review");
            }
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mt-12 space-y-8">
            <h3 className="text-2xl font-bold">Customer Reviews</h3>

            {/* Review List */}
            <div className="space-y-6">
                {reviews.length === 0 ? (
                    <p className="text-gray-500">No reviews yet. Be the first!</p>
                ) : (
                    reviews.map((review) => (
                        <div key={review.id} className="border-b pb-4">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <div className="font-semibold">{review.user.name}</div>
                                    <div className="text-sm text-gray-500">
                                        {new Date(review.createdAt).toLocaleDateString()}
                                    </div>
                                </div>
                                <div className="flex">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            className={`w-4 h-4 ${star <= review.rating
                                                    ? "fill-yellow-400 text-yellow-400"
                                                    : "text-gray-300"
                                                }`}
                                        />
                                    ))}
                                </div>
                            </div>
                            <p className="text-gray-700">{review.comment}</p>
                        </div>
                    ))
                )}
            </div>

            {/* Review Form */}
            {session ? (
                <form onSubmit={handleSubmit} className="bg-gray-50 p-6 rounded-lg space-y-4">
                    <h4 className="font-semibold text-lg">Leave a Review</h4>

                    <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                onClick={() => setRating(star)}
                                className="focus:outline-none transition-colors"
                                aria-label={`Rate ${star} stars`}
                            >
                                <Star
                                    className={`w-6 h-6 ${star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300 hover:text-yellow-200"
                                        }`}
                                />
                            </button>
                        ))}
                    </div>

                    <Textarea
                        placeholder="Share your experience with this car..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        required
                        className="min-h-[100px] bg-white"
                    />

                    <Button type="submit" disabled={loading}>
                        {loading ? "Submitting..." : "Post Review"}
                    </Button>
                </form>
            ) : (
                <div className="p-6 bg-gray-50 rounded-lg text-center">
                    <p>Please <a href="/login" className="text-blue-600 hover:underline">log in</a> to leave a review.</p>
                </div>
            )}
        </div>
    );
}
