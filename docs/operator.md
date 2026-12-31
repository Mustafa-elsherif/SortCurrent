# Try a review shift

This walkthrough uses only the included photographs. Nothing in the demo controls equipment. Real waste must be handled by a qualified operator under the applicable site procedures.

1. Open [Inspect](https://mustafa-elsherif.github.io/SortCurrent/#inspect) and choose **Green drink can**. Wait for the model to load. The image runs through the same classifier as an uploaded photo. Public samples supply an editable item description. Own photos start with a blank description.
2. Switch from New York City to Seattle. The rule and official source change. Type **glass jar** while leaving the can in view to force a material conflict. Type **glass** to see the system withhold a rule. Expand the three decision traces. Select **Add to review**.
3. Open **Review**. Start and pause the replay, then resume. Timing is illustrative. The 15 photos are preselected, and each prediction is computed in your browser. A high score on the studio shots can still be wrong.
4. Limit the queue to three slots and choose **Next up**. Changing a reviewer label moves that item into **Reviewed**. Select **Unreviewed** there to undo a correction. The marks are your observations only. Use **Export CSV** before closing the tab. Private photos are never stored in this list.
5. In **Field study**, set the budget to 20% and compare the number of errors caught. The chart is computed from the saved test run, independent of any changes you made during replay.

[Desktop inspection](screens/inspection.jpg) · [Phone display](screens/mobile.jpg) · [Phone home](screens/phone-home.jpg) · [Workstation review](screens/review.jpg) · [Study](screens/study.jpg)

## Optional local stream

Run npm start with Node 24. Visit http://127.0.0.1:4380/ and open **Review → Local event stream**. Connecting starts a local EventSource consumer and enables metadata writes for new cases. Opening two connected tabs lets one observe sequence numbers from the other. The ledger in each tab remains independent. This panel is absent from the public site.

A client can subscribe to GET /api/stream with a Last-Event-ID header. Messages have monotonically increasing SQLite offsets, independent of event timestamps. A gap event means older entries have expired. For the exact request contract see [validation](../stream/event.mjs) and the [integration test](../tests/server.test.mjs). Never forward this local port. See [privacy and retention](../SECURITY.md).

## Regenerate screenshots

Use the environment in [the reproduction guide](../research/environment.md), then run python tools/screens.py from the repository root. All screenshots use the running application and local sample images. See [attribution](../NOTICE.md).

## Live scores

Start **Use camera** and allow video. Choose **Live scores** to sample the current frame between predictions. The loop waits for each prediction before requesting another. **Pause scores** stops inference while retaining the camera preview. **Capture** stops all camera tracks, evaluates a single still frame and opens item confirmation. **Cancel** closes the stream without retaining a frame. Live scores do not populate the review journal automatically.

The browser test streams a RealWaste image from a synthetic canvas video track. It exercises the inference path and checks that capture ends every track. Device permission prompts and physical camera performance need device-specific acceptance testing.
