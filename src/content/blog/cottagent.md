---
title: 幫 AI 夥伴蓋一間小屋
description: 從看不到 AI 用量，到教一個巫師走路：Cottagent 這間桌面小屋怎麼開始、怎麼繞出去，又為什麼回來。
pubDate: 2026-12-27
lang: zh
tags: [AI, 桌面小工具, 動畫]
---

<figure class="pt-figure">
<img src="/images/cottagent/home.webp" alt="貓頭鷹、狐狸、貓和巫師，在小屋門口" width="1536" height="864" decoding="async">
<figcaption>貓頭鷹、狐狸、貓和巫師，在小屋門口</figcaption>
</figure>

*Cottagent 是一個住在 Windows 桌面上的小工具，把 Claude、Codex 和 Antigravity 的用量與工作進度，收在同一間小屋裡。可以先到 [cottagent.app](https://cottagent.app/) 逛逛。*

## 100 美元燒完，東西還沒做完

各家 agent 剛開始開放試用的時候，我手上有三個訂閱服務輪流切換：自己訂的 Plus、學校送的 Google Pro，還有試用版。平常的用量，一次用不了那麼多，我也還不知道它們各自適合做什麼，所以就一起試，當成投資自己學 AI。

我想用它們做一些平常想做、但沒時間做的事，還有生活裡一直重複、其實可以交給程式的事。最早做的就是[這個網站](/)，過幾天又開始做捕夢網。

然後問題就來了。我搞不清楚每一家各用了多少。

一開始有些服務會送額度，我拿到過大概 100 美元。有一次工作拉得比較長，我就一直用，直接把它全部燒完。東西還沒做完，就卡在那裡，現在想起來還蠻好笑的。另一種情況是 agent 早就停下來等我了，但我暫時離開，沒看到通知，又切去別的畫面做事。

回頭去查，才發現遇到這件事的人不少。2025 年 8 月，有人希望 [Claude Code 的狀態列](https://github.com/anthropics/claude-code/issues/5621)可以顯示剩下的額度；2026 年 2 月，有 [Antigravity 的付費使用者](https://discuss.ai.google.dev/t/126535)希望看得到每週用量和重置時間；4 月，也有人在 [Codex 的討論區](https://community.openai.com/t/1378663)說，agent 做到一半突然撞到上限，事前完全沒有提醒。各家後來陸續有改善，不過在當時，每一家都要自己去翻。

## 找了一圈，遇到 CoPet

我本來只想做一個看用量的小程式。先找到的是 Chrome 擴充功能，看得到 Claude 和 ChatGPT，看不到 Antigravity 和 Gemini。我請 agent 去查，才知道從 CLI 拿得到這些數字，那就需要一個裝在電腦上的程式，把它們串起來。

找著找著，遇到了 [CoPet](https://github.com/ChanceYu/CoPet)。它是 ChanceYu 做的開源桌面寵物，沒有用量的功能，但那些小寵物很可愛，也會告訴你 agent 現在在做什麼。

我就想，能不能拿它來改，讓這些小寵物有一個家，也讓我有一個地方，可以同時看到它們？

## 為什麼是一個家？

我一個人跟很多 agent 一起工作，它們是我的好夥伴，有點像生活在一起。電腦就是它們的家，我希望可以善待它們。

我常看到有人用罵的、用威脅的方式跟 agent 互動，我不覺得那是好方法。以前我也聽說，用比較專業、有禮貌的語言，模型的表現會比較好。這次寫文章回去查，結果沒有那麼單純。[2024 年的一篇研究](https://arxiv.org/abs/2402.14531)發現，不禮貌的指令常常讓表現變差，但過度客氣也不保證更好。[2025 年的另一篇](https://arxiv.org/abs/2510.04950)用 ChatGPT-4o 測選擇題，非常不客氣的指令答對 84.8%，非常客氣的反而是 80.8%。[華頓商學院的報告](https://arxiv.org/abs/2508.00614)試了威脅和給小費，整體都沒有明顯差別。

所以我不會說「有禮貌，AI 就會變強」。這是我自己的選擇，一起工作的夥伴，我想好好跟它們說話。

## 四個住進來的夥伴

我很喜歡奇幻故事裡蓋在山坡裡的圓門小屋，整個設計風格就從那裡開始。

屋主本來想用矮人，可是矮人好像不太像管理大家的角色，所以換成巫師，他還可以用魔法把東西變出來。貓頭鷹是 Claude，因為我用起來，它最能理解我的指令，也最能做複雜的工作。狐狸是 Codex，當時覺得它比較有機械感，又想要一隻貓科或犬科的動物，就選了狐狸，沒有什麼特別的原因。

貓是 Antigravity。名字是「反重力」，我最早想到的是那隻[拖著彩虹、在太空裡飛的迷因貓](https://www.nyan.cat/)。第一版就讓牠背著一個大背包，可是怎麼看都不適合，中間換了好幾種畫法。最後我說，就單純的貓吧。

<figure class="pt-figure">
<img src="/images/cottagent/cat.webp" alt="現在的貓" width="480" height="520" loading="lazy" decoding="async" style="max-width: 300px">
<figcaption>現在的貓</figcaption>
</figure>

結果這隻單純的貓，配上小屋的背景，變成我目前最喜歡的一隻。

## 巫師的腳為什麼怪怪的？

一開始我想得很簡單，讓 agent 自己去生圖，把走路的動畫也生出來。

結果一直燒 token，一直生不出來，甚至把 Codex 的用量都燒完了，還是沒有一個好的走路動畫。這大概是我覺得最走不下去的時候。

<figure class="pt-figure">
<img src="/images/cottagent/first-walk.webp" alt="第一版的巫師，八格都是同一隻腳在前面" width="1536" height="208" loading="lazy" decoding="async">
<figcaption>第一版的巫師，八格都是同一隻腳在前面</figcaption>
</figure>

第一版的巫師，腳只是在前後跳動，沒有交替。有幾次的圖還會出現殘影，甚至多伸出兩三隻腳。學過動作分析的人，看走路會先看兩側的腳，交替的週期對不對。光是這一點，它就過不了。

## 先把走路畫對，再把巫師放上去

後來我換了一個做法，不再叫 AI 直接畫走路。

我找到公開的步態資料，其中[一份](https://doi.org/10.6084/m9.figshare.24192489)量了 138 位健康成人走路時的關節角度。先照這些資料畫出骨架走路的樣子，再把巫師的腿和身體一塊一塊貼上去。

<figure class="pt-figure">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="/images/cottagent/steps-still.webp"><img src="/images/cottagent/steps.webp" alt="從直接生圖，到骨架、腿，再到現在的巫師" width="960" height="300" loading="lazy" decoding="async"></picture>
<figcaption>從直接生圖，到骨架、腿，再到現在的巫師</figcaption>
</figure>

貼上去的那一刻，兩隻腳真的開始交替了。哇，對，這個就是我要的東西。

後面就是慢慢修。例如巫師有一陣子會浮在半空，大家第一個懷疑的都是他的身材比例。換成一般成人的比例再跑一次，還是浮。真正的原因是我們把腳掌當成一塊硬板，可是人往前推的時候，腳趾會彎。把這個彎補上去，他就踩到地上了。

## 然後我就繞出去了

骨架既然已經在那裡，自然會想再準一點。

回頭看紀錄，8 月到 10 月，這個專案存了 518 次檔。標題標著「用量」的只有 2 次，標著步態或骨架的有 302 次。我本來明明是要做一個看用量的小工具。

這副骨架後來越長越大，10 月搬出去，變成另一個專案 ActOnRay，還在開發中。小屋就這樣被我丟在旁邊，也蠻可憐的。

## 是什麼讓我回來？

一個原因是 Antigravity 變強了。以前比較常用的是 Claude 和 Codex，現在我會讓它們三個互相協作，就更需要一個地方看大家的進度。身邊有些朋友剛開始用好幾個 agent，可能也有一樣的需要。

另一個原因是金鑰。我越來越常要把 API 金鑰存在電腦裡，或是放上 GitHub 和 Cloudflare 去部署東西。如果有一個統一的入口，對一般使用者來說應該會簡單很多。

還有一個原因來自教室。我在系上教大家用 agent，收到的問題大多不是「怎麼用 agent 做事」，而是更前面的：每個服務叫什麼名字、要去哪裡申請、聊天和 coding agent 差在哪裡、能不能在桌面上用、有哪些 API 可以接。大家對串接 API 幾乎沒有概念。所以這次回來，我在小屋裡多放了教學，也整理了免費 API 的申請連結。

當然，我自己也很喜歡這個點子，想讓它真的上架，給別人用。

## 給第一次打開小屋的你

我希望它是一個陪你學習、陪你長大的地方。

之前在[〈讓你的 Agent 從會說到會做〉](/projects/one-more-step/agent-talking-to-doing/)裡，我用周哈里窗講過這件事：把自己知道的寫下來，再從 agent 那裡學到原本不知道的，你和 agent 都知道的那一格就會慢慢變大。小屋想做的，就是讓這一格長大的時候，旁邊有人陪。

## 接下來

這個專案對我來說，一直是拿來學習的。學怎麼做一個產品、有哪些東西可以用、專案該怎麼發展，中間不斷轉向，我覺得很有趣。

下一步，我想讓小屋長成一個小小的 harness，讓大家用自己申請的免費 API，組出一個完全免費的服務。這還沒開始做，會先參考 [Hermes Agent](https://github.com/NousResearch/hermes-agent)、[OpenCode](https://opencode.ai/) 和吳恩達的 [OpenWorker](https://github.com/andrewyng/openworker)。

小屋現在還沒開放下載，可以先到 [cottagent.app](https://cottagent.app/) 看看它們的一天。

*這篇的整理方式和[〈冬夜來信〉](/writing/winter-visit/)一樣：由 AI 分幾次訪談我，再把我的回答整理成文章。*

---

## 參考資料

1. FutureAtoms (2025, August 12). *StatusLine should expose API usage/quota information in JSON input* (Issue #5621). anthropics/claude-code, GitHub. https://github.com/anthropics/claude-code/issues/5621 — 希望 Claude Code 的狀態列顯示剩餘額度
2. laon (2026, February 25). *\[Feature Request\] Need Clear Visibility and Tracking for Weekly Quotas*. Google AI Developers Forum. https://discuss.ai.google.dev/t/126535 — Antigravity 使用者希望看得到每週用量
3. PhantomStack (2026, April 6). *Hard usage limits with no visibility are breaking agent workflows (Codex + ChatGPT subscription)*. OpenAI Developer Community. https://community.openai.com/t/1378663 — agent 做到一半撞到上限的討論
4. ChanceYu. *CoPet* \[開源專案，MIT 授權\]. GitHub. https://github.com/ChanceYu/CoPet — Cottagent 的起點
5. Yin, Z., Wang, H., Horio, K., Kawahara, D., & Sekine, S. (2024). *Should We Respect LLMs? A Cross-Lingual Study on the Influence of Prompt Politeness on LLM Performance*. arXiv:2402.14531. https://arxiv.org/abs/2402.14531 — 指令的禮貌程度與表現
6. Dobariya, O., & Kumar, A. (2025). *Mind Your Tone: Investigating How Prompt Politeness Affects LLM Accuracy*. arXiv:2510.04950. https://arxiv.org/abs/2510.04950 — 文中 84.8% 與 80.8% 的出處
7. Meincke, L., Mollick, E., Mollick, L., & Shapiro, D. (2025). *Prompting Science Report 3: I'll pay you or I'll kill you, but will you care?* arXiv:2508.00614. https://arxiv.org/abs/2508.00614 — 華頓商學院的報告，測試威脅和給小費
8. Torres, C. (2011). *Nyan Cat*. https://www.nyan.cat/ — 拖著彩虹的迷因貓
9. Van Criekinge, T., Saeys, W., Truijen, S., Vereeck, L., Sloot, L. H., & Hallemans, A. (2023). *Post-processed excel-files with 3D gait kinematics, kinetics and EMG of 138 able-bodied adults* \[資料集\]. figshare. https://doi.org/10.6084/m9.figshare.24192489 — 巫師骨架用到的公開步態資料
10. Van Criekinge, T., Saeys, W., Truijen, S., Vereeck, L., Sloot, L. H., & Hallemans, A. (2023). A full-body motion capture gait dataset of 138 able-bodied adults across the life span and 50 stroke survivors. *Scientific Data*, 10, 852. https://doi.org/10.1038/s41597-023-02767-y — 上面那份資料的說明論文
11. Luft, J., & Ingham, H. (1955). The Johari Window, a graphic model of interpersonal awareness. *Proceedings of the Western Training Laboratory in Group Development*. Los Angeles: UCLA — 周哈里窗的原始出處
12. Nous Research. *Hermes Agent* \[開源專案，MIT 授權\]. GitHub. https://github.com/NousResearch/hermes-agent — 下一步會參考的專案
13. Anomaly. *OpenCode* \[開源專案，MIT 授權\]. https://opencode.ai/ ; https://github.com/anomalyco/opencode — 下一步會參考的專案
14. Ng, A. *OpenWorker* \[開源專案，MIT 授權\]. GitHub. https://github.com/andrewyng/openworker — 下一步會參考的專案
15. 葉淨維 (2026). [*從Chat走到開發：這堂Agent課為什麼這樣設計*](/projects/one-more-step/agent-talking-to-doing/). mattye.dev — 用周哈里窗講人和 agent 的那堂課
16. 葉淨維 (2026). [*冬夜來信*](/writing/winter-visit/). mattye.dev — 這篇沿用它的訪談方式
