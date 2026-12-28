# AI and Data Disclosure

- **AI Model Service:** Requests submitted in the workspace are transmitted from the Express backend to the configured Google Gemini API service (`GEMINI_MODEL`, defaulting to `gemini-helium`).
- **API Handling:** Calls use `store: false` by default on the Gemini Interactions API so requests are processed statelessly from the application's perspective.
- **No Application Persistence:** BriefReady includes no database, no user accounts, and no server-side or browser-side permanent history of client messages.
- **No Message Logging:** The backend does not intentionally log raw client messages or API credentials.
- **Human Review Requirement:** AI-generated requirements, classifications, and questions must be reviewed and verified by a human before sharing any project brief externally.
- **Third-Party Retention:** BriefReady makes no guarantees regarding third-party API provider retention policies beyond the configured API parameters.
