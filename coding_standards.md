# Coding Standards & "Rejects" Avoidance (Strict)

## 1. Commenting Rules (Reject Code: COMMENTS)
* **Frequency:** You MUST include a comment every **7-8 lines of code (max)**.
* **Format:**
    * Use C++ style `//` for single-line comments.
    * Use C style `/* ... */` for multi-line blocks.
    * **Computed Pattern:** You must add a specific C-style comment explaining the logic where the Computed Pattern is implemented.

## 2. Naming Conventions
* **Variables & Functions (Reject Code: VARIABLENAME / FUNCTIONNAME):**
    * Must start with a **small letter**.
    * Multi-word names must use **camelCase** (e.g., `calculateTotalCost`, `userIndex`).
* **Classes (Reject Code: CLASSNAME):**
    * Must start with a **Capital Letter** (PascalCase).
    * If defining a Mongoose Model, the variable name should be Capitalized (e.g., `const Cost = mongoose.model...`).
* **File Names (Reject Code: FILENAME):**
    * **General Files:** lowercase (e.g., `utils.js`).
    * **Model Files:** It is acceptable and common for Mongoose model files to start with a **Capital Letter** (e.g., `Costs.js`, `Users.js`).

## 3. Variable Declarations (Reject Code: CONSTLET)
* **Strict Rule:** NEVER use `var`.
* **Usage:**
    * Use `const` by default.
    * Use `let` only if the value changes later.
    * **Penalty:** Using `var` will result in a point deduction.

## 4. Comparison Logic (Reject Code: SHAVESHAVE)
* **Strict Equality:** You must ALWAYS use `===` and `!==`.
* **Forbidden:** Do not use `==` or `!=` under any circumstances.

## 5. Code Formatting (Reject Code: BROKENLINES / CODEFORMAT)
* **Line Length:** Write concise code. Long lines that wrap ("break") in the final PDF submission will cause a penalty.
* **Indentation:** Use standard, clean indentation (2 or 4 spaces) to ensure the code review process is easy.