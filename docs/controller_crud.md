# Client-side Firebase CRUD by controller (starter.controllers)

Scope: This document catalogs all Create, Read, Update, and Delete operations executed by controllers in www/js/controllers.js (Angular module `starter.controllers`). It cross-references by Firebase Realtime Database path and calls out the exact Firebase methods used (set, update, push, on, once), including whether reads are realtime listeners or one-shot.

Note: Deletes are not issued by client-side controllers; any deletions are expected to be handled by privileged admin/back-end processes.

## High-level data flow

```mermaid
flowchart TD
  A["LoginCtrl.signIn()"] -->|read constants| B["DB: constants"]
  A -->|promo lookup| C["DB: users (query by code)"]
  A -->|update| D["DB: users/<uid>"]
  E["RegisterCtrl.registerNewUser()"] -->|set| D
  F["RegisterCtrl.loginUser()"] -->|read| D
  G["PhoneCtrl.submit()"] -->|update phone| D
  H["DashCtrl.init"] -->|read| I["DB: banner"]
  H -->|read| J["DB: localities"]
  H -->|query by locality| K["DB: stores"]
  H -->|query trending| L["DB: stores (trending=true)"]
  M["StoreDetailCtrl"] -->|read| N["DB: stores/<id>"]
  M -->|query offers by store_id| O["DB: offers"]
  P["UploadCtrl.submit()"] -->|push bill| Q["DB: bills"]
  R["RewardsCtrl.transferRewards()"] -->|update points| D
  R -->|push tx (sender)| S["DB: transactions"]
  R -->|push tx (receiver)| S
  T["RewardsCtrl.getCashback()"] -->|push cashback| U["DB: cashbacks"]
  T -->|update points| D
  V["RewardDetailCtrl.getReward()"] -->|update points| D
  V -->|push order| W["DB: orders"]
  X["OrderCtrl.getCode()"] -->|update state| W
```

## Firebase paths overview

- users: user profile, code, phone, fcm_token, points
- bills: uploaded bills with metadata (offer, store, user, rating, review, createdAt)
- transactions: points transfers ledger (positive and negative entries)
- orders: reward redemptions (state transitions: PENDING → USED/EXPIRED)
- cashbacks: Paytm cashback requests (PENDING)
- offers: store offers; used to populate upload context and store details
- stores: store catalog; filtered by locality and trending
- rewards: redeemable rewards
- constants: app-wide settings (e.g., promo_points, paytm)
- banner: carousel/banner content on dashboard
- localities: locality list with coordinates to infer nearest locality

## Controller-by-controller CRUD

### LoginCtrl
- Read
  - constants: `ref('constants').once('value')`
  - users (promo lookup): `ref('users').orderByChild('code').equalTo(<promo>).once('value')`
- Update
  - users/<uid>: `ref('users/<uid>').update({ phone, points: promo_points, fcm_token })` on sign-in
  - users/<promo-user-id>.points: for each promo match, `childSnapshot.ref.update({ points: current + promo_points })`
- Create: none
- Delete: none
- Notes: Reads are one-shot; updates are partial updates via `update()`.

### RegisterCtrl
- Create
  - users/<uid>: `ref('users/<uid>').set({ points: 0, code, phone: null, fcm_token })`
- Read
  - users/<uid>: `ref('users/<uid>').once('value')` during login flow
- Update: none (in this controller; phone/points updated elsewhere)
- Delete: none
- Notes: Uses `set()` which overwrites the node at users/<uid>.

### ConfirmCtrl
- No database operations.

### DashCtrl
- Read (realtime listeners)
  - banner: `ref('banner').on('value')`
  - localities: `ref('localities').on('value')`
  - stores by locality: `ref('stores').orderByChild('locality').equalTo(<locality>).on('value')`
  - stores trending: `ref('stores').orderByChild('trending').equalTo(true).on('value')`
- Create: none
- Update: none
- Delete: none
- Notes: All reads use realtime listeners (`on('value')`) to keep lists up to date; controller also swaps locality and re-queries.

### StoreDetailCtrl
- Read (realtime listeners)
  - stores/<id>: `ref('stores/<id>').on('value')`
  - offers by store_id: `ref('offers').orderByChild('store_id').equalTo(<storeId>).on('value')`
- Create: none
- Update: none
- Delete: none

### RewardsCtrl
- Read
  - constants: `ref('constants').on('value')`
  - users/<uid> (points): `ref('users/<uid>').on('value')`
  - transactions by user_id: `ref('transactions').orderByChild('user_id').equalTo(<uid>).on('value')`
- Update
  - Transfer (sender): `ref('users/<uid>').update({ points: points - amount })`
  - Transfer (recipient): `childSnapshot.ref.update({ points: current + amount })`
  - GetCashback (after push): `ref('users/<uid>').update({ points: updatedPoints })`
- Create
  - Transfer (sender transaction): `ref('transactions').push({ user_id, amount, points: -amount, offer_title, createdAt: ServerValue.TIMESTAMP })`
  - Transfer (recipient transaction): `ref('transactions').push({ user_id: <recipientId>, amount, points: +amount, offer_title, createdAt: ServerValue.TIMESTAMP })`
  - GetCashback: `ref('cashbacks').push({ user_id, amount: amount/paytm_percent, phone, state: 'PENDING', createdAt: ServerValue.TIMESTAMP })`
- Delete: none
- Notes: Promo recipient is looked up by phone with `users.orderByChild('phone').equalTo(<phone>).once('value')` (one-shot). All others are realtime reads.

