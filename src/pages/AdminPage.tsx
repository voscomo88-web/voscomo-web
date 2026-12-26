import React, { useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { addDoc, collection, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import {
  ArrowLeft,
  Film,
  Image as ImageIcon,
  Lock,
  LogOut,
  Trash2,
  Upload,
} from 'lucide-react';
import { useVoscomoRouter } from '../context/RouterContext';
import { useStudioData } from '../context/StudioDataContext';
import type { DivisionKey } from '../data/portfolioData';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  storage,
} from '../lib/firebase';
import { ADMIN_EMAIL } from '../lib/firebaseConfig';
import {
  buildStorageObjectPath,
  DIVISION_DEFAULT_CATEGORIES,
  MEDIA_COLLECTION,
  type MediaPost,
  validateMediaCaption,
  validateMediaUploadFile,
} from '../lib/mediaPosts';
import { isSafeGalleryStoragePath } from '../lib/security';

const DIVISION_LABELS: Record<DivisionKey, string> = {
  photography: 'Photography (Still)',
  videography: 'Videography (Motion)',
  digitalDesign: 'Digital Design',
  creativeDirection: 'Creative Direction',
};

function formatAuthErrorMessage(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many failed sign-in attempts. Please wait a moment and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled yet in Firebase Console -> Authentication -> Sign-in method.';
    default:
      return err instanceof Error ? err.message : 'Unable to sign in.';
  }
}

