
On `/voter-guide`, when the user switches to Map view without picking a region/city, the map should show **all stations**. Need to verify current behavior.

Looking at `PollingStationMap.tsx`: it already renders every station passed in `stations` prop. So the issue is upstream — `VoterGuide.tsx` likely passes a filtered list (or empty list) to the map when no region/city is selected.

Let me confirm by inspecting `VoterGuide.tsx` filter logic.
