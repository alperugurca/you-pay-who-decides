# You Pay. Who Decides?

[Vote in the poll](https://youpaywhodecides.alperugurcan.workers.dev/)

**Do you feel free using AI?** Choose YES or NO to see the updated split.

Each click adds one vote. Repeat voting is allowed, so the percentages describe votes, not unique people. The page refreshes the totals when you open it or vote.

## Run your own poll

The entire site lives in [cloudflare-worker.js](cloudflare-worker.js). A Cloudflare Worker serves the page and stores two counters in D1.

1. In the Cloudflare dashboard, create a Worker and an empty D1 database.
2. Open the Worker and choose **Bindings → Add binding → D1 database**.
3. Set the variable name to **DB** and select your database.
4. Open **Edit code**, replace the starter code with the contents of the file above, and select **Deploy**.

The first visit creates the votes table. To change the design, edit the HTML and CSS at the top of the file and deploy again. Keeping the same database preserves the totals.
