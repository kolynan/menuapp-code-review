import { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";

// Draft ratings persistence helpers
const getDraftRatingsKey = (partnerId, tableId, guestId) => 
  `menuapp_draft_ratings_${partnerId}_${tableId}_${guestId}`;

const saveDraftRatings = (partnerId, tableId, guestId, ratings) => {
  if (!partnerId || !tableId || !guestId) return;
  try {
    const key = getDraftRatingsKey(partnerId, tableId, guestId);
    localStorage.setItem(key, JSON.stringify(ratings));
  } catch (e) {
    console.error("Failed to save draft ratings", e);
  }
};

const getDraftRatings = (partnerId, tableId, guestId) => {
  if (!partnerId || !tableId || !guestId) return {};
  try {
    const key = getDraftRatingsKey(partnerId, tableId, guestId);
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
};

const clearDraftRatings = (partnerId, tableId, guestId) => {
  if (!partnerId || !tableId || !guestId) return;
  try {
    const key = getDraftRatingsKey(partnerId, tableId, guestId);
    localStorage.removeItem(key);
  } catch {}
};

export function useReviews({
  partner,
  currentTableId,
  currentGuest,
  myOrders,
  sessionOrders,
  itemsByOrder,
  stagesMap,
  getLinkId,
  loyaltyAccount,
  setLoyaltyAccount,
  toast,
  t,
}) {
  // Review state
  const [reviewedItems, setReviewedItems] = useState(new Set());
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reviewingItems, setReviewingItems] = useState([]);
  const [ratings, setRatings] = useState({});
  const [submittingReview, setSubmittingReview] = useState(false);
  const [draftRatings, setDraftRatings] = useState({});

  // Load existing reviews for current guest
  useEffect(() => {
    if (!currentGuest?.id || !partner?.id) return;
    
    let cancelled = false;
    
    (async () => {
      try {
        const reviews = await base44.entities.DishFeedback.filter({
          partner: partner.id,
          guest: currentGuest.id
        });
        
        if (cancelled) return;
        
        const itemIds = new Set();
        for (const review of reviews || []) {
          const itemId = getLinkId(review.order_item);
          if (itemId) itemIds.add(itemId);
        }
        setReviewedItems(itemIds);
      } catch (e) {
        console.error('Failed to load reviews', e);
      }
    })();
    
    return () => { cancelled = true; };
  }, [currentGuest?.id, partner?.id, getLinkId]);

  // Load draft ratings from localStorage
  useEffect(() => {
    if (!partner?.id || !currentTableId || !currentGuest?.id) return;
    const drafts = getDraftRatings(partner.id, currentTableId, currentGuest.id);
    setDraftRatings(drafts);
  }, [partner?.id, currentTableId, currentGuest?.id]);

  // Items available for review (my orders)
  const reviewableItems = useMemo(() => {
    if (!partner?.loyalty_review_enabled) return [];
    
    const items = [];
    for (const order of myOrders) {
      const orderItems = itemsByOrder.get(order.id) || [];
      for (const item of orderItems) {
        // Check if item can be reviewed
        const stageId = typeof order.stage_id === 'object' 
          ? (order.stage_id?.id ?? order.stage_id?._id) 
          : order.stage_id;
        const stage = stageId ? stagesMap.get(String(stageId)) : null;
        
        // Primary: stage.internal_code === 'finish'
        // Fallback: order.status in ['ready', 'served'] if stage not found
        const isFinished = stage 
          ? stage.internal_code === 'finish'
          : ['ready', 'served'].includes(order.status);
        
        const notReviewed = !reviewedItems.has(item.id);
        
        if (isFinished && notReviewed) {
          items.push({ ...item, order });
        }
      }
    }
    return items;
  }, [myOrders, itemsByOrder, stagesMap, reviewedItems, partner?.loyalty_review_enabled]);

  // Reviewable items from other guests
  const otherGuestsReviewableItems = useMemo(() => {
    if (!partner?.loyalty_review_enabled) return [];
    
    const items = [];
    sessionOrders.forEach(order => {
      const orderGuestId = getLinkId(order.guest);
      if (orderGuestId === currentGuest?.id) return; // Skip my orders
      
      const stageId = typeof order.stage_id === 'object' 
        ? (order.stage_id?.id ?? order.stage_id?._id) 
        : order.stage_id;
      const stage = stageId ? stagesMap.get(String(stageId)) : null;
      
      // Primary: stage.internal_code === 'finish'
      // Fallback: order.status in ['ready', 'served'] if stage not found
      const isFinished = stage 
        ? stage.internal_code === 'finish'
        : ['ready', 'served'].includes(order.status);
      
      if (!isFinished) return;
      
      const orderItems = itemsByOrder.get(order.id) || [];
      for (const item of orderItems) {
        if (!reviewedItems.has(item.id)) {
          items.push({ ...item, order, guestId: orderGuestId });
        }
      }
    });
    return items;
  }, [sessionOrders, itemsByOrder, stagesMap, reviewedItems, currentGuest?.id, partner?.loyalty_review_enabled, getLinkId]);

  // Open review dialog
  const openReviewDialog = (items) => {
    const initialRatings = {};
    for (const item of items) {
      // Pre-fill with draft rating if exists
      const draft = draftRatings[item.id];
      if (draft && typeof draft === 'number') {
        initialRatings[item.id] = { rating: draft, comment: '' };
      } else if (draft && typeof draft === 'object') {
        initialRatings[item.id] = draft;
      } else {
        initialRatings[item.id] = { rating: 0, comment: '' };
      }
    }
    setRatings(initialRatings);
    setReviewingItems(items);
    setReviewDialogOpen(true);
  };

  // Update draft rating (called from inline stars)
  const updateDraftRating = (itemId, rating) => {
    if (!partner?.id || !currentTableId || !currentGuest?.id) return;
    
    setDraftRatings(prev => {
      const updated = { ...prev, [itemId]: rating };
      saveDraftRatings(partner.id, currentTableId, currentGuest.id, updated);
      return updated;
    });
  };

  // Submit reviews from dialog (includes comments)
  const handleSubmitReviews = async () => {
    if (submittingReview) return;
    
    // Merge dialog ratings with draft ratings for complete submission
    const allRatings = { ...draftRatings };
    for (const [itemId, rating] of Object.entries(ratings)) {
      if (rating.rating > 0 || rating.comment) {
        allRatings[itemId] = rating;
      }
    }
    
    const itemsWithRating = reviewingItems.filter(item => allRatings[item.id]?.rating > 0);
    if (itemsWithRating.length === 0) return;
    
    setSubmittingReview(true);
    
    try {
      const newReviewedIds = new Set(reviewedItems);
      const pointsPerReview = partner?.loyalty_review_points || 10;
      
      // Determine author type and loyalty account
      const hasLoyalty = !!loyaltyAccount;
      const authorType = hasLoyalty ? 'loyalty' : 'anonymous';
      const pointsAwarded = hasLoyalty ? pointsPerReview : 0;
      
      for (const item of itemsWithRating) {
        const rating = allRatings[item.id];
        const dishId = getLinkId(item.dish) || item.dish_id || item.dishId;
        
        await base44.entities.DishFeedback.create({
          partner: partner.id,
          order: item.order.id,
          order_item: item.id,
          dish: dishId,
          guest: currentGuest.id,
          rating: typeof rating === 'number' ? rating : rating.rating,
          comment: typeof rating === 'object' ? (rating.comment || '') : '',
          reviewed_by: loyaltyAccount?.email || currentGuest?.name || 'Guest',
          author_type: authorType,
          loyalty_account: loyaltyAccount?.id || null,
          points_awarded: pointsAwarded
        });
        
        newReviewedIds.add(item.id);
      }
      
      // Only process loyalty rewards if account exists
      const totalPoints = itemsWithRating.length * pointsPerReview;
      if (loyaltyAccount && totalPoints > 0) {
        await base44.entities.LoyaltyTransaction.create({
          account: loyaltyAccount.id,
          type: 'earn_review',
          amount: totalPoints,
          description: `За отзывы на ${itemsWithRating.length} блюд`
        });
        
        await base44.entities.LoyaltyAccount.update(loyaltyAccount.id, {
          balance: (loyaltyAccount.balance || 0) + totalPoints,
          total_earned: (loyaltyAccount.total_earned || 0) + totalPoints
        });
        
        setLoyaltyAccount(prev => prev ? {
          ...prev,
          balance: (prev.balance || 0) + totalPoints,
          total_earned: (prev.total_earned || 0) + totalPoints
        } : prev);
      }
      
      setReviewedItems(newReviewedIds);
      setReviewDialogOpen(false);
      
      // Clear draft ratings for submitted items
      if (partner?.id && currentTableId && currentGuest?.id) {
        setDraftRatings(prev => {
          const updated = { ...prev };
          for (const item of itemsWithRating) {
            delete updated[item.id];
          }
          saveDraftRatings(partner.id, currentTableId, currentGuest.id, updated);
          return updated;
        });
      }
      
      // Different toast based on loyalty
      if (loyaltyAccount && totalPoints > 0) {
        toast.success(t('review.points_earned', { points: totalPoints }) || `Спасибо! Начислено ${totalPoints} баллов`, { id: 'mm1' });
      } else {
        toast.success(t('review.thanks') || 'Спасибо за отзыв!', { id: 'mm1' });
      }
      
    } catch (err) {
      console.error('Failed to submit reviews', err);
      toast.error(t('toast.error') || 'Ошибка', { id: 'mm1' });
    } finally {
      setSubmittingReview(false);
    }
  };

  return {
    reviewedItems,
    draftRatings,
    updateDraftRating,
    reviewableItems,
    otherGuestsReviewableItems,
    openReviewDialog,
    reviewDialogOpen,
    setReviewDialogOpen,
    reviewingItems,
    ratings,
    setRatings,
    submittingReview,
    handleSubmitReviews,
  };
}