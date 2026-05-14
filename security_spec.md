# Security Specification for Trendy App

## 1. Data Invariants
- An item can only be created or modified by an admin. Users have read-only access.
- A review must be linked to a valid item and an authenticated user.
- A user can only create/update/delete their own reviews.
- Review photos must be a string (URL) and have a size constraint to prevent poisoning.
- User profiles are only modifiable by the owner.

## 2. The "Dirty Dozen" Payloads (Red Team Test Cases)

1. **Item Poisoning**: Attempt to create an item as a non-admin user.
2. **Review Hijacking**: Create a review with someone else's `userId`.
3. **Ghost Review**: Create a review for a non-existent `itemId`.
4. **Shadow Update**: Update a review's `itemId` after creation.
5. **Rating Overflow**: Set a review `rating` to 999.
6. **Payload Bloating**: Inject a 2MB comment string into a review.
7. **Identity Spoofing**: Attempt to update another user's profile.
8. **Time Travel**: Manually set `createdAt` in a review to a future date instead of `request.time`.
9. **Admin Escalation**: Try to set `isAdmin` or similar role field in a user profile (non-whitelisted key).
10. **Orphaned Review**: delete an item but leave reviews (check relational cascade via rules logic if applicable).
11. **Illegal Character IDs**: Use `%20` or space in document IDs for reviews.
12. **Blanket Probing**: Attempt to list all reviews without an `itemId` filter (if forbidden by rules for cost reasons).

## 3. The Test Runner Plan

We will implement `firestore.rules` and verify:
- `items`: read=true for all, write=isAdmin().
- `reviews`: create if authenticated and `userId` matches, validate schema. Update if owner and only `comment`, `rating`, `photoUrl` changed.
- `users`: read if authenticated, write if owner.
