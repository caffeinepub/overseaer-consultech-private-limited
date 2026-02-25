# Specification

## Summary
**Goal:** Fix the ProfileSetup modal form so that input fields (name, email, phone) correctly display and update user-typed values in real time.

**Planned changes:**
- Audit and fix the controlled-input wiring in the ProfileSetup component so each input's `value` prop is bound to the correct React state variable.
- Ensure each input has a properly wired `onChange` handler that updates its corresponding state variable.
- Verify no input is uncontrolled (missing both `value` and `defaultValue` bindings).
- Reset form state cleanly when the modal is closed and reopened.
- Ensure successful form submission calls the `saveCallerUserProfile` mutation, closes the modal, and invalidates the `currentUserProfile` React Query cache.
- Add validation to block submission and show errors when required fields are empty.

**User-visible outcome:** When the ProfileSetup modal opens, users can type in the name, email, and phone fields and see their input reflected immediately. Submitting valid data saves the profile and updates the app accordingly.
