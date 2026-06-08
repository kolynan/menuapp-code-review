import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import Rating from "@/components/Rating";

export default function ReviewDialog({
  open,
  onOpenChange,
  t,
  partner,
  reviewingItems,
  ratings,
  onChangeRating,
  onChangeComment,
  submittingReview,
  onSubmit,
  hasLoyalty,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] flex flex-col max-w-md">
        <DialogHeader>
          <DialogTitle>{t('review.title') || 'Оцените блюда'}</DialogTitle>
          <DialogDescription>
            {hasLoyalty ? (
              t('review.description', { points: partner?.loyalty_review_points || 10 }) || `За каждый отзыв вы получите ${partner?.loyalty_review_points || 10} баллов`
            ) : (
              t('review.anonymous_description') || 'Вы можете оставить отзыв без регистрации. Чтобы получать баллы, укажите email в разделе бонусов.'
            )}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto space-y-4 py-4">
          {reviewingItems.map(item => (
            <div key={item.id} className="border-b pb-4 last:border-0">
              <div className="font-medium mb-2">{item.dish_name || item.name}</div>
              
              <Rating
                value={ratings[item.id]?.rating || 0}
                onChange={(val) => onChangeRating(item.id, val)}
              />
              
              <Textarea
                className="mt-2"
                placeholder={t('review.comment_placeholder') || 'Комментарий (необязательно)'}
                value={ratings[item.id]?.comment || ''}
                onChange={(e) => onChangeComment(item.id, e.target.value)}
                rows={2}
              />
            </div>
          ))}
        </div>
        
        <div className="border-t pt-4">
          {hasLoyalty && (
            <div className="text-sm text-slate-600 mb-3">
              {t('review.points_preview', { 
                points: Object.values(ratings).filter(r => r.rating > 0).length * (partner?.loyalty_review_points || 10)
              }) || `Вы получите: ${Object.values(ratings).filter(r => r.rating > 0).length * (partner?.loyalty_review_points || 10)} баллов`}
            </div>
          )}
          
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              {t('common.cancel') || 'Отмена'}
            </Button>
            <Button 
              onClick={onSubmit}
              disabled={submittingReview || !Object.values(ratings).some(r => r.rating > 0)}
              className="flex-1"
            >
              {submittingReview ? (t('common.loading') || 'Загрузка...') : (t('review.submit') || 'Отправить отзывы')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}