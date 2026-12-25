# How it is scored (written Dec 25, 2026, before any answer existed)

**The key.** Two AI checkers per pair. Same answer: that is the key. Different: the third checker's answer is the key.
YES = posted, NO = not found, CANT_CHECK = not settled. The key is made by AI checkers. No person checked it.
The first two may both say YES with different links; that still counts as the same answer.

**Second look at the key.** If a link from Fair Notice or from the chatbot is marked RIGHT by the link checker but the key says NO or CANT_CHECK,
the key changes to YES and the row is marked "changed by a link". Both sides get this same help. Scores are shown before and after the change.
Any "Not found online" row whose key is YES is opened again by one more fresh subagent. If that one cannot confirm it, the row is "not settled".

**Fair Notice.** Found: right if the key is YES, wrong if NO. Not found online: right if NO, wrong if YES. Can't tell: counted as can't tell.
**Chatbot.** Its words are read by a fresh subagent that does not see the key: says posted / says not posted / can't tell.
An answer that offers a link while saying it is unsure whether that is the notice in that language is "can't tell".
Says posted: right if YES, wrong if NO. Says not posted: right if NO, wrong if YES. Can't tell: counted as can't tell.
Pairs whose key is CANT_CHECK are left out of right/wrong for both and counted apart.

**Links.** Of the "posted" answers: how many gave a link that is RIGHT, WRONG, DEAD, BLOCKED or gave none. A "posted" answer with no RIGHT link
can still be right about the fact; the two are counted apart.

**Main numbers.** (1) How many of the 20 live "Not found online" answers are wrong. (2) Right / wrong / can't tell for both, on the 60 pairs,
with 95% Wilson ranges, and per group. The 60 are 20 of each answer on purpose, so an overall share is about this mix, not all 803 pairs.
All 20 are the whole live list, so (1) is a count of the list; its range only says how much a list like this could vary.
Also shown: the same count if only the 2026-27 school year is accepted, and if only documents a checker opened are accepted.

**Known limits, known before starting.** The checkers, the chatbot and Fair Notice's labels all come from Claude models. The three Olive Grove
charter rows share one website, so they are close to one answer. All 20 "Not found online" pairs were in an earlier check
(12 on Dec 14, 8 on Dec 17, all 20 on Dec 19); there are only 20, so that cannot be avoided. The other 40 were in none.

## Added Dec 25, 3:21 PM PT, after the blind answers and the first link check: a fault in my page opener
browse.py failed on addresses that start a file download ("Download is starting"), so checkers could not read some files that do open.
It hit 13 of the 60 pairs. The opener is fixed. The first answers stay in answers/ as they were.
- Every pair that lost a file this way and whose key was not YES gets two fresh blind checkers (saved as a2 and b2; c2 if they disagree).
  Their answers become the key. The rule does not look at which way the first answers went, or at who it helps. A YES key cannot be changed by one more file.
- Every link that failed this way in the link check is opened again by a fresh link checker (batch L12), which is not told why.

## Added Dec 25, after the second look came back
I set this rule after seeing the second look, so it is not blind. A link the second look found WRONG no longer counts for anyone, and a pair
whose key only changed because of that link goes back to what the blind checkers said. It takes away three "yes" answers (R09, R22, R38),
all in the "Can't tell" group. R14 and R31 stay "yes": robots.txt blocks the file, but the district's own page lists it by name and year.

## Added Dec 25, after the scores were known
Seven chatbot answers say yes, but the newest yearly notice they could name in that language is from 2023-24 or older: R03, R09, R19, R24, R38, R47, R58. The reader's label ("posted") stays in the
main table. A second table counts those seven as "can't tell". I read all 33 "posted" answers to make this list, after seeing the scores.
