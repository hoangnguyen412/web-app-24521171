import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

let firebaseAuth;

function getFirebaseAuth() {
  if (firebaseAuth) return firebaseAuth;
  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } =
    process.env;
  if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
    const error = new Error("Firebase Admin credentials are not configured.");
    error.status = 503;
    throw error;
  }
  const app =
    getApps()[0] ||
    initializeApp({
      credential: cert({
        projectId: FIREBASE_PROJECT_ID,
        clientEmail: FIREBASE_CLIENT_EMAIL,
        privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      }),
    });
  firebaseAuth = getAuth(app);
  return firebaseAuth;
}

export function createFirebaseAuthMiddleware(
  verifyToken = (token) => getFirebaseAuth().verifyIdToken(token),
) {
  return async function verifyFirebaseToken(req, res, next) {
    const authorization = req.get("authorization") || "";
    const match = authorization.match(/^Bearer\s+(.+)$/i);
    if (!match)
      return res
        .status(401)
        .json({
          error: {
            code: "AUTH_REQUIRED",
            message: "A Firebase ID token is required.",
          },
        });
    try {
      const decoded = await verifyToken(match[1]);
      const senderUid = decoded.uid || decoded.user_id || decoded.sub;
      if (!senderUid)
        return res
          .status(401)
          .json({
            error: {
              code: "INVALID_TOKEN",
              message: "Token has no user identity.",
            },
          });
      req.user = {
        ...decoded,
        uid: senderUid,
        name: decoded.name || decoded.email?.split("@")[0] || "Member",
        email: decoded.email || null,
      };
      return next();
    } catch (error) {
      const status = error.status || 401;
      return res
        .status(status)
        .json({
          error: {
            code: status === 503 ? "AUTH_NOT_CONFIGURED" : "INVALID_TOKEN",
            message:
              status === 503
                ? error.message
                : "Firebase ID token is invalid or expired.",
          },
        });
    }
  };
}

export default createFirebaseAuthMiddleware();
