# HW3 AI failure audit

| Observed failure | Cause | Repair and evidence |
| --- | --- | --- |
| Initial Vitest run failed the draw reset and standings transition assertions. | The draw fixture encoded a 0–1 defeat. The initial standings seed placed the club sixth after adding its completed results. | Encode an actual 0–0 draw and align the baseline points with the intended second-bottom demo scenario. Vitest verifies both cases and the movement from seventh to sixth. |
| The first browser suite stopped before running tests. | Node ESM requires an import attribute for the JSON fixture used in the E2E spec. | Added the JSON import attribute and reran the real browser suite. |
