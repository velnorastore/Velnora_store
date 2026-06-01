import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  where,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Product } from "@/types";

export function useProducts(filters?: {
  category?: string;
  featured?: boolean;
  newArrival?: boolean;
  bestSeller?: boolean;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q = query(collection(db, "products"), orderBy("createdAt", "desc"));

    const unsub = onSnapshot(q, (snap) => {
      let data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Product));
      if (filters?.category) data = data.filter((p) => p.category === filters.category);
      if (filters?.featured) data = data.filter((p) => p.featured);
      if (filters?.newArrival) data = data.filter((p) => p.newArrival);
      if (filters?.bestSeller) data = data.filter((p) => p.bestSeller);
      setProducts(data);
      setLoading(false);
    });

    return unsub;
  }, [filters?.category, filters?.featured, filters?.newArrival, filters?.bestSeller]);

  return { products, loading };
}

export function useProduct(id: string) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const unsub = onSnapshot(doc(db, "products", id), (d) => {
      if (d.exists()) setProduct({ id: d.id, ...d.data() } as Product);
      else setProduct(null);
      setLoading(false);
    });
    return unsub;
  }, [id]);

  return { product, loading };
}

export async function addProduct(data: Omit<Product, "id" | "createdAt">) {
  return addDoc(collection(db, "products"), { ...data, createdAt: Date.now() });
}

export async function updateProduct(id: string, data: Partial<Product>) {
  return updateDoc(doc(db, "products", id), data);
}

export async function deleteProduct(id: string) {
  return deleteDoc(doc(db, "products", id));
}
