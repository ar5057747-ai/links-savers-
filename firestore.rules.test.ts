// Security Rules Test Matrix verifying all "Dirty Dozen" payloads return PERMISSION_DENIED.
// Designed for @firebase/rules-unit-testing against firestore.rules.

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  { id: 1, name: 'Unauthenticated write to /site/public', collectionPath: 'site/public', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Unverified admin email spoof', collectionPath: 'site/public', operation: 'update', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Non-owner authenticated write to draft links', collectionPath: 'site/draft/links/l1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Shadow field injection on /site/public', collectionPath: 'site/public', operation: 'update', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Owner UID hijack on update', collectionPath: 'site/public', operation: 'update', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Client-spoofed timestamp on create', collectionPath: 'site/draft/links/l1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'ID poisoning on link document', collectionPath: 'site/draft/links/bad$id', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Oversized bio resource exhaustion', collectionPath: 'site/public', operation: 'update', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Type confusion on numeric order field', collectionPath: 'site/draft/links/l1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Unfiltered list query on public links', collectionPath: 'site/public/links', operation: 'list', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Cross-user PII read on /users/{uid}', collectionPath: 'users/victim', operation: 'get', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Overwrite immutable /site/owner claim', collectionPath: 'site/owner', operation: 'create', expected: 'PERMISSION_DENIED' },
];
