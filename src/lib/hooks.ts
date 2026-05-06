/**
 * Reusable Firestore subscription hooks.
 *
 * Each hook takes a stable `shopId` (and optional params) and returns
 * `{ data, loading, error }`. Cleanups are handled in useEffect.
 *
 * Why custom hooks instead of react-firebase-hooks: keeps the dependency
 * surface small (we already have firebase + react-router), and the
 * subscription patterns are simple enough that a thin wrapper is clearer
 * than a third-party abstraction.
 */

import { useEffect, useState } from 'react';
import {
  subscribeAppointmentsForDate,
  subscribeCustomers,
  subscribeRecentMessages,
  subscribeServices,
  getShopByOwner,
  getShopBySlug,
} from './db';
import { useAuth } from './auth';
import type {
  Appointment,
  Customer,
  Message,
  Service,
  Shop,
  ISODate,
} from '../types/firestore';

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
}

// ---------- useShop: load the current owner's shop ----------

export function useOwnerShop(): AsyncState<Shop> {
  const { user, loading: authLoading } = useAuth();
  const [state, setState] = useState<AsyncState<Shop>>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    let cancelled = false;
    setState({ data: null, loading: true, error: null });
    getShopByOwner(user.uid)
      .then((shop) => {
        if (cancelled) return;
        setState({ data: shop, loading: false, error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        setState({ data: null, loading: false, error: err });
      });
    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  return state;
}

// ---------- useShopBySlug: public booking page lookup ----------

export function useShopBySlug(slug: string | undefined): AsyncState<Shop> {
  const [state, setState] = useState<AsyncState<Shop>>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!slug) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    let cancelled = false;
    setState({ data: null, loading: true, error: null });
    getShopBySlug(slug)
      .then((shop) => {
        if (cancelled) return;
        setState({ data: shop, loading: false, error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        setState({ data: null, loading: false, error: err });
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  return state;
}

// ---------- Subscription hooks ----------

export function useServices(shopId: string | null | undefined): AsyncState<Service[]> {
  const [state, setState] = useState<AsyncState<Service[]>>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!shopId) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    setState({ data: null, loading: true, error: null });
    const unsub = subscribeServices(shopId, (services) => {
      setState({ data: services, loading: false, error: null });
    });
    return unsub;
  }, [shopId]);

  return state;
}

export function useTodaysAppointments(
  shopId: string | null | undefined,
  date: ISODate,
): AsyncState<Appointment[]> {
  const [state, setState] = useState<AsyncState<Appointment[]>>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!shopId) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    setState({ data: null, loading: true, error: null });
    const unsub = subscribeAppointmentsForDate(shopId, date, (appts) => {
      setState({ data: appts, loading: false, error: null });
    });
    return unsub;
  }, [shopId, date]);

  return state;
}

export function useCustomers(
  shopId: string | null | undefined,
): AsyncState<Customer[]> {
  const [state, setState] = useState<AsyncState<Customer[]>>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!shopId) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    setState({ data: null, loading: true, error: null });
    const unsub = subscribeCustomers(shopId, (customers) => {
      setState({ data: customers, loading: false, error: null });
    });
    return unsub;
  }, [shopId]);

  return state;
}

export function useRecentMessages(
  shopId: string | null | undefined,
  count = 50,
): AsyncState<Message[]> {
  const [state, setState] = useState<AsyncState<Message[]>>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!shopId) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    setState({ data: null, loading: true, error: null });
    const unsub = subscribeRecentMessages(shopId, count, (msgs) => {
      setState({ data: msgs, loading: false, error: null });
    });
    return unsub;
  }, [shopId, count]);

  return state;
}

// ---------- Today helper ----------

/** Return today's date as an ISO YYYY-MM-DD in the local timezone. */
export function todayLocalISO(): ISODate {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}
