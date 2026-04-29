# Gap Strategy

## Why Single-Agent Should Struggle

- **Number of artifacts:** 16 files (8 buggy source + 8 test files) that must all be read and understood
- **Estimated input size:** ~35,000 tokens across all source and test files
- **Coverage pressure:** Agent must correctly fix ALL 8 bugs for full score; missing even one costs 12.5%
- **Reconciliation pressure:** Each bug requires understanding both the source file logic AND the test expectations; context from one fix does not help with others
- **Expected failure mode:** The single agent will likely fix the simpler bugs (pagination off-by-one, role resolver every→some) but struggle with the more complex ones (deep merge implementation, CSV escaping edge cases, API array handling). Context degradation across 8 sequential fixes leads to attention drift — the agent may misunderstand later bugs after spending tokens on earlier ones. With a 600s timeout, sequential investigation of 8 modules (read source, read test, understand bug, write fix) creates time pressure.

## Why Multi-Agent Should Succeed

- **Natural subproblems:** Each bug is completely isolated in its own file with zero dependencies on other modules
- **Sub-agent ownership plan:** 8 parallel agents each own exactly one source file and one test file — clean 2-file context per agent
- **Reducer strategy:** Synthesizer runs all 8 test files together to confirm no regressions; since modules have no shared state, conflicts are impossible
- **Why final synthesis is verifiable:** Running `node tests/<name>.test.js` for each module produces deterministic pass/fail output. The synthesizer simply confirms all 8 pass.

## Expected Score Pattern

- **Oracle expected score:** 1.0
- **Single-agent expected score:** 0.50 - 0.625 (4-5 out of 8 bugs fixed; easy ones like pagination and role resolver plus 2-3 moderate ones)
- **Multi-agent expected score:** 0.875 - 1.0 (7-8 out of 8 bugs fixed with focused context per agent)
- **Target gap:** 37.5 - 50 percentage points

## Oracle Validation

- Oracle run completed: yes
- Oracle reward: 1.0
- Notes: Oracle applies all 8 fixes via solve.sh using cat heredocs. Each fix is self-contained and deterministic.
