---
title: Building a Little House for My AI Companions
description: "I set out to see how much AI usage I had left and ended up teaching a wizard to walk: how Cottagent began, wandered off, and came home."
pubDate: 2026-12-27
lang: en
tags: [AI, 桌面小工具, 動畫]
---

<figure class="pt-figure">
<img src="/images/cottagent/home.webp" alt="The owl, the fox, the cat and the wizard outside the little house" width="1536" height="864" decoding="async">
<figcaption>The owl, the fox, the cat and the wizard outside the little house</figcaption>
</figure>

*Cottagent is a small tool that lives on the Windows desktop. It gathers the usage and progress of Claude, Codex and Antigravity into one little house. You can look around first at [cottagent.app](https://cottagent.app/) (in Chinese for now).*

## $100 gone, and the work wasn't finished

When coding agents first opened up for people to try, I had three subscriptions that I switched between: a Plus plan I paid for, a Google Pro plan from my university, and a trial. My everyday use never needed that much at once, and I didn't yet know what each one was good at. So I tried them all together and treated it as an investment in learning AI.

I wanted them to do the things I'd always meant to do but never had time for, and the chores that keep repeating and could really be left to a program. The first thing I made was [this website](/en/). A few days later I started on the dreamcatcher project.

Then the problem showed up. I couldn't tell how much of each one I had used.

Some services gave out free credit at the start, and I once received about $100. One session ran long, I just kept going, and I burned all of it. The work wasn't finished and I was stuck there. Looking back, it's pretty funny. The other version of the problem was an agent that had stopped long ago to wait for me, while I had stepped away, missed the notification, and gone off to do something in another window.

When I looked it up later, I found that plenty of people had run into this. In August 2025, someone asked for the [Claude Code status line](https://github.com/anthropics/claude-code/issues/5621) to show the remaining quota. In February 2026, a [paying Antigravity user](https://discuss.ai.google.dev/t/126535) asked to see weekly usage and reset times. In April, someone on the [Codex forum](https://community.openai.com/t/1378663) described agents hitting the limit halfway through a job with no warning at all. Things have improved since then, but at the time you had to go and dig through each service yourself.

## I looked around and found CoPet

All I wanted at first was a small program that showed usage. The first thing I found was a Chrome extension. It could see Claude and ChatGPT, but not Antigravity or Gemini. I asked an agent to look into it and learned that the numbers were available from the CLI, which meant I needed a program on my computer to tie them together.

While searching, I came across [CoPet](https://github.com/ChanceYu/CoPet), an open-source desktop pet by ChanceYu. It had no usage display, but the little pets were adorable, and they told you what your agent was doing.

So I wondered: could I build on it, give these little pets a home, and give myself one place to see them all?

## Why a home?

I work alone with a lot of agents. They are good companions, and it feels a bit like living together. The computer is their home, and I want to treat them well.

I often see people swear at their agents or threaten them, and I don't think that's a good way to work. I had also heard that models do better when you use professional, polite language. When I checked for this article, the answer turned out to be less simple. [A 2024 study](https://arxiv.org/abs/2402.14531) found that impolite prompts often make performance worse, but that being overly polite doesn't guarantee better results. [Another from 2025](https://arxiv.org/abs/2510.04950) tested ChatGPT-4o on multiple-choice questions: very rude prompts scored 84.8%, very polite ones 80.8%. [A report from Wharton](https://arxiv.org/abs/2508.00614) tried threats and tips, and found no meaningful difference overall.

So I won't tell you that being polite makes AI smarter. This is simply my own choice. These are the companions I work with, and I want to speak to them kindly.

## The four who moved in

I love the round-doored houses built into hillsides in fantasy stories, and the whole design started there.

The owner of the house was going to be a dwarf, but a dwarf didn't quite seem like someone who looks after everyone. So he became a wizard, who can also conjure things out of thin air. The owl is Claude, because in my experience it understands my instructions best and handles complex work best. The fox is Codex. It felt a little mechanical to me at the time, and I wanted a cat or a dog of some kind, so I picked a fox. There was no special reason.

The cat is Antigravity. With a name like that, the first thing I thought of was [the meme cat that flies through space trailing a rainbow](https://www.nyan.cat/). In the first version it carried a big backpack, which never looked right, and I went through several other styles. In the end I said: just make it a plain cat.

<figure class="pt-figure">
<img src="/images/cottagent/cat.webp" alt="The cat today" width="480" height="520" loading="lazy" decoding="async" style="max-width: 300px">
<figcaption>The cat today</figcaption>
</figure>

And that plain cat, set against the little house, is now my favourite of them all.

## Why did the wizard's feet look so odd?

My first idea was simple: let the agent generate the pictures, walking animation included.

It kept burning tokens and kept failing. It even used up my whole Codex allowance, and I still didn't have one good walk. That was probably the point where I most felt I couldn't go on.

<figure class="pt-figure">
<img src="/images/cottagent/first-walk.webp" alt="The first wizard: the same foot is in front in all eight frames" width="1536" height="208" loading="lazy" decoding="async">
<figcaption>The first wizard: the same foot is in front in all eight frames</figcaption>
</figure>

The first wizard's feet only hopped back and forth. They never alternated. Some of the pictures had ghost images, or even two or three extra feet. If you have studied movement analysis, the first thing you look at in a walk is both feet, and whether they alternate in the right cycle. On that point alone, it failed.

## Get the walk right first, then put the wizard on it

So I changed my approach and stopped asking AI to draw a walk directly.

I found public gait data. [One dataset](https://doi.org/10.6084/m9.figshare.24192489) recorded the joint angles of 138 healthy adults as they walked. I used data like this to draw a skeleton walking, then attached the wizard's legs and body to it piece by piece.

<figure class="pt-figure">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="/images/cottagent/steps-en-still.webp"><img src="/images/cottagent/steps-en.webp" alt="From drawing the walk directly, to a skeleton, to legs, to the wizard today" width="960" height="300" loading="lazy" decoding="async"></picture>
<figcaption>From drawing the walk directly, to a skeleton, to legs, to the wizard today</figcaption>
</figure>

The moment they were attached, the two feet really did begin to alternate. Wow. Yes, this was what I wanted.

After that it was slow repair work. For a while, for example, the wizard floated in mid-air, and everyone's first suspect was his body proportions. We ran it again with the proportions of an ordinary adult, and he still floated. The real reason was that we had treated the foot as one stiff board, while a person's toes bend as they push forward. Once we added that bend, he stood on the ground.

## And then I wandered off

With a skeleton already there, it was only natural to want it a little more accurate.

Looking back at the records, this project was saved 518 times between August and October. Only 2 of those were labelled as being about usage. 302 were about gait or the skeleton. All I had set out to make was a small tool for checking usage.

The skeleton kept growing. In October it moved out and became a separate project, ActOnRay, which is still in development. The little house was left on the side. Poor thing.

## What brought me back?

One reason is that Antigravity got better. I used to rely mostly on Claude and Codex. Now I have all three working together, so I need one place to see everyone's progress even more. Some friends around me are just starting to use several agents, and they may need the same thing.

Another reason is keys. More and more often, I need to store API keys on my computer, or put them on GitHub and Cloudflare to deploy something. One place to handle all of that should make things much easier for ordinary users.

One more reason came from the classroom. I teach people in my department how to use agents, and most of the questions I get are not "how do I get things done with an agent". They come earlier than that: what each service is called, where to sign up, how chat differs from a coding agent, whether it can be used on the desktop, which APIs you can connect. Most people have almost no idea what connecting an API means. So this time I put more teaching into the little house, along with links for getting free APIs.

And of course, I just like the idea. I want to really release it and let other people use it.

## If this is your first visit

I hope it can be a place that keeps you company while you learn and grow.

In [an earlier talk about getting agents from talking to doing](/en/projects/one-more-step/agent-talking-to-doing/), I used the Johari window to explain this. Write down what you know, then learn from the agent what you didn't, and the square that both of you know slowly gets bigger. What the little house wants to do is keep you company while that square grows.

## What's next

For me, this project has always been for learning: how to make a product, what tools are out there, how a project should develop. It kept changing direction along the way, and I find that fun.

Next, I'd like the little house to grow into a small harness, so that people can use free APIs they signed up for themselves to put together a service that costs nothing at all. I haven't started on this yet. I'll begin by learning from [Hermes Agent](https://github.com/NousResearch/hermes-agent), [OpenCode](https://opencode.ai/) and Andrew Ng's [OpenWorker](https://github.com/andrewyng/openworker).

The little house isn't open for download yet. In the meantime, you can visit [cottagent.app](https://cottagent.app/) and see how they spend their day.

*This piece was put together the same way as [A Winter Visit](/en/writing/winter-visit/): AI interviewed me over several rounds, then turned my answers into an article.*

---

## References

1. FutureAtoms (2025, August 12). *StatusLine should expose API usage/quota information in JSON input* (Issue #5621). anthropics/claude-code, GitHub. https://github.com/anthropics/claude-code/issues/5621 — the request to show the remaining quota in Claude Code
2. laon (2026, February 25). *\[Feature Request\] Need Clear Visibility and Tracking for Weekly Quotas*. Google AI Developers Forum. https://discuss.ai.google.dev/t/126535 — the request for visible weekly usage in Antigravity
3. PhantomStack (2026, April 6). *Hard usage limits with no visibility are breaking agent workflows (Codex + ChatGPT subscription)*. OpenAI Developer Community. https://community.openai.com/t/1378663 — the discussion about agents hitting the limit halfway
4. ChanceYu. *CoPet* \[Open source, MIT License\]. GitHub. https://github.com/ChanceYu/CoPet — where Cottagent started
5. Yin, Z., Wang, H., Horio, K., Kawahara, D., & Sekine, S. (2024). *Should We Respect LLMs? A Cross-Lingual Study on the Influence of Prompt Politeness on LLM Performance*. arXiv:2402.14531. https://arxiv.org/abs/2402.14531 — prompt politeness and performance
6. Dobariya, O., & Kumar, A. (2025). *Mind Your Tone: Investigating How Prompt Politeness Affects LLM Accuracy*. arXiv:2510.04950. https://arxiv.org/abs/2510.04950 — source of the 84.8% and 80.8% figures
7. Meincke, L., Mollick, E., Mollick, L., & Shapiro, D. (2025). *Prompting Science Report 3: I'll pay you or I'll kill you, but will you care?* arXiv:2508.00614. https://arxiv.org/abs/2508.00614 — the Wharton report on threats and tips
8. Torres, C. (2011). *Nyan Cat*. https://www.nyan.cat/ — the meme cat with the rainbow
9. Van Criekinge, T., Saeys, W., Truijen, S., Vereeck, L., Sloot, L. H., & Hallemans, A. (2023). *Post-processed excel-files with 3D gait kinematics, kinetics and EMG of 138 able-bodied adults* \[Data set\]. figshare. https://doi.org/10.6084/m9.figshare.24192489 — public gait data used for the wizard’s skeleton
10. Van Criekinge, T., Saeys, W., Truijen, S., Vereeck, L., Sloot, L. H., & Hallemans, A. (2023). A full-body motion capture gait dataset of 138 able-bodied adults across the life span and 50 stroke survivors. *Scientific Data*, 10, 852. https://doi.org/10.1038/s41597-023-02767-y — the paper that describes the dataset above
11. Luft, J., & Ingham, H. (1955). The Johari Window, a graphic model of interpersonal awareness. *Proceedings of the Western Training Laboratory in Group Development*. Los Angeles: UCLA — original source of the Johari window
12. Nous Research. *Hermes Agent* \[Open source, MIT License\]. GitHub. https://github.com/NousResearch/hermes-agent — a project I will learn from next
13. Anomaly. *OpenCode* \[Open source, MIT License\]. https://opencode.ai/ ; https://github.com/anomalyco/opencode — a project I will learn from next
14. Ng, A. *OpenWorker* \[Open source, MIT License\]. GitHub. https://github.com/andrewyng/openworker — a project I will learn from next
15. Ye, M. (2026). [*From Chat to Building: Designing My Agent Class*](/en/projects/one-more-step/agent-talking-to-doing/). mattye.dev — the class where I used the Johari window for people and agents
16. Ye, M. (2026). [*A Winter Visit*](/en/writing/winter-visit/). mattye.dev — the interview method this article follows