export const AdminPage: React.FC = () => {
  const { navigate, navigateToProject } = useVoscomoRouter();
  const { mediaPosts, isFirebaseReady } = useStudioData();

  // Auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Upload form state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewMediaType, setPreviewMediaType] = useState<'image' | 'video'>('image');
  const [detectedAspect, setDetectedAspect] = useState<'landscape' | 'portrait' | 'square'>(
    'landscape',
  );
  const [caption, setCaption] = useState('');
  const [title, setTitle] = useState('');
  const [division, setDivision] = useState<DivisionKey>('photography');
  const [category, setCategory] = useState<string>(DIVISION_DEFAULT_CATEGORIES.photography[0]);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Delete confirmation state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [manageError, setManageError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const authInstance = auth;
    if (!authInstance) {
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(authInstance, (nextUser) => {
      const configuredAdmin = ADMIN_EMAIL.trim().toLowerCase();
      if (
        nextUser &&
        configuredAdmin &&
        (nextUser.email ?? '').toLowerCase() !== configuredAdmin
      ) {
        void signOut(authInstance);
        setUser(null);
        setAuthError('Access denied: only the designated VOSCOMO admin account can sign in.');
      } else {
        setUser(nextUser);
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleDivisionChange = (nextDivision: DivisionKey) => {
    setDivision(nextDivision);
    setCategory(DIVISION_DEFAULT_CATEGORIES[nextDivision][0]);
  };

  const handleFileChange = (file: File | null) => {
    setUploadError(null);
    setUploadSuccess(null);

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }

    if (!file) {
      setSelectedFile(null);
      return;
    }

    const check = validateMediaUploadFile(file);
    if (!check.valid || !check.mediaType) {
      setSelectedFile(null);
      setUploadError(check.error ?? 'Unsupported file.');
      return;
    }

    const nextDivision: DivisionKey =
      check.mediaType === 'video' ? 'videography' : 'photography';
    setSelectedFile(file);
    setPreviewMediaType(check.mediaType);
    setDivision(nextDivision);
    setCategory(DIVISION_DEFAULT_CATEGORIES[nextDivision][0]);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!auth || !isFirebaseReady) {
      setAuthError(
        'Firebase keys have not been pasted yet. Update src/lib/firebaseConfig.ts first.',
      );
      return;
    }

    const trimmedEmail = email.trim();
    const configuredAdmin = ADMIN_EMAIL.trim().toLowerCase();
    if (configuredAdmin && trimmedEmail.toLowerCase() !== configuredAdmin) {
      setAuthError('This email is not authorized as the studio admin.');
      return;
    }

    setSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, trimmedEmail, password);
      setPassword('');
    } catch (err) {
      setAuthError(formatAuthErrorMessage(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    await signOut(auth);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    setUploadSuccess(null);

    if (!user || !db || !storage) {
      setUploadError('You must be signed in with Firebase configured to upload.');
      return;
    }

    if (!selectedFile) {
      setUploadError('Select a photo or video file to upload.');
      return;
    }

    const fileCheck = validateMediaUploadFile(selectedFile);
    if (!fileCheck.valid || !fileCheck.mediaType) {
      setUploadError(fileCheck.error ?? 'Invalid media file.');
      return;
    }

    const captionCheck = validateMediaCaption(caption);
    if (!captionCheck.valid) {
      setUploadError(captionCheck.error ?? 'Caption is required.');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    const objectPath = buildStorageObjectPath(user.uid, selectedFile.name);
    const fileRef = ref(storage, objectPath);

    try {
      const uploadTask = uploadBytesResumable(fileRef, selectedFile, {
        contentType:
          selectedFile.type ||
          (fileCheck.mediaType === 'video' ? 'video/mp4' : 'image/jpeg'),
      });

      const downloadUrl = await new Promise<string>((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            if (snapshot.totalBytes > 0) {
              const pct = Math.round(
                (snapshot.bytesTransferred / snapshot.totalBytes) * 100,
              );
              setUploadProgress(pct);
            }
          },
          (err) => reject(err),
          async () => {
            try {
              const url = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(url);
            } catch (err) {
              reject(err);
            }
          },
        );
      });

      const payload: Record<string, unknown> = {
        mediaType: fileCheck.mediaType,
        mediaUrl: downloadUrl,
        storagePath: objectPath,
        caption: captionCheck.sanitized,
        division,
        category,
        aspect: detectedAspect,
        authorUid: user.uid,
        createdAt: serverTimestamp(),
        createdAtMs: Date.now(),
        published: true,
      };

      const cleanTitle = title.trim().slice(0, 140);
      if (cleanTitle.length > 0) {
        payload.title = cleanTitle;
      }

      try {
        await addDoc(collection(db, MEDIA_COLLECTION), payload);
      } catch (firestoreErr) {
        // Prevent orphaned files in Storage if Firestore rejects the write
        await deleteObject(fileRef).catch(() => undefined);
        const msg = firestoreErr instanceof Error ? firestoreErr.message : '';
        if (msg.toLowerCase().includes('permission')) {
          handleFirestoreError(firestoreErr, OperationType.CREATE, MEDIA_COLLECTION);
        }
        throw firestoreErr;
      }

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      setSelectedFile(null);
      setCaption('');
      setTitle('');
      setUploadProgress(null);
      setUploadSuccess('Media uploaded and published to the public gallery.');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setUploadProgress(null);
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Upload failed. Check your Firebase Storage and Firestore rules.',
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeletePost = async (post: MediaPost) => {
    if (!db || !user) return;
    setManageError(null);
    setDeletingId(post.id);

    try {
      try {
        await deleteDoc(doc(db, MEDIA_COLLECTION, post.id));
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg.toLowerCase().includes('permission')) {
          handleFirestoreError(err, OperationType.DELETE, `${MEDIA_COLLECTION}/${post.id}`);
        }
        throw err;
      }

      if (storage && isSafeGalleryStoragePath(post.storagePath)) {
        await deleteObject(ref(storage, post.storagePath)).catch(() => undefined);
      }
      setConfirmDeleteId(null);
    } catch (err) {
      setManageError(
        err instanceof Error ? err.message : 'Unable to delete post.',
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Unauthenticated / Login Gate
  if (!authReady) {
    return (
      <div className="bg-[#0B0B0B] text-white min-h-screen flex items-center justify-center px-5">
        <p className="text-xs tracking-[0.2em] uppercase text-white/60">
          Verifying Studio Session...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-[#0B0B0B] text-white min-h-screen flex items-center justify-center px-5 py-16">
        <div className="w-full max-w-md border border-white/15 bg-[#121214] p-8">
          <button
            type="button"
            onClick={() => navigate('/studio')}
            className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-white/60 hover:text-[#FF4D00] mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Studio</span>
          </button>

          <div className="flex items-center gap-3 text-[#FF4D00]">
            <Lock className="w-5 h-5" />
            <span className="text-xs tracking-[0.2em] uppercase">Private Admin Access</span>
          </div>

          <h1 className="mt-3 font-display font-bold text-2xl">VOSCOMO Admin Sign-In</h1>
          <p className="mt-2 text-xs text-white/70 leading-relaxed">
            Sign in with your Firebase Email/Password admin credentials to upload photos and
            videos or manage published gallery posts.
          </p>

          {!isFirebaseReady && (
            <div
              role="status"
              className="mt-5 p-4 border border-[#FF4D00]/45 bg-[#FF4D00]/10 text-xs text-[#EAEAEA] leading-relaxed"
            >
              <strong className="text-[#FF4D00] uppercase tracking-wider block mb-1">
                Firebase Setup Needed
              </strong>
              Paste your project keys inside{' '}
              <code className="font-mono text-white">src/lib/firebaseConfig.ts</code> and enable
              Email/Password Authentication in Firebase Console before signing in.
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs uppercase tracking-[0.14em] text-white/75 mb-2"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@voscomo.com"
                className="w-full px-4 py-3 bg-[#0B0B0B] border border-white/20 focus:border-[#FF4D00] text-sm text-white outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs uppercase tracking-[0.14em] text-white/75 mb-2"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-3 bg-[#0B0B0B] border border-white/20 focus:border-[#FF4D00] text-sm text-white outline-none"
              />
            </div>

            {authError && (
              <p className="text-xs text-[#FF4D00]" role="alert">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="w-full py-3.5 bg-[#FF4D00] hover:bg-[#D94E1F] disabled:opacity-60 text-white text-xs font-semibold tracking-[0.16em] uppercase cursor-pointer transition-colors"
            >
              {signingIn ? 'Signing In...' : 'Sign In to Admin'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#0B0B0B] text-white min-h-screen pb-24">
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-8 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[#FF4D00]">
            Private Media Manager · {user.email}
          </p>
          <h1 className="mt-2 font-display font-bold text-3xl">VOSCOMO Gallery Admin</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/studio')}
            className="px-4 py-2.5 border border-white/20 hover:border-white text-xs uppercase tracking-wider cursor-pointer"
          >
            View Public Gallery
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-[#0B0B0B] hover:bg-[#FF4D00] hover:text-white text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Upload Media Form */}
        <form
          onSubmit={handleUploadSubmit}
          className="lg:col-span-5 border border-white/15 bg-[#121214] p-6 sm:p-7 space-y-5 h-fit"
        >
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#FF4D00]">
              Firebase Storage + Firestore
            </p>
            <h2 className="mt-1 font-display font-bold text-xl flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#FF4D00]" />
              <span>Upload Photo or Video</span>
            </h2>
          </div>

          <div>
            <label
              htmlFor="media-file-input"
              className="block text-xs uppercase tracking-[0.14em] text-white/75 mb-2"
            >
              Media File (JPG, PNG, WebP, MP4, MOV, WebM)
            </label>
            <input
              id="media-file-input"
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/quicktime,video/webm,video/x-m4v"
              onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
              className="block w-full text-xs text-white/80 file:mr-4 file:py-2.5 file:px-4 file:border file:border-white/20 file:bg-[#0B0B0B] file:text-xs file:font-semibold file:uppercase file:tracking-wider file:text-white hover:file:border-[#FF4D00] file:cursor-pointer cursor-pointer border border-white/15 bg-[#0B0B0B] p-2"
            />
          </div>

          {previewUrl && (
            <div className="aspect-[16/10] bg-black border border-white/15 overflow-hidden relative">
              {previewMediaType === 'video' ? (
                <video
                  src={previewUrl}
                  controls
                  playsInline
                  onLoadedMetadata={(e) => {
                    const v = e.currentTarget;
                    if (v.videoWidth && v.videoHeight) {
                      const ratio = v.videoWidth / v.videoHeight;
                      setDetectedAspect(
                        ratio > 1.15 ? 'landscape' : ratio < 0.85 ? 'portrait' : 'square',
                      );
                    }
                  }}
                  className="w-full h-full object-contain"
                />
              ) : (
                <img
                  src={previewUrl}
                  alt="Upload preview"
                  decoding="async"
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    if (img.naturalWidth && img.naturalHeight) {
                      const ratio = img.naturalWidth / img.naturalHeight;
                      setDetectedAspect(
                        ratio > 1.15 ? 'landscape' : ratio < 0.85 ? 'portrait' : 'square',
                      );
                    }
                  }}
                  className="w-full h-full object-contain"
                />
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="media-title"
              className="block text-xs uppercase tracking-[0.14em] text-white/75 mb-2"
            >
              Title (Optional)
            </label>
            <input
              id="media-title"
              type="text"
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Dusk Residence Study"
              className="w-full px-3.5 py-2.5 bg-[#0B0B0B] border border-white/20 focus:border-[#FF4D00] text-sm text-white outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="media-caption"
              className="block text-xs uppercase tracking-[0.14em] text-white/75 mb-2"
            >
              Caption
            </label>
            <textarea
              id="media-caption"
              rows={3}
              required
              maxLength={1500}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write a caption for this photo or video..."
              className="w-full px-3.5 py-2.5 bg-[#0B0B0B] border border-white/20 focus:border-[#FF4D00] text-sm text-white outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="media-division"
                className="block text-xs uppercase tracking-[0.14em] text-white/75 mb-2"
              >
                Showcase Division
              </label>
              <select
                id="media-division"
                value={division}
                onChange={(e) => handleDivisionChange(e.target.value as DivisionKey)}
                className="w-full px-3.5 py-2.5 bg-[#0B0B0B] border border-white/20 focus:border-[#FF4D00] text-sm text-white outline-none"
              >
                {(Object.keys(DIVISION_LABELS) as DivisionKey[]).map((key) => (
                  <option key={key} value={key}>
                    {DIVISION_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="media-category"
                className="block text-xs uppercase tracking-[0.14em] text-white/75 mb-2"
              >
                Category
              </label>
              <select
                id="media-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#0B0B0B] border border-white/20 focus:border-[#FF4D00] text-sm text-white outline-none"
              >
                {DIVISION_DEFAULT_CATEGORIES[division].map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {uploadProgress !== null && (
            <div className="space-y-1.5" role="status" aria-live="polite">
              <div className="flex justify-between text-xs font-mono text-white/75 tabular-nums">
                <span>Uploading to Firebase Storage...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-[#FF4D00] transition-all duration-150"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {uploadError && (
            <p className="text-xs text-[#FF4D00]" role="alert">
              {uploadError}
            </p>
          )}
          {uploadSuccess && (
            <p className="text-xs text-emerald-400" role="status">
              {uploadSuccess}
            </p>
          )}

          <button
            type="submit"
            disabled={isUploading}
            className="w-full py-3.5 bg-[#FF4D00] hover:bg-[#D94E1F] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer transition-colors"
          >
            {isUploading ? 'Uploading Media...' : 'Upload & Publish Post'}
          </button>
        </form>

        {/* Manage / Delete Published Posts */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <p className="text-xs tracking-[0.18em] uppercase text-white/55">
                Live Firestore Feed (Newest First)
              </p>
              <h2 className="mt-1 font-display font-bold text-xl">
                Published Uploads ({mediaPosts.length})
              </h2>
            </div>
          </div>

          {manageError && (
            <p className="text-xs text-[#FF4D00]" role="alert">
              {manageError}
            </p>
          )}

          {mediaPosts.length === 0 ? (
            <div className="border border-white/15 bg-[#121214] p-8 text-sm text-white/65">
              No Firebase media posts uploaded yet. Upload your first photo or video using the form
              on the left—it will appear automatically at the top of your public gallery.
            </div>
          ) : (
            <div className="space-y-4">
              {mediaPosts.map((post) => {
                const isConfirming = confirmDeleteId === post.id;
                const isDeleting = deletingId === post.id;
                return (
                  <article
                    key={post.id}
                    className="border border-white/15 bg-[#121214] p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between"
                  >
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                      <div className="w-28 aspect-[16/10] bg-black border border-white/10 overflow-hidden shrink-0">
                        {post.mediaType === 'video' ? (
                          <video
                            src={`${post.mediaUrl}#t=0.3`}
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <img
                            src={post.mediaUrl}
                            alt={post.caption}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-white/55">
                          <span className="inline-flex items-center gap-1 text-[#FF4D00]">
                            {post.mediaType === 'video' ? (
                              <Film className="w-3 h-3" />
                            ) : (
                              <ImageIcon className="w-3 h-3" />
                            )}
                            {post.mediaType}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{DIVISION_LABELS[post.division]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {new Date(post.createdAtMs).toLocaleDateString()}
                          </span>
                        </div>

                        {post.title && (
                          <h3 className="mt-1 font-display font-bold text-base text-white truncate">
                            {post.title}
                          </h3>
                        )}
                        <p className="mt-1 text-xs text-white/75 line-clamp-2 leading-relaxed">
                          {post.caption}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleDeletePost(post)}
                            className="px-3 py-2 bg-[#FF4D00] hover:bg-[#D94E1F] text-white text-[11px] font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-60"
                          >
                            {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                          </button>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-3 py-2 border border-white/20 text-xs uppercase tracking-wider cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => navigateToProject(`fb-${post.id}`)}
                            aria-label={`View Project Story for ${post.title || post.caption}`}
                            className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/20 hover:border-white text-xs uppercase tracking-wider text-white/85 hover:text-white cursor-pointer transition-colors whitespace-nowrap"
                          >
                            <span>View Story</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(post.id)}
                            aria-label={`Delete post ${post.title || post.caption}`}
                            className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/20 hover:border-[#FF4D00] text-xs uppercase tracking-wider text-[#FF4D00] cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
