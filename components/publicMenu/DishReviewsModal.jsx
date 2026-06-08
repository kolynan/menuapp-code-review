import React from "react";
import { Loader2, Star } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function DishReviewsModal({
  open,
  onOpenChange,
  dishTitle,
  reviews,
  loading,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {dishTitle ? `${dishTitle}` : 'Отзывы'}
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            Отзывов пока нет
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((review, idx) => (
              <div key={review.id || idx} className="border-b pb-3 last:border-0">
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < review.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  {review.created_date && (
                    <span className="text-xs text-slate-400">
                      {new Date(review.created_date).toLocaleDateString('ru-RU')}
                    </span>
                  )}
                </div>
                {review.comment && (
                  <p className="text-sm text-slate-600 mt-1">{review.comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}