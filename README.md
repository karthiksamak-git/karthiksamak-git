# OpenSeat for VTU Internyet

Run an hourly application check in a **dedicated private GitHub repository**. Closing your Windows PC after setup does not stop the hosted workflow. This public branch contains only the installer and source code. No sign-in, student data or active workflow belongs on this branch.

[Download the Windows setup ZIP](https://github.com/karthiksamak-git/karthiksamak-git/archive/refs/heads/openseat-vtu.zip)

## Set up once

1. Stop other auto-apply workers for these accounts. Leave any read-only alerts running. Check [GitHub billing](https://github.com/settings/billing) for remaining private Actions minutes and budget. Each hourly job has a four-minute timeout. Set a spending limit if needed.
2. Extract the ZIP into a writable folder. Review the code and open **Setup.cmd** on Windows. If GitHub CLI is absent, the installer offers to install it using Windows Package Manager. If necessary, [install GitHub CLI](https://cli.github.com/) and open setup again.
3. Sign in to your own GitHub account. Check the account displayed. Confirm setup only with both students' permission to store their logins in this private repository and submit applications using their profiles.
4. Enter account 1 email, account 1 password, account 2 email and account 2 password in that order at the hidden GitHub CLI prompts. Never add credentials to files, chat, issues or the public repository. Use a private computer. Anyone with permission to edit the private workflow could change how the secrets are used. Keep the repository private and restrict write access.
5. Setup requests an immediate live run and opens **Actions**. Select **OpenSeat** and open the first run. Confirm both profile sections show **Student dashboard verified**. Only entries marked **Confirmed by VTU** count as submitted. A successful run can find zero openings. Once activated, there is no need to click Apply for individual standard forms.

The installer records the private Actions link in OpenSeat-status.txt on the computer. Keep it for troubleshooting. Avoid running the installer a second time, even from another folder. Each installation has its own history.

## How it decides

- Checks Stipend first and Free second. Requires a positive listed vacancy, an enabled Apply Now button and a current deadline in India. Skips paid and paid-with-stipend roles, possible charges, closed listings, detected selection restrictions, unknown forms, extra questions and attestations. Applies only through the signed-in VTU website. Never pays, accepts offers or contacts employers separately.
- Uses the same message for both profiles and every application.

> Hello, I am interested in this internship and would welcome the opportunity to contribute to your team, learn from feedback and build practical experience. Thank you for considering my application.

- Each account has a fresh browser context and its own private history. The worker saves a reservation before submitting. A failed checkpoint blocks the click. A lost confirmation leaves that listing marked unconfirmed and excluded from retries. Compare those entries with My Applications in VTU. A recorded application is not an offer.
- The worker checks a rotating subset of pages per run, starting with the newest page of each category. It cannot guarantee every opening, eligibility, a seat or an exact run time. Page structure, login checks and eligibility wording can change. Check the first run carefully. This source has offline tests but has not been verified against a live signed-in application.
- GitHub schedules at minute 43 UTC (minute 13 IST). Runs can be delayed. The code blocks sign-in after the window and checks the end time before submission. The cutoff is **6 January 2027 at 00:00 IST**. Disable the workflow after the cutoff because cron expressions repeat yearly.

## Controls

- **Stop** by opening the private Actions page, selecting OpenSeat, then using the workflow menu to disable it. Cancel any running job separately. Remove the four VTU secrets in Settings → Secrets and variables → Actions when finished.
- **Fix sign-in** under the private repository's Settings → Secrets and variables → Actions. Update VTU_EMAIL_1, VTU_PASSWORD_1, VTU_EMAIL_2 or VTU_PASSWORD_2 as needed. Select Actions → OpenSeat → Run workflow and turn on Resume after fixing the problem. Leave Check only selected to test without applying. To resume a paused profile for future live runs, run once with Resume selected and Check only cleared. OTP and CAPTCHA challenges are never bypassed.
- **Troubleshoot installation** if GitHub denies workflow creation, run `gh auth refresh -h github.com -s workflow` and verify the private project has no active workflow before trying again. If GitHub Actions is disabled or out of minutes the schedule cannot run.
- **Test locally** with `node test.cjs`. These checks do not connect to GitHub or VTU and need no login.

[GitHub Actions secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets) · [Schedule limits](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) · [VTU portal](https://vtu.internyet.in/)
