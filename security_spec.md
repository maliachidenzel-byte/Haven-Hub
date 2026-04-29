# Security Spec for Haven Hub

## Data Invariants
1. A user profile cannot be created by anyone other than the authenticated user matching the UID.
2. Only the owner of a property (landlord) can update its details.
3. Only tenants can save properties to favorites. A favorite must have a valid property ID.
4. Only tenants can create inquiries. Both tenants and the specific landlord can view an inquiry.
5. Inquiries must reference a valid property and its owner.
6. A user cannot update their role (e.g., from tenant to landlord) after creation.

## "Dirty Dozen" Payloads (Examples)
1. Null/Empty ID payload on property creation.
2. Property creation without an owner (bypassing auth).
3. Payload with an invalid type (string instead of number for price).
4. Payload modifying an immutable field (e.g. changing `landlordId` on update).
5. Payload changing the tenant's role to landlord during update.
6. "Ghost Field" payload with an unapproved key (e.g., `verifiedAdmin: true`).
7. Array length attack (sending 500 images on a property).
8. PII spoofing (changing another user's email).
9. Mismatched userId vs auth user.
10. Spoofed server timestamp (sending a future or past date for `createdAt`).
11. Orphaned Favorite creation (linking to a non-existent property).
12. Status modification by unauthorized user.
