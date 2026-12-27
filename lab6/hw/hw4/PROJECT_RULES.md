# Lab 6 HW4 project rules

Treat the Part 1 HW1 slide as the related media-platform feature brief. The supplied “HW4 Code Contract” slide covers the same media platform and provides the signed Cloudinary and Evidence Post Card contracts for this standalone HW4 derivative. The evaluation rubric supplies security, accessibility and quality gates. The MCP and tracker requirements belong to their own homework.

The brief uses POST /api/v2/media/sign as the public route. The Cloudinary parameters sign folder=evidence-feed, a random bare public ID, a permitted image format, overwrite=false and a UTC timestamp. Firebase Admin checks the bearer on every project API mutation. The server validates the upload ticket and authoritative Cloudinary metadata before saving a post. A Post stores its author, caption, image URL, lookup ID and timestamps. There is no avatar-upload endpoint in HW4, so the rubric's conditional Multer check is outside this implementation.

Implement the Evidence Post Card with a semantic toggle and stable IDs. “Mark as reviewed” records a personal UI state and carries no claim about the authenticity of an image. Incident Stories derive from the latest photo posts. Demo labels apply to the generated illustrations and sample captions.

Verify API behavior on loopback, the browser flow with Playwright, accessibility with axe and Lighthouse, and the production build. Record service verification independently from local doubles. Keep Exercise and other Homework scope isolated.

The final database boundary requires direct mongodb:// seed lists, forbids SRV discovery, OIDC properties and timeoutMS, and preserves Mongoose 8. Dependency advisories remain visible in the final audit. Public browser demos never expose the production API or database.
