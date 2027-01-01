/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as analytics from "../analytics.js";
import type * as auth from "../auth.js";
import type * as authEmail from "../authEmail.js";
import type * as automations from "../automations.js";
import type * as connect from "../connect.js";
import type * as connectV2 from "../connectV2.js";
import type * as constants from "../constants.js";
import type * as creators from "../creators.js";
import type * as crons from "../crons.js";
import type * as devTools from "../devTools.js";
import type * as donations from "../donations.js";
import type * as emails from "../emails.js";
import type * as feeMigration from "../feeMigration.js";
import type * as feeMigrationData from "../feeMigrationData.js";
import type * as files from "../files.js";
import type * as http from "../http.js";
import type * as matching from "../matching.js";
import type * as milestones from "../milestones.js";
import type * as notifications from "../notifications.js";
import type * as paypal from "../paypal.js";
import type * as paypalConnect from "../paypalConnect.js";
import type * as paypalConnectMutations from "../paypalConnectMutations.js";
import type * as paypalMutations from "../paypalMutations.js";
import type * as paypalEnv from "../paypalEnv.js";
import type * as paypalMoney from "../paypalMoney.js";
import type * as paypalPayoutSend from "../paypalPayoutSend.js";
import type * as paypalPayouts from "../paypalPayouts.js";
import type * as payoutMath from "../payoutMath.js";
import type * as platform from "../platform.js";
import type * as recentDonationsQuery from "../recentDonationsQuery.js";
import type * as receipts from "../receipts.js";
import type * as refunds from "../refunds.js";
import type * as referrals from "../referrals.js";
import type * as reports from "../reports.js";
import type * as seedData from "../seedData.js";
import type * as stats from "../stats.js";
import type * as seedTestUser from "../seedTestUser.js";
import type * as stripe from "../stripe.js";
import type * as subscriptions from "../subscriptions.js";
import type * as support from "../support.js";
import type * as supportAI from "../supportAI.js";
import type * as testAuth from "../testAuth.js";
import type * as updates from "../updates.js";
import type * as users from "../users.js";
import type * as verification from "../verification.js";
import type * as wall from "../wall.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  analytics: typeof analytics;
  auth: typeof auth;
  authEmail: typeof authEmail;
  automations: typeof automations;
  connect: typeof connect;
  connectV2: typeof connectV2;
  constants: typeof constants;
  creators: typeof creators;
  crons: typeof crons;
  devTools: typeof devTools;
  donations: typeof donations;
  emails: typeof emails;
  feeMigration: typeof feeMigration;
  feeMigrationData: typeof feeMigrationData;
  files: typeof files;
  http: typeof http;
  matching: typeof matching;
  milestones: typeof milestones;
  notifications: typeof notifications;
  paypal: typeof paypal;
  paypalConnect: typeof paypalConnect;
  paypalConnectMutations: typeof paypalConnectMutations;
  paypalMutations: typeof paypalMutations;
  paypalEnv: typeof paypalEnv;
  paypalMoney: typeof paypalMoney;
  paypalPayoutSend: typeof paypalPayoutSend;
  paypalPayouts: typeof paypalPayouts;
  payoutMath: typeof payoutMath;
  platform: typeof platform;
  recentDonationsQuery: typeof recentDonationsQuery;
  receipts: typeof receipts;
  refunds: typeof refunds;
  referrals: typeof referrals;
  reports: typeof reports;
  seedData: typeof seedData;
  stats: typeof stats;
  seedTestUser: typeof seedTestUser;
  stripe: typeof stripe;
  subscriptions: typeof subscriptions;
  support: typeof support;
  supportAI: typeof supportAI;
  testAuth: typeof testAuth;
  updates: typeof updates;
  users: typeof users;
  verification: typeof verification;
  wall: typeof wall;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