### RewardDetailCtrl
- Read
  - rewards/<id>: `ref('rewards/<id>').on('value')`
- Update
  - users/<uid>.points: `ref('users/<uid>').update({ points: newPoints })`
- Create
  - orders: `ref('orders').push({ user_id, reward_id, name, code, state: 'PENDING', id: ref('orders').push().key })`
- Delete: none
- Notes: The `id` field is populated with a generated key value; the record itself is created via `push()`.

### BillsCtrl
- Read (one-shot)
  - bills by user_id: `ref('bills').orderByChild('user_id').equalTo(<uid>).once('value')`
- Create: none
- Update: none
- Delete: none

### OfferDetailCtrl
- No Realtime Database operations in the controller (data is provided by the `Offers` service).

### UploadCtrl
- Read
  - offers/<id>: `ref('offers/<id>').on('value')`
- Create
  - bills: `ref('bills').push({ offer_id, offer_title, offer_cashback, user_id, status: 'PENDING', amount, face, phone, store_id, rating, review, createdAt: ServerValue.TIMESTAMP })`
- Update: none
- Delete: none
- Notes: Also uploads the bill image to Firebase Storage (`firebase.storage().ref().child(<name>).putString(...).then(getDownloadURL)`), storing the URL in the bill record.

### OrderCtrl
- Read (realtime listener)
  - orders by id: `ref('orders').orderByChild('id').equalTo(<orderId>).on('value')`
- Update
  - orders/<key>.state: `ref('orders/<key>').update({ state: 'USED' })`
- Create: none
- Delete: none

### PhoneCtrl
- Read (realtime listener)
  - users/<uid>: `ref('users/<uid>').on('value')`
- Update
  - users/<uid>.phone: `ref('users/<uid>').update({ phone })`
- Create: none
- Delete: none

### AccountCtrl
- No database operations.

## Resource-by-resource cross-reference

### users
- Create
  - RegisterCtrl: `set(users/<uid>)` with { points: 0, code, phone: null, fcm_token }
- Read
  - RegisterCtrl: `once(users/<uid>)`
  - LoginCtrl: `once(users) orderByChild('code').equalTo(promo)` (promo lookup)
  - RewardsCtrl: `on(users/<uid>)`
  - PhoneCtrl: `on(users/<uid>)`
- Update
  - LoginCtrl: `update(users/<uid>)` phone, points (promo_points), fcm_token
  - LoginCtrl: `update(users/<promo-user-id>).points += promo_points`
  - RewardsCtrl: `update(users/<uid>).points -= amount` (transfer)
  - RewardsCtrl: `update(users/<recipientId>).points += amount` (transfer)
  - RewardsCtrl: `update(users/<uid>).points -= cashback amount` (after cashback push)
  - RewardDetailCtrl: `update(users/<uid>).points -= reward.points`
  - PhoneCtrl: `update(users/<uid>).phone`
- Delete: none

### bills
- Create
  - UploadCtrl: `push(bills)` with bill metadata and createdAt
- Read
  - BillsCtrl: `once(bills).orderByChild('user_id').equalTo(<uid>)`
- Update/Delete: none

### transactions
- Create
  - RewardsCtrl: two `push(transactions)` entries (sender negative, recipient positive)
- Read
  - RewardsCtrl: `on(transactions).orderByChild('user_id').equalTo(<uid>)`
- Update/Delete: none

### orders
- Create
  - RewardDetailCtrl: `push(orders)` with { user_id, reward_id, name, code, state: 'PENDING', id }
- Read
  - OrderCtrl: `on(orders).orderByChild('id').equalTo(<orderId>)`
- Update
  - OrderCtrl: `update(orders/<key>).state = 'USED'`
- Delete: none

### cashbacks
- Create
  - RewardsCtrl: `push(cashbacks)` with { user_id, amount, phone, state: 'PENDING', createdAt }
- Read/Update/Delete: none (client-side)

### offers
- Read
  - StoreDetailCtrl: `on(offers).orderByChild('store_id').equalTo(<storeId>)`
  - UploadCtrl: `on(offers/<id>)`
- Create/Update/Delete: none

### stores
- Read
  - DashCtrl: `on(stores).orderByChild('locality').equalTo(<locality>)`
  - DashCtrl: `on(stores).orderByChild('trending').equalTo(true)`
  - StoreDetailCtrl: `on(stores/<id>)`
- Create/Update/Delete: none

### rewards
- Read
  - RewardDetailCtrl: `on(rewards/<id>)`
- Create/Update/Delete: none (client-side)

### constants
- Read
  - LoginCtrl: `once(constants)`
  - RewardsCtrl: `on(constants)`
- Create/Update/Delete: none (client-side)

### banner
- Read
  - DashCtrl: `on(banner)`
- Create/Update/Delete: none

### localities
- Read
  - DashCtrl: `on(localities)`
- Create/Update/Delete: none

## Realtime listeners vs one-shot reads

- Realtime (`on('value')`): Used where the UI should reflect live changes without manual refresh (dashboard banners/localities/stores, store details and offers, reward details, user points and transaction list, orders by id, offer details in upload, phone value). These listeners stay active for the controller lifespan and can increase bandwidth if overused.
- One-shot (`once('value')`): Used for discrete lookups/bootstrapping (constants at login, promo user lookup by code, bills history in BillsCtrl, user existence check in RegisterCtrl). These minimize network usage for static data in the given flow.

## Deletes

- Client-side controllers do not call `remove()` or otherwise delete data. Deletions (if necessary) should be performed by admin tooling or backend Cloud Functions with appropriate security rules.
