# Coding Standards & Style Guide

## 1. Directory Structure
* **Models:** There must be a specific folder named `models`.
* **File Naming:**
    * Model files in the `models` folder should be lowercase (e.g., `users.js`).
    * *(Note: Capitalized names like `Users.js` or `user.model.js` are technically allowed per Q&A, but lowercase is preferred).*
* **Unit Tests:** Create detailed unit tests for every endpoint.

## 2. Commenting Rules (Strict)
* **Frequency:** You must add comments roughly every 8-9 lines of code.
* **Style:**
    * Use C-style comments (`/* ... */`) for multi-line explanations.
    * Use C++ style comments (`// ...`) for single-line explanations above the code being explained.
* **Computed Pattern:** You must add a specific C-style comment explaining the implementation logic where the Computed Pattern is used (in the Report generation code).
* **JSDoc:** Not required.

## 3. Code logic
* **Validation:** Every endpoint must validate its input data.
* **User Check:** When adding a cost, you must programmatically check if the `userid` exists in the `users` collection.
* **Async/Await:** Use modern async/await for MongoDB operations.

## 4. Logging
* Use the `pino` library.
* Logs must be written to the MongoDB database.
* **Triggers:** Log every incoming HTTP request and every endpoint access.