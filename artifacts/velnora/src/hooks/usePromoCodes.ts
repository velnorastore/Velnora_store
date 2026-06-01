import { useEffect, useState } from "react";
import {
  collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc,
  getDocs, query, where
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { PromoCode } from "@/types";

export function usePromoCodes() {
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "promoCodes"), (snap) => {
      setPromoCodes(snap.docs.map((d) => ({ id: d.id, ...d.data() } as PromoCode)));
      setLoading(false);
    });
    return unsub;
  }, []);

  return { promoCodes, loading };
}

export async function addPromoCode(data: Omit<PromoCode, "id">) {
  return addDoc(collection(db, "promoCodes"), data);
}

export async function updatePromoCode(id: string, data: Partial<PromoCode>) {
  return updateDoc(doc(db, "promoCodes", id), { ...data });
}

export async function deletePromoCode(id: string) {
  return deleteDoc(doc(db, "promoCodes", id));
}

export async function validatePromoCode(code: string, orderTotal: number): Promise<PromoCode | null> {
  const q = query(
    collection(db, "promoCodes"),
    where("code", "==", code.toUpperCase().trim()),
    where("active", "==", true)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const promo = { id: snap.docs[0].id, ...snap.docs[0].data() } as PromoCode;
  if (promo.minOrderAmount && orderTotal < promo.minOrderAmount) return null;
  if (promo.usageLimit && promo.usageCount >= promo.usageLimit) return null;
  return promo;
}

export function calcDiscount(promo: PromoCode, orderTotal: number): number {
  if (promo.discountType === "percentage") {
    return Math.round((orderTotal * promo.discountValue) / 100);
  }
  return Math.min(promo.discountValue, orderTotal);
}

export async function incrementPromoUsage(id: string, currentCount: number) {
  return updateDoc(doc(db, "promoCodes", id), { usageCount: currentCount + 1 });
}
