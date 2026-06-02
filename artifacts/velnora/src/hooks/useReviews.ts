import { useState, useEffect } from "react";
import {
  collection, query, where, onSnapshot,
  addDoc, updateDoc, deleteDoc, doc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Review } from "@/types";

export function useReviews(productId?: string) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = productId
      ? query(collection(db, "reviews"), where("productId", "==", productId))
      : query(collection(db, "reviews"));

    const unsub = onSnapshot(q, (snap) => {
      const all = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Review));
      const sorted = all
        .filter((r) => productId ? r.approved : true)
        .sort((a, b) => b.createdAt - a.createdAt);
      setReviews(sorted);
      setLoading(false);
    });
    return unsub;
  }, [productId]);

  return { reviews, loading };
}

export async function submitReview(review: Omit<Review, "id">) {
  return addDoc(collection(db, "reviews"), review);
}

export async function approveReview(id: string, approved: boolean) {
  return updateDoc(doc(db, "reviews", id), { approved });
}

export async function deleteReview(id: string) {
  return deleteDoc(doc(db, "reviews", id));
}
