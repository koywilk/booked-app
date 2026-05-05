/**
 * Firestore schema types for BOOKED.
 *
 * Mirrors the schema in the Cowork handoff (Section 2.1) and toolkit Section 3.
 * Multi-tenant: every collection except `/shops` is scoped to a shopId.
 *
 *   /shops/{shopId}
 *   /shops/{shopId}/services/{serviceId}
 *   /shops/{shopId}/customers/{customerId}
 *   /shops/{shopId}/appointments/{apptId}
 *   /shops/{shopId}/messages/{messageId}
 *
 * Conventions:
 *   - Timestamps stored as Firestore `Timestamp`, surfaced here as ISO strings
 *     in the type (the firebase/firestore Timestamp class is opaque to us).
 *     Convert with `.toDate().toISOString()` when reading.
 *   - IDs are NOT stored in the document body — they live in the doc path.
 *     Add them on read via `{ id: doc.id, ...doc.data() }`.
 */

import type { Timestamp } from 'firebase/firestore';

// ---------- Helpers ----------

export type ISODate = string; // "YYYY-MM-DD"
export type ISODateTime = string; // "YYYY-MM-DDTHH:mm:ssZ"
export type Day = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface Hours {
  /** "HH:mm" 24-hr, or null for closed days */
  open: string | null;
  close: string | null;
}

// ---------- /shops/{shopId} ----------

export type SubscriptionPlan = 'starter' | 'pro' | 'multi-chair';
export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled';

export interface Subscription {
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  /** ISO date when next billing cycle renews */
  renewsAt: ISODateTime | null;
  stripeSubscriptionId?: string;
}

export interface Shop {
  id: string;
  /** URL-safe identifier used in /book/:shopSlug */
  slug: string;
  name: string;
  ownerName: string;
  ownerUid: string; // Firebase Auth UID — used in security rules
  phone: string;
  email: string;
  address: string;
  /** IANA timezone, e.g. "America/Denver" */
  timezone: string;

  businessHours: Record<Day, Hours>;

  /** Lead time in minutes between bookings */
  bookingLeadTimeMin: number;
  /** How far out customers can book, in days */
  bookingHorizonDays: number;

  /** Owned Twilio number for this shop's outbound SMS */
  twilioPhoneNumber?: string;
  twilioSubaccountSid?: string;

  stripeCustomerId?: string;
  subscription: Subscription;

  /** Free-text tone preferences used in AI follow-up prompts */
  tone?: 'professional' | 'friendly' | 'casual';
  emojiPolicy?: 'yes' | 'sometimes' | 'never';
  neverSay?: string[];

  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ---------- /shops/{shopId}/services/{serviceId} ----------

export interface Service {
  id: string;
  name: string;
  /** Duration in minutes */
  duration: number;
  /** Price in dollars (not cents — keep human-readable for owner edits) */
  price: number;
  description?: string;
  active: boolean;
  /** Cadence in days for the auto-rebook nudge (e.g. 28 for a haircut) */
  rebookCadenceDays?: number;
}

// ---------- /shops/{shopId}/customers/{customerId} ----------

export type CustomerStatus = 'new' | 'active' | 'vip' | 'lapsed' | 'inactive';

export interface Customer {
  id: string;
  name: string;
  phone: string; // E.164 preferred, e.g. "+14355550188"
  email?: string;

  firstVisit: ISODate | null;
  lastVisit: ISODate | null;
  visitCount: number;
  totalSpent: number; // dollars

  notes?: string;
  tags: string[];
  status: CustomerStatus;

  /** True after they reply STOP — must not receive automated SMS */
  smsOptOut?: boolean;

  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ---------- /shops/{shopId}/appointments/{apptId} ----------

export type AppointmentStatus =
  | 'booked'
  | 'confirmed'
  | 'completed'
  | 'no-show'
  | 'canceled';

export type AppointmentSource = 'online' | 'manual' | 'walk-in';

export interface Appointment {
  id: string;
  customerId: string;
  serviceId: string;

  /** Stored as Firestore Timestamps for range queries */
  startTime: Timestamp;
  endTime: Timestamp;

  status: AppointmentStatus;
  source: AppointmentSource;

  /** Free-text staff note attached to the appointment */
  note?: string;

  /** Whether the day-before reminder has already fired (idempotency) */
  reminderSentAt?: Timestamp;
  /** Whether the no-show recovery has fired */
  noShowSentAt?: Timestamp;

  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ---------- /shops/{shopId}/messages/{messageId} ----------

export type MessageDirection = 'in' | 'out';

export type MessageType =
  | 'confirmation'
  | 'reminder'
  | 'rebook'
  | 'no-show'
  | 'missed-call'
  | 'manual'
  | 'reply';

export interface Message {
  id: string;
  customerId: string;
  /** Optional — links the message to the appointment that triggered it */
  appointmentId?: string;

  direction: MessageDirection;
  body: string;
  type: MessageType;

  sentAt: Timestamp;

  /** Twilio message SID for delivery tracking */
  twilioSid?: string;
  /** Twilio delivery status */
  deliveryStatus?: 'queued' | 'sent' | 'delivered' | 'failed' | 'undelivered';
}
