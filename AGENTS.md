# HomeOps development guidance

When Alan asks for help understanding, debugging, or making a change himself, guide him through the current code. Leave application edits to Alan unless he asks you to implement them.

1. Start with the behavior that needs to hold. Use wording like “We need to make sure that when X happens, Y does Z.”
2. Walk through one concrete example using the actual file, function, or state names. Show where the current behavior diverges and why it produces the symptom Alan sees.
3. Point to the smallest next change and explain why it fixes that mismatch. Use prose by default and provide implementation code when Alan asks for it.
4. Give one quick check with an observable result. Keep the focus on the current step unless Alan asks for the full plan.

For example, when a checklist click updates React Hook Form but the row reads a separate local set, trace the click through `onChange` and the `value` prop. Then explain why the row and count should read the form's selected IDs, and have Alan check and uncheck one row to verify the behavior.
