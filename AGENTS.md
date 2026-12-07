<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Apply explicit learned dictation substitutions in the browser through `src/lib/correccoes-ditado.ts` before formatting normalization; use current active vocabulary, Unicode word boundaries and a single pass to avoid guessed or cascading clinical changes.
- Keep spoken sample-label formatting in `src/lib/normalizar-ditado.ts`; accept transcription pauses before dashes and infer repeated title identifiers only when they match an explicit outer number, to preserve clinical prose.
